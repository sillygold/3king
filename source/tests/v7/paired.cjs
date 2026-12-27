// Fixed-opponent comparison. Assemble equal reserves and equipment-free deployments.
// Hold the flank and mobilisation constant, then apply the assigned loadout immediately before deployment.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),make=require('./battles.cjs'),G=SG,L=G.L;
const rows=[];
const layout=G.deploy53,deploy=G.H.deploy,step=L.step;
try {
 for(const id of Object.keys(G.fronts))for(const side of [0,1])for(let i=0;i<12;i++){
  let fixed,wing;
  for(const label of 'ABCDEF'){
   const b=make(id,side,i,'EF'.includes(label)?'D':label),s=b.s;
   let credit=0;
   G.deploy53=(s,w,siege)=>{
    if(label==='A')wing=w.wing56;
    if(wing!=null)w.wing56=wing;
    return layout(s,w,siege)
   };
   G.H.deploy=s=>{
    const w=s.war,g=w.grid;
    const enemy=g.units.filter(x=>x.side).map(x=>[x.leader,x.leader&&G.npcStats(s,x.leader),x.type,x.pos,x.size,x.morale,x.drill,x.food,x.form,x.fatigue,x.guard]);
    const initial=JSON.stringify([w.site,w.weather,w.terrain,g.n,g.tiles,g.wall,g.limit,w.enemy,w.second,w.officer,enemy]);
    if(label==='A')fixed=initial;
    A.equal(initial,fixed,id+' '+side+' '+label+' '+i);
    if(label==='E'){
     s.unit.size=b.u.size=g.units[0].size=g.units[0].max=w.initialOwn=500;
     w.first-=500;w.friendly-=500;
    }
    if(label==='F')for(let slot=0;slot<5;slot++){
     const item=L.gearList.find(x=>G.items[x].grade===4&&G.items[x].t===slot);
     A(G.receive7(s,item));s.equip[slot]=item
    }
    return deploy(s)
   };
   const w=b.start(),m=w.grid.units[0],initial=m.size,food=m.food;
   A.equal(initial,label==='E'?500:1000);
   A.equal(w.grid.units.filter(a=>!a.side).reduce((n,x)=>n+x.size,0),w.friendly);
   const named=new Set(w.grid.units.filter(x=>x.side&&x.leader).map(x=>x.id));
   L.step=function(w,u,cmd,v,loss){
    if(u.player&&loss>0&&v.side&&v.size===0&&named.delete(v.id))credit++;
    return step.apply(this,arguments)
   };
   b.go('tactic','instant');A.equal(w.stage,5);
   const loss=initial-s.unit.size,merit=s.stats.merit;
   b.go('war','0');b.go('war','0');A(L.valid(s));A(!s.war);
   rows.push({id,side,i,label,win:+w.win,loss,credit,merit:s.stats.merit-merit,unit:b.u.merit,goal:+s.realm.reports[0].goal55.endsWith(' · 달성'),morale:m.morale,food:food-m.food,round:w.round})
  }
 }
}finally{G.deploy53=layout;G.H.deploy=deploy;L.step=step}
A.equal(rows.length,1152);
fs.writeFileSync('evidence/paired.json',JSON.stringify(rows));
console.log('PASS matched pre-aura enemy and terrain, 192 x 6');
