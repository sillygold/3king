// Deterministic stress test for squad ledgers, equipment comparisons, and save restoration.
'use strict';
const G=require('../load.cjs'),L=G.L,fs=require('node:fs'),A=require('node:assert/strict');
require('../../js/kit.js');
let seed=37019;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const any=a=>a[Math.floor(r()*a.length)];
let s=G.create({kind:'direct',era:184,id:'han',path:'army'},r);
Object.assign(s,{rank:6,showCard:false,quest:null,card:'quiet'});
Object.assign(s.unit,{size:1000,xp:900});
const mem=new Map(),vault=G.vault({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)});
function reload(){
 A(G.validate(s));A(vault.save(0,s));
 const copy=vault.load(0).state;A.deepEqual(copy.legion,s.legion);s=copy
}
const before=G.ticks(s),ops={};
L.sync(s).units[0].merit=2113;
for(let i=0;i<2000;i++){
 const a=s.legion.units,source=any(a.filter(u=>u.size>1)),dest=any(a.filter(u=>u!==source));
 const op=a.length===1?'split':a.length===L.max(s)?any(['move','merge']):any(['split','move','merge','role','preset','main']);
 const target=op==='role'?Math.floor(r()*10):op==='preset'?Math.floor(r()*8):dest?.id;
 const result=L.manage(s,op,source.id,target,1+Math.floor(r()*(source.size-1)),r);
 A(!result.error,result.error);ops[op]=(ops[op]||0)+1;
 A(L.valid(s));A(a.length<=8);A.equal(s.unit.size,1000);A.equal(L.sum(a),1000);
 A.equal(L.sum(a,'xp'),900);A.equal(L.sum(a,'merit'),2113);A.equal(G.ticks(s),before);
 A.equal(a.filter(u=>u.lead==='직접').length,1);
 if(i%25===0)reload()
}
for(const n of L.gearList)A(G.receive7(s,n));
let checks=0;
for(const k of ['all',...G.K]){
 const original=JSON.stringify(s.equip),kit=G.recommend(s,k);
 A.equal(JSON.stringify(s.equip),original);A.equal(Object.keys(kit).length,5);
 s.equip=kit;
 for(const n of L.gearList){
  const trial=G.compareKit(s,n),item=G.items[n],old=s.equip[item.t];
  A.equal(trial.old,old);s.equip[item.t]=n;
  for(const row of trial.stats){
   A.equal(row.after,G.effective(s,row.k));A.equal(row.after-row.was,row.delta)
  }
  s.equip[item.t]=old;checks++
 }
 reload()
}
const n=Object.values(s.equip)[0];
A(!G.trade(s,'sell',n));A(G.trade(s,'wear',n));A(G.Kin.gear(s,'fav',G.Kin.current(s,n).id));A(s.forge7.fav[n]);A(!G.trade(s,'sell',n));
reload();A(!G.trade(s,'sell',n));
const log={seed:37019,ops,checks,elapsed:G.ticks(s)-before};
fs.writeFileSync('evidence/conservation.json',JSON.stringify(log));console.log(log)
