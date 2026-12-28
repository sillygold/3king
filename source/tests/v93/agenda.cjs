const {G,X,N,D,A,tick,reload,sample}=require('./setup.cjs'),fs=require('fs');
const proof=[];
for(let i=0;i<50;i++){
 let s=sample(312+i,4,1100),seed=131+i;
 let b=s.run55=G.begin55(s,{task:'int',limit:9});
 while(!b.finished)G.step55(s,b,()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 A.equal(G.result55(s,b).days,90);delete s.run55;
 s=reload(s);const rows=X.agenda(s);A.equal(new Set(rows.map(a=>a.key)).size,rows.length);
 const a=rows.find(v=>v.key.startsWith('held:'));A(a);
 const id=a.key.slice(5),copy=JSON.parse(JSON.stringify(s));
 A(G.openHeld61(copy,id));A.equal(copy.card,id);A(G.validate(copy));
 const stale=JSON.parse(JSON.stringify(s));stale.city='완';A(!G.openHeld61(stale,id));
 const due=JSON.parse(JSON.stringify(s));due.realm.saga54.hold61[id].until=G.ticks(due)+1;
 A(X.deadline(due));A.equal(X.agenda(due).find(x=>x.key===a.key).rank,'S');
 due.turn++;A(!G.openHeld61(due,id));
 A(X.reject(s,id));A(!X.reject(s,id));s=reload(s);A(!G.openHeld61(s,id));
 for(const x of ['key','personal','all']){s.stop55=x;A(!X.quiet(s));A.equal(X.mode(s),x)}
 proof.push([i,rows.length,id,a.until])
}
fs.writeFileSync('evidence/agenda93.json',JSON.stringify(proof));console.log('PASS',proof.length)
