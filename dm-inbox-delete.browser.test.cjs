/* Direct Messages page Delete (owner request): clearing a DM conversation from its row after confirmation, with Undo,
   and offering Remove from radio for a radio contact without saved messages. Synthetic data; radio commands blocked. */
const {chromium}=require(process.env.NIGHTLINK_PLAYWRIGHT||'playwright'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const serve=async r=>{const u=new URL(r.request().url());if(u.origin!=='http://127.0.0.1:4173')return r.abort();const f=u.pathname==='/'?'index.html':u.pathname.slice(1);try{await r.fulfill({body:await fs.readFile(path.join(__dirname,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'text/html'});}catch{await r.fulfill({status:404,body:''});}};
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NIGHTLINK_BROWSER?{executablePath:process.env.NIGHTLINK_BROWSER}:{})});try{
 for(const iface of ['cards','terminal']){const page=await browser.newPage({viewport:{width:1320,height:860}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(i=>{try{localStorage.setItem('nightlink.interface',i);}catch{}},iface);await page.route('**/*',serve);await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>window.NightlinkDelete&&window.NightlinkContactDeletion);
  await page.evaluate(()=>{window.__sends=[];radioSession.request=ble.command=(...a)=>{window.__sends.push(a);throw Error('Radio blocked in fixture');};live.identity={key:'cd'.repeat(32),name:'DEMO HQ'};live.sync='ready';try{ble.state='connected';}catch{}
   const dave={key:'2d'.repeat(32),name:'Dave Henderson',type:1},ky={key:'4b'.repeat(32),name:'KY.BOO.OhDeer.Obs',type:1};live.contacts=[dave,ky];const t={kind:'direct',key:dave.key,name:dave.name},c=conversationId(t),n=Math.floor(Date.now()/1000);
   live.messages=[1,2].map(i=>({id:'d'+i,conversation:c,target:t,kind:'direct',sender:i===2?'DEMO HQ':dave.name,text:'Radio Check '+i,timestamp:n-300+i*60,own:i===2,status:'Delivered'}));saveHistory();view('Direct Messages');});
  const rows=page.locator('#dm-inbox-list .dm-inbox-row');await rows.first().waitFor();assert.equal(await rows.count(),2);
  const dave=rows.filter({hasText:'Dave Henderson'}),del=dave.getByRole('button',{name:'Delete conversation with Dave Henderson'});assert.ok(await del.isVisible());
  assert.equal(await rows.filter({hasText:'KY.BOO'}).getByRole('button',{name:/Remove KY\.BOO\.OhDeer\.Obs from the radio/}).count(),1);
  // Cancel keeps the messages; confirm clears them; Undo restores them.
  await del.click();await page.locator('#delete-confirm').waitFor();await page.getByRole('button',{name:'Cancel'}).click();assert.equal(await page.evaluate(()=>live.messages.length),2);
  await dave.getByRole('button',{name:/Delete conversation/}).click();await page.locator('#delete-confirm').click();assert.equal(await page.evaluate(()=>live.messages.length),0);
  await page.locator('.delete-undo button').click();assert.equal(await page.evaluate(()=>live.messages.length),2);
  // A contact without saved messages opens the reviewed Remove from radio dialog; going back sends nothing.
  await rows.filter({hasText:'KY.BOO'}).getByRole('button',{name:/Remove/}).click();await page.locator('#delete-contact-panel').waitFor();assert.match(await page.locator('#delete-contact-name').textContent(),/KY\.BOO/);
  await page.locator('#delete-contact-cancel').click();assert.deepEqual(await page.evaluate(()=>window.__sends),[]);
  await page.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();});
  // The row's own Open DM still works.
  await dave.locator('.dm-inbox-contact').click();await page.locator('.dm-window').first().waitFor();
  assert.deepEqual(errors,[]);await page.close();}
 console.log('PASS Direct Messages page Delete: confirm/cancel, clear with Undo, Remove from radio for contacts without messages, Open DM kept; Cards and Terminal. Synthetic only; no radio commands.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
