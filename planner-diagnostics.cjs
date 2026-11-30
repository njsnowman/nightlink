'use strict';
// Diagnostics for planner browser tests: before the browser closes, print any planner storage operations that have
// not settled (label and age in ms) on each open page. Prints nothing when every operation finished. Test-only.
async function report(browser){
  for(const context of browser.contexts())for(const page of context.pages()){
    try{
      const pending=await Promise.race([page.evaluate(()=>window.NightlinkPlanner?.store?.pending?.()||[]),new Promise(r=>setTimeout(()=>r(null),2000))]);
      if(pending===null)console.error('[planner-diagnostics] page did not answer within 2 s: '+page.url());
      else if(pending.length)console.error('[planner-diagnostics] unsettled planner storage operations on '+page.url()+': '+JSON.stringify(pending));
    }catch(e){console.error('[planner-diagnostics] could not read '+page.url()+': '+e.message);}
  }
}
module.exports={report};
