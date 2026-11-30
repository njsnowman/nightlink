/* Settings > Maps: the shared map style (also on every map) and optional provider API keys.
   Keys are stored on this computer only and sent only to that provider in tile requests. */
(function(){
 'use strict';
 const S=window.NightlinkMapStyles;if(!S)return;
 function block(){const host=document.querySelector('.map-provider-settings');if(!host||host.querySelector('#map-style-setting'))return;
  const wrap=document.createElement('div');wrap.id='map-style-setting';wrap.className='map-style-setting';
  const h=document.createElement('h3');h.textContent='Map style';
  const p=document.createElement('p');p.textContent='Base map for the Network, Coverage, Tactical and Planner maps. Auto uses the dark map in Terminal and the Tactical, Military and Red light skins. Imported offline packs are still used when there is no Internet.';
  const label=document.createElement('label');const span=document.createElement('span');span.textContent='Style';const select=document.createElement('select');select.id='map-style-select';select.setAttribute('aria-label','Map style');label.append(span,select);
  const note=document.createElement('small');note.className='map-style-note';
  const fill=()=>{select.replaceChildren();const a=document.createElement('option');a.value='auto';a.textContent='Auto (match interface)';select.append(a);const groups={};for(const s of S.available()){let g=groups[s.group];if(!g){g=groups[s.group]=document.createElement('optgroup');g.label=s.group;select.append(g);}const o=document.createElement('option');o.value=s.id;o.textContent=s.name;g.append(o);}select.value=S.choice();if(select.value!==S.choice())select.value='auto';const cur=S.current();note.textContent=(S.choice()==='auto'?'Now: '+cur.name+'. ':'')+cur.note;};
  select.onchange=()=>{S.set(select.value);};
  const keys=document.createElement('details');keys.className='map-style-keys';const sum=document.createElement('summary');sum.textContent='Provider API keys (optional)';keys.append(sum);
  const help=document.createElement('p');help.textContent='Add a key to unlock that provider’s styles. Keys stay on this computer and are only sent to that provider.';keys.append(help);
  for(const [id,name] of Object.entries(S.PROVIDERS)){const l=document.createElement('label');const t=document.createElement('span');t.textContent=name;const i=document.createElement('input');i.type='password';i.autocomplete='off';i.spellcheck=false;i.id='map-key-'+id;i.setAttribute('aria-label',name+' API key');i.value=S.keys()[id]||'';i.placeholder='Not set';i.onchange=()=>{S.setKey(id,i.value);i.value=S.keys()[id]||'';status.textContent=i.value?name+' key saved.':name+' key removed.';};l.append(t,i);keys.append(l);}
  const status=document.createElement('p');status.setAttribute('role','status');status.className='map-style-result';
  wrap.append(h,p,label,note,keys,status);host.append(wrap);fill();
  window.addEventListener('nightlink-map-style',fill);}
 const previous=view;view=function(name){const r=previous.apply(this,arguments);if(name==='Settings')try{block();}catch(e){console.warn('map styles',e);}return r;};
})();
