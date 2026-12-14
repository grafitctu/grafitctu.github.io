window.initGainDemo=(source,N,dft)=>{
 const $=id=>document.getElementById(id);
 const [graph,original,measurement,restored]=$('gainDemo').querySelectorAll('canvas');
 const fmt=x=>x.toLocaleString('cs-CZ',{maximumSignificantDigits:4});
 const gain=$('gain'),ctx=graph.getContext('2d');
 function highPass(values){
   const [re,im]=dft(values.slice(),values.map(()=>0),false);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
     if(Math.hypot(Math.min(i,N-i),Math.min(j,N-j))<N/7)re[j*N+i]=im[j*N+i]=0;
   }
   return dft(re,im,true)[0];
 }
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const detail=highPass(source),base=source.map((v,i)=>v-detail[i]);
 // A fixed band-limited noise sample, orthogonal to the detail and matched in energy.
 let seed=341;
 const raw=highPass(source.map(()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)-.5));
 const power=dot(detail,detail),proj=dot(raw,detail)/power;
 const residual=raw.map((v,i)=>v-proj*detail[i]),scale=Math.sqrt(power/dot(residual,residual));
 const noise=residual.map(v=>v*scale);
 function paint(canvas,values){
   canvas.width=canvas.height=N;
   const c=canvas.getContext('2d'),img=c.createImageData(N,N);
   values.forEach((v,i)=>{img.data.fill(v,i*4,i*4+3);img.data[4*i+3]=255});
   c.putImageData(img,0,0);
 }
 paint(original,source);
 function update(snap=false){
   const h=+$('transfer').value,k=10**$('noiseK').value,den=h*h+k,opt=h/den;
   const max=Math.ceil(2/Math.sqrt(den));
   gain.max=max;gain.step='any';
   if(snap===true)gain.value=opt;
   const g=+gain.value;
   const s=x=>(1-x*h)**2,n=x=>k*x*x,total=x=>s(x)+n(x);
   for(const [id,v] of Object.entries({hv:h,kv:k,gv:g,signalError:s(g),noiseError:n(g),totalError:total(g)}))$(id).textContent=fmt(v);
   $('opt').textContent='Minimum '+fmt(total(opt))+' při G = '+fmt(opt)+'. '+(Math.abs(opt-g)<.00001?'Součet chyb je nejmenší.':g<opt?'Zkus zesílení zvýšit.':'Zkus zesílení snížit.');
   const measured=detail.map((v,i)=>h*v+Math.sqrt(k)*noise[i]);
   paint(measurement,base.map((v,i)=>v+measured[i]));
   paint(restored,base.map((v,i)=>v+g*measured[i]));
   const top=Math.ceil(Math.max(1,total(max))*2)/2;
   const X=x=>50+578*x/max,Y=y=>206-169*y/top;
   ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,660,245);
   ctx.font='15px system-ui';ctx.fillStyle='#213944';
   function line(x,y,a,b){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
   ctx.lineWidth=1;ctx.strokeStyle='#c9d6d7';ctx.textAlign='right';
   for(let j=0;j<=4;j++){
     const y=j*top/4;
     line(50,Y(y),628,Y(y));ctx.fillText(fmt(y),44,Y(y)+5);
   }
   ctx.textAlign='center';
   for(let j=0;j<=5;j++){
     const x=max*j/5;line(X(x),37,X(x),206);ctx.fillText(fmt(x),X(x),227);
   }
   ctx.fillText('G',649,227);
   ctx.textAlign='left';ctx.fillText('Chyba vůči výkonu signálu',50,21);
   ctx.fillText('● minimum',295,21);ctx.fillText('┆ nastavené G = '+fmt(g),420,21);
   const curves=[[s,'#007458'],[n,'#bc4a00'],[total,'#184fbd']];
   for(const [fn,color] of curves){
     ctx.strokeStyle=color;ctx.lineWidth=fn===total?3.5:2.5;
     ctx.beginPath();for(let i=0;i<=580;i++){const x=i*max/580;ctx.lineTo(X(x),Y(fn(x)))}ctx.stroke();
   }
   ctx.lineWidth=2;ctx.strokeStyle='#202e38';ctx.setLineDash([5,4]);line(X(g),35,X(g),207);ctx.setLineDash([]);
   for(const [fn,color] of curves){
     ctx.beginPath();ctx.arc(X(g),Y(fn(g)),4,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
   }
   ctx.beginPath();ctx.arc(X(opt),Y(total(opt)),6,0,2*Math.PI);ctx.strokeStyle='#13243c';ctx.stroke();
 }
 for(const input of [$('transfer'),$('noiseK'),gain])input.oninput=update;
 $('best').onclick=()=>update(true);
 update();
};
