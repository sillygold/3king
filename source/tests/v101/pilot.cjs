// Baseline and candidate XP costs using the V1.0 distribution of training and incident rewards.
const fs=require('node:fs'), G=require('../v93/inline.cjs')('tests/fixtures/v100.html');
const ages=[18,20,23,25,28,30,35,40];
const targets=[[[64,67],[68,72],[74,78],[78,82],[83,87],[86,90],[91,94],[94,97]],[[68,72],[73,76],[79,83],[84,88],[89,92],[92,95],[96,99],[98,100]]];
const levels=[1,30,40,50,60,70,80,85,90,95,98],fast=levels.map(l=>G.need(l,{pace:'fast'}));
const initial=fast.map((x,i)=>Math.round(x*[1,1,1,1.2,1.5,1.8,2.3,2.8,3.5,4.5,6][i]));
function sim(cost,focus,other=.21,auto=false){
 const res=ages.map(()=>[]);
 for(let j=0;j<36;j++){
  let seed=55400+j;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const s={pace:'fast',age:16,origin:'농민',talent:'평범한 재능',cap:{int:75},stats:{int:60},xp:{int:0},traits:[]};
  let bank=r(),xp=0,level=60;
  const share=focus?.4+(j+.5)*.2/36:.15+(j+.5)*.1/36;
  for(let t=0;t<864;t++){
   s.turn=Math.floor(t/3);s.phase=t%3;
   const c={notes:[],exp:{}};s.stats.int=level;s.xp.int=0;
   bank+=share;
   if(bank>=1){bank--;c.practice='int';c.method52=r()<.25?1.5:auto?.9:1;G.gain(s,'int',13+Math.floor(12*r()),c)}
   else if(r()<other)G.gain(s,'int',8+Math.floor(13*r()),c);
   xp+=c.exp.int||0;
   while(level<100&&xp>=cost[levels.findLastIndex(v=>v<=level)]){xp-=cost[levels.findLastIndex(v=>v<=level)];level++}
   const a=ages.indexOf(16+(t+1)/36);
   if(a>=0)res[a].push(level)
  }
 }
 return res.map(v=>+(v.reduce((x,y)=>x+y)/36).toFixed(2))
}
const test=cost=>[0,1].map(f=>sim(cost,f));
const sample=levels.map((level,i)=>({level,old:fast[i],initial:initial[i]}));
if(require.main===module){
 const a={sample,ages,targets,fast:test(fast),initial:test(initial)};
 for(const input of process.argv.slice(2)){
  const cost=fast.slice(0,3).concat(input.split(',').map(Number));
  a[input]=[test(cost),...[.3,.4,.5].map(prob=>[0,1].map(f=>sim(cost,f,prob)))];
 }
 console.log(JSON.stringify(a));if(!process.argv[2])fs.writeFileSync('evidence/pilot101.json',JSON.stringify(a))
}
module.exports={ages,targets,levels,fast,initial,sim,test}
