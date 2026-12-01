/* Shared map style catalog (owner request, 0.8.33): one list of online base maps for every map.
   Each style carries its tile URL, attribution, source zoom limit and terms note. Styles that need a provider
   API key appear only after the key is entered in Settings > Maps. "Auto" follows the interface and skin.
   Visual base maps never supply RF elevation data. No style is downloaded for offline use here. */
(function(root){
 'use strict';
 const OSM='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
 const usgs=(id,name,service,credit,group)=>({id,name,group,url:'https://basemap.nationalmap.gov/arcgis/rest/services/'+service+'/MapServer/tile/{z}/{y}/{x}',nativeZoom:16,dark:false,credit:'<a href="https://www.usgs.gov/programs/national-geospatial-program/national-map" target="_blank" rel="noopener">USGS The National Map</a> · '+credit,note:'U.S. coverage; public domain. Source detail through zoom 16; closer views enlarge tiles.'});
 const STYLES=[
  {id:'streets',name:'Streets · OpenStreetMap',group:'Streets',url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',nativeZoom:19,dark:false,credit:OSM,note:'Street reference map. Light use under the OpenStreetMap tile usage policy; not for bulk download.'},
  {id:'light',name:'Light · CARTO',group:'Streets',url:'https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',nativeZoom:20,dark:false,credit:OSM+' &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',note:'Plain light map with low-contrast streets, so radio overlays stand out.'},
  {id:'dark',name:'Dark · CARTO',group:'Streets',url:'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',nativeZoom:20,dark:true,credit:OSM+' &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',note:'Dark map for Terminal, Tactical, Military and night use.'},
  {id:'opentopo',name:'Topo · OpenTopoMap',group:'Terrain',url:'https://tile.opentopomap.org/{z}/{x}/{y}.png',nativeZoom:17,dark:false,credit:'Map data: '+OSM+', SRTM · Map style: &copy; <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a> (CC-BY-SA)',note:'Worldwide contours, hill shading and peaks. Useful for line of sight. Source detail through zoom 17.'},
  usgs('topo','U.S. topographic · USGS','USGSTopo','3DEP, NHD, NLCD, Census, USFS, Natural Earth and NOAA','Terrain'),
  usgs('relief','U.S. shaded relief · USGS','USGSShadedReliefOnly','3DEP and GMTED2010','Terrain'),
  {id:'esri',name:'Satellite · Esri World Imagery',group:'Imagery',url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',nativeZoom:19,dark:true,credit:'Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community',note:'Worldwide satellite imagery for viewing online only; Esri terms do not allow offline copies.'},
  usgs('imagery','U.S. aerial imagery · USGS','USGSImageryOnly','USDA/NAIP and USGS','Imagery'),
  usgs('hybrid','U.S. imagery + contours · USGS','USGSImageryTopo','US Topo and USDA/NAIP','Imagery'),
  {id:'maptiler',name:'Outdoor · MapTiler',group:'With API key',key:'maptiler',url:'https://api.maptiler.com/maps/outdoor-v2/256/{z}/{x}/{y}.png?key={key}',nativeZoom:20,dark:false,credit:'&copy; <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">MapTiler</a> '+OSM,note:'Outdoor style with trails and contours. Needs a MapTiler API key (free tier available).'},
  {id:'stadia',name:'Outdoors · Stadia Maps',group:'With API key',key:'stadia',url:'https://tiles.stadiamaps.com/tiles/outdoors/{z}/{x}/{y}.png?api_key={key}',nativeZoom:20,dark:false,credit:'&copy; <a href="https://stadiamaps.com/" target="_blank" rel="noopener">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> '+OSM,note:'Outdoor style. Needs a Stadia Maps API key (free tier available).'},
  {id:'thunderforest',name:'Landscape · Thunderforest',group:'With API key',key:'thunderforest',url:'https://tile.thunderforest.com/landscape/{z}/{x}/{y}.png?apikey={key}',nativeZoom:22,dark:false,credit:'Maps &copy; <a href="https://www.thunderforest.com/" target="_blank" rel="noopener">Thunderforest</a>, Data '+OSM,note:'Landscape style with terrain. Needs a Thunderforest API key (free tier available).'}
 ];
 // Offline vector styles: drawn from vector packs in the offline maps folder (map-vector.js); listed only when one is on.
 const VECTOR=[['vec-light','Light'],['vec-dark','Dark'],['vec-terminal','Terminal (VGA)'],['vec-red','Red light (night vision)'],['vec-military','Military (olive)']].map(([id,n])=>({id,name:n+' · offline vector',group:'Offline vector',vector:true,palette:id.slice(4),url:'nltiles://vector/{z}/{x}/{y}.mvt',nativeZoom:15,dark:id!=='vec-light',credit:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors · <a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a>',note:'Drawn from your offline vector maps; sharp at every zoom, no Internet needed. Areas outside the installed packs stay blank.'}));
 STYLES.push(...VECTOR);
 const PROVIDERS={maptiler:'MapTiler',stadia:'Stadia Maps',thunderforest:'Thunderforest'};
 const STYLE_KEY='nightlink.map-style',KEY_PREFIX='nightlink.map-key.';
 const byId=id=>STYLES.find(s=>s.id===id)||null;
 const cleanKey=v=>String(v??'').trim().replace(/[^A-Za-z0-9._-]/g,'').slice(0,128);
 // Auto: dark map for Terminal and the dark skins, street map otherwise. Red light keeps its red filter on top.
 function autoFor({iface,skin,vector=false}={}){if(vector){if(iface==='terminal')return 'vec-terminal';if(skin==='red')return 'vec-red';if(skin==='military')return 'vec-military';if(skin==='tactical')return 'vec-dark';}return iface==='terminal'||['tactical','military','red'].includes(skin)?'dark':'streets';}
 function available(keys={},vector=false){return STYLES.filter(s=>(!s.key||cleanKey(keys[s.key]))&&(!s.vector||vector));}
 function resolve(choice,{iface,skin,keys={},vector=false}={}){const id=choice==='auto'||!choice?autoFor({iface,skin,vector}):choice;const s=byId(id);if(!s||s.key&&!cleanKey(keys[s.key])||s.vector&&!vector)return byId(choice==='auto'?'streets':autoFor({iface,skin,vector}))||STYLES[0];return s;}
 function url(style,keys={}){return style.key?style.url.replace('{key}',encodeURIComponent(cleanKey(keys[style.key]))):style.url;}
 const core={STYLES,PROVIDERS,STYLE_KEY,KEY_PREFIX,byId,autoFor,available,resolve,url,cleanKey};
 if(typeof module==='object'&&module.exports){module.exports=core;return;}
 const ls=root.localStorage;
 const keys=()=>{const out={};for(const p of Object.keys(PROVIDERS))try{out[p]=ls.getItem(KEY_PREFIX+p)||'';}catch{out[p]='';}return out;};
 const choice=()=>{try{const v=ls.getItem(STYLE_KEY);return v==='auto'||byId(v)?v:'auto';}catch{return 'auto';}};
 const vector=()=>!!root.NightlinkMapLibraryUI?.vectorActive?.();
 const context=()=>({iface:root.document?.documentElement?.dataset?.interface,skin:root.document?.documentElement?.dataset?.cardsSkin,keys:keys(),vector:vector()});
 function set(id){if(id!=='auto'&&!byId(id))throw Error('Unknown map style');try{ls.setItem(STYLE_KEY,id);}catch{}root.dispatchEvent(new CustomEvent('nightlink-map-style'));}
 function setKey(provider,value){if(!PROVIDERS[provider])throw Error('Unknown map provider');const v=cleanKey(value);try{v?ls.setItem(KEY_PREFIX+provider,v):ls.removeItem(KEY_PREFIX+provider);}catch{}root.dispatchEvent(new CustomEvent('nightlink-map-style'));}
 const current=()=>resolve(choice(),context());
 root.NightlinkMapStyles={...core,keys,choice,set,setKey,current,context,available:()=>available(keys(),vector()),tileUrl:s=>url(s,keys())};
})(typeof window==='object'?window:globalThis);
