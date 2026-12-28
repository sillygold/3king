'use strict';
const {G,N,sample,reload,tick,A}=require('./base.cjs'),fs=require('fs');
const rows=[];
for(const m of [4,0]){
 let s=sample(51,m,1200);
 A(N.dip(s,'biao',12));G.conquer(s,'허창','biao',0);N.sync(s);
 s=reload(s);
 if(m===4){A.notEqual(s.crown92.capital,'허창');A.equal(s.land[s.crown92.capital].owner,N.id)}
 else{
  A.equal(s.crown92.urgent,'최후의 도시 상실');
  tick(s,11);
  // Use a full character action at the expiry boundary so draw() shows the fall card.
  A(!G.direct(s,{key:'int'},()=>.45).error);A.equal(s.card,'fall');A(!N.is(s));A(s.lost.includes(N.id));
 }
 reload(s);rows.push({m,remaining:G.empire(s,N.id),card:s.card,lost:s.lost})
}
fs.writeFileSync('evidence/loss92.json',JSON.stringify(rows));console.log('PASS capital loss and last city fall');
