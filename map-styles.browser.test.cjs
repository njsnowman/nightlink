/* Map style picker (owner request): picker on the Network map and in Settings > Maps, tile source switching,
   Auto by interface/skin, API-key styles hidden until a key is set, skin filter rules. Tile servers are stubbed
   with one-colour PNGs per host; no real map requests. */
const {chromium}=require(process.env.NIGHTLINK_PLAYWRIGHT||'playwright'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NIGHTLINK_BROWSER?{executablePath:process.env.NIGHTLINK_BROWSER}:{})});try{
 const page=await browser.newPage({viewport:{width:1320,height:860}}),errors=[],hosts=new Set();page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{try{if(!sessionStorage.getItem('seeded')){localStorage.setItem('nightlink.interface','cards');localStorage.setItem('nightlink.map.corescope','off');localStorage.setItem('nightlink.map.meshmapper','off');sessionStorage.setItem('seeded','1');}}catch{}});
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin==='http://127.0.0.1:4173'){const f=u.pathname==='/'?'index.html':u.pathname.slice(1);try{return await r.fulfill({body:await fs.readFile(path.join(__dirname,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'text/html'});}catch{return r.fulfill({status:404,body:''});}}
  if(/tile|basemap|arcgisonline|cartocdn|maptiler|stadiamaps|thunderforest/.test(u.hostname)){hosts.add(u.hostname+(u.search?'?'+u.search.slice(1).split('=')[0]:''));return r.fulfill({body:PNG,contentType:'image/png'});}return r.abort();});
 await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>window.NightlinkMapStyles);
 await page.evaluate(()=>{localStorage.removeItem('nightlink.map-style');live.identity={key:'cd'.repeat(32),name:'DEMO',located:true,lat:40,lon:-86};view('Overview');renderMap();});await page.getByRole('button',{name:'Use Radio map'}).click().catch(()=>{});await page.evaluate(()=>{renderMap();networkStreetMap?.invalidateSize();});
 const picker=page.locator('#network-street-map .map-style-picker select');await picker.waitFor();
 assert.equal(await picker.inputValue(),'auto');assert.match(await picker.locator('option[value=auto]').textContent(),/Streets/);
 await page.waitForFunction(()=>[...document.querySelectorAll('#network-street-map img.leaflet-tile')].some(i=>i.src.includes('tile.openstreetmap.org')));
 // Choose Topo: tiles come from OpenTopoMap and the attribution changes.
 await picker.selectOption('opentopo');await page.waitForFunction(()=>[...document.querySelectorAll('#network-street-map img.leaflet-tile')].some(i=>i.src.includes('tile.opentopomap.org')));
 assert.match(await page.locator('#network-street-map .leaflet-control-attribution').innerText(),/OpenTopoMap/);assert.equal(await page.evaluate(()=>localStorage.getItem('nightlink.map-style')),'opentopo');
 assert.equal(await page.getAttribute('#network-street-map','data-map-style'),'opentopo');
 // Satellite is a dark style: the Tactical skin's street-map filter is not applied to it.
 await picker.selectOption('esri');await page.evaluate(()=>{document.documentElement.dataset.cardsSkin='tactical';});await page.waitForFunction(()=>document.querySelector('#network-street-map').dataset.mapDark==='true');
 assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#network-street-map .leaflet-tile-pane')).filter),'none');
 // Auto in Terminal picks the dark map.
 await picker.selectOption('auto');await page.evaluate(()=>{document.documentElement.dataset.interface='terminal';});await page.waitForFunction(()=>document.querySelector('#network-street-map').dataset.mapStyle==='dark');
 await page.evaluate(()=>{document.documentElement.dataset.interface='cards';delete document.documentElement.dataset.cardsSkin;});
 // API-key styles: hidden until a key is entered in Settings > Maps; the key is sent only to that provider.
 assert.equal(await picker.locator('option[value=maptiler]').count(),0);
 await page.evaluate(()=>view('Settings'));await page.getByRole('tab',{name:'Data & updates'}).click();const setting=page.locator('#map-style-setting');await setting.waitFor({state:'attached'});
 await page.evaluate(()=>{const d=document.querySelector('.map-style-keys');d.open=true;d.scrollIntoView();});
 await page.locator('#map-key-maptiler').fill('test-key_1');await page.locator('#map-key-maptiler').dispatchEvent('change');
 assert.match(await setting.locator('[role=status]').textContent(),/MapTiler key saved/);assert.equal(await page.evaluate(()=>localStorage.getItem('nightlink.map-key.maptiler')),'test-key_1');
 assert.ok(await page.locator('#map-style-select option[value=maptiler]').count());await page.locator('#map-style-select').selectOption('maptiler');
 await page.evaluate(()=>{view('Overview');renderMap();});await page.waitForFunction(()=>[...document.querySelectorAll('#network-street-map img.leaflet-tile')].some(i=>i.src.startsWith('https://api.maptiler.com/')&&i.src.includes('key=test-key_1')));
 // Removing the key falls back to Streets.
 await page.evaluate(()=>NightlinkMapStyles.setKey('maptiler',''));await page.waitForFunction(()=>document.querySelector('#network-street-map').dataset.mapStyle==='streets');
 for(const h of hosts)if(h.startsWith('tile.openstreetmap.org')||h.startsWith('tile.opentopomap.org'))assert.ok(!h.includes('?'),'no key on '+h);
 assert.deepEqual(errors,[]);
 console.log('PASS map styles: Network picker and Settings > Maps, OpenTopoMap/Esri/Dark/MapTiler sources, Auto by interface/skin, API-key styles gated, skin filter off for dark styles. Stubbed tiles only.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
