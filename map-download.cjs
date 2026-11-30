'use strict';
/* Desktop area downloader (owner request, 0.8.33): writes one MBTiles file into Documents\Nightlink Maps from a
   source whose licence allows offline copies (map-download-core.js). The Protomaps OpenStreetMap build is read
   with HTTP range requests (pmtiles-reader.cjs); USGS tiles are fetched one by one. Written to a .partial file
   and renamed when complete; cancel or failure deletes the partial file. No radio access. */
const fsp=require('node:fs/promises'),path=require('node:path');
const core=require('./map-download-core.js'),{PMTilesReader}=require('./pmtiles-reader.cjs');
const BUILDS='https://build-metadata.protomaps.dev/builds.json',BUILD_BASE='https://build.protomaps.com/';
const UA='Nightlink offline map download';
async function latestBuild(fetch){const r=await fetch(BUILDS,{headers:{'user-agent':UA}});if(!r.ok)throw new Error('Could not list map builds (HTTP '+r.status+').');const list=await r.json();const keys=(Array.isArray(list)?list:[]).map(b=>typeof b==='string'?b:b?.key).filter(k=>/^\d{8}\.pmtiles$/.test(k||'')).sort();if(!keys.length)throw new Error('No map build is available right now.');return BUILD_BASE+keys[keys.length-1];}
function rangeSource(fetch,url){return async(offset,length)=>{const r=await fetch(url,{headers:{range:'bytes='+offset+'-'+(offset+length-1),'user-agent':UA}});if(r.status!==206&&r.status!==200)throw new Error('Map build request failed (HTTP '+r.status+').');const b=Buffer.from(await r.arrayBuffer());return r.status===200?b.subarray(offset,offset+length):b;};}
function createDb(file,DatabaseSync,p,extra){const db=new DatabaseSync(file);db.exec('PRAGMA journal_mode=OFF;PRAGMA synchronous=OFF;CREATE TABLE metadata(name TEXT,value TEXT);CREATE TABLE tiles(zoom_level INTEGER,tile_column INTEGER,tile_row INTEGER,tile_data BLOB);CREATE UNIQUE INDEX tile_index ON tiles(zoom_level,tile_column,tile_row);');
 const m=db.prepare('INSERT INTO metadata VALUES(?,?)');for(const [k,v] of Object.entries({name:p.name,format:p.format,type:'baselayer',version:'1',minzoom:p.minZoom,maxzoom:p.maxZoom,bounds:p.bounds.join(','),center:[(p.bounds[0]+p.bounds[2])/2,(p.bounds[1]+p.bounds[3])/2,Math.min(p.maxZoom,12)].join(','),attribution:p.attribution,description:extra}))m.run(k,String(v));return db;}
async function download(plan,{folder,fetch,DatabaseSync,signal,progress=()=>{},concurrency=6}){const src=core.SOURCES[plan.source];await fsp.mkdir(folder,{recursive:true});const final=path.join(folder,plan.file),partial=final+'.partial';
 if(await fsp.stat(final).then(()=>true,()=>false))throw new Error('A map named '+plan.file+' already exists. Choose another name.');await fsp.rm(partial,{force:true});
 let reader=null,buildUrl=null;if(src.kind==='vector'){buildUrl=await latestBuild(fetch);reader=new PMTilesReader(rangeSource(fetch,buildUrl));await reader.header();}
 const db=createDb(partial,DatabaseSync,plan,src.licence+(buildUrl?' Source build: '+path.basename(buildUrl)+'.':'')+' Downloaded by Nightlink on '+new Date().toISOString().slice(0,10)+'.');const put=db.prepare('INSERT OR REPLACE INTO tiles VALUES(?,?,?,?)');
 let done=0,saved=0,bytes=0,failed=0;const it=core.tiles(plan.bounds,plan.minZoom,plan.maxZoom);const total=plan.tiles;
 const one=async([z,x,y])=>{for(let attempt=0;attempt<3;attempt++){if(signal?.aborted)throw new Error('Download cancelled.');try{let data=null;if(reader)data=await reader.tile(z,x,y);else{const r=await fetch(core.tileUrl(src,z,x,y),{headers:{'user-agent':UA},signal});if(r.status===404)data=null;else if(!r.ok)throw new Error('HTTP '+r.status);else data=Buffer.from(await r.arrayBuffer());}
   if(data&&data.length){put.run(z,x,2**z-1-y,data);saved++;bytes+=data.length;}return;}catch(e){if(signal?.aborted)throw new Error('Download cancelled.');if(attempt===2){failed++;return;}await new Promise(r=>setTimeout(r,500*(attempt+1)));}}};
 const worker=async()=>{for(;;){const n=it.next();if(n.done)return;await one(n.value);done++;if(done%25===0||done===total)progress({done,total,saved,bytes,failed});}};
 try{await Promise.all(Array.from({length:Math.max(1,Math.min(8,concurrency))},worker));if(!saved)throw new Error('No map data was available for this area.');if(failed>total*0.05)throw new Error(failed+' tiles could not be downloaded. Check the Internet connection and try again.');db.close();await fsp.rename(partial,final);return {file:plan.file,saved,bytes,failed};}
 catch(e){try{db.close();}catch{}await fsp.rm(partial,{force:true}).catch(()=>{});throw e;}}
function install({app,win,ipcMain,trusted,library,fetch=globalThis.fetch}){let current=null;
 ipcMain.handle('maps:download',async(e,request)=>{if(!trusted(e))return null;if(current)throw new Error('A map download is already running.');const plan=core.plan(request||{});const controller=new AbortController();current=controller;
  const folder=path.join(app.getPath('documents'),'Nightlink Maps');const send=p=>{try{if(!win.isDestroyed())win.webContents.send('maps:download-progress',p);}catch{}};
  try{const r=await download(plan,{folder,fetch,DatabaseSync:require('node:sqlite').DatabaseSync,signal:controller.signal,progress:send});await library?.scan();send({done:plan.tiles,total:plan.tiles,finished:true});return r;}finally{current=null;}});
 ipcMain.handle('maps:download-cancel',e=>{if(!trusted(e))return false;current?.abort();return !!current;});}
module.exports={download,latestBuild,rangeSource,install};
