const {A,G,N,D,X,tick,reload,multi}=require('./setup.cjs'),fs=require('fs');
const rows=[];
for(let i=0;i<100;i++){
 const s=multi(101+i,false);
 for(const [index,n] of ['진류','완'].entries()){
  const a=s.land[n],t=s.nations[a.owner],n2=600+(i+index)%5*350;t.total+=n2-a.garrison;a.garrison=n2
 }
 const c=s.crown92,initial=s.nations.jue.total;
 const census=()=>{for(const x of [N.id,'jue','biao','mo'])if(G.exists(s,x)){
   const l=G.ledger(s,x);A(l.reserve>=0,[i,x,l.reserve]);A.equal(l.total,l.cities+l.road+l.field+l.own+(l.corps||0)+l.reserve)
 }};
 tick(s);A.equal(s.realm.columns.length,2);census();
 const id=s.gov91.forces[0].column,city='장안성동',f=s.land[city],g=f.garrison,grain=s.nations.jue.grain;
 const u=X.aidPlan(s,id,'jue');A(X.call(s,id,'jue'));A.equal(s.nations.jue.total,initial);A.equal(f.garrison+u.size,g);A.equal(s.nations.jue.grain+u.food,grain);
 for(let k=0;k<32;k++){tick(s);census();A(G.validate(s),[i,k])}
 A(!s.front93.allies.length);reload(s);
 rows.push({i,attacks:c.battles.map(a=>[a.site,a.capture,a.power,a.shield,a.allies,a.loss]),dest:s.gov91.forces.map(f=>f.city),log:s.front93.log})
}
fs.writeFileSync('evidence/joint93.json',JSON.stringify(rows));console.log('PASS',rows.length,rows.filter(r=>r.attacks.filter(a=>a[1]).length===2).length)
