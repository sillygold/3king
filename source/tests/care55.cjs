const G=require(process.env.BASE54?'../../v54/tests/load.cjs':'./load.cjs'),fs=require('fs'),A=require('node:assert/strict'),rows=[];
for(const risk of ['hero','standard','hard'])for(const rest of [false,true])for(let i=0;i<10;i++){
 let seed=71923+i;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'free',id:'farm',era:190},r);
 s.death54=risk;s.stats.stress=0;s.stats.hp=85;s.stats.gold=500;s.quest=null;s.history54='open';s.card='quiet';
 let visits=0,stops=0,breaks=0;
 // Identical farm job and clinic policy, no quest or battle. Never auto-select a live user's story.
 while(!s.end&&G.ticks(s)<72){
  let log;
  if(s.card==='medical'){visits++;log=G.apply(s,0,null,r)}
  else if(G.required(s)){stops++;break}
  else{
   const need=rest&&(s.stats.hp<39||s.stats.stress>73);if(need)breaks++;
   log=G.direct(s,{key:need?'rest':'work'},r)
  }
  A(!log.error,log.error)
 }
 rows.push({rest,risk,visits,stops,breaks,t:G.ticks(s),death:s.end,card:s.card})
}
fs.writeFileSync(__dirname+'/'+(process.env.BASE54?'prior-':'')+'care55.json',JSON.stringify(rows));
