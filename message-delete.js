/* Delete messages from this computer: one message (with Undo for 8 seconds) or a whole conversation (DM or channel,
   after confirmation). Messages already transmitted cannot be recalled from other radios; this only changes the
   local history Nightlink keeps for this radio. Pins for removed messages are removed too. No radio commands. */
(function(root){
 'use strict';
 // Pure helpers: split a message list into kept and removed by message id or by conversation id.
 function without(messages,predicate){const kept=[],removed=[];(messages||[]).forEach((m,index)=>(predicate(m)?removed:kept).push(predicate(m)?{m,index}:m));return {kept,removed};}
 function restore(messages,removed){const out=messages.slice();for(const {m,index} of [...removed].sort((a,b)=>a.index-b.index))out.splice(Math.min(index,out.length),0,m);return out;}
 const core={without,restore};
 if(typeof module==='object'&&module.exports){module.exports=core;return;}
 const doc=root.document;let undoTimer=null,undoBox=null,lastRemoved=null;
 const L=()=>{try{return typeof live==='object'?live:null;}catch{return null;}};
 function persist(){try{if(typeof saveHistory==='function')saveHistory();}catch{}try{if(typeof renderMessages==='function')renderMessages();}catch{}try{root.NightlinkMRC?.render?.();}catch{}}
 function unpin(removed){try{const P=root.NightlinkPins,owner=L()?.identity?.key||'local';if(!P?.unpin)return;for(const {m} of removed)P.unpin(root.localStorage,owner,m.conversation,m.id);}catch{}}
 function notice(text,undo){clearTimeout(undoTimer);undoBox?.remove();undoBox=doc.createElement('div');undoBox.className='delete-undo';undoBox.setAttribute('role','status');undoBox.setAttribute('aria-live','polite');
  const t=doc.createElement('span');t.textContent=text;undoBox.append(t);if(undo){const b=doc.createElement('button');b.type='button';b.textContent='Undo';b.onclick=()=>{undo();undoBox?.remove();undoBox=null;};undoBox.append(b);}
  doc.body.append(undoBox);undoTimer=setTimeout(()=>{undoBox?.remove();undoBox=null;lastRemoved=null;},8000);}
 function apply(predicate,label){const data=L();if(!data)return 0;const {kept,removed}=without(data.messages,predicate);if(!removed.length)return 0;data.messages=kept;lastRemoved=removed;unpin(removed);persist();
  notice(label(removed.length),()=>{const cur=L();if(!cur||lastRemoved!==removed)return;cur.messages=restore(cur.messages,removed);lastRemoved=null;persist();});return removed.length;}
 function message(id){return apply(m=>m.id===id,()=>'Message deleted from this computer');}
 function conversationName(id){const data=L(),m=(data?.messages||[]).find(x=>x.conversation===id);const t=m?.target;if(!t)return 'this conversation';if(t.kind==='channel')return '#'+String(t.name||'channel').replace(/^#/,'');const c=(data.contacts||[]).find(x=>x.key===t.key);return c?(typeof cardName==='function'?cardName(c.key,c.name):c.name):(t.name||'this contact');}
 function conversation(id,{confirm=true}={}){const data=L();if(!data||!id)return Promise.resolve(0);const count=(data.messages||[]).filter(m=>m.conversation===id).length;if(!count){notice('No saved messages in '+conversationName(id));return Promise.resolve(0);}
  const name=conversationName(id),run=()=>apply(m=>m.conversation===id,n=>n+' message'+(n===1?'':'s')+' cleared from '+name);
  if(!confirm)return Promise.resolve(run());
  return new Promise(resolve=>{const d=doc.createElement('dialog');d.className='feedback-dialog delete-dialog';d.setAttribute('aria-labelledby','delete-title');const h=doc.createElement('h2');h.id='delete-title';h.textContent='Clear '+conversationName(id)+'?';
   const p=doc.createElement('p');p.textContent='Deletes '+count+' saved message'+(count===1?'':'s')+' from this computer. Messages already sent cannot be recalled from other radios. You can undo for a few seconds afterwards.';
   const row=doc.createElement('div');row.className='feedback-actions';const cancel=doc.createElement('button');cancel.type='button';cancel.textContent='Cancel';const ok=doc.createElement('button');ok.type='button';ok.className='primary';ok.id='delete-confirm';ok.textContent='Clear conversation';
   cancel.onclick=()=>{d.close();};ok.onclick=()=>{d.close();resolve(run());};d.addEventListener('close',()=>{d.remove();resolve(0);});row.append(cancel,ok);d.append(h,p,row);doc.body.append(d);d.showModal();cancel.focus();});}
 const selectedConversation=()=>{const s=L()?.selected;try{return s&&typeof conversationId==='function'?conversationId(s):null;}catch{return null;}};
 root.NightlinkDelete={...core,message,conversation,selectedConversation};
 // Cards: "Delete" in the hover bar of each message row, and "Clear this conversation" in the Messages More menu.
 function decorate(){const log=doc.querySelector('#chat-log');if(log)for(const row of log.querySelectorAll('.message[data-message-id]')){const bar=row.querySelector('.message-hover-actions');if(!bar||bar.querySelector('.message-delete'))continue;
   const b=doc.createElement('button');b.type='button';b.className='message-hover-action message-delete';b.textContent='Delete';b.setAttribute('aria-label','Delete this message from this computer');b.onclick=e=>{e.stopPropagation();message(row.dataset.messageId);};bar.append(b);}
  for(const menu of doc.querySelectorAll('.message-more-actions')){if(menu.querySelector('.clear-conversation'))continue;const b=doc.createElement('button');b.type='button';b.className='clear-conversation';b.textContent='Clear this conversation';
   b.onclick=()=>{menu.closest('details')?.removeAttribute('open');const id=selectedConversation();if(id)conversation(id);else notice('Open a conversation first');};menu.append(b);}}
 let queued=false;const soon=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{decorate();}catch(e){console.warn('message delete',e);}});};
 doc.addEventListener('DOMContentLoaded',()=>{new MutationObserver(soon).observe(doc.body,{childList:true,subtree:true});decorate();});
})(typeof window==='object'?window:globalThis);
