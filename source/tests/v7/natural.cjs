// Retain only matched starts. Do not rewrite the scenario or remove any full-sample results.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),make=require('./battles.cjs'),G=SG;
const all=JSON.parse(fs.readFileSync('evidence/teams.json','utf8'));
const keep=[];
for(const {id,side,j,rows} of all)if(j==='A'){
 const idx=[];
 for(let i=0;i<rows.length;i++){
  const setups=new Set();
  for(const label of 'ABCDEF'){
   const b=make(id,side,i,label),w=b.start(),g=w.grid;
   const enemy=g.units.filter(x=>x.side).map(x=>[x.leader,x.leader&&G.npcStats(b.s,x.leader),x.type,x.pos,x.size,x.morale,x.drill,x.food,x.form,x.fatigue,x.guard]);
   setups.add(JSON.stringify([w.site,w.weather,w.terrain,g.n,g.tiles,g.wall,g.limit,w.enemy,w.second,w.officer,enemy]));
  }
  if(setups.size===1)idx.push(i)
 }
 keep.push({id,side,idx})
}
const matches=keep.reduce((x,e)=>x+e.idx.length,0);
A.equal(keep.length,16);fs.writeFileSync('evidence/natural.json',JSON.stringify(keep));
console.log(matches,'of 512 with same starting enemy and terrain across six setups');
