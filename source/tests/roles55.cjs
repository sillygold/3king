// One controlled officer career per eligible faction. Ignore political consequences
// of waiting by stepping just the realm, clearing orders after counting unique offers.
const fs=require('fs'),G=require('./load.cjs'),A=require('assert/strict');
let seed=557123;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const out={};
for(const f of G.list.filter(f=>!f.free)){
 const s=G.create({kind:'direct',id:f.id,era:'random'},r);
 const q=s.realm,seen=new Set();let days=0,offers=0,recommend=0,peace=0;
 // Standard record for comparing different houses without modifying their troops.
 s.stats.merit=24;s.stats.fame=8;s.favor=60;s.rank=0;
 const officer=s.fid;
 for(let t=0;t<720&&G.exists(s,officer)&&officer===s.fid;t++){
  const a=q.order;
  if(a?.column&&!seen.has(a.column)){
   seen.add(a.column);offers++;
   const c=G.context(s,'전공 심사','승전 가정');
   const p={...s,count:{...s.count},realm:{...q}};
   G.distinguish54(p,c,'열세 극복');
   if(c.promoted)recommend++;
  }
  if(!a?.column&&a)peace++;
  q.order=null;
  days+=10;s.phase=(s.phase+1)%3;if(!s.phase)s.turn++;
  G.tickRealm(s,{notes:[]});
 }
 A(offers>=recommend);
 out[f.id]={era:s.start,offers,recommend,days,peace};
 console.log(f.id,offers,recommend,days);
}
fs.writeFileSync(__dirname+'/roles55.json',JSON.stringify(out));
