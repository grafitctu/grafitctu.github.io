(()=>{
 const lab=document.getElementById('lostDetail');
 const slider=lab.querySelector('input'),buttons=lab.querySelectorAll('button');
 const rows=lab.querySelectorAll(':scope > div:nth-child(2) > div');
 function strip(row,even,odd){
   row.style.cssText='display:flex;height:clamp(54px,9vh,100px);font-size:clamp(12px,1.15vw,19px)';
   row.innerHTML=Array.from({length:10},(_,i)=>{
     const v=i%2?odd:even;
     return '<span style="display:grid;place-items:center;flex:1;background:rgb('+v+','+v+','+v+');color:'+(v<118?'white':'black')+'">'+v+'</span>';
   }).join('');
 }
 strip(rows[0],0,200);strip(rows[2],100,100);strip(rows[3],100,100);
 function draw(){
   const p=+slider.value;
   lab.querySelector('b').textContent=p+' %';
   strip(rows[1],2*p,200-2*p);
   lab.querySelector('p').textContent=p===50?
     '½ × 0 + ½ × 200 = 100. Oba výstupy jsou stejné. Pro ½ cyklu na pixel je H = 0, takže pruhy z měření neobnovíme ani bez šumu.':
     'Pro ½ cyklu na pixel je |H| = |1 − 2a| = '+(Math.abs(100-2*p)/100).toLocaleString('cs')+'. '+(p>50?'Světlé a tmavé pruhy si vyměnily místa. ':'')+'Průměrný jas zůstává 100, protože H(0) = 1.';
 }
 buttons[0].onclick=()=>{slider.value=0;draw()};
 buttons[1].onclick=()=>{slider.value=50;draw()};
 slider.oninput=draw;draw();
})();
