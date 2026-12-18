/* Labelled teaching models; no editor API or remote service is invoked. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const notes = $('notes-panel'), notesToggle = $('notes-toggle');
  const noteData = JSON.parse($('notes-data').textContent);
  const currentPage = () => Math.max(1, Math.min(75, Number(location.hash.match(/^#slide-(\d+)$/)?.[1]) || 1));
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
function render(){try{if($('shift').value===''||$('bias').value==='')throw Error();const v=GrafitWeek09Models.quality(+$('shift').value,+$('bias').value);$('lab-result').textContent='MSE = '+v.mse.toFixed(3)+' · PSNR = '+(Number.isFinite(v.psnr)?v.psnr.toFixed(3):'+∞')+' dB.';$('lab-visual').replaceChildren();for(const [title,values]of [['Původní vzorky',v.original],['Upravené vzorky',v.modified]]){const p=document.createElement('p');p.textContent=title;const g=document.createElement('div');g.className='signal-row';g.setAttribute('role','img');g.setAttribute('aria-label',title+': '+values.join(', '));for(const value of values){const e=document.createElement('span');e.style.background='rgb('+value+','+value+','+value+')';e.style.color=value>130?'#000':'#fff';e.textContent=value;g.append(e);}$('lab-visual').append(p,g);}}catch{$('lab-result').textContent='Posun musí být celé číslo 0–15 a jas celé číslo −100 až 100.';$('lab-visual').replaceChildren();}}for(const id of ['shift','bias'])$(id).addEventListener('input',render);$('lab-reset').addEventListener('click',()=>{$('shift').value='0';$('bias').value='0';render();});
const search=$('overview-search'), normalize=s=>[...s.toLocaleLowerCase('cs-CZ').normalize('NFD')].filter(c=>c.charCodeAt(0)<768||c.charCodeAt(0)>879).join('');function filterContents(){const term=normalize(search.value);let count=0;for(const link of $('overview').querySelectorAll('nav a')){link.hidden=!normalize(link.textContent).includes(term);if(!link.hidden)count++;}$('overview-status').textContent=count+' snímků';}search.addEventListener('input',filterContents);filterContents();


})();
