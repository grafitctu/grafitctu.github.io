/* GRAFIT / Motion 06. Equal gaps at all six vertices. */
(() => {
  // A single bar trimmed 4 units either side of each vertex bisector.
  const gap = 8, side = x=>(x-gap)/Math.sqrt(3);
  const corners=[[28,-side(28)],[28,side(28)],[18,side(18)],[18,-side(18)]];
  const paths=Array.from({length:6},(_,i)=>{
    const a=(i-2)*Math.PI/3, c=Math.cos(a), s=Math.sin(a);
    return 'M'+corners.map(([x,y])=>[32+x*c-y*s,32+x*s+y*c].map(v=>Number(v.toFixed(7))).join(' ')).join(' ')+'Z';
  });
  const {sin,cos,PI}=Math;
  const clamp=x=>Math.min(1,Math.max(x,0));
  const ease=(t,a,b)=>{let x=clamp((t-a)/(b-a));return x*x*x*(10+x*(6*x-15))};
  const fixed=x=>Number(x.toFixed(5));
  const part=(i,attrs='')=>'<path d="'+paths[i]+'" '+attrs+'/>';
  const still=paths.map((_,i)=>part(i)).join('');
  const xy=(x,y)=>fixed(x)+' '+fixed(y);

  const orbit=(i,r,twist,spin,scale)=>{
    const a=PI*(i-2)/3, b=a+twist;
    const x=32+r*cos(b), y=32+r*sin(b);
    return 'translate('+xy(x,y)+') rotate('+fixed(spin)+') scale('+fixed(scale)+') translate('+xy(-32-23*cos(a),-32-23*sin(a))+')';
  };
  function pairs(t){
    if(t>=1.44)return still;
    return paths.map((_,i)=>{
      const start=[0,.17,.34][i%3];
      const u=1-ease(t,start,start+1.1);
      const alpha=ease(t,start,start+.38);
      return part(i,'opacity="'+fixed(alpha)+'" transform="'+orbit(i,23+19*u,.22*u,18*u,1-.28*u)+'"');
    }).join('');
  }
  // Integrated smoothstep velocity, constant in between the two ramps.
  const step=.158,ramp=.34;
  const integral=x=>x*x*x*(1-x/2);
  function travel(t,steps,stepTime=step){
    const end=stepTime*steps+ramp;
    if(t<=0)return 0;
    if(t>=end)return steps;
    if(t<ramp)return ramp/stepTime*integral(t/ramp);
    if(t>end-ramp)return steps-ramp/stepTime*integral((end-t)/ramp);
    return (t-ramp/2)/stepTime;
  }

  const anchor=2;
  const collectEnd=step*11+ramp;
  const release=collectEnd+.46;
  const stagger=.094;
  // Identical blades need no shape correction during rotation.
  function blade(i,angle){
    return part(i,'transform="rotate('+fixed(angle*60)+' 32 32)"');
  }
  function spinCollect(t){
    if(t<=0 || t>=release+collectEnd+stagger*5)return still;
    let moving='',pinned=false;
    if(t<release){
      for(let n=5;n>=0;n--){
        const i=(anchor+6-n)%6, distance=6+n, s=travel(t,distance);
        if(s>=distance){pinned=true;continue}
        moving+=blade(i,s);
      }
    }else{
      for(let k=5;k>=0;k--){
        const i=(anchor+k)%6, distance=6+k;
        const clock=t-release-(5-k)*step;
        // Front blades leave first. Later ones brake a little later.
        const extra=(5-k)*stagger, tail=.46;
        const u=clamp((t-release-(collectEnd-tail))/(tail+extra));
        const s=travel(clock-extra*u*u*(2-u),distance);
        if(s<=0){pinned=true;continue}
        if(s>=distance){moving+=part(i);continue}
        moving+=blade(i,s-k);
      }
    }
    return moving+(pinned?part(anchor):'');
  }

  // Hand-drawn geometric capitals. Letterforms are paths, not a font.
  const letters=[
    [0,'M94 21L78 33C71 23 62 18 50 18C32 18 21 32 21 50S33 82 51 82Q66 82 76 74V61H50V43H96V84Q78 102 50 102C21 102 0 80 0 50S22 -2 50 -2Q79 -2 94 21Z'],
    [114,'M0 0H43C67 0 79 13 79 33Q79 55 58 64L83 100H58L36 67H21V100H0ZM21 19V48H42Q58 48 58 33Q58 19 42 19Z'],
    [201,'M0 100L40 0H61L101 100H78L70 79H30L22 100ZM37 61H63L50 26Z'],
    [313,'M0 0H72V19H21V42H66V61H21V100H0Z'],
    [400,'M0 0H21V100H0Z'],
    [435,'M0 0H84V19H53V100H32V19H0Z']
  ];
  const width=i=>i===0?104*16/9:104;
  function intro(i,t){
    if(t<1.44)return pairs(t);
    if(t<=7.12)return spinCollect(t-1.44);
    // Linger on the complete symbol, then make room for the name.
    const spacing=49, symbol=168, total=symbol+spacing+519;
    const size=width(i)*(i===0?.68:.84)/total;
    const slide=ease(t,7.12,8.29);
    const scale=1+(symbol*size/56-1)*slide;
    const x=32-slide*size*(total-symbol)/2;
    const mark='<g transform="translate('+xy(x,32)+') scale('+fixed(scale)+') translate(-32 -32)">'+still+'</g>';
    if(t<=8.04)return mark;
    const word=letters.map(([dx,d],j)=>{
      const p=ease(t,8.04+.038*j,8.59+.038*j);
      return '<path transform="translate('+fixed(dx-21*(1-p))+' 0)" opacity="'+fixed(p)+'" d="'+d+'"/>';
    }).join('');
    return mark+'<g fill-rule="evenodd" transform="translate('+xy(32+size*(symbol+spacing-total/2),32-50*size)+') scale('+fixed(size)+')">'+word+'</g>';
  }
  // Amount is the horizontal travel of each half in the symbol's coordinates.
  function openMark(amount,x=0,zoom=1){
    if(amount===0 && x===0 && zoom===1)return still;
    const halves=paths.map((_,j)=>part(j,'transform="translate('+fixed([0,4,5].includes(j)?-amount:amount)+' 0)"')).join('');
    return '<g transform="translate('+xy(32+x,32)+') scale('+fixed(zoom)+') translate(-32 -32)">'+halves+'</g>';
  }
  function letter(x,y,s){
    return '<path transform="translate('+xy(32+x,32+y)+') scale('+fixed(s)+') translate(-48 -50)" d="'+letters[0][1]+'"/>';
  }
  let logo=document.querySelector('#grafit-logo');
  let toggle=logo;
  let cover=document.querySelector('#grafit-welcome');
  const lang=document.documentElement.lang;
  const labels=lang==='cs' ? ['Přeskočit úvod','Animace loga'] :
    lang==='ja' ? ['イントロをスキップ','ロゴアニメーション'] : ['Skip intro','Logo animation'];
  if(!logo){
    const link=document.querySelector('.site-header .brand-link');
    const image=link?.querySelector('img');
    if(!image)return;
    const group=document.createElement('div');
    group.className='grafit-brand-group';
    link.before(group);
    logo=document.createElement('div');
    logo.id='grafit-logo';
    image.replaceWith(logo);
    toggle=document.createElement('button');
    toggle.className='grafit-motion-toggle';
    toggle.type='button';
    toggle.textContent='Ⅱ';
    toggle.setAttribute('aria-label',labels[1]);
    toggle.title=labels[1];
    toggle.setAttribute('aria-pressed','true');
    group.append(link,toggle);
  }
  if(!cover){
    cover=document.createElement('button');
    cover.id='grafit-welcome';
    cover.type='button';
    cover.hidden=true;
    const caption=document.createElement('span');
    caption.textContent=labels[0];
    cover.append(caption);
    document.body.prepend(cover);
  }
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ns='http://www.w3.org/2000/svg';
  function makeArt(viewBox){
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox',viewBox);
    svg.setAttribute('fill','currentColor');
    svg.setAttribute('aria-hidden','true');
    return svg;
  }
  const glyph=makeArt('0 0 64 64');
  glyph.innerHTML=still;
  logo.replaceChildren(glyph);
  let timer,frameId,visible=false,enabled=true,opening=false;
  // Only the emblem is repeated next to the existing GRAFIT heading.
  function schedule(){
    cancelAnimationFrame(frameId);
    clearTimeout(timer);
    glyph.innerHTML=still;
    toggle.disabled=reduced.matches;
    if(!enabled || !visible || document.hidden || opening || reduced.matches || document.body.classList.contains('is-presenting'))return;
    timer=setTimeout(()=>{
      const start=performance.now();
      function tick(now){
        if(document.hidden || document.body.classList.contains('is-presenting')){schedule();return}
        const t=(now-start)/1000;
        if(t>=5){schedule();return}
        const u=Math.min(t,5-t);
        const spread=14*(ease(u,.3,1.05)-ease(u,1.45,2.1));
        const offset=(1-ease(u,.67,1.69))*67;
        const scale=1-.31*(ease(u,.3,.92)-ease(u,1.55,2.17));
        const mark=openMark(spread)+(offset>=66?'':letter(0,t<2.5?offset:-offset,.210));
        glyph.innerHTML='<g transform="translate(32 32) scale('+fixed(scale)+') translate(-32 -32)">'+mark+'</g>';
        frameId=requestAnimationFrame(tick);
      }
      frameId=requestAnimationFrame(tick);
    },75000);
  }
  toggle.addEventListener('click',()=>{
    enabled=!enabled;
    toggle.setAttribute('aria-pressed',String(enabled));
    if(toggle!==logo)toggle.textContent=enabled?'Ⅱ':'▶';
    schedule();
  });
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',schedule);
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.75;
    schedule();
  },{threshold:.75});
  observer.observe(logo);
  schedule();

  if(!root.classList.contains('grafit-pending'))return;
  root.classList.remove('grafit-pending');
  if(reduced.matches || location.hash || window.scrollY || document.body.classList.contains('is-presenting'))return;
  opening=true;
  const art=makeArt('-34 -6 132 76');
  cover.append(art);
  const caption=cover.querySelector('span');
  const controller=new AbortController();
  const options={signal:controller.signal};
  const surfaces=[...document.body.children].filter(item=>item!==cover && !item.inert && !['SCRIPT','STYLE','LINK'].includes(item.tagName));
  let raf;
  const fallback=setTimeout(finish,8500);
  function finish(){
    if(controller.signal.aborted)return;
    controller.abort();
    clearTimeout(fallback);
    cancelAnimationFrame(raf);
    cover.hidden=true;
    art.remove();
    surfaces.forEach(item=>item.inert=false);
    root.classList.remove('grafit-playing');
    cover.style.removeProperty('--shade');
    opening=false;
    schedule();
  }
  function position(now){
    const seconds=Math.max(0,now-start)/1000;
    if(seconds>=5.6 || window.scrollY || reduced.matches){finish();return}
    const time=Math.min(9.18,.15+seconds*2.02);
    const progress=ease(seconds,4.55,5.39);
    const target=logo.getBoundingClientRect();
    const w=cover.clientWidth,h=cover.clientHeight;
    // At rest the wordmark is 736 units wide, with the emblem 284 units
    // left of centre. Align the emblem's centre and scale to the hero SVG.
    const unit=width(0)*.68/736;
    const finalSize=target.width*132/(64*3*unit);
    const finalX=target.left+target.width/2-finalSize*(66-284*unit)/132;
    const finalY=target.top+target.height/2-finalSize*38/132;
    const size=Math.min(.82*w,1.05*h,1000);
    const x=(w-size)/2,y=(h-size*76/132)/2;
    art.style.width=size+'px';
    art.style.height=size*76/132+'px';
    art.style.transform='translate3d('+(x+(finalX-x)*progress)+'px,'+
      (y+(finalY-y)*progress)+'px,0) scale('+(1+(finalSize/size-1)*progress)+')';
    if(!art.dataset.settled){
      const s=.72+.28*ease(time,7.12,8.29);
      art.innerHTML='<g transform="translate(32 32) scale('+fixed(s)+') translate(-32 -32)">'+intro(0,time)+'</g>';
      if(time===9.18)art.dataset.settled='true';
    }
    if(seconds>=4.55){
      art.firstElementChild.lastElementChild.style.opacity=1-ease(seconds,4.62,5.18);
      cover.style.setProperty('--shade',1-ease(seconds,5.16,5.59));
    }
    caption.style.opacity=1-ease(seconds,4.35,4.8);
    raf=requestAnimationFrame(position);
  }
  root.classList.add('grafit-playing');
  surfaces.forEach(item=>item.inert=true);
  cover.hidden=false;
  cover.addEventListener('click',finish,options);
  window.addEventListener('keydown',e=>{
    if(['Escape','Enter',' ','Tab','ArrowDown','PageDown'].includes(e.key)){
      if(e.key!=='Tab')e.preventDefault();
      finish();
    }
  },options);
  for(const type of ['pagehide','wheel','touchmove','hashchange']){
    window.addEventListener(type,finish,{...options,passive:true});
  }
  reduced.addEventListener('change',finish,options);
  document.addEventListener('visibilitychange',finish,options);
  const start=performance.now();
  position(start);
})();
