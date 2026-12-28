const {G,A,X,N,finish,tick}=require('./setup.cjs'),fs=require('fs'),rows=[];
for(let i=0;i<100;i++){
 const s=finish(i,i%8===7),start=G.ticks(s),wars=s.realm.stats.wars;
 for(let j=0;j<720;j++){
  tick(s);
  if(j%36===35){
   const p=X.progress(s);A(p.own===72&&!p.others.length&&!s.realm.columns.length&&s.realm.stats.wars===wars,[i,j]);
   A(G.ledger(s,N.id).reserve>=0);A(G.validate(s),[i,j,s.card])
  }
 }
 rows.push({i,ticks:G.ticks(s)-start,size:Buffer.byteLength(JSON.stringify(s)),heap:process.memoryUsage().heapUsed,cash:s.nations[N.id].cash});
 if(i%5===4){console.log(i);fs.writeFileSync('evidence/peace93.json',JSON.stringify(rows))}
}
