/* Offline vector styles (map-vector.js, protomaps-leaflet): listed only when a vector pack is on, drawn from
   nltiles://vector tiles in each palette (Terminal VGA blue water, Red light, Military), Auto picks the skin's
   vector style, and the raster street layer is removed while a vector style is shown. The disk library and
   nltiles: responses are stubbed with a generated vector tile; no network or radio. */
const {chromium}=require(process.env.NIGHTLINK_PLAYWRIGHT||'playwright'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {tile}=require('./mvt-test-encoder.cjs');
const square=[[[0,0],[4096,0],[4096,4096],[0,4096],[0,0]]];
const TILE=[...tile([['earth',[{type:3,properties:{kind:'earth'},rings:square}]],['water',[{type:3,properties:{kind:'water'},rings:[[[0,0],[4096,0],[4096,2048],[0,2048],[0,0]]]}]],['roads',[{type:2,properties:{kind:'highway',name:'Main St'},rings:[[[0,3000],[4096,3000]]]}]]])];
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NIGHTLINK_BROWSER?{executablePath:process.env.NIGHTLINK_BROWSER}:{})});try{
 const page=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(bytes=>{if(window!==window.top)return;localStorage.setItem('nightlink.interface','cards');localStorage.setItem('nightlink.map.corescope','off');localStorage.setItem('nightlink.map.meshmapper','off');
  window.__vectorRequests=0;const real=window.fetch;window.fetch=function(input,init){const url=typeof input==='string'?input:input.url;if(String(url).startsWith('nltiles://vector/')){window.__vectorRequests++;return Promise.resolve(new Response(new Uint8Array(bytes),{status:200,headers:{'content-type':'application/x-protobuf'}}));}return real.apply(this,arguments);};
  const packs=[{id:'ohio.pmtiles',file:'ohio.pmtiles',name:'Ohio streets',attribution:'© OpenStreetMap contributors',format:'mvt',kind:'vector',container:'pmtiles',minZoom:0,maxZoom:15,bounds:null,size:1.9e9,enabled:true}];
  window.nightlinkMapLibrary={list:async()=>({folder:'C:\\Maps',packs:packs.map(p=>({...p})),errors:[]}),setEnabled:async(id,on)=>{packs[0].enabled=on;return {folder:'C:\\Maps',packs:packs.map(p=>({...p})),errors:[]};},openFolder:async()=>true,add:async()=>null,remove:async()=>null,onChange:()=>()=>{}};},TILE);
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin==='http://127.0.0.1:4173'){const f=u.pathname==='/'?'index.html':u.pathname.slice(1);try{return await r.fulfill({body:await fs.readFile(path.join(__dirname,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'text/html'});}catch{return r.fulfill({status:404,body:''});}}return r.abort();});
 await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>window.protomapsL&&window.NightlinkVectorMaps&&window.NightlinkMapLibraryUI?.vectorActive());
 assert.ok((await page.evaluate(()=>NightlinkMapStyles.available().map(s=>s.id))).includes('vec-terminal'));
 await page.evaluate(()=>{live.identity={key:'cd'.repeat(32),name:'DEMO',located:true,lat:40,lon:-86};view('Overview');renderMap();});await page.getByRole('button',{name:'Use Radio map'}).click().catch(()=>{});await page.evaluate(()=>{renderMap();networkStreetMap.invalidateSize();});
 const pick=page.locator('#network-street-map .map-style-picker select');await pick.waitFor();assert.ok(await pick.locator('optgroup[label="Offline vector"] option[value=vec-terminal]').count());
 // Sample the vector canvas: the top half of each tile is water, the bottom half land.
 // The library draws each display tile from the data tile one zoom up, so some tiles are all water and some all land.
 const sample=()=>page.evaluate(()=>{const seen=new Set();for(const c of document.querySelectorAll('#network-street-map canvas.leaflet-tile-loaded')){const d=c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data;seen.add('#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join(''));}return [...seen];});
 const expect=async(style,colours)=>{await pick.selectOption(style);await page.waitForFunction(s=>document.querySelector('#network-street-map').dataset.mapStyle===s,style);await page.waitForFunction(()=>window.__vectorRequests>0);
  let got=[];for(let i=0;i<60;i++){await page.waitForTimeout(100);got=await sample();if(colours.every(c=>got.includes(c)))break;}assert.ok(colours.every(c=>got.includes(c)),style+' colours '+JSON.stringify(got));
  assert.equal(await page.locator('#network-street-map img.leaflet-tile').count(),0,'raster layer removed');return got;};
 await expect('vec-terminal',['#00aaaa','#0000aa']);
 await expect('vec-red',['#2a0000','#000000']);
 await expect('vec-military',['#33505b','#2b3322']);
 // Auto in Terminal uses the VGA vector style while a vector pack is on.
 await pick.selectOption('auto');await page.evaluate(()=>{document.documentElement.dataset.interface='terminal';});await page.waitForFunction(()=>document.querySelector('#network-street-map').dataset.mapStyle==='vec-terminal');
 // Turning the pack off removes the vector styles and returns to a raster style.
 await page.evaluate(async()=>{await nightlinkMapLibrary.setEnabled('ohio.pmtiles',false);await NightlinkMapLibraryUI.refresh();});await page.waitForFunction(()=>document.querySelector('#network-street-map').dataset.mapStyle==='dark');
 assert.equal(await pick.locator('option[value=vec-terminal]').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS offline vector styles: listed with a vector pack, Terminal/Red light/Military palettes drawn from nltiles:, raster layer removed, Auto follows interface, pack off returns to raster. Stubbed tiles only.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
