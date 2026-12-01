'use strict';
/* Test-only Mapbox Vector Tile encoder (protobuf, spec 2.1) for polygon and line features with string properties. */
const vi=n=>{const o=[];n=BigInt(n);do{let b=Number(n&0x7fn);n>>=7n;if(n>0n)b|=0x80;o.push(b);}while(n>0n);return o;};
const key=(f,w)=>vi((f<<3)|w),zz=n=>(n<<1)^(n>>31);
const lenField=(f,bytes)=>[...key(f,2),...vi(bytes.length),...bytes];
const str=s=>[...Buffer.from(s,'utf8')];
function geometry(type,rings){const out=[];let cx=0,cy=0;for(const ring of rings){const [x0,y0]=ring[0];out.push((1&7)|(1<<3),zz(x0-cx),zz(y0-cy));cx=x0;cy=y0;const rest=ring.slice(1);out.push((2&7)|(rest.length<<3));for(const [x,y] of rest){out.push(zz(x-cx),zz(y-cy));cx=x;cy=y;}if(type===3)out.push((7&7)|(1<<3));}return out;}
function layer(name,features,extent=4096){const keys=[],vals=[],feats=[];for(const f of features){const tags=[];for(const [k,v] of Object.entries(f.properties||{})){let ki=keys.indexOf(k);if(ki<0){keys.push(k);ki=keys.length-1;}let vi2=vals.indexOf(String(v));if(vi2<0){vals.push(String(v));vi2=vals.length-1;}tags.push(ki,vi2);}
  const g=geometry(f.type,f.rings),packed=g.flatMap(vi),packedTags=tags.flatMap(vi);feats.push([...(packedTags.length?lenField(2,packedTags):[]),...key(3,0),...vi(f.type),...lenField(4,packed)]);}
 return [...key(15,0),...vi(2),...lenField(1,str(name)),...feats.flatMap(b=>lenField(2,b)),...keys.flatMap(k=>lenField(3,str(k))),...vals.flatMap(v=>lenField(4,lenField(1,str(v)))),...key(5,0),...vi(extent)];}
function tile(layers){return Buffer.from(layers.flatMap(([n,f])=>lenField(3,layer(n,f))));}
module.exports={tile};
