/* Area downloader with fake servers: Protomaps build over HTTP range requests and USGS tiles; the result is read
   back by the offline maps library. Also planning limits and U.S.-only sources. No real network. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),core=require('./map-download-core.js'),{download}=require('./map-download.cjs'),{Library}=require('./map-library.cjs'),{write}=require('./pmtiles-test-writer.cjs');
const area=[-83.2,39.8,-82.8,40.1];
test('plan: tile counts, zoom limits, name cleaning, U.S.-only sources and the size cap',()=>{const p=core.plan({source:'usgs-topo',bounds:area,maxZoom:20,name:'Hocking: Hills*'});assert.equal(p.maxZoom,16);assert.equal(p.file,'Hocking Hills.mbtiles');assert.equal(p.tiles,core.count(area,0,16));
 assert.throws(()=>core.plan({source:'usgs-imagery',bounds:[2,48,3,49]}),/United States only/);assert.throws(()=>core.plan({source:'protomaps',bounds:[-125,25,-66,49],maxZoom:15}),/limit is 60,000/);assert.throws(()=>core.plan({source:'nope',bounds:area}),/Choose a map source/);assert.throws(()=>core.plan({source:'protomaps',bounds:[1,1,1,1]}),/Choose an area/);
 assert.equal([...core.tiles([-180,-85,180,85],0,1)].length,5);});
function fakeFetch(handler){const calls=[];const f=async(url,opt={})=>{calls.push({url,headers:opt.headers||{}});return handler(url,opt);};f.calls=calls;return f;}
const res=(status,body,headers={})=>({ok:status>=200&&status<300,status,headers,json:async()=>JSON.parse(String(body)),arrayBuffer:async()=>{const b=Buffer.from(body);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);}});
test('vector download from the latest Protomaps build via range requests',async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nl-dl-'));
 const plan=core.plan({source:'protomaps',bounds:area,maxZoom:6,name:'Columbus'});const want=[...core.tiles(area,0,6)];
 const archive=write({tiles:want.map(([z,x,y])=>[z,x,y,Buffer.from('mvt-'+z+'-'+x+'-'+y)]),type:'mvt',tileCompression:'gzip',metadata:{name:'planet'},leaf:true});
 const fetch=fakeFetch(async(url,opt)=>{if(url.endsWith('builds.json'))return res(200,JSON.stringify([{key:'20261101.pmtiles'},{key:'20261128.pmtiles'}]));assert.equal(url,'https://build.protomaps.com/20261128.pmtiles');const m=/bytes=(\d+)-(\d+)/.exec(opt.headers.range);return res(206,archive.subarray(+m[1],+m[2]+1));});
 const seen=[];const r=await download(plan,{folder:dir,fetch,DatabaseSync,progress:p=>seen.push(p)});assert.equal(r.saved,want.length);assert.equal(r.failed,0);assert.ok(seen.length>0);
 assert.ok(fetch.calls.every(c=>c.headers['user-agent']==='Nightlink offline map download'));assert.ok(!fs.existsSync(path.join(dir,'Columbus.mbtiles.partial')));
 const lib=new Library({folder:dir,stateFile:path.join(dir,'s.json'),DatabaseSync});const l=await lib.scan();assert.equal(l.packs[0].name,'Columbus');assert.equal(l.packs[0].kind,'vector');assert.match(l.packs[0].attribution,/OpenStreetMap/);
 const [z,x,y]=want[want.length-1];assert.equal(String((await lib.tile(z,x,y,'vector')).data),'mvt-'+z+'-'+x+'-'+y);lib.close();
 await assert.rejects(download(plan,{folder:dir,fetch,DatabaseSync}),/already exists/);});
test('raster USGS download; missing tiles are skipped; cancel removes the partial file',async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nl-dl-'));const PNG=Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,1,2,3,4]);
 const plan=core.plan({source:'usgs-topo',bounds:area,maxZoom:5,name:'Topo'});
 const fetch=fakeFetch(async url=>{assert.match(url,/^https:\/\/basemap\.nationalmap\.gov\/arcgis\/rest\/services\/USGSTopo\/MapServer\/tile\/\d+\/\d+\/\d+$/);return /\/tile\/0\//.test(url)?res(404,''):res(200,PNG);});
 const r=await download(plan,{folder:dir,fetch,DatabaseSync});assert.equal(r.saved,plan.tiles-1);
 const lib=new Library({folder:dir,stateFile:path.join(dir,'s.json'),DatabaseSync});await lib.scan();const p=lib.list().packs[0];assert.equal(p.kind,'raster');assert.equal(p.maxZoom,5);assert.equal((await lib.tile(5,8,12))?.type??'image/png','image/png');lib.close();
 const ac=new AbortController();const slow=fakeFetch(async()=>{ac.abort();return res(200,PNG);});await assert.rejects(download(core.plan({source:'usgs-topo',bounds:area,maxZoom:8,name:'Cancelled'}),{folder:dir,fetch:slow,DatabaseSync,signal:ac.signal}),/cancelled/);
 assert.ok(!fs.existsSync(path.join(dir,'Cancelled.mbtiles.partial')));assert.ok(!fs.existsSync(path.join(dir,'Cancelled.mbtiles')));});
