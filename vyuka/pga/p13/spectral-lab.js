window.initSpectralLab=async (N,rgba,dft)=>{
 const roots=[...document.querySelectorAll('[data-spectral]')];if(!roots.length)return;
 const css=document.createElement('link');css.rel='stylesheet';css.href='./spectral-lab.css';document.head.append(css);
 const L=N*N,seq=f=>Array.from({length:L},(_,i)=>f(i)),zero=()=>new Array(L).fill(0),fft=a=>dft(a,zero(),false),gray=a=>seq(i=>.299*a[4*i]+.587*a[4*i+1]+.114*a[4*i+2]);
 const image=new Image();image.src=document.querySelector('[data-lena]').dataset.lena;await image.decode();const temp=document.createElement('canvas');temp.width=temp.height=N;temp.getContext('2d').drawImage(image,0,0,N,N);
 const sources=[['Lena',gray(temp.getContext('2d').getImageData(0,0,N,N).data)],['Kočka',gray(rgba)],['Obdélník',seq(i=>i%N>16&&i%N<44&&Math.floor(i/N)>22&&Math.floor(i/N)<39?220:20)],['Šikmé pruhy',seq(i=>128+95*Math.cos(2*Math.PI*(3*(i%N)+5*Math.floor(i/N))/N+.8))],['Dva body',seq(i=>(i===20*N+18||i===42*N+39)?255:0)]];
 window.initFourierPaint?.(N,sources[0][1],dft);
 const data=sources.map(([name,values])=>{const f=fft(values);
  // Enforce the real-input conjugate symmetry against roundoff, particularly
  // at zero-amplitude and self-conjugate bins before mixing two images.
  for(let i=0;i<L;i++){const j=((N-Math.floor(i/N))%N)*N+(N-i%N)%N;if(i>j)continue;const re=(f[0][i]+f[0][j])/2,im=(f[1][i]-f[1][j])/2;f[0][i]=f[0][j]=re;f[1][i]=im;f[1][j]=-im;}
  const a=seq(i=>Math.hypot(f[0][i],f[1][i])),eps=Math.max(...a)*1e-10,phi=seq(i=>a[i]<=eps?0:Math.atan2(f[1][i],f[0][i]));return{name,values,f,a,phi,p:a.map(v=>v*v)}});
 const options=data.map((s,i)=>`<option value="${i}">${s.name}</option>`).join('');
 const center=i=>((Math.floor(i/N)+N/2)%N)*N+(i%N+N/2)%N;
 function paint(c,a){const g=c.getContext('2d'),im=g.createImageData(N,N);for(let i=0;i<L;i++){im.data[4*i]=im.data[4*i+1]=im.data[4*i+2]=a[i];im.data[4*i+3]=255}g.putImageData(im,0,0)}
 function figure(name,key){return `<figure><figcaption>${name}</figcaption><canvas width="${N}" height="${N}" data-c="${key}" aria-label="${name}"></canvas></figure>`}
 function mag(a,log){const vals=a.map(v=>log?Math.log1p(v):v),max=Math.max(...vals)||1;return seq(i=>255*vals[center(i)]/max)}
 function phase(phi,a){const eps=Math.max(...a)*1e-10;return seq(i=>a[center(i)]<=eps?128:127.5+phi[center(i)]*127.5/Math.PI)}
 window.initGainDemo?.(sources[0][1],N,dft);
 for(const root of roots){const inverse=root.dataset.spectral==='inverse';
 if(!inverse){root.innerHTML=`<div class="sp-controls"><label>Vstupní obrázek <select data-source>${options}</select></label><label>Mapa velikostí <select data-scale><option>Logaritmická · slabé složky viditelné</option><option>Lineární · skutečné poměry</option></select></label></div><div class="sp-grid">${figure('Vstup I[y,x]','input')}${figure('Amplituda A = |F|','amp')}${figure('Fáze φ = arg F','phase')}${figure('Výkon P = |F|²','power')}</div><div class="sp-formula">F = A(cos φ + i sin φ)　·　P = F F* = A²　·　A = √P</div><p class="sp-note">Amplituda určuje sílu složky, fáze její posun. Výkonové spektrum nevzniká přidáním fáze: je to čtverec amplitudy a fázi neuchovává. Nula frekvence je uprostřed. Fáze: černá = −π, šedá = 0, bílá = +π; u nulové amplitudy není fáze určena (zde šedá).</p><output></output>`;
 const update=()=>{const s=data[+root.querySelector('[data-source]').value],log=!root.querySelector('[data-scale]').selectedIndex;paint(root.querySelector('[data-c=input]'),s.values);paint(root.querySelector('[data-c=amp]'),mag(s.a,log));paint(root.querySelector('[data-c=phase]'),phase(s.phi,s.a));paint(root.querySelector('[data-c=power]'),mag(s.p,log));root.querySelector('output').textContent=`${s.name}: 64 × 64; průměr ${ (s.f[0][0]/L).toFixed(2)}. Amplituda a výkon mají každý vlastní zobrazovací měřítko; nejde o stejnou veličinu.`};root.onchange=update;update();root.dataset.ready='true';continue;}
 root.innerHTML=`<div class="sp-controls"><label>Obrázek A <select data-a>${options}</select></label><label>Obrázek B <select data-b>${options}</select></label><label>Pokus <select data-preset><option value="full">Amplituda A + fáze A</option><option value="amplitude">Jen amplituda A; fáze 0</option><option value="phase">Jen fáze A; nenulové amplitudy 1</option><option value="powerphase">√výkonu A + fáze A</option><option value="power">Jen výkon A → √P, fáze 0</option><option value="swap">Amplituda A + fáze B</option><option value="swapback">Amplituda B + fáze A</option><option value="zero">Amplitudy 0</option><option value="autocorr">Inverze samotného P → autokorelace</option></select></label><label>Zobrazení výsledku <select data-display><option value="fixed">Pevný jas 0–255</option><option value="contrast">Zesílit kontrast (min–max)</option></select></label></div><div class="sp-inputs">${figure('Obrázek A','inputa')}${figure('Obrázek B','inputb')}</div><div class="sp-grid">${figure('Použitá amplituda','amp')}${figure('Použitá fáze','phase')}${figure('Výkon obrázku A','power')}${figure('Výsledek inverzní DFT','result')}</div><div class="sp-formula" data-rule></div><p class="sp-note" data-explain></p><output></output>`;
 const $=s=>root.querySelector(s);$('[data-b]').value=1;
 function update(){const a=data[+$('[data-a]').value],b=data[+$('[data-b]').value],mode=$('[data-preset]').value;let amp=a.a.slice(),phi=a.phi.slice(),rule='F̃ = Aₐ exp(iφₐ)',explain='Zachováme oba údaje. Inverze vrací původní šedotónový obrázek A.';
 if(mode==='amplitude'||mode==='power'){phi.fill(0);rule=mode==='power'?'F̃ = √Pₐ exp(i·0)':'F̃ = Aₐ exp(i·0)';explain='Neznámou fázi nahrazujeme nulou. Kosiny se zarovnají v počátku, rozložení obrazu se změní. √výkonu a původní amplituda dávají tentýž výsledek.'}
 if(mode==='phase'){amp=amp.map((v,i)=>i&&v>Math.max(...a.a)*1e-10?1:0);rule='F̃ = exp(iφₐ) pro nenulové frekvence; DC = 0';explain='Neznámé nenulové amplitudy nahrazujeme 1, nulové koeficienty a průměr necháváme 0. Polohy hran mohou zůstat patrné; jas a kontrast nejsou původní. Pro čitelnost je vhodné zesílit kontrast.'}
 if(mode==='powerphase'){amp=a.p.map(Math.sqrt);rule='F̃ = √Pₐ exp(iφₐ)';explain='Výkon spolu s původní fází stačí: odmocnina výkonu vrátí amplitudu, a proto dostaneme přesnou rekonstrukci A.'}
 if(mode==='swap'){phi=b.phi;rule='F̃ = Aₐ exp(iφᵦ)';explain='Síla frekvencí pochází z A, fáze z B. Sleduj, které uspořádání převládne. Fáze nulových koeficientů B není určena; zde ji nahrazujeme 0.'}
 if(mode==='swapback'){amp=b.a;rule='F̃ = Aᵦ exp(iφₐ)';explain='Opačná výměna: síla frekvencí B a fáze A. Toto není prostý průměr obou obrázků.'}
 if(mode==='zero'){amp.fill(0);rule='F̃ = 0';explain='Nulové amplitudy dají černý obraz. Vynechat amplitudu tedy není totéž jako dosadit místo ní jedničku.'}
 if(mode==='autocorr'){amp=a.p;phi=zero();rule='IDFT(Pₐ) = kruhová autokorelace obrázku A';explain='Výkon nepoužíváme jako amplitudu původního obrazu! Jeho přímá inverze dává součet součinů obrazu se všemi jeho kruhovými posuny. Zde je nulový posun v levém horním rohu; pro čitelnost zesilujeme kontrast.'}
 const r=amp.map((v,i)=>v*Math.cos(phi[i])),im=amp.map((v,i)=>v*Math.sin(phi[i])),out=dft(r,im,true),min=Math.min(...out[0]),max=Math.max(...out[0]),boost=$('[data-display]').value==='contrast',display=boost?out[0].map(v=>max>min?(v-min)*255/(max-min):0):out[0];
 paint($('[data-c=inputa]'),a.values);paint($('[data-c=inputb]'),b.values);paint($('[data-c=amp]'),mag(amp,true));paint($('[data-c=phase]'),phase(phi,amp));paint($('[data-c=power]'),mag(a.p,true));paint($('[data-c=result]'),display);
 const formula=root.parentElement.querySelector('template[data-equation="'+mode+'"]');
 if(formula)$('[data-rule]').replaceChildren(formula.content.cloneNode(true));
 else $('[data-rule]').textContent=rule;
 $('[data-explain]').textContent=explain;
 const rmse=Math.sqrt(out[0].reduce((s,v,i)=>s+(v-a.values[i])**2,0)/L);root.dataset.rmse=rmse;root.dataset.imag=Math.max(...out[1].map(Math.abs));
 $('output').textContent=`Rozsah před zobrazením: ${min.toFixed(3)} až ${max.toFixed(3)}. ${boost?'Kontrast výsledku přepočten na 0–255; jas nelze přímo srovnávat.':'Pevná stupnice, hodnoty mimo 0–255 se při zobrazení ořezávají.'} RMSE vůči A před zobrazením: ${rmse.toFixed(4)}.`;
 }
 $('[data-preset]').onchange=()=>{$('[data-display]').value=['phase','autocorr'].includes($('[data-preset]').value)?'contrast':'fixed';update()};root.addEventListener('change',e=>{if(!e.target.matches('[data-preset]'))update()});update();root.dataset.ready='true';
 }
};
