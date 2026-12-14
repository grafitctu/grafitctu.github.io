for(const trial of document.querySelectorAll('[data-trial]')){
 const image=trial.querySelector('img'),menu=trial.querySelector('select');
 function load(){
   if(trial.closest('section').id===location.hash.slice(1)&&image.getAttribute('src')!==menu.value)image.src=menu.value;
 }
 menu.onchange=load;
 window.addEventListener('hashchange',load);
 load();
 trial.querySelector('button').onclick=image.onclick=async()=>{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await image.requestFullscreen();
 };
 document.addEventListener('fullscreenchange',()=>{
   const full=document.fullscreenElement===image;
   image.style.maxHeight=full?'100vh':'49vh';
   image.style.cursor=full?'zoom-out':'zoom-in';
 });
}
