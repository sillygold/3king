const G=require('./load.cjs'),fs=require('fs'),results=[];
for(let i=0;i<Number(process.argv[2]||60);i++){
 let seed=1143+i*13771;const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 let s=G.create({kind:'free',era:190},r),w=s.realm;
 G.trace55=(s,x)=>results.push(x);
 for(let t=1;t<=144&&!w.north54?.outcome;t++){s.phase=t%3;s.turn=t/3|0;G.tickRealm(s,{notes:[]})}
 if(i%10===0)console.log(i,results.length,w.north54?.outcome)
}
fs.writeFileSync(__dirname+'/north-repeat55.json',JSON.stringify(results))
