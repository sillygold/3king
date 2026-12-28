'use strict';
const {G,A,N,D,sample,reload}=require('./base.cjs'),fs=require('fs');
const runs=[];
for(let i=0;i<120;i++){
 let seed=1017+i*21315;
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 let s=sample(seed,i%2?4:0),stops=[],first,checks=[];
 for(let j=0;j<6;j++){
  const b=s.run55=G.begin55(s,{task:'int',limit:9});
  while(!b.finished)G.step55(s,b,r);
  const a=G.result55(s,b);delete s.run55;
  stops.push({title:a.stop,days:a.days,card:s.card});
  if(!j){first=s.card;A.equal(first,'title54_7')}
  else A(s.card!==first);
  if(a.days===90||s.end)break;
  if(s.crown92.tale){
   const k=s.crown92.tale;A(N.choose(s,k,0,s.tales92?.paths[k]?.length||0));checks.push('story');
  }else if(s.showCard&&G.catalog54[s.card]&&!G.required(s)){
   const idx=G.current(s).choices.findIndex(o=>!G.choiceIssue(s,o)&&!o.action);if(idx<0)break;
   G.apply(s,idx,null,r);checks.push('personal');
  }else break;
  s=reload(s)
 }
 runs.push({i,stops,checks})
}
fs.writeFileSync('evidence/resume92.json',JSON.stringify(runs));console.log('PASS',runs.length,runs.filter(x=>x.stops.some(y=>y.days===90)).length);
