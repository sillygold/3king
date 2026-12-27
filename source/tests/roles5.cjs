'use strict';
const G=require('./load.cjs'),A=require('node:assert/strict');
const r=()=>.88,start=(id,opts={})=>G.create({id,kind:G.factions[id].free?'free':'direct',era:194,path:id==='liu'?'strategist':'army',...opts},()=>.51);
function check(s,a){
 A(!a.error,a.error);A(G.validate(JSON.parse(JSON.stringify(s))),'invalid state '+s.card);return a;
}
const run=(s,cmd,arg)=>check(s,G.command(s,cmd,arg,r));
for(const id of ['lu','cao','liu','kong','farm','trade']){
 const s=start(id);
 if(G.factions[id].free){
  A(!s.realm.order);
  const cash=s.stats.gold;check(s,G.direct(s,{key:'work'},r));A(s.stats.gold>cash);
  const dest=G.cities[s.city].links[0];check(s,G.walk(s,dest+'|solo|fast',()=>.99));A.equal(s.city,dest);
  console.log(id,'work +'+(s.stats.gold-cash)+' after travel to '+s.city);continue;
 }
 const o=s.realm.order,city=s.land[s.city],old=city.farm;
 A.equal(o.type,id==='liu'?8:5);
 run(s,'court','yes');run(s,'court','work');
 A.equal(s.realm.ordersWon,1);
 if(id==='liu')A(city.farm>old);
 const n=G.ruler(s),bond=s.bonds[n]||0;
 if(G.place(s,n)===s.city){check(s,G.direct(s,{key:'visit',name:n},r));A(s.bonds[n]>bond)}
 else A(G.issue(s,{key:'visit',name:n}));
 console.log(id,G.duties[o.type][0],o.city,s.stats.merit,n,s.bonds[n]);
}
function xiapi(){
 const s=start('lu',{era:198,xiapi:true});
 A(!G.upcoming(s).includes('h_lu'));
 run(s,'court','yes');run(s,'court','work');
 for(let i=0;i<4;i++)check(s,G.direct(s,{key:'rest'},r));
 A.equal(s.realm.order.story,'h_lu');A(s.realm.columns.some(x=>x.story==='h_lu'&&x.to==='하비'&&x.fid==='cao'));
 run(s,'court','yes');run(s,'court','work');run(s,'war','0');run(s,'war','3');
 A.equal(s.war.stage,4);
 return s;
}
for(const save of [false,true]){
 const s=xiapi();
 run(s,'tactic','11|'+s.war.grid.units[0].pos+'|0');run(s,'war',save?'2':'0');run(s,'war','0');
 A.equal(s.land.하비.owner,'cao');
 if(!save){
  A(!G.alive(s,'여포'));A.equal(s.card,'fall');check(s,G.apply(s,0,null,r));A.equal(s.fid,'cao');A(!s.end);
 }else{
  A.equal(s.realm.history.h_lu.status,'여포 구출');A(s.flags.lu);
  for(let i=0;i<3;i++)check(s,G.direct(s,{key:'rest'},r));
  A.equal(G.year(s),199);A(G.alive(s,'여포'));A(G.exists(s,'lu'));
 }
 A(!G.upcoming(s).includes('h_lu'));A.equal(s.realm.reports.length,1);
 console.log('하비',s.realm.history.h_lu.status,G.date(s),s.fid);
}
{
 const s=start('cao');run(s,'court','yes');run(s,'court','work');
 // Threshold fixture, not a natural promotion time measurement.
 s.turn=6;s.since=0;s.stats.merit=90;s.stats.fame=25;s.stats.loy=80;s.favor=28;s.card='promote';s.vacancy=true;
 A(G.eligible(s));check(s,G.apply(s,0,null,r));A.equal(s.rank,1);A.equal(G.cap(s),10);console.log('promotion grants 10');
}
require('../js/kit.js');
{
 const s=start('cao');s.equip[0]='강철대도';const orig=JSON.stringify(s);
 const cmp=G.compareKit(s,'삼첨창');
 A.equal(orig,JSON.stringify(s));A.equal(cmp.old,'강철대도');A(cmp.stats.some(x=>x.delta));
 s.equip[0]='삼첨창';for(const row of cmp.stats){A.equal(G.effective(s,row.k),row.after);A.equal(row.after-row.was,row.delta)}
 console.log('gear',cmp.stats.map(x=>x.delta),cmp.remove,cmp.add);
}
console.log('roles OK')
