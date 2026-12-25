/* Labelled teaching models; no editor API or remote service is invoked. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const notes = $('notes-panel'), notesToggle = $('notes-toggle');
  const noteData = JSON.parse($('notes-data').textContent);
  const currentPage = () => Math.max(1, Math.min(50, Number(location.hash.match(/^#slide-(\d+)$/)?.[1]) || 1));
  function updateNotes() {
    const n = noteData[currentPage()];
    $('notes-title').textContent = n.title;
    $('notes-comment').textContent = n.comment;
    $('notes-original').textContent = n.original;
  }
  const launchers = new Map();
  for (const dialog of document.querySelectorAll('dialog')) {
    for (const method of ['show', 'showModal']) {
      const original = dialog[method].bind(dialog);
      dialog[method] = () => { launchers.set(dialog, document.activeElement); original(); };
    }
    dialog.addEventListener('close', () => {
      if (dialog === notes) notesToggle.setAttribute('aria-expanded', 'false');
      const trigger = launchers.get(dialog);
      if (trigger && trigger !== document.body && trigger.isConnected && !trigger.closest('[hidden]')) trigger.focus();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab' || !dialog.matches(':modal')) return;
      const elements = [...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],summary,[tabindex="0"]')].filter(e => e.getClientRects().length);
      const first = elements[0], last = elements.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    });
  }
  function toggleNotes() {
    if (notes.open) { notes.close(); return; }
    updateNotes();
    const modal = matchMedia('(max-width:760px)').matches;
    notes.setAttribute('aria-modal', String(modal));
    modal ? notes.showModal() : notes.show();
    notesToggle.setAttribute('aria-expanded', 'true');
  }
  notesToggle.addEventListener('click', toggleNotes);
  new MutationObserver(updateNotes).observe($('counter'), {subtree:true,childList:true,characterData:true});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && notes.open && !notes.matches(':modal') && !document.querySelector('dialog:modal')) { notes.close(); return; }
    if (event.ctrlKey || event.altKey || event.metaKey || document.querySelector('dialog:modal') || event.target.closest('input,textarea,select,[contenteditable]')) return;
    if (event.key.toLowerCase() === 'n') { event.preventDefault(); toggleNotes(); }
  });
  matchMedia('(max-width:760px)').addEventListener('change', () => { if (notes.open) notes.close(); });

  const lab=$('lab-dialog');$('lab-toggle').addEventListener('click',()=>{lab.showModal();render();});lab.querySelector('.close').addEventListener('click',()=>lab.close());
function render(){try{if(['rows','cols','rank'].some(id=>$(id).value===''))throw Error();$('rank').max=String(Math.min(+$('rows').value,+$('cols').value));const v=GrafitWeek10Models.lora(+$('rows').value,+$('cols').value,+$('rank').value,+$('precision').value);$('lab-result').textContent='Plné doladění: '+v.full.toLocaleString('cs-CZ')+' parametrů. LoRA: '+v.adapter.toLocaleString('cs-CZ')+' ('+v.percent.toFixed(3)+' %). Adaptér: '+v.adapterBytes.toLocaleString('cs-CZ')+' B. Zmrazený základ: '+v.baseBytes.toLocaleString('cs-CZ')+' B. Celkem váhy: '+v.totalBytes.toLocaleString('cs-CZ')+' B.'+(v.adapter>=v.full?' Při této hodnosti už adaptér nešetří počet trénovatelných parametrů.':'');$('lab-visual').replaceChildren();for(const [label,value]of [['Plná matice',v.full],['Adaptér LoRA',v.adapter]]){const p=document.createElement('p'),bar=document.createElement('div');p.textContent=label+': '+value;bar.className='budget-bar';bar.style.width=(100*value/Math.max(v.full,v.adapter))+'%';bar.style.minHeight='24px';bar.style.background='var(--accent)';$('lab-visual').append(p,bar);}}catch{$('lab-result').textContent='Zadejte celá d,k16–4096 a r1 až min(d,k).';$('lab-visual').replaceChildren();}}for(const id of ['rows','cols','rank','precision'])$(id).addEventListener('input',render);$('lab-reset').addEventListener('click',()=>{$('rows').value=$('cols').value='512';$('rank').value='8';$('precision').value='16';render();});
const search=$('overview-search'), normalize=s=>[...s.toLocaleLowerCase('cs-CZ').normalize('NFD')].filter(c=>c.charCodeAt(0)<768||c.charCodeAt(0)>879).join('');function filterContents(){const term=normalize(search.value);let count=0;for(const link of $('overview').querySelectorAll('nav a')){link.hidden=!normalize(link.textContent).includes(term);if(!link.hidden)count++;}$('overview-status').textContent=count+' snímků';}search.addEventListener('input',filterContents);filterContents();



})();
