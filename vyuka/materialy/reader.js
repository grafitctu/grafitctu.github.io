'use strict';
(()=>{
 const sections=[...document.querySelectorAll('.content>.lesson')],mode=document.querySelector('#mode'),pager=document.querySelector('.pager'),counter=document.querySelector('#counter');
 const previous=document.querySelector('#previous'),next=document.querySelector('#next');let index=0,presenting=false;
 const measure=document.createElement('canvas').getContext('2d');
 function fitWords(){for(const el of document.querySelectorAll('h1,h2,h3,.content code,.keepword')){el.style.fontSize='';if(!el.getClientRects().length)continue;const style=getComputedStyle(el),block=el.matches('code,.keepword')?el.closest('li,td,p,pre,h2,h3')||el.parentElement:el;const bs=getComputedStyle(block),available=block.getBoundingClientRect().width-parseFloat(bs.paddingLeft)-parseFloat(bs.paddingRight)-8;measure.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;const width=Math.max(0,...el.textContent.split(/\s+/).map(w=>measure.measureText(w).width));if(width>available&&available>0)el.style.fontSize=`${parseFloat(style.fontSize)*available/width*.96}px`;}}
 function render(){sections.forEach((s,i)=>s.hidden=presenting&&i!==index);document.body.classList.toggle('presenting',presenting);mode.textContent=presenting?'Čtení':'Prezentace';mode.setAttribute('aria-pressed',String(presenting));pager.hidden=!presenting;counter.value=`${index+1} / ${sections.length}`;previous.disabled=index===0;next.disabled=index===sections.length-1;fitWords();}
 function move(delta){index=Math.max(0,Math.min(sections.length-1,index+delta));render();if(presenting)sections[index].scrollIntoView({block:'start'});}
 mode.addEventListener('click',()=>{presenting=!presenting;render()});previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Escape'){presenting=false;render()}if(presenting&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});
 document.querySelector('#theme').addEventListener('click',()=>document.body.classList.toggle('light'));
 document.querySelector('#print').addEventListener('click',()=>window.print());
 const toggle=document.querySelector('#notes-toggle'),notes=document.querySelector('#notes'),text=document.querySelector('#notes-text'),status=document.querySelector('#notes-status'),key='grafit-course-notes:'+document.body.dataset.page;
 try{text.value=localStorage.getItem(key)||''}catch{status.value='Úložiště prohlížeče není dostupné.'}
 toggle.addEventListener('click',()=>{notes.hidden=!notes.hidden;toggle.setAttribute('aria-expanded',String(!notes.hidden));if(!notes.hidden)text.focus()});
 text.addEventListener('input',()=>{try{localStorage.setItem(key,text.value);status.value='Uloženo v tomto prohlížeči.'}catch{status.value='Poznámky se nyní nepodařilo uložit.'}});
 document.querySelector('#notes-clear').addEventListener('click',()=>{text.value='';try{localStorage.removeItem(key);status.value='Poznámky k této stránce smazány.'}catch{status.value='Úložiště není dostupné.'}});
 document.querySelector('.content').addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const target=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(!target)return;const i=sections.findIndex(s=>s===target||s.contains(target));if(i>=0){index=i;render();target.scrollIntoView({block:'start'});}});addEventListener('resize',fitWords);addEventListener('beforeprint',()=>document.querySelectorAll('h1,h2,h3,.content code,.keepword').forEach(e=>e.style.fontSize=''));addEventListener('afterprint',fitWords);document.fonts.ready.then(fitWords);render();
})();
