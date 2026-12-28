'use strict';
const fs=require('fs'),{G,A,N,D,sample,reload,tick}=require('./base.cjs');
const proof={};
{
 let s=sample(77,4,2400);A(N.dip(s,'biao',12));
 let a=G.send(s,'biao','완','허창',600);G.alertArmy(s,a);
 A(a.called92);A.equal(s.realm.order.column,a.uid);
 s.realm.order=null;
 s=reload(s);a=s.realm.columns.find(v=>v.uid===a.uid);A(a.called92);
 for(let j=0;j<8;j++){G.alertArmy(s,a);A(!s.realm.order)}
 let b=G.send(s,'biao','완','허창',500);A(b&&b.uid!==a.uid);G.alertArmy(s,b);A.equal(s.realm.order.column,b.uid);
 proof.alerts={initial:a.uid,duplicates:0,attempts:8,next:b.uid};
}
for(const j of [6,7]){
 let s=sample(11,4,2900),id=s.gov91.forces[0].id;
 A(!N.command(s,id,j,'완'));A(N.dip(s,'biao',12));
 for(const x of ['완','양양']){let b=s.land[x];s.nations[b.owner].total+=250-b.garrison;b.garrison=250}
 A(N.command(s,id,j,'완'));s=reload(s);for(let i=0;i<7&&!s.gov91.last92;i++)tick(s);
 let r=s.gov91.last92;A(r?.win);A.equal(r.capture,j===7);A.equal(s.land.완.owner,j===7?N.id:'biao');A(N.valid(reload(s)));proof[j]=r;
}
{
 const s=sample(89,4),t=s.nations[N.id],a=s.land.허창,cash=t.cash+a.money,gold=s.stats.gold;
 A(N.balance(s,'허창',10));A(N.balance(s,'허창',-10));A.equal(t.cash+a.money,cash);A.equal(s.stats.gold,gold);
 A(!N.balance(s,'허창',t.cash+1));A(!N.balance(s,'완',1));proof.budget=true;
 s.crown92.offer={x:'biao',act:7};A(N.respond(s,false));A(!N.respond(s,true));A(!s.crown92.deals.biao.ally);
 s.crown92.offer={x:'biao',act:7};A(N.respond(s,true));A(!N.dip(s,'biao',12));proof.alliance=true;
}
for(const result of ['release','join','decline']){
 const s=sample(120,4);s.realm.npcPrison.채모={id:N.id,city:'허창',due:7};A(N.recruits(s).includes('채모'));
 const rng=D.rand;D.rand=()=>result==='join'?0:.999999;
 try{A(N.hire(s,'채모',result==='release'));A(!N.hire(s,'채모'))}finally{D.rand=rng}
 A.equal(G.house(s,'채모')===N.id,result==='join');A.equal(!!s.realm.npcPrison.채모,result==='decline');reload(s);
 proof[result]=true;
}
fs.writeFileSync('evidence/edges92.json',JSON.stringify(proof));console.log('PASS alerts, raid, siege, budget, proposal, captive');
