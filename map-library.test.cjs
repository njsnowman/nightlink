/* Offline map library (map-library.cjs) with real MBTiles files built in a temporary folder. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),{Library,tileBounds,sniff,idFor}=require('./map-library.cjs'),{write}=require('./pmtiles-test-writer.cjs'),zlib=require('node:zlib');
const PNG=n=>Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.from([n,0,0,0])]);
function make(file,{name,attribution='© Test',format='png',min,max,bounds,tiles}){const db=new DatabaseSync(file);db.exec('CREATE TABLE metadata(name TEXT,value TEXT);CREATE TABLE tiles(zoom_level INTEGER,tile_column INTEGER,tile_row INTEGER,tile_data BLOB);');const m=db.prepare('INSERT INTO metadata VALUES(?,?)');for(const [k,v] of Object.entries({name,attribution,format,minzoom:min,maxzoom:max,bounds}))if(v!=null)m.run(k,String(v));const t=db.prepare('INSERT INTO tiles VALUES(?,?,?,?)');for(const [z,x,y,data] of tiles)t.run(z,x,2**z-1-y,data);db.close();}
const tmp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'nl-maps-'));
test('scans raster MBTiles, keeps vector packs separate, rejects unattributed files, serves the most detailed enabled pack',async()=>{const dir=tmp(),state=path.join(dir,'state','s.json');
 make(path.join(dir,'state-topo.mbtiles'),{name:'State topo',min:5,max:12,tiles:[[10,265,385,PNG(1)],[12,1060,1540,PNG(2)]]});
 make(path.join(dir,'county streets.mbtiles'),{name:'County streets',min:10,max:16,bounds:'-86.5,39.5,-85.5,40.5',tiles:[[10,265,385,PNG(3)],[16,16900,24700,PNG(4)]]});
 make(path.join(dir,'vector.mbtiles'),{name:'Vector',format:'pbf',min:0,max:14,tiles:[[0,0,0,Buffer.from('x')]]});
 make(path.join(dir,'nocredit.mbtiles'),{name:'No credit',attribution:'',min:0,max:5,tiles:[[0,0,0,PNG(9)]]});
 fs.writeFileSync(path.join(dir,'notes.txt'),'ignored');
 const lib=new Library({folder:dir,stateFile:state,DatabaseSync});const l=await lib.scan();
 assert.deepEqual(l.packs.map(p=>p.name),['County streets','State topo','Vector']);assert.equal(l.packs.find(p=>p.name==='Vector').kind,'vector');assert.equal(l.errors.length,1);assert.ok(l.errors.some(e=>/attribution is missing/.test(e.error)));
 assert.equal(String((await lib.tile(0,0,0,'vector')).data),'x');assert.equal(await lib.tile(0,0,0,'raster'),null);
 // Both have z10 tile 265/385; County streets reaches zoom 16, so it wins.
 assert.equal((await lib.tile(10,265,385)).pack,idFor('county streets.mbtiles'));assert.equal((await lib.tile(10,265,385)).type,'image/png');
 // Only State topo has the z12 tile.
 assert.equal((await lib.tile(12,1060,1540)).data[8],2);
 // Disabling County streets falls back to State topo, and the choice persists.
 lib.setEnabled(idFor('county streets.mbtiles'),false);assert.equal((await lib.tile(10,265,385)).data[8],1);
 const again=new Library({folder:dir,stateFile:state,DatabaseSync});await again.scan();assert.equal(again.list().packs.find(p=>p.name==='County streets').enabled,false);again.close();
 // Out of range, outside bounds and invalid coordinates return nothing.
 assert.equal(await lib.tile(20,0,0),null);assert.equal(await lib.tile(10,-1,0),null);assert.equal(await lib.tile(10,1024,0),null);assert.equal(await lib.tile(1.5,0,0),null);
 lib.setEnabled(idFor('county streets.mbtiles'),true);assert.equal(await lib.tile(16,0,0),null);
 // A removed file disappears on the next scan.
 lib.close();fs.rmSync(path.join(dir,'state-topo.mbtiles'));const l2=await lib.scan();assert.deepEqual(l2.packs.map(p=>p.name),['County streets','Vector']);lib.close();
});
test('tile bounds and image sniffing',()=>{const b=tileBounds(0,0,0);assert.equal(b[0],-180);assert.equal(b[2],180);assert.ok(b[3]>85&&b[1]<-85);assert.equal(sniff(PNG(1)),'png');assert.equal(sniff(Buffer.from([0xff,0xd8,0xff,0,0,0,0,0,0,0,0,0])),'jpeg');assert.equal(sniff(Buffer.from('RIFF0000WEBPxxxx')),'webp');assert.equal(sniff(Buffer.from('<svg>xxxxxxxxxx')),null);});
test('PMTiles vector and raster packs; gzip-compressed vector MBTiles tiles are served decompressed',async()=>{const dir=tmp();
 fs.writeFileSync(path.join(dir,'ohio.pmtiles'),write({tiles:[[0,0,0,Buffer.from('v0')],[10,265,385,Buffer.from('v10')]],type:'mvt',tileCompression:'gzip',metadata:{name:'Ohio streets',attribution:'© OpenStreetMap contributors'},leaf:true}));
 fs.writeFileSync(path.join(dir,'site.pmtiles'),write({tiles:[[12,1060,1540,PNG(7)]],type:'png',metadata:{name:'Site imagery',attribution:'USGS'}}));
 fs.writeFileSync(path.join(dir,'bad.pmtiles'),Buffer.from('not a pmtiles file at all......'));
 make(path.join(dir,'gz-vector.mbtiles'),{name:'Gz vector',format:'pbf',min:0,max:3,tiles:[[3,2,5,zlib.gzipSync(Buffer.from('gz'))]]});
 const lib=new Library({folder:dir,stateFile:path.join(dir,'s.json'),DatabaseSync});const l=await lib.scan();
 assert.deepEqual(l.packs.map(p=>[p.name,p.kind,p.container]),[['Gz vector','vector','mbtiles'],['Ohio streets','vector','pmtiles'],['Site imagery','raster','pmtiles']]);assert.ok(l.errors.some(e=>e.file==='bad.pmtiles'&&/Not a PMTiles/.test(e.error)));
 assert.equal(String((await lib.tile(10,265,385,'vector')).data),'v10');assert.equal((await lib.tile(10,265,385,'vector')).type,'application/x-protobuf');assert.equal(String((await lib.tile(3,2,5,'vector')).data),'gz');
 const img=await lib.tile(12,1060,1540);assert.equal(img.type,'image/png');assert.equal(img.data[8],7);lib.close();});
