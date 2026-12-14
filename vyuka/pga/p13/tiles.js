(()=>{
const $=id=>document.getElementById(id);
function panel(group,title,n){
 const box=document.createElement('div'),c=document.createElement('canvas');
 box.innerHTML='<strong>'+title+'</strong>';
 c.width=c.height=n;c.setAttribute('aria-label',title);
 c.style.cssText='max-width:100%;width:min(37vh,100%);height:auto;image-rendering:pixelated';
 box.append(c);$(group).append(box);return c;
}
const boards=['Lokální cena','DP · cena g','A* · odhad g + h'].map(t=>panel('boards',t,420));
const orig='4491999419914494914199114194919941914914919941414'.slice(0,49).split('').map(Number);
let cost=orig.slice(),runs;
function search(astar){
 const g=cost.map(()=>Infinity),prev=cost.map(()=>-1),closed=new Set(),steps=[];
 const h=Array(7).fill(0);
 if(astar)for(let y=5;y>=0;y--)h[y]=h[y+1]+Math.min(...cost.slice(7*y+7,7*y+14));
 const f=i=>g[i]+h[Math.floor(i/7)];
 for(let i=0;i<7;i++)g[i]=cost[i];
 let best=-1;
 function record(){
   const path=[];for(let i=best;i>=0;i=prev[i])path.push(i);
   steps.push({d:g.map((_,i)=>f(i)),closed:new Set(closed),path,total:g[best]});
 }
 record();
 while(closed.size<49){
   const open=cost.map((_,i)=>i).filter(i=>!closed.has(i)&&isFinite(g[i]));
   if(astar)open.sort((i,j)=>f(i)-f(j)||j-i);
   best=open[0];closed.add(best);
   if(best<42)for(let j=best+6;j<=best+8;j++){
     if(Math.abs(j%7-best%7)<=1&&g[j]>g[best]+cost[j]){g[j]=g[best]+cost[j];prev[j]=best}
   }
   if(!astar&&closed.size===49)best=g.indexOf(Math.min(...g.slice(42)),42);
   record();if(astar&&best>=42)break;
 }
 return steps;
}
const coords=i=>{const a=[i%7,Math.floor(i/7)];return $('turnCut').checked?a.reverse():a};
function show(){
 const step=+$('cutTime').value;
 boards.forEach((c,k)=>{
   const ctx=c.getContext('2d'),run=runs[k-1],s=run?.[Math.min(step,run.length-1)];
   ctx.clearRect(0,0,420,420);ctx.textAlign='center';ctx.font='bold 27px system-ui';
   cost.forEach((v,i)=>{
     const [x,y]=coords(i);
     ctx.fillStyle=!k?({1:'#c3eedf',4:'#f4debd',9:'#edb6aa'})[v]:s.closed.has(i)?'#a9ded5':isFinite(s.d[i])?'#ffe9a6':'#eef1f1';
     ctx.fillRect(x*60+1,y*60+1,58,58);ctx.fillStyle='#153747';
     ctx.fillText(!k?v:isFinite(s.d[i])?s.d[i]:'·',x*60+30,y*60+40);
   });
   if(k){
     ctx.beginPath();ctx.strokeStyle='#cc5105';ctx.lineWidth=5;
     s.path.forEach(i=>{const [x,y]=coords(i);ctx.lineTo(x*60+9,y*60+9)});ctx.stroke();
   }
 });
 $('cutInfo').textContent=runs.map((r,j)=>{
   const s=r[Math.min(step,r.length-1)];
   return (j?'A*':'DP')+': '+s.closed.size+' / 49 polí'+(s===r.at(-1)?', minimum '+s.total:'');
 }).join('　·　')+'　Směr: '+($('turnCut').checked?'zleva doprava':'shora dolů');
}
function solve(t){runs=[search(false),search(true)];$('cutTime').max=49;$('cutTime').value=t;show()}
boards[0].style.cursor='pointer';
boards[0].onclick=ev=>{
 const r=boards[0].getBoundingClientRect(),x=Math.floor(7*(ev.clientX-r.left)/r.width),y=Math.floor(7*(ev.clientY-r.top)/r.height);
 const i=$('turnCut').checked?x*7+y:y*7+x;
 cost[i]=({1:4,4:9,9:1})[cost[i]];solve(49);
};
$('cutTime').oninput=$('turnCut').onchange=show;
$('stepCut').onclick=()=>{$('cutTime').stepUp();show()};
$('backCut').onclick=()=>{$('cutTime').stepDown();show()};
$('endCut').onclick=()=>{$('cutTime').value=49;show()};
$('resetCut').onclick=()=>{cost=orig.slice();solve(0)};
solve(6);
const N=74,margin=10,views=['Zdroj a překryvy','Prosté opakování','Po obou řezech'].map(t=>panel('swatches',t,300));
let pixels,peaks;
function peak(horizontal){
 let max=-1,freq=2;
 for(let f=2;f<=N/2;f++){
   let power=0;
   for(let y=0;y<N;y++){
     let re=0,im=0;
     for(let x=0;x<N;x++){
       const v=horizontal?pixels[y][x]:pixels[x][y],z=.299*v[0]+.587*v[1]+.114*v[2],a=2*Math.PI*f*x/N;
       re+=z*Math.cos(a);im+=z*Math.sin(a);
     }
     power+=re*re+im*im;
   }
   if(power>max){max=power;freq=f}
 }
 return freq;
}
const transpose=m=>m[0].map((_,x)=>m.map(row=>row[x]));
function join(rows,w){
 const sums=[],parents=[];
 rows.forEach((row,y)=>{
   parents[y]=[];
   sums[y]=row.slice(0,margin).map((p,x)=>{
     const err=p.reduce((s,v,c)=>s+(v-row[x+w][c])**2,0);
     if(!y)return err;
     const last=sums[y-1],indices=[x,x-1,x+1].filter(i=>i>=0&&i<margin);
     const best=indices.reduce((a,b)=>last[b]<last[a]?b:a);
     parents[y][x]=best;return err+last[best];
   });
 });
 const end=sums.at(-1),cut=[end.indexOf(Math.min(...end))];
 for(let y=rows.length-1;y>0;y--)cut.unshift(parents[y][cut[0]]);
 return {cut,data:rows.map((r,y)=>r.slice(0,w).map((p,x)=>x<cut[y]?r[x+w]:p))};
}
function render(){
 if(!pixels)return;
 const w=+$('tileW').value,h=+$('tileH').value;
 $('tw').textContent=w+' px';$('th').textContent=h+' px';
 const v=join(pixels,w),u=join(transpose(v.data),h),final=transpose(u.data);
 views.forEach((c,k)=>{
   const ctx=c.getContext('2d'),n=k?150:N;c.width=c.height=n;
   const buf=ctx.createImageData(n,n);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const i=x%w,j=y%h,srcY=j<u.cut[i]?j+h:j;
     let color=k===0?pixels[y][x]:k===1?pixels[j][i]:final[j][i];
     if($('marks').checked){
       if(!k){
         if(x===v.cut[y]||x===v.cut[y]+w)color=[0,255,220];
         if(x<w&&(y===u.cut[x]||y===u.cut[x]+h))color=[255,164,18];
       }else{
         if(i===(k===1?0:v.cut[srcY]))color=[0,255,220];
         if(j===(k===1?0:u.cut[i]))color=[255,164,18];
       }
     }
     buf.data.set([...color,255],4*(y*n+x));
   }
   ctx.putImageData(buf,0,0);
 });
 $('tileInfo').textContent='Periody z FT: '+peaks.map(f=>N+' / '+f+' ≈ '+(N/f).toFixed(1).replace('.',',')+' px').join(' a ')+'. Návrh použije celé násobky poblíž 48 px. Vypni řezy a porovnej opakování.';
}
const sources=JSON.parse($('tileSources').textContent);
function load(){
 const img=new Image();
 img.onload=()=>{
   if(img.src!==sources[$('fabric').value])return;
   const ctx=views[0].getContext('2d');ctx.drawImage(img,2,2,N,N,0,0,N,N);
   const a=ctx.getImageData(0,0,N,N).data;
   pixels=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>Array.from(a.slice((y*N+x)*4,(y*N+x)*4+3))));
   peaks=[peak(true),peak(false)];render();
 };
 img.src=sources[$('fabric').value];
}
$('fabric').onchange=load;
$('periods').onclick=()=>{
 if(!peaks)return;
 ['tileW','tileH'].forEach((key,i)=>{
   const p=N/peaks[i];$(key).value=Math.round(p*Math.min(Math.floor(64/p),Math.round(48/p)));
 });render();
};
$('tileW').oninput=$('tileH').oninput=$('marks').onchange=render;
load();
})();
