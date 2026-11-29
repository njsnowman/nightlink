/* Planner storage (operations.js Store): every operation settles and pending() empties; a dropped connection
   (another window's version change or a browser close) reopens on the next operation; an upgrade by a newer
   version makes later operations reject instead of waiting. Real IndexedDB in Chromium; synthetic plans only. */
const {chromium}=require(process.env.NIGHTLINK_PLAYWRIGHT||'playwright'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NIGHTLINK_BROWSER?{executablePath:process.env.NIGHTLINK_BROWSER}:{})});try{
 const page=await browser.newPage();await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!=='http://127.0.0.1:4173')return r.abort();const f=u.pathname==='/'?'index.html':u.pathname.slice(1);try{await r.fulfill({body:await fs.readFile(path.join(__dirname,f)),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.svg')?'image/svg+xml':'text/html'});}catch{await r.fulfill({status:404,body:''});}});
 await page.goto('http://127.0.0.1:4173/');await page.waitForFunction(()=>window.NightlinkOperations?.Store&&window.NightlinkPlanner);await page.evaluate(()=>NightlinkPlanner.ready);
 const result=await page.evaluate(async()=>{const O=NightlinkOperations,s=new O.Store(indexedDB),out={};
  const p=O.create({name:'Store test',id:'t1'});await s.save(p,0);out.count=(await s.list()).length;out.pendingAfter=s.pending().length;
  // Concurrent reads and writes all settle.
  const saved=(await s.list())[0];await Promise.all([s.list(),s.save({...saved,name:'Renamed'},saved.revision),s.list()]);out.renamed=(await s.list())[0].name;out.pendingConcurrent=s.pending().length;
  // A conflicting revision rejects.
  try{await s.save({...saved,name:'Stale'},saved.revision);out.conflict='saved';}catch(e){out.conflict=e.message;}
  // Dropped connection (as on versionchange or close): the next operation reopens.
  s.db.onclose();out.dropped=s.db===null;out.afterDrop=(await s.list()).length;out.reopened=!!s.db;
  // A newer version from another window: this connection closes and later operations reject instead of waiting.
  await new Promise((res,rej)=>{const r=indexedDB.open('nightlink-operations',9);r.onsuccess=()=>{r.result.close();res();};r.onerror=()=>rej(r.error);r.onblocked=()=>{};});
  try{await Promise.race([s.list(),new Promise((_,rej)=>setTimeout(()=>rej(Error('timeout')),3000))]);out.newer='listed';}catch(e){out.newer=e.name+': '+e.message;}
  out.pendingEnd=s.pending();return out;});
 assert.equal(result.count,1);assert.equal(result.pendingAfter,0);assert.equal(result.renamed,'Renamed');assert.equal(result.pendingConcurrent,0);
 assert.match(result.conflict,/changed in another window/);assert.equal(result.dropped,true);assert.equal(result.afterDrop,1);assert.equal(result.reopened,true);
 assert.match(result.newer,/^VersionError/);assert.deepEqual(result.pendingEnd,[]);
 console.log('PASS planner storage: operations settle, pending() empties, dropped connection reopens, newer version rejects instead of waiting. Synthetic plans only.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
