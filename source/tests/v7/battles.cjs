'use strict';
const fs=require('fs'),A=require('assert/strict'),G=require('../load.cjs'),L=G.L;
function make(id,side,i,j='base'){
 let seed=(i+38+G.byId[id].date)*143387;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'direct',id:G.fronts[id][side],era:G.byId[id].date},r);
 s.turn=G.byId[id].at-1;s.rank=4;s.phase=0;s.quest=null;s.card='quiet';
 if(j!=='base')for(const k of G.K)s.stats[k]=j==='A'?55:95;
 Object.assign(s.unit,{size:j==='E'?500:1000,morale:100,food:100,drill:70});
 s.realm.auto.style=['공격','균형','방어','생존'][i%4];
 const u=L.sync(s).units[0];
 if(j!=='base'&&j!=='A')G.H.init(s).deeds.fill(4);
 if(['C','D','E','F'].includes(j)){
  u.xp=j==='C'?300:800;u.skill=90;u.trust=90;
  u.spec=j==='C'?3:0;s.legion.known.push(u.spec);
 }
 if(j==='F')for(let t=0;t<5;t++){
  let n=L.gearList.find(x=>G.items[x].grade===4&&G.items[x].t===t);
  G.receive7(s,n);G.trade(s,'wear',n)
 }
 const go=(k,v)=>{let log=G.command(s,k,v,r);A(!log?.error,log?.error);return log};
 return {s,r,go,u,start(){go('startwar',id);go('war','0');go('war','3');return s.war}}
}
module.exports=make;
if(require.main===module){
const out=[],n=Number(process.argv[2]||60);
for(const j of process.argv[3]||['base'])for(const id of Object.keys(G.fronts))for(const side of [0,1]){
 const rows=[];
 for(let i=0;i<n;i++){
 const {s,r,go,start,u}=make(id,side,i,j);
 const w=start(),m=w.grid.units[0],food=m.food;
 go('tactic','instant');A.equal(w.stage,5);A(L.valid(s));
 const info=[+w.win,w.reason,w.round,s.unit.size,w.grid.wall,w.score56,w.hero60?.log.length||0,Number(!!w.strategic55),Number(!!w.withdraw55),m.morale,food-m.food];
 const merit=s.stats.merit;go('war','0');go('war','0');
 A(!s.war);A(L.valid(s));A(u.wars>0);
 rows.push(info.concat([s.stats.merit-merit,u.merit,w.injured.filter(a=>G.house(s,a)===w.enemy).length,w.first-w.friendly]));
 }
 console.log(j,id,side,rows.filter(a=>a[0]).length,n);
 out.push({id,side,j,rows})
}
fs.writeFileSync('evidence/'+(process.argv[3]?'teams':'base')+'.json',JSON.stringify(out))
}