/* Route control: route chip on a DM, editor with Custom path (search, add, reorder, ambiguity warning), Flood, Use last
   heard route, lock (no flood fallback), Terminal /route; writes go through radioSession.setPath/resetPath to a simulated
   radio that answers CMD_GET_CONTACT_BY_KEY (30), CMD_ADD_UPDATE_CONTACT (9) and CMD_RESET_PATH (13). Synthetic only. */
const {chromium}=require(process.env.NIGHTLINK_PLAYWRIGHT||'playwright'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const serve=async r=>{const u=new URL(r.request().url());if(u.origin!=='http://127.0.0.1:4173')return r.abort();const f=u.pathname==='/'?'index.html':u.pathname.slice(1);try{await r.fulfill({body:await fs.readFile(path.join(__dirname,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html'});}catch{await r.fulfill({status:404,body:''});}};
const DAVE='2de9f9b5767d73545d8376d23e0389b6956e35ac7aba1a4d35576444a23e9d9e';
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NIGHTLINK_BROWSER?{executablePath:process.env.NIGHTLINK_BROWSER}:{})});try{
 for(const iface of ['cards','terminal']){const page=await browser.newPage({viewport:{width:1320,height:860}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(i=>{try{if(!sessionStorage.getItem('seeded')){localStorage.setItem('nightlink.interface',i);sessionStorage.setItem('seeded','1');}}catch{}},iface);await page.route('**/*',serve);await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>window.NightlinkRoute);
  await page.evaluate(DAVE=>{const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),bytes=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
   const store=new Map();const add=(key,name,type,pathLength=255,path='')=>{const f=new Uint8Array(148);f[0]=3;f.set(bytes(key),1);f[33]=type;f[34]=0;f[35]=pathLength;if(path)f.set(bytes(path),36);f.set(new TextEncoder().encode(name),100);store.set(key,f);};
   add(DAVE,'KD9GUD-1',1);add('7f'+'1'.repeat(62),'Tower',2);add('a3'+'2'.repeat(62),'Ridge',2);add('a3ff'+'3'.repeat(60),'Ridge West',2);add('33'+'4'.repeat(62),'Hill',2);
   window.__frames=[];radioSession.request=async(cmd,type)=>{const c=Uint8Array.from(cmd);window.__frames.push([c[0],c.length,c[35],hex(c.slice(36,40))]);const key=hex(c.slice(1,33));
    if(c[0]===30){const f=store.get(key);if(!f){const e=new Error('not found');e.radioCode=2;throw e;}return f.slice();}if(c[0]===9){const f=new Uint8Array(148);f.set(c.slice(0,144));f[0]=3;store.set(key,f);return new Uint8Array([0]);}if(c[0]===13){const f=store.get(key);f[35]=255;f.fill(0,36,100);return new Uint8Array([0]);}throw Error('Radio blocked in fixture');};
   ble.command=()=>{throw Error('Radio blocked in fixture');};radioSession.ready=true;radioSession.configuring=false;
   live.identity={key:'cd'.repeat(32),name:'DEMO HQ',frequency:910.525,txPower:22};live.sync='ready';live.channels=[{slot:0,id:'01'.repeat(12),name:'Public'}];
   const parse=f=>({key:hex(f.slice(1,33)),type:f[33],flags:f[34],pathLength:f[35],path:hex(f.slice(36,100)),name:new TextDecoder().decode(f.slice(100,132)).replace(/\0.*$/,''),lastAdvert:0});
   radioSession.contacts=[...store.values()].map(parse);live.contacts=radioSession.contacts.map(c=>({...c}));radioSession.addEventListener('contacts',e=>{live.contacts=e.detail.map(c=>({...c}));});
   window.__selectDave=()=>{selectConversation({kind:'direct',key:DAVE,name:'KD9GUD-1'});};window.__selectDave();},DAVE);
  const pathOf=()=>page.evaluate(k=>{const c=live.contacts.find(x=>x.key===k);return [c.pathLength,c.pathLength===255?'':String(c.path).slice(0,8)];},DAVE);
  if(iface==='cards'){
   const chip=page.locator('#route-chip');await chip.waitFor();assert.equal(await chip.textContent(),'Route: Flood');await chip.click();
   const d=page.locator('dialog.route-dialog');await d.waitFor();assert.match(await d.locator('h2').textContent(),/Route to KD9GUD-1/);assert.equal(await d.locator('input[value=last]').isDisabled(),true,'no heard route yet');
   await d.locator('input[value=custom]').check();await d.locator('#route-search').fill('tower');await d.locator('.route-pick').first().click();await d.locator('#route-search').fill('ridge');await d.locator('.route-pick',{hasText:'Ridge ·'}).first().click();
   assert.match(await d.locator('.route-preview').textContent(),/You → Tower \(7f\) → \? \(a3\) → KD9GUD-1/);assert.match(await d.locator('.route-warning').textContent(),/shared by more than one repeater/);
   await d.locator('.route-hop').nth(1).getByRole('button',{name:/Move hop 2 earlier/}).click();assert.match(await d.locator('.route-preview').textContent(),/You → \? \(a3\) → Tower \(7f\)/);
   await d.locator('#route-size').selectOption('2');await d.locator('.route-hop').first().getByRole('button',{name:'Remove hop 1'}).click();await d.locator('#route-search').fill('Ridge West');await d.locator('.route-pick').first().click();
   assert.match(await d.locator('.route-preview').textContent(),/You → Tower \(7f11\) → Ridge West \(a3ff\) → KD9GUD-1/);assert.equal(await d.locator('.route-warning').textContent(),'','2-byte IDs resolve the shared ID');
   await d.locator('#route-lock').check();await d.locator('#route-save').click();await d.waitFor({state:'detached'});
   assert.deepEqual(await pathOf(),[66,'7f11a3ff']);assert.equal(await chip.textContent(),'Route: 2 hops · Tower → Ridge West · locked');
   assert.equal(await page.evaluate(k=>delivery.routeLocked(k),DAVE),true,'delivery skips flood fallback');
   assert.deepEqual(await page.evaluate(()=>__frames.filter(f=>f[0]===9).map(f=>[f[1],f[2],f[3]])),[[144,66,'7f11a3ff']],'one 144-byte update with the new path');
   await page.evaluate(k=>{const t={kind:'direct',key:k,name:'KD9GUD-1'};live.messages.push({id:'h1',conversation:conversationId(t),target:t,kind:'direct',sender:'KD9GUD-1',text:'hi',timestamp:Math.floor(Date.now()/1000),own:false,status:'Received',observedRoute:{path:['33','7f'],direct:false}});renderMessages();},DAVE);
   await chip.click();await d.waitFor();assert.match(await d.locator('label',{has:page.locator('input[value=last]')}).textContent(),/Tower \(7f\) → Hill \(33\)/);await d.locator('input[value=last]').check();await d.locator('#route-lock').uncheck();await d.locator('#route-save').click();await d.waitFor({state:'detached'});
   assert.deepEqual(await pathOf(),[2,'7f330000']);assert.equal(await chip.textContent(),'Route: 2 hops · Tower → Hill');
   await chip.click();await d.waitFor();await d.locator('input[value=flood]').check();await d.locator('#route-save').click();await d.waitFor({state:'detached'});assert.deepEqual(await pathOf(),[255,'']);assert.equal(await chip.textContent(),'Route: Flood');
   if(process.env.NIGHTLINK_SCREENSHOTS){await chip.click();await d.waitFor();await d.locator('input[value=custom]').check();await d.locator('#route-search').fill('tower');await d.locator('.route-pick').first().click();await page.screenshot({path:path.join(process.env.NIGHTLINK_SCREENSHOTS,'Route-editor.png')});await d.getByRole('button',{name:'Cancel'}).click();}
  }else{
   await page.evaluate(()=>view('Messages'));const send=async t=>{await page.locator('#mrc-input').fill(t);await page.locator('#mrc-input').press('Enter');await page.waitForTimeout(150);};
   await send('/query KD9GUD-1');await send('/route');assert.match(await page.locator('#mrc-log').textContent(),/Route to KD9GUD-1: Flood/);
   await send('/route set Tower,Hill');assert.deepEqual(await pathOf(),[2,'7f330000']);assert.match(await page.locator('#mrc-log').textContent(),/Route saved: 7f → 33/);
   await send('/route set Rid');assert.match(await page.locator('#mrc-log').textContent(),/"Ridge" matches 2 repeaters|matches 2 repeaters/);
   await send('/route set 2 Tower,Ridge West');assert.deepEqual(await pathOf(),[66,'7f11a3ff']);
   await send('/route lock on');assert.equal(await page.evaluate(k=>NightlinkRoute.locked(k),DAVE),true);await send('/route auto');assert.equal(await page.evaluate(k=>NightlinkRoute.locked(k),DAVE),false);
   await send('/route flood');assert.deepEqual(await pathOf(),[255,'']);await send('/route last');assert.match(await page.locator('#mrc-log').textContent(),/No path recorded/);
   await send('/msg');await page.locator('#mrc-input').fill('');await send('/query DEMO');await send('/route');}
  assert.deepEqual(errors,[]);await page.close();}
 console.log('PASS Route control: DM route chip, Custom path with search/add/reorder/remove and 2-byte IDs, shared-ID warning, lock without flood fallback, Use last heard route reversed, Flood reset, Terminal /route show/set/lock/auto/flood/last; single 144-byte update with readback. Simulated radio only.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
