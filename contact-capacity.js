/* Radio contact list capacity (owner report: "Radio rejected request (code 3)" when adding a contact).
   1. Plain-language text for MeshCore companion error codes, used by the Bluetooth and USB transports.
   2. "N / max on the radio" beside Known nodes, with a warning near the limit (max from the radio's device info).
   3. When adding a contact fails because the list is full, a dialog explains it and offers Remove all except
      favorites (the existing reviewed bulk removal) or closing to remove contacts one by one. No radio commands here. */
(function(root){
 'use strict';
 const CODES={1:'Your radio does not support this request (code 1). Updating the companion firmware may help.',
  2:'The radio could not find that item (code 2). Refresh contacts and try again.',
  3:'Your radio’s contact list is full (code 3). Remove some contacts from the radio, then try again.',
  4:'The radio is busy or not ready for this request (code 4). Wait a moment and try again.',
  5:'The radio could not save to its storage (code 5). Try again; if it repeats, restart the radio.',
  6:'The radio rejected an invalid value (code 6). Check the public key and name.'};
 const text=code=>CODES[Number(code)]||null;
 // Capacity text and level for the counter: ok, near (≥ 90 %), full.
 function capacity(count,max){if(!Number.isFinite(max)||max<=0)return {text:count+' on the radio',level:'ok'};const level=count>=max?'full':count>=Math.floor(max*.9)?'near':'ok';return {text:count+' / '+max+' on the radio',level};}
 const core={CODES,text,capacity};
 root.NightlinkRadioErrors=core;
 if(typeof module==='object'&&module.exports){module.exports=core;return;}
 const doc=root.document;
 const L=()=>{try{return typeof live==='object'?live:null;}catch{return null;}};
 const max=()=>{const data=L();const v=data?.identity?.maxContacts;try{return Number.isFinite(v)?v:(typeof radioSession==='object'?radioSession.identity?.maxContacts:null);}catch{return null;}};
 function counter(){const heading=[...doc.querySelectorAll('h2')].find(h=>/Known nodes/i.test(h.textContent));if(!heading)return;const data=L();if(!data)return;
  let tag=heading.parentElement.querySelector('.radio-capacity');if(!tag){tag=doc.createElement('span');tag.className='radio-capacity';tag.setAttribute('role','status');heading.after(tag);}
  const c=capacity((data.contacts||[]).length,max());if(tag.textContent!==c.text)tag.textContent=c.text;tag.dataset.level=c.level;tag.title=c.level==='full'?'The radio cannot store more contacts. Remove some to add new ones.':c.level==='near'?'The radio is close to its contact limit.':'Contacts stored on your radio.';}
 function fullDialog(){if(doc.querySelector('#contact-full-dialog'))return;const d=doc.createElement('dialog');d.id='contact-full-dialog';d.className='feedback-dialog';d.setAttribute('aria-labelledby','contact-full-title');
  const h=doc.createElement('h2');h.id='contact-full-title';h.textContent='Your radio’s contact list is full';const n=(L()?.contacts||[]).length,m=max();
  const p=doc.createElement('p');p.textContent='The radio stores '+(m?'up to '+m+' contacts and has '+n:n+' contacts')+'. To add a new contact, remove some first. Removing a contact from the radio keeps your Nightlink message history and Contact Book entries.';
  const tip=doc.createElement('p');tip.textContent='Tip: mark the people you want to keep with ★ on the Contacts page, then use Remove all except favorites.';
  const row=doc.createElement('div');row.className='feedback-actions';const close=doc.createElement('button');close.type='button';close.textContent='Close';const bulk=doc.createElement('button');bulk.type='button';bulk.className='primary';bulk.textContent='Remove all except favorites…';
  close.onclick=()=>d.close();bulk.onclick=()=>{d.close();try{doc.querySelector('#dialog[open]')?.close();}catch{}try{if(typeof view==='function')view('Nodes');}catch{}setTimeout(()=>{const b=doc.querySelector('#bulk-contact-remove,#tools-bulk-contact-remove');if(b&&!b.disabled)b.click();else try{toast('Connect the radio and wait for it to finish, then use Remove all except favorites on the Contacts page.');}catch{}},50);};
  row.append(close,bulk);d.append(h,p,tip,row);d.addEventListener('close',()=>d.remove());doc.body.append(d);d.showModal();}
 root.NightlinkContactCapacity={...core,counter,fullDialog};
 let queued=false;const soon=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{counter();}catch(e){console.warn('contact capacity',e);}});};
 doc.addEventListener('DOMContentLoaded',()=>{
  try{if(typeof radioSession==='object'&&radioSession.addContact){const add=radioSession.addContact.bind(radioSession);radioSession.addContact=async function(...a){try{return await add(...a);}catch(e){if(e?.radioCode===3||/code 3\)/.test(e?.message||''))fullDialog();throw e;}};radioSession.addEventListener?.('contacts',soon);}}catch{}
  if(typeof renderNodes==='function'){const prev=renderNodes;renderNodes=function(){const r=prev.apply(this,arguments);soon();return r;};}soon();});
})(typeof window==='object'?window:globalThis);
