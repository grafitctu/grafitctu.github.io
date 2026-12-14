(()=>{
 const root=document.querySelector('#videoBasis'),sliders=[...root.querySelectorAll('input')];
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),play=root.querySelector('button');
 const tile=document.createElement('canvas');tile.width=tile.height=64;
 const g=tile.getContext('2d'),buf=g.createImageData(64,64);
 const teal='#00796c',orange='#c45109';
 const controls=document.createElement('div');
 controls.style.cssText='display:flex;align-items:center;gap:.7em;flex-wrap:wrap;font-size:.81em';
 controls.innerHTML='<label>Pohled <select><option>Voxely · odkrytý řez</option><option>Voxely · jas ≥ 190</option><option>Samotný snímek v objemu</option></select></label><button>Výchozí pohled</button><span>Otáčej tažením vlevo. Tyrkysová rovina označuje čas t.</span>';
 canvas.before(controls);
 const mode=controls.querySelector('select');
 let yaw=.62,pitch=.38,time=0;
 const lut=new Uint8ClampedArray(64);
 let u,v,w;
 const intensity=(x,y,t)=>lut[(u*x+v*y+w*t)&63];
 function text(s,x,y,color='#203039'){
   ctx.fillStyle=color;ctx.fillText(s,x,y);
 }
 function plane(frame){
   for(let j=0;j<64;j++)for(let i=0;i<64;i++){
     const k=(j*64+i)*4;
     buf.data[k]=buf.data[k+1]=buf.data[k+2]=frame?intensity(i,j,time):intensity(i,32,j);
     buf.data[k+3]=255;
   }
   g.putImageData(buf,0,0);
 }
 const raster=ctx.createImageData(360,280);
 function volume(){
   const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
   // Orthographic camera: screen right, down and viewing direction.
   const dx=-b*c||1e-12,dy=d||1e-12,dz=a*c||1e-12;
   const sx=Math.sign(dx),sy=Math.sign(dy),sz=Math.sign(dz);
   const ix=1/dx,iy=1/dy,iz=1/dz;
   const band=mode.selectedIndex===1,slice=mode.selectedIndex===2;
   const low=band?0:slice||dz>0?time:0,high=band?64:slice||dz<0?time+1:64;
   const scale=2.28,raw=raster.data;
   raw.fill(255);
   for(let j=0;j<280;j++)for(let i=0;i<360;i++){
     const h=(i+.5-180)/scale,k=(j+.5-140)/scale;
     const x=32+a*h+b*d*k,y=32+c*k,z=32+b*h-a*d*k;
     const tx=((dx>0?0:64)-x)*ix,ty=((dy>0?0:64)-y)*iy,tz=((dz>0?low:high)-z)*iz;
     const start=Math.max(tx,ty,tz);
     if(start>=Math.min(tx+64*Math.abs(ix),ty+64*Math.abs(iy),tz+(high-low)*Math.abs(iz)))continue;
     let X=Math.floor(x+(start+1e-7)*dx),Y=Math.floor(y+(start+1e-7)*dy),Z=Math.floor(z+(start+1e-7)*dz);
     let face=start===tz?2:start===ty?1:0;
     // Traverse actual unit voxels in depth order, skipping dim samples only in threshold mode.
     while(X>=0&&X<64&&Y>=0&&Y<64&&Z>=low&&Z<high){
       const value=intensity(X,Y,Z);
       if(!band||value>=190){
         const off=4*(j*360+i),gray=value*(face===2?1:face===1?.79:.61);
         raw[off]=gray;raw[off+1]=gray;raw[off+2]=gray;
         if(band&&Z===time){raw[off]=0;raw[off+1]=169;raw[off+2]=152}
         break;
       }
       const nx=(X+(sx>0)-x)*ix,ny=(Y+(sy>0)-y)*iy,nz=(Z+(sz>0)-z)*iz;
       if(nx<=ny&&nx<=nz){X+=sx;face=0}
       else if(ny<=nz){Y+=sy;face=1}
       else{Z+=sz;face=2}
     }
   }
   ctx.putImageData(raster,0,40);
   const point=(x,y,z)=>[180+scale*(a*(x-32)+b*(z-32)),180+scale*(b*d*(x-32)+c*(y-32)-a*d*(z-32))];
   function outline(z){
     ctx.beginPath();
     for(const [x,y] of [[0,0],[64,0],[64,64],[0,64]])ctx.lineTo(...point(x,y,z));
     ctx.closePath();ctx.stroke();
   }
   ctx.save();ctx.strokeStyle='#304d5b88';ctx.lineWidth=1;ctx.setLineDash([4,4]);
   outline(0);outline(64);
   for(const x of [0,64])for(const y of [0,64]){
     ctx.beginPath();ctx.moveTo(...point(x,y,0));ctx.lineTo(...point(x,y,64));ctx.stroke();
   }
   ctx.setLineDash([]);ctx.strokeStyle=teal;ctx.lineWidth=3;outline(band?time+.5:dz>0?time:time+1);
   ctx.font='bold 16px system-ui';ctx.lineWidth=2;
   for(const [label,x,y,col] of [['x',a,b*d,'#90382b'],['y',0,c,'#41589e'],['t',b,-a*d,teal]]){
     ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(41,267);ctx.lineTo(41+27*x,267+27*y);ctx.stroke();
     text(label,41+40*x,272+40*y,col);
   }
   ctx.restore();
 }
 function draw(){
   const values=sliders.map(el=>{el.previousElementSibling.textContent=el.value;return +el.value});
   [u,v,w,,time]=values;
   for(let i=0;i<64;i++)lut[i]=128+95*Math.cos(2*Math.PI*(i/64+values[3]/360));
   ctx.clearRect(0,0,1120,320);
   ctx.font='600 19px system-ui';ctx.textAlign='center';
   text('Objem 64 × 64 × 64',180,25);text('Snímek t = '+time,560,25);text('Řez x, t při y = 32',940,25);
   volume();
   ctx.imageSmoothingEnabled=false;
   plane(true);ctx.drawImage(tile,440,48,240,240);
   ctx.strokeStyle=teal;ctx.lineWidth=3;ctx.strokeRect(438,46,244,244);
   plane(false);ctx.drawImage(tile,820,48,240,240);
   for(const [x,j,color] of [[440,32,orange],[820,time,teal]]){
     const y=48+240*(j+.5)/64;
     ctx.fillStyle=color;
     for(const side of [x-13,x+240])ctx.fillRect(side,y-2,13,4);
     ctx.strokeStyle=color;ctx.lineWidth=1;ctx.strokeRect(x,y-2,240,4);
   }
   text('y = 32',737,175,orange);text('t ↓',786,171,teal);
   text('x →',560,313);text('x →',940,313);
   const gcd=(a,b)=>b?gcd(b,a%b):a;
   root.lastElementChild.textContent=!w?'w = 0: všechny snímky jsou stejné. V časovém řezu se řádky opakují.':
    'Posun fáze: '+(360*w/64).toLocaleString('cs')+'° za snímek. Fáze se zopakuje po '+64/gcd(64,Math.abs(w))+' snímcích. '+(!u&&!v?'Mění se jen jas.':'Změň znaménko w a sleduj směr pohybu.');
 }
 let drag=null;
 function inView(e){
   const r=canvas.getBoundingClientRect(),s=Math.min(r.width/1120,r.height/320);
   const x=(e.clientX-r.left-r.width/2)/s+560;
   return x>=0&&x<360;
 }
 canvas.style.touchAction='none';
 canvas.onpointerdown=e=>{
   if(!inView(e))return;
   canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];
 };
 canvas.onpointermove=e=>{
   canvas.style.cursor=drag?'grabbing':inView(e)?'grab':'';
   if(!drag)return;
   yaw=drag[2]+(e.clientX-drag[0])*.012;
   pitch=Math.max(-1.5,Math.min(1.5,drag[3]-(e.clientY-drag[1])*.012));
   volume();
 };
 canvas.onlostpointercapture=()=>drag=null;
 controls.querySelector('button').onclick=()=>{yaw=.62;pitch=.38;volume()};
 mode.onchange=volume;
 let timer;
 function stop(){clearInterval(timer);timer=null;play.textContent='Přehrát'}
 play.onclick=()=>{
   if(timer)return stop();
   play.textContent='Pozastavit';
   timer=setInterval(()=>{sliders[4].value=(+sliders[4].value+1)%64;draw()},80);
 };
 sliders.forEach((s,i)=>s.oninput=()=>{if(i===4)stop();draw()});
 window.addEventListener('hashchange',stop);document.addEventListener('visibilitychange',stop);
 draw();
})();
