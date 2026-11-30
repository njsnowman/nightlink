/* "Download an area" (owner request, 0.8.33): choose an area on a map, a source whose licence allows offline use,
   and a detail level; the desktop app downloads it into Documents\Nightlink Maps (map-download.cjs).
   Shows the tile count and estimated size first, then progress with Cancel. */
(function(){
 'use strict';
 const api=window.nightlinkMapLibrary,D=window.NightlinkMapDownload;if(!D)return;
 const el=(t,c,text)=>{const n=document.createElement(t);if(c)n.className=c;if(text!=null)n.textContent=text;return n;};
 const fmt=b=>b>=1e9?(b/1e9).toFixed(1)+' GB':b>=1e6?Math.round(b/1e6)+' MB':Math.max(1,Math.round(b/1e3))+' KB';
 const DETAIL={12:'Region (zoom 12)',13:'Town (zoom 13)',14:'Street level (zoom 14)',15:'Street detail (zoom 15)',16:'Trail / property detail (zoom 16)'};
 function open(){if(!api){try{toast('Area downloads are available in the Windows app.');}catch{}return;}
  modal('Download an area','');const body=document.querySelector('#dialog-body');const wrap=el('div','map-download');
  const mapBox=el('div','map-download-map');mapBox.setAttribute('aria-label','Area to download. Drag the corner handles to change it.');
  const form=el('div','map-download-form');const field=(label,input)=>{const l=el('label');l.append(el('span',null,label),input);form.append(l);return input;};
  const source=field('Source',el('select'));for(const s of Object.values(D.SOURCES)){const o=el('option',null,s.name);o.value=s.id;source.append(o);}
  const detail=field('Detail',el('select'));const name=field('Name',el('input'));name.value='Offline area';name.maxLength=60;
  const estimate=el('p','map-download-estimate');estimate.setAttribute('role','status');const licence=el('p','map-download-licence');
  const bar=el('progress');bar.max=1;bar.value=0;bar.hidden=true;const prog=el('p','map-download-progress');prog.setAttribute('role','status');
  const row=el('div','btns');const cancel=el('button',null,'Cancel');cancel.type='button';const go=el('button','primary','Download');go.type='button';row.append(cancel,go);
  form.append(estimate,licence,bar,prog,row);wrap.append(mapBox,form);body.append(wrap);
  const S=window.NightlinkMapStyles,base=S?S.byId('streets'):null;const map=L.map(mapBox,{zoomControl:true,attributionControl:true});map.attributionControl.setPrefix(false);
  if(base)L.tileLayer(S.tileUrl(base),{maxZoom:19,attribution:base.credit}).addTo(map);
  const v=window.networkStreetMap?{center:networkStreetMap.getCenter(),zoom:networkStreetMap.getZoom()}:(window.MeshlineStreetMaps?.defaultView()||{center:[39.44,-85.35],zoom:9});map.setView(v.center,Math.max(4,Math.min(13,v.zoom)));
  setTimeout(()=>map.invalidateSize(),0);
  let rect=null,a=null,b=null;
  const place=()=>{const bb=map.getBounds(),dl=(bb.getEast()-bb.getWest())*.2,dn=(bb.getNorth()-bb.getSouth())*.2;const sw=L.latLng(bb.getSouth()+dn,bb.getWest()+dl),ne=L.latLng(bb.getNorth()-dn,bb.getEast()-dl);
   const icon=L.divIcon({className:'map-download-handle',iconSize:[16,16]});rect=L.rectangle([sw,ne],{color:'#0077cc',weight:2,dashArray:'6 4',fillOpacity:.12}).addTo(map);a=L.marker(sw,{draggable:true,icon,title:'South-west corner'}).addTo(map);b=L.marker(ne,{draggable:true,icon,title:'North-east corner'}).addTo(map);
   const sync=()=>{rect.setBounds(L.latLngBounds(a.getLatLng(),b.getLatLng()));update();};a.on('drag',sync);b.on('drag',sync);};
  const bounds=()=>{const r=rect.getBounds();return [r.getWest(),r.getSouth(),r.getEast(),r.getNorth()];};
  let plan=null;
  function fillDetail(){const s=D.SOURCES[source.value];const keep=Number(detail.value)||s.defaultMax;detail.replaceChildren();for(let z=12;z<=s.maxZoom;z++){const o=el('option',null,DETAIL[z]);o.value=String(z);detail.append(o);}detail.value=String(Math.min(s.maxZoom,keep));licence.textContent=s.licence;}
  function update(){try{plan=D.plan({source:source.value,bounds:bounds(),maxZoom:Number(detail.value),name:name.value});estimate.textContent='About '+plan.tiles.toLocaleString('en-US')+' tiles, estimated '+fmt(plan.estimateBytes)+'. Saved as '+plan.file+'.';go.disabled=false;}catch(e){plan=null;estimate.textContent=e.message;go.disabled=true;}}
  source.onchange=()=>{fillDetail();update();};detail.onchange=update;name.oninput=update;
  let running=false,off=null;
  cancel.onclick=async()=>{if(running){cancel.disabled=true;await api.cancelDownload();return;}document.querySelector('#dialog').close();};
  go.onclick=async()=>{if(!plan)return;running=true;go.disabled=true;source.disabled=detail.disabled=name.disabled=true;bar.hidden=false;bar.max=plan.tiles;bar.value=0;prog.textContent='Starting download…';
   off=api.onProgress?.(p=>{bar.max=p.total||plan.tiles;bar.value=p.done||0;prog.textContent=(p.done||0).toLocaleString('en-US')+' of '+(p.total||plan.tiles).toLocaleString('en-US')+' tiles · '+fmt(p.bytes||0)+(p.failed?' · '+p.failed+' failed':'');});
   try{const r=await api.download({source:plan.source,bounds:plan.bounds,maxZoom:plan.maxZoom,name:plan.name});prog.textContent='Saved '+r.file+': '+r.saved.toLocaleString('en-US')+' tiles, '+fmt(r.bytes)+'.';cancel.textContent='Close';await window.NightlinkMapLibraryUI?.refresh();}
   catch(e){prog.textContent=String(e.message||e).replace(/^Error invoking remote method '[^']+': (Error: )?/,'');go.disabled=false;source.disabled=detail.disabled=name.disabled=false;}
   finally{running=false;cancel.disabled=false;off?.();}};
  document.querySelector('#dialog').addEventListener('close',()=>{if(running)api.cancelDownload();map.remove();},{once:true});
  fillDetail();place();update();}
 window.NightlinkMapDownloadUI={open};
})();
