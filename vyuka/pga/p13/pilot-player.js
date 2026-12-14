(()=>{
 const root=document.querySelector('#pilotLab'),menu=root.querySelector('select');
 const results=root.querySelector('.note'),question=root.querySelector('p');
 const [play,pause,b,c,show]=root.querySelectorAll('button'),videos=[...root.querySelectorAll('video')];
 const data=JSON.parse(document.querySelector('#pilotScores').textContent);
 const featured=new Map([
 [7,['Rákosí u vody','Rozhodl směr stébel, barva, nebo pohyb?','Všech deset lidí i všechny tři výpočty zvolily B.']],
 [21,['Větve, potok a vodopád','Podívej se nejprve na rozložení hran, pak na rychlost pohybu.','Všech sedm lidí zvolilo B. HAT-SIM upřednostnil C, zatímco AI s pěti snímky vybrala B.']],
 [19,['Strom ve větru','Co má koruna stromu společného s hladinou a co s rotující spirálou?','Šest ze sedmi lidí a HAT-SIM zvolili B. Obě varianty AI zvolily C.']],
 [36,['Květy, vlajky a vlny','Je důležitější podobnost barvy, nebo společný pohyb celé plochy?','Jediný obrácený hlas by změnil většinu. Rozdíl vzdáleností je také malý, není to ale pravděpodobnost.']],
 [40,['Tulipány a doprava','Jaký typ pohybu očekáváš v záběru tulipánů?','Šest lidí i obě varianty AI zvolili B. HAT-SIM dal přednost dopravě.']],
 [12,['Spirála mezi větvemi','Sleduj zvlášť pozadí a pohyb v popředí.','Všichni tři hodnotitelé vybrali C, všechny modelové volby B. Tři hlasy jsou ale malý vzorek.']]
 ]);
 for(const i of new Set([...featured.keys(),...data.keys()])){
   const r=data[i];menu.add(new Option((featured.get(i)?.[0]||r[0])+' · '+(r[4]+r[5])+' hlasů',i));
 }
 const stop=()=>videos.forEach(v=>v.pause());
 function start(){
   for(const v of videos){v.currentTime=0;v.play().catch(e=>{if(e.name!=='AbortError')console.warn(e)})}
 }
 function load(){
   const i=+menu.value,r=data[i];
   stop();results.hidden=true;show.hidden=false;
   question.textContent=featured.get(i)?.[1]||'Který klip se více podobá A? Zvaž vzhled i pohyb.';
   videos.forEach((v,j)=>{
     v.src='pilot-'+r[j+1]+'.mp4';v.parentElement.querySelector('small').textContent=r[j+1];
   });
 }
 function reveal(choice){
   const i=+menu.value,r=data[i],label=v=>v==='undecided'?'bez volby':v;
   const f=n=>n.toFixed(3).replace('.',',');
   results.innerHTML=(choice?'Tvoje volba: '+choice+' · ':'')+'<b>Lidé: B '+r[4]+' : '+r[5]+' C</b>　 HAT-SIM: <b>'+r[8]+'</b>　 Claude (1 snímek): '+label(r[9])+'　 (5 snímků): '+label(r[10])+
    '<br>D(A,B) = '+f(r[11])+' · D(A,C) = '+f(r[12])+' · Menší vzdálenost znamená větší podobnost.<br>'+
    (featured.get(i)?.[2]||'HAT-SIM '+(r[7]===r[8]?'souhlasí':'nesouhlasí')+' s většinou lidí. Trojice '+r[0]+'.');
   results.hidden=false;show.hidden=true;
   window.dispatchEvent(new Event('resize'));
 }
 play.onclick=start;pause.onclick=stop;menu.onchange=load;
 b.onclick=()=>reveal('B');c.onclick=()=>reveal('C');show.onclick=()=>reveal('');
 function enter(){if(root.closest('section').id===location.hash.slice(1))load();else stop()}
 window.addEventListener('hashchange',enter);enter();
})();
