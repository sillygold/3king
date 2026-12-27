'use strict';
const fs=require('fs'),A=require('assert/strict'),make=require('./battles.cjs'),G=SG,L=G.L;
const old=require('../hero/engine.cjs')(__dirname+'/../fixtures/v061.html');
const R=()=>.33;
function senior(g=G){
 const s=g.create({kind:'direct',id:'cao',era:194},R);
 Object.assign(s,{showCard:false,card:'quiet',quest:null,rank:5,favor:78,budget:66});
 for(const k of g.K)s.stats[k]=96;
 s.stats.merit=250;s.stats.fame=80;s.unit.size=1000;s.hero60.deeds.fill(6);
 return s
}
const result={};
for(const g of [old,G]){
 const base=senior(g),rows=[];
 for(const post of g.H.posts){
  const row={post:post.name,issued:0,basic:0,job:0,new:0,kinds:{}};
  for(let i=0;i<40;i++){
   const s=structuredClone(base);s.turn=i;s.realm.ordersWon=i%7;
   A(!g.H.assign(s,post.id,R,true).error);g.issueOrder(s,true);
   const o=s.realm.order;A(o);row.issued++;
   row.basic+=+([2,3,4,5].includes(o.type)&&o.job61==null&&o.elite7==null);
   row.job+=+(o.job61===post.id);row.new+=+(o.elite7!=null);
   const key=g.orderName61(o);row.kinds[key]=(row.kinds[key]||0)+1;
   A(g.validate(s))
  }
  rows.push(row)
 }
 result[g===G?'v7':'v61']=rows
}
console.log('offices',result.v7.reduce((n,x)=>n+x.new,0));
const roll=i=>{
 let seed=77319+i;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
};
function legacy(g,mode){
 const s=senior(g);s.rank=1;s.unit.size=10;s.stats.int=60;s.stats.gold=800;s.xp.int=0;
 const xp=[];
 for(let i=0;i<80&&s.stats.int<100;i++){
  const c=g.context(s,'회귀 비교','지력');
  g.gain(s,'int',mode==='event'?62:30,c,mode==='event'?'history':'');
  xp.push([s.stats.int,s.xp.int,c.exp.int])
 }
 return xp
}
for(const key of ['event','normal'])A.equal(JSON.stringify(legacy(G,key)),JSON.stringify(legacy(old,key)));
for(let i=0;i<16;i++){
 const r=roll(i),s=old.create({kind:'direct',id:'lu',era:198},r);
 Object.assign(s,{turn:old.byId.h_lu.at-1,rank:4,phase:0,quest:null,card:'quiet'});
 Object.assign(s.unit,{size:1000,morale:100,food:100,drill:70});
 for(const [k,a] of [['startwar','h_lu'],['war','0'],['war','3'],['tactic','auto']])A(!old.command(s,k,a,r).error);
 const data=new Map(),db={setItem:(k,x)=>data.set(k,x),getItem:k=>data.get(k)??null};
 A(old.vault(db).save(1,s));
 const v=G.vault(db).load(1).state;
 A(!v.war.new7);
 const end=(g,x)=>{
  if(x.war.stage===4)g.command(x,'tactic','instant',R);
  for(const j of [0,1])A(!g.command(x,'war','0',R).error);
  A(g.validate(x));return JSON.stringify([x.realm.reports[0],x.stats,x.unit,x.xp,x.pack])
 };
 A.equal(end(G,v),end(old,s))
}
console.log('16 V061 wars continued with same outcomes');
const sample=[];
for(let i=0;i<400;i++){
 const d=make('h_lu',i%2,i,'F');const t=performance.now();d.start();d.go('tactic','instant');
 A(!d.s.war.grid.fx7);A(G.validate(d.s));
 sample.push(performance.now()-t);
 if(i%50===49){global.gc?.();(result.memory??=[]).push(Math.round(process.memoryUsage().heapUsed/1024))}
}
sample.sort((a,b)=>a-b);result.ms=[sample[200],sample[380]];console.log(result.ms,result.memory);
fs.writeFileSync('evidence/performance.json',JSON.stringify(result))