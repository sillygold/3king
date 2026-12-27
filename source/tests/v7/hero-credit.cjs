// Attribute only zero-strength transitions at actual hit callbacks, without changing AI or RNG.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),make=require('./battles.cjs'),G=SG;
const source=JSON.parse(fs.readFileSync('evidence/teams.json','utf8'));
const step=G.L.step;
const stats=[];
try {
 for(const {id,side,j,rows} of source){
  let kills=0,army=0,targets=0,goal=0,actions=0;
  for(const [i,row] of rows.entries()){
   const b=make(id,side,i,j),w=b.start(),g=w.grid;
   const leaders=new Map(g.units.filter(v=>v.side&&v.size&&v.leader).map(v=>[v.id,v.leader]));
   const credited=new Set();
   targets+=leaders.size;
   G.L.step=function(w,u,cmd,v,loss){
    if(u.player&&loss>0&&v.side&&v.size===0&&leaders.has(v.id)&&!credited.has(v.id)){
     credited.add(v.id);kills++
    }
    return step.apply(this,arguments)
   };
   b.go('tactic','instant');
   A.equal(w.round,row[2]);A.equal(+w.win,row[0]);A.equal(b.s.unit.size,row[3]);
   for(const [idx] of leaders)if(g.units[idx].size===0)army++;
   if(credited.size)actions++;
   b.go('war','0');b.go('war','0');
   const report=b.s.realm.reports[0];
   A(report.goal55.endsWith(' · 달성')||report.goal55.endsWith(' · 미달성'));
   if(report.goal55.endsWith(' · 달성'))goal++;
  }
  A(kills<=army && army<=targets);
  stats.push({id,side,j,n:rows.length,targets,kills,actions,army,goal});
 }
}finally{G.L.step=step}
A.equal(stats.reduce((n,q)=>n+q.n,0),3072);
fs.writeFileSync('evidence/hero-credit.json',JSON.stringify(stats));
console.log('PASS 3072 matched battle outcomes, direct officer knockouts and war report goals')
