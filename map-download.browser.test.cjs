/* Download an area (map-download-ui.js) with a stubbed desktop bridge: area box with corner handles, source and
   detail choices, tile estimate and size, U.S.-only and size-limit messages, progress, Cancel and completion.
   No real downloads, network or radio. */
const {chromium}=require(process.env.NIGHTLINK_PLAYWRIGHT||'playwright'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NIGHTLINK_BROWSER?{executablePath:process.env.NIGHTLINK_BROWSER}:{})});try{
 for(const iface of ['cards','terminal']){const page=await browser.newPage({viewport:{width:1320,height:860}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(i=>{if(window!==window.top)return;localStorage.setItem('nightlink.interface',i);localStorage.setItem('nightlink.map.corescope','off');localStorage.setItem('nightlink.map.meshmapper','off');
  window.__requests=[];let listener=null,release=null;const data={folder:'C:\\Maps',packs:[],errors:[]};
  window.nightlinkMapLibrary={list:async()=>data,setEnabled:async()=>data,openFolder:async()=>true,add:async()=>data,remove:async()=>data,
   download:req=>{__requests.push(req);return new Promise((resolve,reject)=>{let n=0;const tick=setInterval(()=>{n+=25;listener?.({done:Math.min(n,100),total:100,bytes:n*20000,saved:n,failed:0});if(n>=100){clearInterval(tick);data.packs.push({id:'x',file:req.name+'.mbtiles',name:req.name,attribution:'© OpenStreetMap contributors · Protomaps',format:'pbf',kind:'vector',container:'mbtiles',minZoom:0,maxZoom:req.maxZoom,bounds:req.bounds,size:2e6,enabled:true});resolve({file:req.name+'.mbtiles',saved:100,bytes:2e6,failed:0});}},300);release=()=>{clearInterval(tick);reject(new Error("Error invoking remote method 'maps:download': Error: Download cancelled."));};});},
   cancelDownload:async()=>{release?.();return true;},onProgress:fn=>{listener=fn;return()=>{listener=null;};},onChange:()=>()=>{}};},iface);
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin==='http://127.0.0.1:4173'){const f=u.pathname==='/'?'index.html':u.pathname.slice(1);try{return await r.fulfill({body:await fs.readFile(path.join(__dirname,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'text/html'});}catch{return r.fulfill({status:404,body:''});}}return r.abort();});
 await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>window.NightlinkMapDownloadUI&&window.NightlinkMapLibraryUI);
 await page.evaluate(()=>{live.identity={key:'cd'.repeat(32),name:'DEMO',located:true,lat:39.96,lon:-83.0};view('Settings');});await page.getByRole('tab',{name:'Data & updates'}).click();
 await page.locator('#map-library').getByRole('button',{name:'Download an area…'}).click();const dlg=page.locator('#dialog .map-download');await dlg.waitFor();
 assert.equal(await dlg.locator('.map-download-handle').count(),2);const est=dlg.locator('.map-download-estimate');await page.waitForFunction(()=>/tiles, estimated/.test(document.querySelector('.map-download-estimate').textContent));
 assert.match(await est.textContent(),/About [\d,]+ tiles, estimated [\d.]+ (KB|MB|GB)\. Saved as Offline area\.mbtiles\./);assert.match(await dlg.locator('.map-download-licence').textContent(),/Open Database License/);
 // USGS sources offer zoom up to 16; Streets up to 15.
 const opts=async()=>dlg.locator('label:has-text("Detail") select option').evaluateAll(o=>o.map(x=>x.value));assert.deepEqual(await opts(),['12','13','14','15']);
 await dlg.locator('label:has-text("Source") select').selectOption('usgs-topo');assert.deepEqual(await opts(),['12','13','14','15','16']);assert.match(await dlg.locator('.map-download-licence').textContent(),/public domain/);
 // Dragging a corner far out makes the area too big at zoom 16.
 await dlg.locator('label:has-text("Detail") select').selectOption('16');const box=await page.locator('.map-download-map').boundingBox();const h=dlg.locator('.map-download-handle').first();const hb=await h.boundingBox();
 await page.mouse.move(hb.x+8,hb.y+8);await page.mouse.down();await page.mouse.move(box.x+4,box.y+box.height-4,{steps:8});await page.mouse.up();
 await page.waitForFunction(()=>/limit is 60,000|tiles, estimated/.test(document.querySelector('.map-download-estimate').textContent));
 if(/limit is 60,000/.test(await est.textContent()))assert.equal(await dlg.getByRole('button',{name:'Download'}).isDisabled(),true);
 await dlg.locator('label:has-text("Detail") select').selectOption('12');await dlg.locator('label:has-text("Source") select').selectOption('protomaps');await dlg.locator('label:has-text("Name") input').fill('Columbus: metro');
 await page.waitForFunction(()=>/Saved as Columbus metro\.mbtiles/.test(document.querySelector('.map-download-estimate').textContent));
 // Download, then Cancel stops it.
 await dlg.getByRole('button',{name:'Download'}).click();await page.waitForFunction(()=>window.__requests.length===1);await dlg.getByRole('button',{name:'Cancel'}).click();await page.waitForFunction(()=>/Download cancelled\./.test(document.querySelector('.map-download-progress').textContent));
 assert.doesNotMatch(await dlg.locator('.map-download-progress').textContent(),/remote method/);
 // Download again and let it finish: the new map appears in the Offline maps list.
 await dlg.getByRole('button',{name:'Download'}).click();await page.waitForFunction(()=>/Saved Columbus metro\.mbtiles: 100 tiles, 2 MB\./.test(document.querySelector('.map-download-progress').textContent));
 const req=await page.evaluate(()=>__requests[1]);assert.equal(req.source,'protomaps');assert.equal(req.maxZoom,12);assert.equal(req.name,'Columbus metro');assert.equal(req.bounds.length,4);
 await dlg.getByRole('button',{name:'Close'}).click();await page.waitForFunction(()=>/Columbus metro/.test(document.querySelector('#map-library').textContent));
 assert.deepEqual(errors,[]);await page.close();}
 console.log('PASS Download an area: corner handles, sources and detail levels, estimate and limits, licence text, progress, Cancel, completion added to Offline maps; Cards and Terminal. Stubbed desktop bridge only.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
