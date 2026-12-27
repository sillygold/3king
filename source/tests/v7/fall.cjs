// Group 4, life 49, action 200, save during the fall of Lü Bu's faction.
// The log was reduced to the last three entries. No other state changes.
const assert=require('node:assert/strict'),G=require('../load.cjs');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
function resume(s){
 assert(G.vault(storage).save(2,s));
 const again=G.vault(storage).load(2).state;
 assert.deepEqual(JSON.parse(JSON.stringify(again.stats)),s.stats);
 assert.deepEqual(again.legion,s.legion);return again
}
let s=require('../v07-fall.json');
assert(G.expired(s));assert.equal(s.card,'quiet');
assert(!G.validate({...s,war:null}));
assert(!G.validate({...s,war:{...s.war,started:G.ticks(s)+10}}));
const forged=structuredClone(s);
forged.war.contingents[0].fid='cao';assert(!G.validate(forged));
for(const stage of [5,6]){
 s=resume(s);assert.equal(s.war.stage,stage);assert.equal(s.card,'quiet');
 assert(!G.command(s,'war','0',()=>.31).error)
}
assert(!s.war);assert.equal(s.card,'fall');assert(G.required(s));
const reports=s.realm.reports.length,merit=s.stats.merit;
s=resume(s);assert.equal(s.card,'fall');assert(G.command(s,'war','0',()=>.31).error);
assert.equal(s.realm.reports.length,reports);assert.equal(s.stats.merit,merit);
console.log('PASS group 4 life 49, settlement 5 → 6 → fall, slot validation, no double award');
