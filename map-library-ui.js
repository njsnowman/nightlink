/* Settings > Data & updates > Offline maps: the map packs in Documents\Nightlink Maps (map-library.cjs).
   Lists each pack with an on/off switch, size, zoom and status; Add map file, Open maps folder and Remove.
   "Use offline maps first" serves covered areas from disk without an Internet request. */
(function(){
 'use strict';
 const api=window.nightlinkMapLibrary,FIRST='nightlink.map-offline-first';
 let data={folder:'',packs:[],errors:[]};
 const BIN=/Mac/i.test(navigator.platform||'')?'Trash':'Recycle Bin';
 const fmt=b=>b>=1e9?(b/1e9).toFixed(1)+' GB':b>=1e6?Math.round(b/1e6)+' MB':Math.max(1,Math.round(b/1e3))+' KB';
 const enabled=()=>data.packs.filter(p=>p.enabled);
 const ui={active:()=>enabled().some(p=>p.kind!=='vector'),vectorActive:()=>enabled().some(p=>p.kind==='vector'),first:()=>{try{return localStorage.getItem(FIRST)==='on';}catch{return false;}},summary:()=>enabled().map(p=>p.name).join(', '),list:()=>data,refresh};
 window.NightlinkMapLibraryUI=api?ui:null;
 async function refresh(){if(!api)return;try{data=await api.list()||data;}catch(e){console.warn('map library',e);}window.dispatchEvent(new Event('nightlink-map-pack'));window.dispatchEvent(new CustomEvent('nightlink-map-style'));draw();}
 function el(t,c,text){const n=document.createElement(t);if(c)n.className=c;if(text!=null)n.textContent=text;return n;}
 function draw(){const box=document.querySelector('#map-library');if(!box)return;const body=box.querySelector('.map-library-body');body.replaceChildren();
  if(!api){body.append(el('p','map-library-note','Offline map folders are available in the desktop app. In this browser preview, use Diagnostics › Maps to import a JSON pack.'));return;}
  const where=el('p','map-library-note','Folder: '+(data.folder||'Documents/Nightlink Maps')+'. MBTiles and PMTiles files placed there appear here and are read from disk, with no size limit. Vector maps unlock the offline vector styles (Terminal, Red light, Military and more) in Map style. Where packs overlap, the most detailed one is shown.');body.append(where);
  if(!data.packs.length&&!data.errors.length)body.append(el('p','map-library-empty','No offline maps yet. Add an MBTiles file, or copy one into the folder.'));
  if(data.packs.length){const t=el('table','map-library-table');const head=el('tr');for(const h of ['On','Map','Type','Size','Zoom','Attribution',''])head.append(el('th',null,h));const thead=el('thead');thead.append(head);const tb=el('tbody');
   for(const p of data.packs){const tr=el('tr');tr.dataset.pack=p.id;const on=el('td'),box2=el('input');box2.type='checkbox';box2.checked=p.enabled;box2.setAttribute('aria-label','Use '+p.name);box2.onchange=async()=>{box2.disabled=true;try{data=await api.setEnabled(p.id,box2.checked);status(p.name+(box2.checked?' on.':' off.'));window.dispatchEvent(new Event('nightlink-map-pack'));window.dispatchEvent(new CustomEvent('nightlink-map-style'));}catch(e){status(e.message);}draw();};on.append(box2);
    const rm=el('button','map-library-remove','Remove');rm.type='button';rm.setAttribute('aria-label','Remove '+p.name);rm.onclick=async()=>{if(!confirm('Move '+p.file+' to the '+BIN+'?'))return;try{data=await api.remove(p.id);status(p.name+' moved to the '+BIN+'.');window.dispatchEvent(new Event('nightlink-map-pack'));window.dispatchEvent(new CustomEvent('nightlink-map-style'));}catch(e){status(e.message);}draw();};
    const name=el('td');name.append(el('strong',null,p.name),el('small',null,p.file));const rmc=el('td');rmc.append(rm);
    tr.append(on,name,el('td',null,(p.kind==='vector'?'Vector':'Raster')+' · '+(p.container==='pmtiles'?'PMTiles':'MBTiles')),el('td',null,fmt(p.size)),el('td',null,p.minZoom+'–'+p.maxZoom),el('td','map-library-credit',p.attribution),rmc);tb.append(tr);}
   t.append(thead,tb);const scroll=el('div','map-library-scroll');scroll.append(t);body.append(scroll);}
  for(const e of data.errors)body.append(el('p','map-library-error',e.file+': '+e.error));
  const row=el('div','btns map-library-actions');const dl=el('button','primary','Download an area…');dl.type='button';dl.onclick=()=>window.NightlinkMapDownloadUI?.open();const add=el('button',null,'Add map file…');add.type='button';add.onclick=async()=>{add.disabled=true;try{data=await api.add();status('Map list updated.');window.dispatchEvent(new Event('nightlink-map-pack'));window.dispatchEvent(new CustomEvent('nightlink-map-style'));}catch(e){status(e.message);}add.disabled=false;draw();};
  const open=el('button',null,'Open maps folder');open.type='button';open.onclick=()=>api.openFolder();const re=el('button',null,'Refresh');re.type='button';re.onclick=()=>refresh().then(()=>status('Map list refreshed.'));row.append(dl,add,open,re);body.append(row);
  const first=el('label','map-library-first');const fb=el('input');fb.type='checkbox';fb.id='map-offline-first';fb.checked=ui.first();fb.onchange=()=>{try{localStorage.setItem(FIRST,fb.checked?'on':'off');}catch{}window.dispatchEvent(new Event('nightlink-map-pack'));status(fb.checked?'Offline maps are used first where they cover the area.':'Online maps are used first; offline maps fill in without Internet.');};first.append(fb,' Use offline maps first where they cover the area (saves data)');body.append(first);}
 const status=t=>{const s=document.querySelector('#map-library [role=status]');if(s)s.textContent=t;};
 function block(){const host=document.querySelector('.map-provider-settings');if(!host||host.querySelector('#map-library'))return;const box=el('div','map-library');box.id='map-library';box.append(el('h3',null,'Offline maps'),el('div','map-library-body'));const s=el('p','map-library-result');s.setAttribute('role','status');box.append(s);host.append(box);draw();if(api)refresh();}
 const previous=view;view=function(name){const r=previous.apply(this,arguments);if(name==='Settings')try{block();}catch(e){console.warn('map library',e);}return r;};
 if(api){api.onChange?.(refresh);refresh();}
})();
