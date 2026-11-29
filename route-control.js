/* Route control for direct messages (owner request, 0.8.32): see and choose how a DM reaches a contact.
   A route chip beside the conversation name opens the editor: Auto (learned route with flood fallback), Flood (clear
   the saved route so the radio learns a new one), Use last heard route (their latest message path, reversed), or a
   Custom path built from your radio's repeaters. Saving writes the contact's outbound path on the radio and reads it
   back (radioSession.setPath / resetPath). Optional per contact: do not fall back to flood. Terminal: /route. */
(function(root){
 'use strict';
 const LOCK_KEY='nightlink.route-lock';
 // MeshCore path encoding: low 6 bits hop count, top 2 bits hash size - 1; 255 = flood (no saved path); 64 path bytes.
 function encode(hops,size=1){if(![1,2,3].includes(size))throw new Error('Hop ID size must be 1, 2 or 3 bytes.');const list=(hops||[]).map(h=>String(h).toLowerCase());
  if(list.length>63||list.length*size>64)throw new Error('Route is too long: at most '+Math.floor(64/size)+' hops with '+size+'-byte IDs.');
  for(const h of list)if(!new RegExp('^[a-f0-9]{'+size*2+'}$').test(h))throw new Error('Each hop needs a '+size*2+'-character hex ID.');
  return {pathLength:((size-1)<<6)|list.length,pathHex:list.join('')};}
 function decode(pathLength,pathHex){if(pathLength==null||pathLength===255||!Number.isInteger(pathLength))return {mode:'flood',size:1,hops:[]};const size=(pathLength>>6)+1,count=pathLength&63,hex=String(pathHex||'');
  if(size>3||count*size>64)return {mode:'invalid',size,hops:[]};const hops=[];for(let i=0;i<count;i++)hops.push(hex.slice(i*size*2,(i+1)*size*2));return {mode:count?'path':'direct',size,hops};}
 // Their message travelled sender → … → you; the route to them is the same hops in reverse order.
 function reverseObserved(path){const hops=(path||[]).map(h=>String(h).toLowerCase()).filter(h=>/^[a-f0-9]{2,6}$/.test(h)&&h.length%2===0);if(!hops.length)return null;const size=hops[0].length/2;if(hops.some(h=>h.length!==size*2))return null;return {size,hops:hops.slice().reverse()};}
 // Repeaters whose key starts with each hop ID; more than one means the hop is ambiguous on the mesh.
 function matches(hop,contacts){return (contacts||[]).filter(c=>[2,3].includes(c.type)&&String(c.key).startsWith(hop));}
 function label(hop,contacts,nameOf=c=>c.name){const m=matches(hop,contacts);return m.length===1?nameOf(m[0])+' ('+hop+')':m.length>1?hop+' ('+m.length+' repeaters share this ID)':hop+' (unknown repeater)';}
 function describe(contact,contacts,nameOf){const r=decode(contact?.pathLength,contact?.path);if(r.mode==='flood')return 'Flood';if(r.mode==='invalid')return 'Unknown';if(r.mode==='direct')return 'Direct · 0 hops';
  return r.hops.length+(r.hops.length===1?' hop':' hops')+' · '+r.hops.map(h=>{const m=matches(h,contacts);return m.length===1?(nameOf?nameOf(m[0]):m[0].name):h;}).join(' → ');}
 // Terminal "/route set A,B": each item is a repeater name (case-insensitive, exact or unique prefix) or a hex ID.
 function resolveHops(items,contacts,size=1){const reps=(contacts||[]).filter(c=>[2,3].includes(c.type));return items.map(raw=>{const t=String(raw).trim(),l=t.toLowerCase();if(!t)throw new Error('Empty hop in the list.');
   if(/^[a-f0-9]+$/.test(l)&&l.length===size*2)return l;const exact=reps.filter(c=>String(c.name).toLowerCase()===l),pre=exact.length?exact:reps.filter(c=>String(c.name).toLowerCase().startsWith(l));
   if(pre.length===1)return String(pre[0].key).slice(0,size*2);throw new Error(pre.length?'"'+t+'" matches '+pre.length+' repeaters; use more of the name or its hex ID.':'No repeater named "'+t+'".');});}
 const core={LOCK_KEY,encode,decode,reverseObserved,matches,label,describe,resolveHops};
 if(typeof module==='object'&&module.exports){module.exports=core;return;}
 const doc=root.document;
 const L=()=>{try{return typeof live==='object'?live:null;}catch{return null;}};
 const radio=()=>{try{return typeof radioSession==='object'?radioSession:null;}catch{return null;}};
 const nameOf=c=>typeof cardName==='function'?cardName(c.key,c.name):c.name;
 const locks=()=>{try{return JSON.parse(root.localStorage.getItem(LOCK_KEY)||'{}')||{};}catch{return {};}};
 const locked=key=>!!locks()[key];
 function setLock(key,on){const all=locks();if(on)all[key]=true;else delete all[key];try{root.localStorage.setItem(LOCK_KEY,JSON.stringify(all));}catch{}}
 function contactFor(target){const data=L();return (target?.kind==='direct'||target?.kind==='contact')&&target.key?(data?.contacts||[]).find(c=>c.key===target.key)||null:null;}
 function lastHeard(contact){const data=L();if(!data||!contact)return null;try{const c=typeof conversationId==='function'?conversationId({kind:'direct',key:contact.key,name:contact.name}):null;
  for(let i=(data.messages||[]).length-1;i>=0;i--){const m=data.messages[i];if(m.own||m.conversation!==c)continue;const r=reverseObserved(m.observedRoute?.path);if(r)return {...r,at:m.timestamp};if(m.observedRoute?.direct)return {size:1,hops:[],at:m.timestamp,direct:true};}}catch{}return null;}
 const say=t=>{try{if(typeof toast==='function')toast(t);}catch{}};
 async function apply(contact,choice){const r=radio();if(!r)throw new Error('Radio not available.');
  if(choice.mode==='flood'){await r.resetPath(contact.key);setLock(contact.key,false);return 'Route cleared · next message floods and the radio learns a new route';}
  const {pathLength,pathHex}=encode(choice.hops,choice.size);await r.setPath(contact.key,pathLength,pathHex);setLock(contact.key,!!choice.lock);
  return 'Route saved on the radio: '+(choice.hops.length?choice.hops.length+(choice.hops.length===1?' hop':' hops'):'direct')+(choice.lock?' · no flood fallback':'');}
 const el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
 function editor(contact){const data=L();if(!contact||!data)return;const current=decode(contact.pathLength,contact.path),heard=lastHeard(contact),reps=(data.contacts||[]).filter(c=>[2,3].includes(c.type));
  let hops=current.mode==='path'?current.hops.slice():[],size=current.mode==='path'?current.size:1;
  const d=el('dialog','feedback-dialog route-dialog');d.setAttribute('aria-labelledby','route-title');const h=el('h2',null,'Route to '+nameOf(contact));h.id='route-title';
  const now=el('p','route-current','Current route: '+describe(contact,data.contacts,nameOf)+(locked(contact.key)?' · no flood fallback':''));
  const group=el('fieldset','route-modes');group.append(el('legend',null,'How should messages reach '+nameOf(contact)+'?'));
  const opt=(value,title,help,disabled)=>{const l=el('label','route-mode'),i=el('input');i.type='radio';i.name='route-mode';i.value=value;i.disabled=!!disabled;const t=el('span','route-mode-text');t.append(el('strong',null,title),el('small',null,help));l.append(i,t);group.append(l);return i;};
  const auto=opt('auto','Auto (recommended)','Use the route the radio learned. If 4 direct tries get no ACK, flood once and learn again.');
  const flood=opt('flood','Flood','Clear the saved route now. The next message floods the mesh and the radio learns a fresh route from the reply.');
  const last=opt('last','Use last heard route',heard?(heard.direct?'Their last message reached you directly: send direct (0 hops).':'Reverse of the path their last message took: '+heard.hops.map(x=>label(x,reps,nameOf)).join(' → ')+'.'):'No path recorded from their recent messages yet.',!heard);
  const custom=opt('custom','Custom path','Choose the repeaters in order, from you toward '+nameOf(contact)+'.');
  (current.mode==='path'&&!heard?custom:auto).checked=true;
  const builder=el('div','route-builder');const list=el('ol','route-hops');list.setAttribute('aria-label','Route hops');
  const sizeSel=el('select');sizeSel.id='route-size';sizeSel.setAttribute('aria-label','Hop ID size');for(const n of [1,2,3]){const o=el('option',null,n+'-byte IDs'+(n===1?' (default)':''));o.value=String(n);sizeSel.append(o);}sizeSel.value=String(size);
  const search=el('input');search.type='search';search.id='route-search';search.placeholder='Find a repeater by name or ID';search.setAttribute('aria-label','Find a repeater');
  const picks=el('div','route-picks');const warn=el('p','route-warning');warn.setAttribute('role','status');const preview=el('p','route-preview');
  const lock=el('input');lock.type='checkbox';lock.id='route-lock';lock.checked=locked(contact.key);const lockRow=el('label','route-lock');lockRow.append(lock,' Do not fall back to flood if this route gets no ACK');
  function drawHops(){list.replaceChildren();hops.forEach((x,i)=>{const li=el('li','route-hop');li.append(el('span',null,label(x,reps,nameOf)));const up=el('button',null,'↑');up.type='button';up.setAttribute('aria-label','Move hop '+(i+1)+' earlier');up.disabled=i===0;up.onclick=()=>{[hops[i-1],hops[i]]=[hops[i],hops[i-1]];drawHops();};
    const rm=el('button',null,'Remove');rm.type='button';rm.setAttribute('aria-label','Remove hop '+(i+1));rm.onclick=()=>{hops.splice(i,1);drawHops();};li.append(up,rm);list.append(li);});
   if(!hops.length)list.append(el('li','route-hop route-empty','No hops: direct (your radio talks to '+nameOf(contact)+' with no repeater).'));
   const amb=hops.filter(x=>matches(x,reps).length>1),unk=hops.filter(x=>!matches(x,reps).length);warn.textContent=[amb.length?amb.length+' hop ID'+(amb.length>1?'s are':' is')+' shared by more than one repeater; use 2-byte IDs if your firmware supports them.':'',unk.length?unk.length+' hop ID'+(unk.length>1?'s do':' does')+' not match a repeater on your radio.':'',hops.length*size>64?'Too long for one route.':''].filter(Boolean).join(' ');
   preview.textContent='You → '+hops.map(x=>{const m=matches(x,reps);return (m.length===1?nameOf(m[0]):'?')+' ('+x+')';}).concat(nameOf(contact)).join(' → ');}
  function drawPicks(){picks.replaceChildren();const q=search.value.trim().toLowerCase(),seen=new Set();const sig=root.NightlinkHeardAdverts;
   for(const c of reps.filter(c=>!q||String(nameOf(c)).toLowerCase().includes(q)||String(c.key).startsWith(q)).slice(0,40)){const id=String(c.key).slice(0,size*2);if(seen.has(c.key))continue;seen.add(c.key);
    const snr=sig?.get?.(c.key)?.snr;const b=el('button','route-pick');b.type='button';b.textContent='+ '+nameOf(c)+' · '+id+(Number.isFinite(snr)?' · '+snr+' dB':'');b.onclick=()=>{hops.push(id);drawHops();};picks.append(b);}
   if(!picks.children.length)picks.append(el('p','route-note',reps.length?'No repeater matches.':'Your radio has no repeaters saved. Repeaters appear after their adverts are heard.'));}
  sizeSel.onchange=()=>{const n=Number(sizeSel.value);hops=hops.map(x=>{const m=matches(x,reps);return m.length===1?String(m[0].key).slice(0,n*2):x.slice(0,n*2).padEnd(n*2,'0');});size=n;drawHops();drawPicks();};search.oninput=drawPicks;
  builder.append(sizeSel,search,picks,el('h3',null,'Route, in order'),list,preview,warn);
  const syncMode=()=>{builder.hidden=!custom.checked;lockRow.hidden=!(custom.checked||last.checked);};group.onchange=syncMode;
  const status=el('p','route-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const row=el('div','feedback-actions'),cancel=el('button',null,'Cancel'),save=el('button','primary','Save route');cancel.type=save.type='button';save.id='route-save';
  cancel.onclick=()=>d.close();
  save.onclick=async()=>{const mode=group.querySelector('input:checked')?.value;save.disabled=true;status.textContent='Updating the radio…';
   try{let msg;if(mode==='auto'){setLock(contact.key,false);msg='Auto: using the learned route with flood fallback';}
    else if(mode==='flood')msg=await apply(contact,{mode:'flood'});
    else if(mode==='last')msg=await apply(contact,{hops:heard.direct?[]:heard.hops,size:heard.size,lock:lock.checked});
    else msg=await apply(contact,{hops,size,lock:lock.checked});
    say(msg);d.close();refresh();}catch(e){status.textContent=e.message||String(e);save.disabled=false;}};
  row.append(cancel,save);d.append(h,now,group,builder,lockRow,status,row);d.addEventListener('close',()=>d.remove());doc.body.append(d);drawHops();drawPicks();syncMode();d.showModal();}
 function open(target){const data=L(),t=target||data?.selected,c=contactFor(t);if(!c){say('Open a direct message to choose its route');return false;}editor(c);return true;}
 // Route chip beside the conversation name (Cards) for direct messages.
 function refresh(){const head=doc.querySelector('.chat-channel');if(!head)return;const data=L(),c=contactFor(data?.selected);let chip=head.querySelector('.route-chip');
  if(!c){chip?.remove();return;}if(!chip){chip=el('button','route-chip');chip.type='button';chip.id='route-chip';chip.onclick=()=>open();const mute=head.querySelector('#mute-channel');if(mute)mute.before(chip);else head.append(chip);}
  const text='Route: '+describe(c,data.contacts,nameOf)+(locked(c.key)?' · locked':'');if(chip.textContent!==text){chip.textContent=text;chip.title='Choose how messages reach '+nameOf(c);}}
 root.NightlinkRoute={...core,open,refresh,locked,setLockFor:setLock,lastHeardFor:lastHeard};
 let queued=false;const soon=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{refresh();}catch(e){console.warn('route chip',e);}});};
 try{if(root.NightlinkDelivery)root.NightlinkDelivery.prototype.routeLocked=locked;}catch{}
 doc.addEventListener('DOMContentLoaded',()=>{try{if(root.NightlinkDelivery)root.NightlinkDelivery.prototype.routeLocked=locked;}catch{}try{if(typeof delivery==='object'&&delivery)delivery.routeLocked=locked;}catch{}
  for(const f of ['renderMessages','selectConversation']){try{if(typeof globalThis[f]==='function'){const prev=globalThis[f];globalThis[f]=function(){const r=prev.apply(this,arguments);soon();return r;};}}catch{}}
  try{radio()?.addEventListener?.('contacts',soon);}catch{}soon();});
})(typeof window==='object'?window:globalThis);
