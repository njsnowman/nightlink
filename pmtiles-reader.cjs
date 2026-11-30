'use strict';
/* Minimal read-only PMTiles v3 reader (spec: github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md).
   Works over any byte source: a local file, or HTTP range requests (used by the area downloader). */
const zlib=require('node:zlib');
const COMPRESSION={0:'unknown',1:'none',2:'gzip',3:'brotli',4:'zstd'},TYPES={0:'unknown',1:'mvt',2:'png',3:'jpeg',4:'webp',5:'avif'};
function u64(b,o){return Number(b.readBigUInt64LE(o));}
function parseHeader(b){if(b.length<127||b.toString('ascii',0,7)!=='PMTiles')throw new Error('Not a PMTiles file.');if(b[7]!==3)throw new Error('Unsupported PMTiles version '+b[7]+'; version 3 is required.');
 return {rootOffset:u64(b,8),rootLength:u64(b,16),metadataOffset:u64(b,24),metadataLength:u64(b,32),leafOffset:u64(b,40),leafLength:u64(b,48),dataOffset:u64(b,56),dataLength:u64(b,64),addressed:u64(b,72),entries:u64(b,80),contents:u64(b,88),clustered:b[96]===1,internalCompression:COMPRESSION[b[97]]||'unknown',tileCompression:COMPRESSION[b[98]]||'unknown',tileType:TYPES[b[99]]||'unknown',minZoom:b[100],maxZoom:b[101],bounds:[b.readInt32LE(102)/1e7,b.readInt32LE(106)/1e7,b.readInt32LE(110)/1e7,b.readInt32LE(114)/1e7],centerZoom:b[118],center:[b.readInt32LE(119)/1e7,b.readInt32LE(123)/1e7]};}
function decompress(buf,kind){if(kind==='none')return buf;if(kind==='gzip')return zlib.gunzipSync(buf);if(kind==='brotli')return zlib.brotliDecompressSync(buf);throw new Error('Unsupported PMTiles compression: '+kind+'.');}
function varint(b,state){let r=0n,shift=0n;for(;;){if(state.p>=b.length)throw new Error('Damaged PMTiles directory.');const c=b[state.p++];r|=BigInt(c&0x7f)<<shift;if(c<0x80)return Number(r);shift+=7n;if(shift>63n)throw new Error('Damaged PMTiles directory.');}}
function parseDirectory(b){const s={p:0},n=varint(b,s);if(n>2e7)throw new Error('Damaged PMTiles directory.');const e=new Array(n);let id=0;for(let i=0;i<n;i++){id+=varint(b,s);e[i]={tileId:id,runLength:1,length:0,offset:0};}for(let i=0;i<n;i++)e[i].runLength=varint(b,s);for(let i=0;i<n;i++)e[i].length=varint(b,s);for(let i=0;i<n;i++){const v=varint(b,s);e[i].offset=v===0&&i>0?e[i-1].offset+e[i-1].length:v-1;}return e;}
// Hilbert tile id (PMTiles v3).
function zxyToTileId(z,x,y){if(z>26)throw new Error('Zoom above 26 is not supported.');const n=2**z;if(x<0||y<0||x>=n||y>=n)throw new Error('Tile outside zoom '+z+'.');let acc=0;for(let i=0;i<z;i++)acc+=4**i;let d=0,rx,ry,tx=x,ty=y;for(let s=n/2;s>=1;s/=2){rx=(tx&s)>0?1:0;ry=(ty&s)>0?1:0;d+=s*s*((3*rx)^ry);if(ry===0){if(rx===1){tx=s-1-tx;ty=s-1-ty;}const t=tx;tx=ty;ty=t;}}return acc+d;}
function find(entries,id){let lo=0,hi=entries.length-1;while(lo<=hi){const m=(lo+hi)>>1,c=id-entries[m].tileId;if(c>0)lo=m+1;else if(c<0)hi=m-1;else return entries[m];}if(hi>=0){const e=entries[hi];if(e.runLength===0)return e;if(id-e.tileId<e.runLength)return e;}return null;}
class PMTilesReader{
 constructor(getBytes){this.getBytes=getBytes;this.cache=new Map();}
 async header(){if(!this._h){const b=await this.getBytes(0,16384);this._h=parseHeader(b);const h=this._h;this._rootBytes=h.rootOffset+h.rootLength<=b.length?b.subarray(h.rootOffset,h.rootOffset+h.rootLength):null;}return this._h;}
 async metadata(){const h=await this.header();if(!h.metadataLength)return {};try{return JSON.parse(decompress(await this.getBytes(h.metadataOffset,h.metadataLength),h.internalCompression).toString('utf8'));}catch{return {};}}
 async directory(offset,length,root=false){const key=offset+':'+length;if(this.cache.has(key))return this.cache.get(key);const h=await this.header();const raw=root&&this._rootBytes?this._rootBytes:await this.getBytes(offset,length);const d=parseDirectory(decompress(raw,h.internalCompression));if(this.cache.size>64)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,d);return d;}
 // Returns {offset,length} of the tile's bytes in the archive, or null.
 async locate(z,x,y){const h=await this.header();if(z<h.minZoom||z>h.maxZoom)return null;const id=zxyToTileId(z,x,y);let off=h.rootOffset,len=h.rootLength,root=true;for(let depth=0;depth<4;depth++){const dir=await this.directory(off,len,root);root=false;const e=find(dir,id);if(!e)return null;if(e.runLength>0)return {offset:h.dataOffset+e.offset,length:e.length};off=h.leafOffset+e.offset;len=e.length;}return null;}
 async tile(z,x,y){const at=await this.locate(z,x,y);if(!at)return null;const h=await this.header();return decompress(await this.getBytes(at.offset,at.length),h.tileCompression);}
}
module.exports={PMTilesReader,parseHeader,parseDirectory,zxyToTileId,decompress};
