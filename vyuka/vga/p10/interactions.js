/* Labelled teaching models; no editor API or remote service is invoked. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const notes = $('notes-panel'), notesToggle = $('notes-toggle');
  const noteData = JSON.parse($('notes-data').textContent);
  const currentPage = () => Math.max(1, Math.min(38, Number(location.hash.match(/^#slide-(\d+)$/)?.[1]) || 1));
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
function render(){try{if($('players').value==='')throw Error();const v=GrafitWeek10Models.network($('topology').value,+$('players').value);$('lab-result').textContent=v.players+' hráči · '+v.connections+' neorientovaných spojení.';const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 500 420');svg.setAttribute('role','img');svg.setAttribute('aria-label','Síť '+v.players+' hráčů, '+v.connections+' spojení. Server označen S nebo hráč1.');for(const [a,b]of v.edges){const l=document.createElementNS(ns,'line');for(const [k,val]of Object.entries({x1:v.nodes[a].x,y1:v.nodes[a].y,x2:v.nodes[b].x,y2:v.nodes[b].y,stroke:'currentColor'}))l.setAttribute(k,val);svg.append(l);}for(const n of v.nodes){const g=document.createElementNS(ns,'g'),e=document.createElementNS(ns,'circle'),t=document.createElementNS(ns,'text');e.setAttribute('cx',n.x);e.setAttribute('cy',n.y);e.setAttribute('r',18);e.setAttribute('fill',n.label==='S'?'#dca488':'#a0d5bd');e.setAttribute('stroke','#203039');t.setAttribute('x',n.x);t.setAttribute('y',n.y+5);t.setAttribute('text-anchor','middle');t.setAttribute('fill','#203039');t.textContent=n.label;g.append(e,t);svg.append(g);}$('lab-visual').replaceChildren(svg);}catch{$('lab-result').textContent='Zadejte celé číslo2 až16.';$('lab-visual').replaceChildren();}}for(const id of ['players','topology'])$(id).addEventListener('input',render);$('lab-reset').addEventListener('click',()=>{$('players').value='4';$('topology').value='mesh';render();});
const search=$('overview-search'), normalize=s=>[...s.toLocaleLowerCase('cs-CZ').normalize('NFD')].filter(c=>c.charCodeAt(0)<768||c.charCodeAt(0)>879).join('');function filterContents(){const term=normalize(search.value);let count=0;for(const link of $('overview').querySelectorAll('nav a')){link.hidden=!normalize(link.textContent).includes(term);if(!link.hidden)count++;}$('overview-status').textContent=count+' snímků';}search.addEventListener('input',filterContents);filterContents();



})();
