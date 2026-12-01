'use strict';
/* Offline map library (owner request, 0.8.33): raster or vector MBTiles and PMTiles files in Documents\Nightlink Maps are read in place,
   so packs are not size-limited by app storage. Several packs can be enabled; for each tile the most detailed enabled
   pack that has it is used. Tiles are served to the app through the nltiles: protocol. Read-only; no network access. */
const fs=require('node:fs'),fsp=require('node:fs/promises'),path=require('node:path'),zlib=require('node:zlib');
const {PMTilesReader}=require('./pmtiles-reader.cjs');
const MIME={png:'image/png',jpeg:'image/jpeg',webp:'image/webp'};
function sniff(b){if(!b||b.length<12)return null;if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47)return 'png';if(b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return 'jpeg';if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return 'webp';return null;}
const idFor=file=>path.basename(file).toLowerCase().replace(/[^a-z0-9._-]+/g,'-').slice(0,80);
function parseBounds(v){const n=String(v||'').split(',').map(Number);return n.length===4&&n.every(Number.isFinite)&&n[0]<n[2]&&n[1]<n[3]?n:null;}
// Tile z/x/y (XYZ) to lon/lat bounds [w,s,e,n].
function tileBounds(z,x,y){const n=2**z,lon=v=>v/n*360-180,lat=v=>Math.atan(Math.sinh(Math.PI*(1-2*v/n)))*180/Math.PI;return [lon(x),lat(y+1),lon(x+1),lat(y)];}
const overlaps=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
function openPack(file,DatabaseSync){const db=new DatabaseSync(file,{readOnly:true,allowExtension:false});try{
  const meta=Object.fromEntries(db.prepare('SELECT name,value FROM metadata').all().map(r=>[String(r.name).toLowerCase(),r.value]));
  const format=String(meta.format||'').toLowerCase(),vector=['pbf','mvt'].includes(format);
  if(!String(meta.attribution||'').trim())throw new Error('Map attribution is missing from the file metadata.');
  let minZoom=Number.parseInt(meta.minzoom,10),maxZoom=Number.parseInt(meta.maxzoom,10);if(!Number.isInteger(minZoom)||!Number.isInteger(maxZoom)){const r=db.prepare('SELECT MIN(zoom_level) AS a,MAX(zoom_level) AS b FROM tiles').get();minZoom=r.a;maxZoom=r.b;}
  if(!Number.isInteger(minZoom)||!Number.isInteger(maxZoom)||minZoom<0||maxZoom>22||minZoom>maxZoom)throw new Error('The file has no tiles.');
  const get=db.prepare('SELECT tile_data FROM tiles WHERE zoom_level=? AND tile_column=? AND tile_row=?');
  return {id:idFor(file),file,name:String(meta.name||path.basename(file,path.extname(file))).slice(0,120),attribution:String(meta.attribution).slice(0,500),description:String(meta.description||'').slice(0,300),format:format||'png',minZoom,maxZoom,bounds:parseBounds(meta.bounds),size:fs.statSync(file).size,
   kind:vector?'vector':'raster',container:'mbtiles',
   async tile(z,x,y){if(z<minZoom||z>maxZoom)return null;const r=get.get(z,x,2**z-1-y);if(!r)return null;let data=Buffer.from(r.tile_data);if(vector){if(data[0]===0x1f&&data[1]===0x8b)data=zlib.gunzipSync(data);return {data,type:'application/x-protobuf'};}const kind=sniff(data);return kind?{data,type:MIME[kind]}:null;},close(){try{db.close();}catch{}}};
 }catch(e){try{db.close();}catch{}throw e;}}
async function openPMTiles(file){const fh=await fsp.open(file,'r');try{const size=(await fh.stat()).size;const getBytes=async(o,l)=>{const len=Math.max(0,Math.min(l,size-o));const b=Buffer.alloc(len);if(len)await fh.read(b,0,len,o);return b;};const r=new PMTilesReader(getBytes),h=await r.header(),m=await r.metadata();
  if(!['mvt','png','jpeg','webp'].includes(h.tileType))throw new Error('Unsupported PMTiles tile type: '+h.tileType+'.');const vector=h.tileType==='mvt';
  const attribution=String(m.attribution||(vector?'© OpenStreetMap contributors':'')).trim();if(!attribution)throw new Error('Map attribution is missing from the file metadata.');
  const [w,s,e,n]=h.bounds,bounds=w<e&&s<n?[w,s,e,n]:null;
  return {id:idFor(file),file,name:String(m.name||path.basename(file,path.extname(file))).slice(0,120),attribution:attribution.replace(/<[^>]*>/g,'').slice(0,500),description:String(m.description||'').slice(0,300),format:h.tileType,kind:vector?'vector':'raster',container:'pmtiles',minZoom:h.minZoom,maxZoom:h.maxZoom,bounds,size,
   async tile(z,x,y){if(z<h.minZoom||z>h.maxZoom)return null;const data=await r.tile(z,x,y);if(!data)return null;return {data,type:vector?'application/x-protobuf':'image/'+h.tileType};},close(){fh.close().catch(()=>{});}};
 }catch(e){await fh.close().catch(()=>{});throw e;}}
class Library{
 constructor({folder,stateFile,DatabaseSync,onChange=()=>{}}){this.folder=folder;this.stateFile=stateFile;this.DatabaseSync=DatabaseSync;this.onChange=onChange;this.packs=new Map();this.errors=new Map();this.state={disabled:[]};try{const s=JSON.parse(fs.readFileSync(stateFile,'utf8'));if(Array.isArray(s.disabled))this.state.disabled=s.disabled.filter(v=>typeof v==='string').slice(0,500);}catch{}}
 async scan(){await fsp.mkdir(this.folder,{recursive:true});const names=(await fsp.readdir(this.folder)).filter(n=>/\.(mbtiles|pmtiles)$/i.test(n));const seen=new Set();this.errors.clear();
  for(const n of names){const file=path.join(this.folder,n),id=idFor(file);seen.add(id);const st=await fsp.stat(file).catch(()=>null);if(!st?.isFile())continue;const old=this.packs.get(id);if(old&&old.size===st.size)continue;old?.close();this.packs.delete(id);try{this.packs.set(id,n.toLowerCase().endsWith('.pmtiles')?await openPMTiles(file):openPack(file,this.DatabaseSync));}catch(e){this.errors.set(id,{id,file:n,error:e.message});}}
  for(const [id,p] of this.packs)if(!seen.has(id)){p.close();this.packs.delete(id);}return this.list();}
 enabled(id){return !this.state.disabled.includes(id);}
 setEnabled(id,on){if(!this.packs.has(id))throw new Error('Unknown map pack');const d=new Set(this.state.disabled);on?d.delete(id):d.add(id);this.state.disabled=[...d];fs.mkdirSync(path.dirname(this.stateFile),{recursive:true});fs.writeFileSync(this.stateFile,JSON.stringify(this.state));this.onChange();return this.list();}
 // Most detailed first: higher maximum zoom, then the smaller (more local) file.
 ordered(kind='raster'){return [...this.packs.values()].filter(p=>this.enabled(p.id)&&p.kind===kind).sort((a,b)=>b.maxZoom-a.maxZoom||a.size-b.size||a.id.localeCompare(b.id));}
 async tile(z,x,y,kind='raster'){if(![z,x,y].every(Number.isInteger)||z<0||z>22||x<0||y<0||x>=2**z||y>=2**z)return null;const tb=tileBounds(z,x,y);for(const p of this.ordered(kind)){if(p.bounds&&!overlaps(p.bounds,tb))continue;try{const t=await p.tile(z,x,y);if(t)return {...t,pack:p.id,attribution:p.attribution};}catch{}}return null;}
 list(){return {folder:this.folder,packs:[...this.packs.values()].map(p=>({id:p.id,file:path.basename(p.file),name:p.name,attribution:p.attribution,format:p.format,kind:p.kind,container:p.container,minZoom:p.minZoom,maxZoom:p.maxZoom,bounds:p.bounds,size:p.size,enabled:this.enabled(p.id)})).sort((a,b)=>a.name.localeCompare(b.name)),errors:[...this.errors.values()]};}
 close(){for(const p of this.packs.values())p.close();this.packs.clear();}
}
function install({app,win,ipcMain,dialog,shell,protocol,trusted}){
 const folder=path.join(app.getPath('documents'),'Nightlink Maps');
 const send=()=>{try{if(!win.isDestroyed())win.webContents.send('maps:library-changed');}catch{}};
 const lib=new Library({folder,stateFile:path.join(app.getPath('userData'),'map-library.json'),DatabaseSync:require('node:sqlite').DatabaseSync,onChange:send});
 let timer=null;const rescan=()=>{clearTimeout(timer);timer=setTimeout(()=>lib.scan().then(send,()=>{}),400);};
 lib.scan().then(()=>{try{fs.watch(folder,rescan);}catch{}send();},()=>{});
 protocol.handle('nltiles',async request=>{const u=new URL(request.url),m=/^\/(\d+)\/(\d+)\/(\d+)(\.mvt)?$/.exec(u.pathname);const t=m&&(u.hostname==='tile'||u.hostname==='vector')?await lib.tile(+m[1],+m[2],+m[3],u.hostname==='vector'?'vector':'raster'):null;
  return t?new Response(t.data,{status:200,headers:{'content-type':t.type,'cache-control':'no-store','x-nightlink-pack':t.pack}}):new Response('',{status:404});});
 ipcMain.handle('maps:library',async e=>{if(!trusted(e))return null;return lib.scan();});
 ipcMain.handle('maps:library-enable',(e,id,on)=>{if(!trusted(e))return null;return lib.setEnabled(String(id),!!on);});
 ipcMain.handle('maps:library-folder',async e=>{if(!trusted(e))return false;await fsp.mkdir(folder,{recursive:true});return (await shell.openPath(folder))==='';});
 ipcMain.handle('maps:library-add',async e=>{if(!trusted(e))return null;const c=await dialog.showOpenDialog(win,{title:'Add offline map',properties:['openFile','multiSelections'],filters:[{name:'Offline maps (MBTiles, PMTiles)',extensions:['mbtiles','pmtiles']}]});if(c.canceled)return lib.list();await fsp.mkdir(folder,{recursive:true});for(const f of c.filePaths){const dest=path.join(folder,path.basename(f));if(path.resolve(f)!==path.resolve(dest))await fsp.copyFile(f,dest);}return lib.scan();});
 ipcMain.handle('maps:library-remove',async(e,id)=>{if(!trusted(e))return null;const p=lib.packs.get(String(id));if(!p)return lib.list();const file=p.file;p.close();lib.packs.delete(p.id);await shell.trashItem(file);return lib.scan();});
 app.on('will-quit',()=>lib.close());
 return lib;
}
module.exports={Library,openPack,tileBounds,sniff,idFor,parseBounds,install};
