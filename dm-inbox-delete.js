/* Direct Messages page: a Delete button on each conversation row (owner request).
   With saved messages it clears that conversation from this computer, after confirmation and with Undo
   (NightlinkDelete.conversation). A row with no saved messages is a contact on the radio; Delete then offers
   the existing reviewed Remove from radio dialog, which keeps local history and Contact Book entries. */
(function(root){
 'use strict';
 const doc=root.document;
 const L=()=>{try{return typeof live==='object'?live:null;}catch{return null;}};
 const saved=id=>(L()?.messages||[]).filter(m=>m.conversation===id).length;
 const contactFor=key=>(L()?.contacts||[]).find(c=>c.key===key)||null;
 function rerender(){try{if(typeof renderDMInbox==='function')renderDMInbox();}catch{}}
 async function remove(id,name){const n=saved(id);
  if(n){await root.NightlinkDelete?.conversation(id);rerender();return;}
  const c=contactFor(id.slice(7));
  if(!c){rerender();return;}
  if(!root.NightlinkContactDeletion?.open(c))try{toast('Connect the radio and wait for it to finish syncing, then try again.');}catch{}}
 function decorate(){const list=doc.querySelector('#dm-inbox-list');if(!list)return;
  for(const row of list.querySelectorAll(':scope > button.dm-inbox-contact')){const id=row.dataset.conversation;if(!id)continue;
   const wrap=doc.createElement('div');wrap.className='dm-inbox-row';row.before(wrap);wrap.append(row);
   const name=row.querySelector('strong')?.textContent||'this contact',n=saved(id);
   const b=doc.createElement('button');b.type='button';b.className='dm-inbox-delete';b.textContent='Delete';
   b.title=n?'Delete the '+n+' saved message'+(n===1?'':'s')+' with '+name+' from this computer':'No saved messages. Remove '+name+' from the radio';
   b.setAttribute('aria-label',n?'Delete conversation with '+name:'Remove '+name+' from the radio');
   b.onclick=e=>{e.stopPropagation();remove(id,name);};wrap.append(b);}}
 let queued=false;const soon=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{decorate();}catch(e){console.warn('dm inbox delete',e);}});};
 doc.addEventListener('DOMContentLoaded',()=>{new MutationObserver(soon).observe(doc.body,{childList:true,subtree:true});decorate();});
})(typeof window==='object'?window:globalThis);
