'use strict';
// Double-check raw task codes separately from the actual resolved office job.
const fs=require('node:fs'),assert=require('node:assert/strict'),G=require('../load.cjs');
const old=require('../hero/engine.cjs')(__dirname+'/../fixtures/v061.html');
const evidence=key=>JSON.parse(fs.readFileSync('evidence/'+key+'.json','utf8'));
const baseline=evidence('v061-battles'),base=evidence('base');
assert.equal(base.length,16);
for(const {id,side,rows} of base){
 assert.equal(rows.length,240);
 assert.deepEqual(rows.map(r=>r.slice(0,7)),baseline.find(x=>x.id===id&&x.side===side).rows);
}
for(const yr of [190,194]){
 const days=id=>evidence(yr+'-auto'+id).map(x=>[x.k,x.limit,x.days]);
 assert.equal(days(70).length,1200);assert.deepEqual(days(70),days(61));
}
function missions(g){
 const R=()=>.33,base=g.create({kind:'direct',id:'cao',era:194},R);
 Object.assign(base,{showCard:false,card:'quiet',quest:null,rank:5,favor:78,budget:66});
 for(const k of g.K)base.stats[k]=96;
 base.stats.merit=250;base.stats.fame=80;base.unit.size=1000;base.hero60.deeds.fill(6);
 return g.H.posts.map(p=>{
  const row={post:p.name,routineCode:0,routineOnly:0,elite:0};
  for(let i=0;i<40;i++){
   const s=structuredClone(base);s.turn=i;s.realm.ordersWon=i%7;
   assert(!g.H.assign(s,p.id,R,true).error);g.issueOrder(s,true);
   const o=s.realm.order;assert(o);
   if([2,3,4,5].includes(o.type)){
    row.routineCode++;
    if(o.job61==null&&o.elite7==null)row.routineOnly++;
   }
   if(o.elite7!=null)row.elite++;
  }
  return row
 })
}
const result={before:missions(old),after:missions(G)};
for(const [k,v] of Object.entries(result))console.log(k, v.reduce((n,x)=>n+x.routineCode,0),v.reduce((n,x)=>n+x.elite,0));
fs.writeFileSync('evidence/mission-codes.json',JSON.stringify(result));
console.log('PASS history ×3840 and auto days ×2400');
assert(result.after.reduce((n,x)=>n+x.routineCode,0)<=240);
const r=()=>.33,s=G.create({kind:'direct',id:'cao',era:194},r);
Object.assign(s,{turn:1,phase:0,showCard:false,card:'quiet',quest:null,rank:5,favor:60});
Object.assign(s.stats,{int:95,fame:80,merit:300});s.hero60.deeds.fill(6);
assert(!G.H.assign(s,8,r,true).error);G.issueOrder(s,true);
assert.equal(s.realm.order.elite7,5);
for(const val of ['yes','work'])assert(!G.command(s,'court',val,r).error);
assert(s.hero60.recon&&s.hero60.invite===s.fid);
assert.equal(s.hero60.plan,undefined);
assert(G.validate(s));
console.log('PASS military council invitation, no automatic choice');
