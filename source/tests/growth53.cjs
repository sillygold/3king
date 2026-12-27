const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('fs');
let seed=5338;const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function model(pace,level=35,cap=80,talent='평범한 재능'){
 return {pace,age:16,turn:0,origin:'농민',traits:[],talent,cap:{str:cap},stats:{str:level},xp:{str:0}};
}
const sim={},levels={},practice=(s,focus,n=1,val=18)=>{
 const c={notes:[],exp:{},practice:'str',method52:focus?1.5:1,repeat52:Math.max(.86,1-Math.max(0,n-3)*.025)};
 G.gain(s,'str',val,c);return c.exp.str
};
for(const mode in G.paces){
 const stats=sim[mode]={};
 for(const t of G.talents){
  for(let plan=0;plan<3;plan++){
   const rows=stats[t[0]+' / '+['생활','틈틈이','집중'][plan]]={};
   for(let j=0;j<60;j++){
    const s=model(mode,35,Math.min(100,65+Math.floor(r()*21)+(t[1]<=19?20:t[3]==='str'?10:0)),t[0]);let streak=0;
    for(let i=1;i<=864;i++){
     let u=r();
     if(u<[0,.15,.56][plan])practice(s,plan===2,++streak,13+Math.floor(12*r()));
     else{streak=0;if(u<[.22,.32,.82][plan])G.gain(s,'str',9+Math.floor(9*r()),{notes:[],exp:{}})}
     if(i%36===0){s.turn=i/3;const a=G.age(s);if([18,20,22,25,30,40].includes(a))(rows[a]??=[]).push(s.stats.str)}
    }
   }
   for(const [a,v] of Object.entries(rows)){
    v.sort((a,b)=>a-b);rows[a]=[+(v.reduce((a,b)=>a+b,0)/v.length).toFixed(2),v[6],v[30],v[54],v.filter(x=>x===100).length];
   }
  }
 }
 levels[mode]=[30,50,70,80,90,95].map(l=>{
  const s=model(mode,l);s.age=20;const first=practice(s,false);
  for(let i=2;i<=11;i++)practice(s,false,i);
  return [l,first,s.stats.str,s.xp.str]
 });
}
for(const lvl of [25,30,49,50,69,70,80,94,95,99]){
 const a=practice(model('fast',lvl),false),b=practice(model('fast',lvl),false,34);A.equal(a,b);
 const low=practice(model('fast',lvl,20),false),high=practice(model('fast',lvl,100),false);A(low>=.85*high-1&&low>0)
}
const s=G.create({id:'cao',kind:'direct',era:190},r);s.card='quiet';s.stats.gold=500;
for(const k of G.K){
 const snap=JSON.stringify(s);
 const [x,y]=G.forecast53(s,k);A.equal(snap,JSON.stringify(s));
 for(const rr of [0,.999]){
  const trial=structuredClone(s),log=G.direct(trial,{key:k},()=>rr);
  A.equal(log.exp[k],rr?y:x);A.equal(log.detail52.n,log.exp[k]);A.equal(log.detail52.after,trial.stats[k]);
 }
}
fs.writeFileSync(__dirname+'/growth53.json',JSON.stringify({sim,levels},null,1));
console.log('5940 samples',JSON.stringify(levels),JSON.stringify(sim.fast['평범한 재능 / 틈틈이']));
