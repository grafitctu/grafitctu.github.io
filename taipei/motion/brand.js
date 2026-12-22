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
  function longLoop(t){
    if(t<=9.58)return intro(0,t);
    if(t>=13.84)return pairs((15-t)*1.44/1.16);
    const unit=width(0)*.68/736;
    const startX=-284*unit;
    const fly=ease(t,9.98,10.97);
    const zoom=3*unit+(1-3*unit)*fly;
    const split=14*(ease(t,10.19,10.88)-ease(t,11.31,11.93)
                    +ease(t,12.41,12.98)-ease(t,13.32,13.84));
    const mark=openMark(split,startX*(1-fly),zoom);
    const tail=t>=10.3?'':letters.slice(1).map(([dx,d],j)=>{
      const a=ease(t,9.58+.036*j,10.14+.036*j);
      return '<path fill-rule="evenodd" transform="translate('+xy(32+unit*(dx-151+55*a),32-unit*50)+') scale('+fixed(unit)+')" opacity="'+fixed(1-a)+'" d="'+d+'"/>';
    }).join('');
    const x=-103*unit*(1-ease(t,9.74,10.65));
    const y=40.5*(ease(t,9.58,10.52)-ease(t,10.65,11.53))-67*ease(t,12.74,13.59);
    const sz=unit+(.210-unit)*ease(t,10.68,11.54);
    return mark+tail+(y<=-66?'':letter(x,y,sz));
  }
  // Start and stop at the fully assembled wordmark, not the empty first frame.
  const link=document.querySelector('.brand');
  const button=document.querySelector('.brand-toggle');
  const film=document.querySelector('.player video');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
  art.setAttribute('viewBox','-34 -6 132 76');
  art.setAttribute('fill','currentColor');
  art.setAttribute('aria-hidden','true');
  art.setAttribute('class','brand-art');
  const rest=9.18, cycle=15000, hold=75000;
  function draw(t,node=art){
    // Leave room for the expanding halves and the moving G in a shallow header.
    const s=.72+.28*(ease(t,7.12,8.29)-ease(t,9.58,10.43));
    node.innerHTML='<g transform="translate(32 32) scale('+fixed(s)+') translate(-32 -32)">'+longLoop(t)+'</g>';
  }
  draw(rest);
  link.setAttribute('aria-label','GRAFIT · FIT CTU IN PRAGUE');
  link.querySelector('.brand-fallback').replaceWith(art);
  let request=0, timer=0, visible=false, enabled=true;
  function stop(){
    clearTimeout(timer);
    cancelAnimationFrame(request);
    draw(rest);
  }
  function allowed(){
    return enabled && visible && !document.hidden && !reduced.matches && (!film || film.paused);
  }
  function play(){
    if(!allowed())return;
    const start=performance.now();
    function tick(now){
      const ms=Math.max(0,now-start);
      if(ms>=cycle || !allowed()){schedule();return}
      draw((rest+ms/1000)%15);
      request=requestAnimationFrame(tick);
    }
    request=requestAnimationFrame(tick);
  }
  function schedule(){
    stop();
    button.hidden=reduced.matches;
    const label=enabled?button.dataset.disable:button.dataset.enable;
    button.title=label;
    button.setAttribute('aria-label',label);
    button.classList.toggle('is-off',!enabled);
    if(allowed())timer=setTimeout(play,hold);
  }
  button.addEventListener('click',()=>{
    enabled=!enabled;
    schedule();
    if(allowed()){clearTimeout(timer);play()}
  });
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',schedule);
  if(film)for(const event of ['play','pause'])film.addEventListener(event,schedule);
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.75;
    schedule();
  },{threshold:.75});
  observer.observe(link);
  schedule();

  // Run the opening section once per tab. The same vector drawing then docks
  // in the header without loading a second logo or a video.
  const root=document.documentElement;
  if(root.classList.contains('intro-pending')){
    root.classList.remove('intro-pending');
    if(!reduced.matches && !location.hash && !window.scrollY){
      const cover=document.querySelector('.welcome');
      const logo=art.cloneNode(false);
      logo.removeAttribute('class');
      cover.append(logo);
      const caption=cover.querySelector('span');
      const controller=new AbortController();
      const options={signal:controller.signal};
      const surfaces=document.querySelectorAll('body > header, body > main, body > footer');
      let raf, startTime;
      const fallback=setTimeout(finish,8500);
      function finish(){
        if(controller.signal.aborted)return;
        controller.abort();
        clearTimeout(fallback);
        cancelAnimationFrame(raf);
        cover.hidden=true;
        logo.remove();
        surfaces.forEach(item=>item.inert=false);
        root.classList.remove('intro-playing');
        root.style.removeProperty('--reveal');
        schedule();
      }
      function position(now){
        if(startTime===undefined)startTime=now;
        const seconds=Math.max(0,now-startTime)/1000;
        if(seconds>=5.6 || window.scrollY || reduced.matches){finish();return}
        const time=Math.min(rest,.15+seconds*2.02);
        const progress=ease(seconds,4.55,5.6);
        const target=art.getBoundingClientRect();
        const width=cover.clientWidth,height=cover.clientHeight;
        const size=Math.min(.82*width,1.05*height,1000);
        const x=(width-size)/2, y=(height-size*76/132)/2;
        logo.style.width=size+'px';
        logo.style.height=(size*76/132)+'px';
        logo.style.transform='translate3d('+(x+(target.left-x)*progress)+'px,'+
          (y+(target.top-y)*progress)+'px,0) scale('+(1+(target.width/size-1)*progress)+')';
        if(seconds<4.52 || !logo.dataset.settled){
          draw(time,logo);
          if(time===rest)logo.dataset.settled="true";
        }
        caption.style.opacity=1-ease(seconds,4.35,4.8);
        if(seconds>=4.55)root.style.setProperty('--reveal',ease(seconds,4.88,5.58));
        raf=requestAnimationFrame(position);
      }
      try{sessionStorage.setItem('taipei-welcome','seen')}catch{}
      root.classList.add('intro-playing');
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
      position(performance.now());
    }
  }
})();
