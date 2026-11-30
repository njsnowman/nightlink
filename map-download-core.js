/* Area download planning shared by the app and the desktop downloader (owner request, 0.8.33).
   Sources are limited to ones whose licence allows offline copies: the OpenStreetMap vector build from Protomaps
   (ODbL) and USGS The National Map topo and aerial imagery (U.S. public domain). Pure functions; no network. */
(function(root){
 'use strict';
 const SOURCES={
  'protomaps':{id:'protomaps',name:'Streets – vector (OpenStreetMap / Protomaps)',kind:'vector',format:'pbf',minZoom:0,maxZoom:15,defaultMax:14,avgKB:18,attribution:'© OpenStreetMap contributors · Protomaps',licence:'OpenStreetMap data is available under the Open Database License (ODbL). Keep the attribution with the map.',region:null},
  'usgs-topo':{id:'usgs-topo',name:'USGS Topo (U.S., public domain)',kind:'raster',format:'png',minZoom:0,maxZoom:16,defaultMax:15,avgKB:28,url:'https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/{z}/{y}/{x}',attribution:'USGS The National Map: 3DEP, NHD, NLCD, Census, USFS, Natural Earth and NOAA (public domain)',licence:'USGS The National Map base maps are U.S. public domain.',region:'us'},
  'usgs-imagery':{id:'usgs-imagery',name:'USGS aerial imagery – NAIP (U.S., public domain)',kind:'raster',format:'jpg',minZoom:0,maxZoom:16,defaultMax:16,avgKB:40,url:'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}',attribution:'USGS The National Map: USDA/NAIP and USGS orthoimagery (public domain)',licence:'USGS The National Map imagery is U.S. public domain.',region:'us'}
 };
 const MAX_TILES=60000;
 // U.S. states and territories, generous box incl. Alaska, Hawaii and Puerto Rico.
 const US=[[-179.2,18.9,-66.9,71.4],[-68,17.6,-64.5,18.6],[144.6,13.2,146.1,20.6],[-171,-14.6,-168,-11]];
 const clampLat=v=>Math.max(-85.0511,Math.min(85.0511,v));
 const lon2x=(lon,z)=>Math.floor((lon+180)/360*2**z),lat2y=(lat,z)=>{const r=clampLat(lat)*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z);};
 function normalize(b){if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite))throw new Error('Choose an area on the map.');let [w,s,e,n]=b;w=Math.max(-180,Math.min(180,w));e=Math.max(-180,Math.min(180,e));s=clampLat(s);n=clampLat(n);if(!(w<e&&s<n))throw new Error('Choose an area on the map.');return [w,s,e,n];}
 function range(b,z){const [w,s,e,n]=normalize(b),max=2**z-1;return {z,x0:Math.max(0,lon2x(w,z)),x1:Math.min(max,lon2x(e,z)),y0:Math.max(0,lat2y(n,z)),y1:Math.min(max,lat2y(s,z))};}
 function count(b,minZoom,maxZoom){let n=0;for(let z=minZoom;z<=maxZoom;z++){const r=range(b,z);n+=(r.x1-r.x0+1)*(r.y1-r.y0+1);}return n;}
 function* tiles(b,minZoom,maxZoom){for(let z=minZoom;z<=maxZoom;z++){const r=range(b,z);for(let x=r.x0;x<=r.x1;x++)for(let y=r.y0;y<=r.y1;y++)yield [z,x,y];}}
 const inUS=b=>{const [w,s,e,n]=normalize(b);return US.some(([a,c,d,f])=>w<d&&e>a&&s<f&&n>c);};
 function plan({source,bounds,maxZoom,name}){const src=SOURCES[source];if(!src)throw new Error('Choose a map source.');const b=normalize(bounds);const max=Math.max(src.minZoom,Math.min(src.maxZoom,Number.isInteger(maxZoom)?maxZoom:src.defaultMax));
  if(src.region==='us'&&!inUS(b))throw new Error(src.name+' covers the United States only. Choose an area in the U.S. or use the Streets source.');
  const n=count(b,src.minZoom,max);if(n>MAX_TILES)throw new Error('This area needs '+n.toLocaleString('en-US')+' tiles; the limit is '+MAX_TILES.toLocaleString('en-US')+'. Choose a smaller area or a lower detail level.');
  const clean=String(name||'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,60)||'Offline area';
  return {source:src.id,bounds:b,minZoom:src.minZoom,maxZoom:max,name:clean,file:clean+'.mbtiles',tiles:n,estimateBytes:Math.round(n*src.avgKB*1024),kind:src.kind,format:src.format,attribution:src.attribution};}
 const tileUrl=(src,z,x,y)=>src.url.replace('{z}',z).replace('{x}',x).replace('{y}',y);
 const core={SOURCES,MAX_TILES,normalize,range,count,tiles,inUS,plan,tileUrl,lon2x,lat2y};
 root.NightlinkMapDownload=core;if(typeof module==='object'&&module.exports)module.exports=core;
})(typeof window==='object'?window:globalThis);
