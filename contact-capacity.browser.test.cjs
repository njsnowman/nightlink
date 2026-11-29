/* Contact list capacity and Contact Book links (owner report: code 3 when adding KD9GUD-1). Counter "N / max on the radio",
   plain error text and a Contact list full dialog with Remove all except favorites when the radio answers code 3, and in the
   Contact Book: add a public key to an existing entry, Add to radio for a key not on the radio, Message for one that is.
   Simulated radio; no physical writes. */
const {chromium}=require('./test-cards-interface.cjs')(require(process.env.NIGHTLINK_PLAYWRIGHT||'playwright')),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const serve=async r=>{const u=new URL(r.request().url());if(u.origin!=='http://127.0.0.1:4173')return r.abort();const f=u.pathname==='/'?'index.html':u.pathname.slice(1);try{await r.fulfill({body:await fs.readFile(path.join(__dirname,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html'});}catch{await r.fulfill({status:404,body:''});}};
const DAVE='2de9f9b5767d73545d8376d23e0389b6956e35ac7aba1a4d35576444a23e9d9e';
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NIGHTLINK_BROWSER?{executablePath:process.env.NIGHTLINK_BROWSER}:{})});try{
 const page=await browser.newPage({viewport:{width:1320,height:860}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',serve);await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>window.NightlinkContactCapacity);
 await page.evaluate(()=>{const hex=n=>n.toString(16).padStart(64,'0');live.identity={key:'cd'.repeat(32),name:'SNOMAN HQ',frequency:910.525,txPower:22,maxContacts:350};live.sync='ready';radioSession.identity=live.identity;radioSession.ready=true;radioSession.configuring=false;
  live.contacts=Array.from({length:350},(_,i)=>({key:hex(i+1),name:'Node '+i,type:i%5?1:2,pathLength:255,path:''}));radioSession.contacts=live.contacts.map(c=>({...c}));
  radioSession.request=async cmd=>{if(cmd[0]===30){const e=new Error(NightlinkRadioErrors.text(2));e.radioCode=2;throw e;}if(cmd[0]===9){const e=new Error(NightlinkRadioErrors.text(3));e.radioCode=3;throw e;}throw Error('Radio blocked in fixture');};
  ble.command=()=>{throw Error('Radio blocked in fixture');};ble.state='connected';view('Nodes');renderNodes(true);});
 const cap=page.locator('.radio-capacity');await cap.waitFor();assert.equal(await cap.textContent(),'350 / 350 on the radio');assert.equal(await cap.getAttribute('data-level'),'full');
 await page.locator('#add-contact').click();await page.locator('#contact-public-key').fill(DAVE);await page.locator('#contact-radio-name').fill('KD9GUD-1');await page.locator('#add-contact-submit').click();
 const full=page.locator('#contact-full-dialog');await full.waitFor();assert.match(await full.textContent(),/stores up to 350 contacts and has 350/);assert.match(await page.locator('#add-contact-error').textContent(),/contact list is full \(code 3\)/);
 await full.getByRole('button',{name:'Remove all except favorites…'}).click();await page.locator('#bulk-contact-panel').waitFor();assert.equal(await page.locator('#bulk-contact-panel').isVisible(),true,'opens the reviewed bulk removal');await page.evaluate(()=>document.querySelector('#dialog')?.close());
 await page.evaluate(()=>{live.contacts=live.contacts.slice(0,320);renderNodes(true);});await page.waitForFunction(()=>document.querySelector('.radio-capacity')?.dataset.level==='near');assert.equal(await cap.textContent(),'320 / 350 on the radio');
 // Contact Book: existing entry gets the key; Add to radio; then Message once on the radio.
 await page.evaluate(()=>view('Contact Book'));await page.locator('#book-new').click();await page.locator('#book-edit-fields input[name=name]').fill('Dave Henderson');await page.locator('#book-save').click();await page.locator('#book-detail').waitFor();
 await page.locator('#book-detail').getByRole('button',{name:'Edit contact'}).click();await page.locator('#book-edit-fields input[name=key]').fill(DAVE);await page.locator('#book-edit-fields input[name=radioName]').fill('KD9GUD-1');await page.locator('#book-save').click();
 const ident=page.locator('#book-detail .book-identity');await ident.waitFor();assert.match(await ident.textContent(),new RegExp(DAVE));
 await page.evaluate(k=>{window.__added=[];radioSession.addContact=async c=>{window.__added.push(c);const n={key:c.key,name:c.name,type:c.type,pathLength:255,path:''};radioSession.contacts.push(n);live.contacts.push({...n});return n;};window.openDM=key=>{window.__dm=key;};},DAVE);
 await ident.getByRole('button',{name:'Add to radio'}).click();await page.waitForFunction(()=>window.__dm);assert.deepEqual(await page.evaluate(()=>window.__added.map(c=>[c.name,c.type])),[['KD9GUD-1',1]]);assert.equal(await page.evaluate(()=>window.__dm),DAVE);
 await page.evaluate(()=>view('Contact Book'));await page.locator('#book-detail .book-identity').getByRole('button',{name:'Message'}).click();assert.equal(await page.evaluate(()=>window.__dm),DAVE);
 await page.locator('#book-detail').getByRole('button',{name:'Edit contact'}).click();await page.locator('#book-edit-fields input[name=key]').fill('xyz');await page.locator('#book-save').click();assert.match(await page.locator('#book-editor-error').textContent(),/64 hexadecimal characters/);
 assert.deepEqual(errors,[]);await page.close();
 console.log('PASS Contact capacity: N / max counter with full and near levels, plain code 3 text and Contact list full dialog opening the reviewed bulk removal, Contact Book key added to an existing entry, Add to radio then Message, invalid key refused. Simulated radio.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
