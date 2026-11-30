'use strict';
/* Test-only PMTiles v3 writer: one root directory (optionally a leaf), gzip internal compression.
   Used by the reader and library tests; not shipped. */
const zlib=require('node:zlib'),{zxyToTileId}=require('./pmtiles-reader.cjs');
function varints(nums){const out=[];for(let v of nums){v=BigInt(v);do{let b=Number(v&0x7fn);v>>=7n;if(v>0n)b|=0x80;out.push(b);}while(v>0n);}return Buffer.from(out);}
function dir(entries){const ids=[],runs=[],lens=[],offs=[];let last=0;entries.forEach((e,i)=>{ids.push(e.tileId-last);last=e.tileId;runs.push(e.runLength);lens.push(e.length);offs.push(i>0&&e.offset===entries[i-1].offset+entries[i-1].length?0:e.offset+1);});return varints([entries.length,...ids,...runs,...lens,...offs]);}
function write({tiles,type='mvt',tileCompression='none',metadata={},leaf=false,minZoom,maxZoom,bounds=[-180,-85,180,85]}){const T={mvt:1,png:2,jpeg:3,webp:4}[type],C={none:1,gzip:2}[tileCompression];
 const items=tiles.map(([z,x,y,data])=>({id:zxyToTileId(z,x,y),data:tileCompression==='gzip'?zlib.gzipSync(data):data})).sort((a,b)=>a.id-b.id);let off=0;const entries=items.map(t=>{const e={tileId:t.id,runLength:1,length:t.data.length,offset:off};off+=t.data.length;return e;});
 let root,leafBuf=Buffer.alloc(0);if(leaf){leafBuf=zlib.gzipSync(dir(entries));root=zlib.gzipSync(dir([{tileId:entries[0].tileId,runLength:0,length:leafBuf.length,offset:0}]));}else root=zlib.gzipSync(dir(entries));
 const meta=zlib.gzipSync(Buffer.from(JSON.stringify(metadata))),data=Buffer.concat(items.map(t=>t.data));
 const h=Buffer.alloc(127);h.write('PMTiles',0,'ascii');h[7]=3;const at={root:127,meta:127+root.length,leaf:127+root.length+meta.length,data:127+root.length+meta.length+leafBuf.length};
 const w=(o,v)=>h.writeBigUInt64LE(BigInt(v),o);w(8,at.root);w(16,root.length);w(24,at.meta);w(32,meta.length);w(40,at.leaf);w(48,leafBuf.length);w(56,at.data);w(64,data.length);w(72,items.length);w(80,items.length);w(88,items.length);
 h[96]=1;h[97]=2;h[98]=C;h[99]=T;h[100]=minZoom??Math.min(...tiles.map(t=>t[0]));h[101]=maxZoom??Math.max(...tiles.map(t=>t[0]));[bounds[0],bounds[1],bounds[2],bounds[3]].forEach((v,i)=>h.writeInt32LE(Math.round(v*1e7),102+i*4));
 return Buffer.concat([h,root,meta,leafBuf,data]);}
module.exports={write,varints,dir};
