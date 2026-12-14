window.initPointTransfer=(n,transfer,fft)=>{
 const root=document.getElementById('psfLab');
 const type=root.querySelector('select'),[size,angle,log]=root.querySelectorAll('input');
 const [point,blur,spectrum]=root.querySelectorAll('canvas');
 function paint(canvas,width,pixel){
   canvas.width=canvas.height=width;
   const ctx=canvas.getContext('2d'),image=ctx.createImageData(width,width);
   const mid=Math.floor(width/2);
   for(let j=0;j<width;j++)for(let i=0;i<width;i++){
     const off=4*(j*width+i),x=i-mid,y=j-mid;
     const a=((y+n)%n)*n+(x+n)%n;
     image.data.fill(255*pixel(a,x,y),off,off+3);
     image.data[off+3]=255;
   }
   ctx.putImageData(image,0,0);
 }
 paint(point,41,a=>Number(a===0));
 function update(){
   const mode=type.selectedIndex,L=+size.value;
   size.disabled=mode===2;angle.disabled=mode!==0;
   root.querySelector('span').textContent=mode===1?'Průměr':'Délka';
   size.previousElementSibling.textContent=(mode===2?1:L)+' px';
   angle.previousElementSibling.textContent=angle.disabled?'—':angle.value+'°';
   let H;
   if(mode===1){
     const disk=new Float64Array(n*n);
     let count=0;
     for(let i=0;i<n;i++)for(let j=0;j<n;j++){
       if(Math.hypot(Math.min(i,n-i),Math.min(j,n-j))<=L/2){disk[i*n+j]=1;count++}
     }
     const h=disk.map(v=>v/count);
     H=fft(h.slice(),new Float64Array(n*n),false);
     H.kernel=h;
   }else H=transfer(mode===2?1:L,+angle.value);
   const peak=Math.max(...H.kernel);
   paint(blur,41,a=>H.kernel[a]/peak);
   paint(spectrum,n,a=>{
     const v=Math.hypot(H[0][a],H[1][a]);
     return log.checked?Math.log1p(40*v)/Math.log(41):v;
   });
   root.querySelector('p').textContent=peak===1?'Jediný ostrý bod obsahuje všechny frekvence se stejnou amplitudou. Proto je jeho spektrum celé bílé.':
     mode===1?'Kruhová stopa dává přibližně soustředné prstence. Zvětši kotouč: první tmavý prstenec se přiblíží ke středu.':
     'Otoč stopu a sleduj tmavé pásy kolmé ke směru pohybu. Delší stopa přiblíží pásy k sobě. V tmavých místech by dělení přenosem silně zesílilo šum.';
 }
 root.oninput=update;update();
};
