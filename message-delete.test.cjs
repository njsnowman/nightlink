const test=require('node:test'),assert=require('node:assert/strict'),D=require('./message-delete.js');
test('removes matching messages and restores them in place',()=>{const msgs=[{id:'a',conversation:'x'},{id:'b',conversation:'y'},{id:'c',conversation:'x'},{id:'d',conversation:'y'}];
 const r=D.without(msgs,m=>m.conversation==='x');assert.deepEqual(r.kept.map(m=>m.id),['b','d']);assert.deepEqual(r.removed.map(x=>[x.m.id,x.index]),[['a',0],['c',2]]);
 assert.deepEqual(D.restore(r.kept,r.removed).map(m=>m.id),['a','b','c','d']);assert.deepEqual(D.restore([...r.kept,{id:'e'}],r.removed).map(m=>m.id),['a','b','c','d','e'],'new arrivals kept after undo');
 assert.deepEqual(D.without(null,()=>true),{kept:[],removed:[]});});
