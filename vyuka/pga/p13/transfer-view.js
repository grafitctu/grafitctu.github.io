window.showMotionAngle=function(canvas,angle,length){
 let wrap=canvas.closest('[data-direction]');
 if(!wrap){
   wrap=document.createElement('div');
   wrap.dataset.direction='';
   wrap.style.cssText='position:relative;margin:.4em auto';
   canvas.before(wrap);
   wrap.append(canvas);
   canvas.style.margin='0';
   wrap.insertAdjacentHTML('beforeend',`
     <svg viewBox="0 0 320 150" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
       <path d="M160 75H283" stroke="#142635" stroke-width="4"/>
       <path d="M160 75H283" stroke="white" stroke-width="2" stroke-dasharray="6 4"/>
       <text x="287" y="81" font-size="18" font-weight="bold" fill="white" stroke="#142635" stroke-width="4" paint-order="stroke">0°</text>
       <path data-arc fill="none" stroke="#053844" stroke-width="5"/>
       <path data-arc fill="none" stroke="#6bfff1" stroke-width="2.5"/>
       <g data-pointer transform="translate(160 75)">
         <path fill="#ffb528" stroke="#18232d" stroke-width="2" stroke-linejoin="round"/>
         <circle r="4.5" fill="#fff" stroke="#18232d" stroke-width="2"/>
       </g>
     </svg>`);
   const label=wrap.parentElement.querySelector('small');
   label.innerHTML='Měření · <label><input type="checkbox" checked> šipka <b></b></label>';
   label.querySelector('input').onchange=ev=>{
     wrap.querySelector('svg').style.display=ev.target.checked?'':'none';
   };
 }
 const rad=angle*Math.PI/180;
 wrap.parentElement.querySelector('small b').textContent=angle+'° · '+length+' px';
 // The PSF spans length - 1 pixel intervals. Leave room for vertical arrows.
 const tip=2*(length-1),base=tip-Math.min(15,tip*.6),half=Math.min(8,tip*.36);
 const arrow=wrap.querySelector('[data-pointer] path');
 const shaft=Math.min(2.8,half*.45);
 arrow.setAttribute('d',tip?`M0 ${-shaft}H${base}V${-half}L${tip} 0 ${base} ${half}V${shaft}H0Z`:'');
 wrap.querySelector('[data-pointer] circle').setAttribute('r',tip?Math.min(4.5,tip*.22):4.5);
 wrap.querySelector('[data-pointer]').setAttribute('transform','translate(160 75) rotate('+angle+')');
 for(const path of wrap.querySelectorAll('[data-arc]'))
   path.setAttribute('d','M187 75 A27 27 0 0 1 '+(160+27*Math.cos(rad))+' '+(75+27*Math.sin(rad)));
};
window.showTransfer=function(e,H,st,spectrum,paint){
 const panels=e.querySelector('[data-panels]');
 if(!e.querySelector('#model')){
   e.firstElementChild.insertAdjacentHTML('beforeend','<label>Přenos |H| <select id="model"><option value="fft">Diskrétní jádro</option><option value="ideal">Ideální sinc</option></select></label><button id="sample74">74° · 17 px</button>');
   panels.lastElementChild.querySelector('small').textContent='Přenos |H|';
   panels.insertAdjacentHTML('afterend','<div style="font-size:.77em"><strong>Řez ve směru pohybu · lineární |H|</strong>　<span style="color:#006a65">━━ Ideální sinc</span>　<span style="color:#ae4500">┄┄ Diskrétní jádro</span><canvas id="cut" width="2000" height="226" style="width:100%;margin:0;height:auto" aria-label="Řez přenosem od −0,5 do 0,5 cyklu na pixel"></canvas><div id="zeros"></div></div>');
   e.querySelector('#sample74').onclick=()=>{
     for(const [k,v] of [['angle',74],['len',17]]){
       const input=e.querySelector('[data-k='+k+']');
       input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));
     }
   };
   for(const c of panels.querySelectorAll('canvas'))c.style.maxHeight='min(21vh,210px)';
   e.querySelector('output').style.fontSize='.73em';
 }
 const model=e.querySelector('#model'),map=panels.lastElementChild.querySelector('canvas');
 const N=Math.sqrt(H.kernel.length),L=st.len-1,a=st.angle*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a);
 function ideal(f){const t=Math.PI*L*f;return t===0?1:Math.abs(Math.sin(t)/t)}
 const signed=i=>i<N/2?i:i-N;
 const taps=[];
 H.kernel.forEach((w,i)=>{
   const x=signed(i%N),y=signed(Math.floor(i/N));
   if(w)taps.push([2*Math.PI*(x*dx+y*dy),w]);
 });
 // The same logarithmic scale, including DC, for both maps.
 function update(){
   const data=H[0];
   const image=new Float64Array(N*N);
   for(let i=0;i<data.length;i++){
     const x=signed(i%N),y=signed(Math.floor(i/N));
     const amp=model.value==='ideal'?ideal((x*dx+y*dy)/N):Math.hypot(data[i],H[1][i]);
     image[(y+N/2)*N+x+N/2]=255*Math.log1p(amp/.025)/Math.log(41);
   }
   paint(map,image,true);
   map.setAttribute('aria-label',model.selectedOptions[0].textContent);
 }
 model.onchange=update;update();
 // Exact DTFT of the symmetric sampled PSF, including off-grid frequencies.
 function discrete(f){
   let sum=0;for(const [k,w] of taps)sum+=w*Math.cos(k*f);
   return Math.abs(sum);
 }
 const ctx=e.querySelector('#cut').getContext('2d');
 ctx.textAlign="left";ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,1000,113);
 const X=f=>490+900*f,Y=m=>83-73*m;
 ctx.font='14px system-ui';ctx.fillStyle='#324954';ctx.strokeStyle='#c9d6d5';
 function line(x,y,u,v){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 for(const m of [0,.5,1]){
   line(40,Y(m),940,Y(m));ctx.fillText(m.toLocaleString('cs'),5,Y(m)+5);
 }
 ctx.textAlign='center';
 for(const f of [-.5,-.25,0,.25,.5]){
   line(X(f),10,X(f),83);ctx.fillText(f.toLocaleString('cs'),X(f),104);
 }
 ctx.fillText('cykly/px',977,104);
 ctx.fillStyle='#006a65';
 for(let n=1;n<=L/2;n++)for(const sign of [-1,1]){
   const x=X(sign*n/L);ctx.beginPath();ctx.arc(x,83,3,0,2*Math.PI);ctx.fill();
 }
 for(const [fn,color,dash] of [[ideal,'#006a65',[]],[discrete,'#bd4800',[6,4]]]){
   ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);ctx.beginPath();
   for(let j=0;j<=900;j++){const f=j/900-.5;ctx.lineTo(X(f),Y(fn(f)))}
   ctx.stroke();
 }
 ctx.setLineDash([]);ctx.lineWidth=1;
 e.querySelector('#zeros').textContent=L?'Dráha mezi krajními středy: L = '+L+' px. Nuly sinc: ±n/L pro n = 1, 2, … Střední pás je dvakrát širší. Rasterizace mění postranní laloky.':'Jeden pixel: žádný pohyb, všechny frekvence projdou beze změny.';
};
