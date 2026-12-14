(()=>{
 const root=document.getElementById('exposure'),mode=root.querySelector('select'),time=root.querySelector('input');
 const [play,finish]=root.querySelectorAll('button'),c=root.querySelector('canvas').getContext('2d');
 function position(t){
   switch(mode.selectedIndex){
     case 1:return [t*t,0];
     case 2:return [t<.25?2*t:t>.75?2*t-1:.5,0];
     case 3:return [.48+.31*Math.sin(13*t)+.12*Math.cos(23*t),.25*Math.sin(19*t)+.14*Math.sin(34*t)];
     default:return [t,0];
   }
 }
 function draw(){
   const p=+time.value/100;
   root.querySelector('b').textContent=time.value+' %';
   c.clearRect(0,0,1080,188);c.textAlign='center';c.font='600 19px system-ui';c.fillStyle='#203039';
   c.fillText('Poloha bodu po stejných časových krocích',265,25);
   c.fillText('Nasčítaná stopa · při 100 % PSF',815,25);
   c.fillStyle='#edf2f2';c.fillRect(6,40,518,140);c.fillStyle='#11191e';c.fillRect(556,40,518,140);
   function dot(t,r,color){
     const [x,y]=position(t);c.fillStyle=color;c.beginPath();c.arc(55+420*x,110+140*y,r,0,2*Math.PI);c.fill();
   }
   for(let i=0;i<=40;i++)dot(i/40,4,i/40<=p?'#00796c':'#bdcbcb');
   dot(p,8,'#e07711');
   // Bilinear deposition. One full exposure has unit mass in all modes.
   const h=new Float64Array(74*20);
   for(let i=0;i<4000*p;i++){
     const [x,y]=position((i+.5)/4000),X=7+x*60,Y=10+y*20;
     for(let j=Math.floor(Y);j<=Math.floor(Y)+1;j++)for(let k=Math.floor(X);k<=Math.floor(X)+1;k++)
       h[j*74+k]+=(1-Math.abs(X-k))*(1-Math.abs(Y-j))/4000;
   }
   h.forEach((v,i)=>{
     if(!v)return;
     const a=Math.round(255*Math.log1p(300*v)/Math.log(301));
     c.fillStyle='rgb('+a+','+a+','+a+')';c.fillRect(556+(i%74)*7,40+Math.floor(i/74)*7,7,7);
   });
   root.lastElementChild.textContent=[
    'Stejná rychlost: bod tráví v každé vnitřní části úsečky stejný čas.',
    'Stejná dráha, jiná stopa: vlevo se bod pohybuje pomalu, proto je začátek jasnější.',
    'Polovinu expozice se bod nehýbe. Uprostřed se proto soustředí většina světla.',
    'Při chvění se bod vrací na některá místa. Jejich příspěvky se sčítají.'
   ][mode.selectedIndex]+' Jas stopy zobrazujeme logaritmicky.';
 }
 let timer;
 function stop(){clearInterval(timer);timer=null;play.textContent='Přehrát'}
 play.onclick=()=>{
   if(timer)return stop();
   if(+time.value===100)time.value=0;
   draw();play.textContent='Pozastavit';
   timer=setInterval(()=>{time.stepUp();draw();if(+time.value===100)stop()},45);
 };
 finish.onclick=mode.onchange=()=>{stop();time.value=100;draw()};
 time.oninput=()=>{stop();draw()};
 window.addEventListener('hashchange',stop);draw();
})();
