const {test}=require('node:test'),assert=require('node:assert/strict'),{PMTilesReader,zxyToTileId,parseHeader}=require('./pmtiles-reader.cjs'),{write}=require('./pmtiles-test-writer.cjs');
const src=buf=>async(o,l)=>buf.subarray(o,Math.min(buf.length,o+l));
test('Hilbert tile ids follow PMTiles v3',()=>{assert.deepEqual([[0,0,0],[1,0,0],[1,0,1],[1,1,1],[1,1,0],[2,0,0]].map(a=>zxyToTileId(...a)),[0,1,2,3,4,5]);assert.equal(zxyToTileId(2,3,3),5+10);assert.throws(()=>zxyToTileId(1,2,0));});
for(const leaf of [false,true])test('reads header, metadata and tiles'+(leaf?' through a leaf directory':''),async()=>{const tiles=[[0,0,0,Buffer.from('z0')],[3,2,5,Buffer.from('z3')],[3,2,6,Buffer.from('z3b')],[10,265,385,Buffer.from('z10')]];
 const buf=write({tiles,type:'mvt',tileCompression:'gzip',metadata:{name:'Test area',attribution:'© OpenStreetMap'},leaf,bounds:[-86.5,39.5,-85.5,40.5]});const r=new PMTilesReader(src(buf)),h=await r.header();
 assert.equal(h.tileType,'mvt');assert.equal(h.minZoom,0);assert.equal(h.maxZoom,10);assert.deepEqual(h.bounds,[-86.5,39.5,-85.5,40.5]);assert.equal((await r.metadata()).name,'Test area');
 for(const [z,x,y,d] of tiles)assert.equal(String(await r.tile(z,x,y)),String(d));assert.equal(await r.tile(3,2,7),null);assert.equal(await r.tile(11,0,0),null);});
test('rejects non-PMTiles and other versions',()=>{assert.throws(()=>parseHeader(Buffer.alloc(127)),/Not a PMTiles/);const b=write({tiles:[[0,0,0,Buffer.from('a')]]});b[7]=2;assert.throws(()=>parseHeader(b),/version 3/);});
