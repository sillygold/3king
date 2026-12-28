const {G,X,N,D,K,sample,tick,reload,A}=require('./setup.cjs'),fs=require('fs'),records=[];
for(let i=0;i<30;i++){
 let s=sample(51+i*137,4,2600);A(N.dip(s,'biao',12));A(N.dip(s,'liu',12));
 for(const n of ['완','신야','양양'])s.land[n].garrison=140;
 const f=s.gov91.forces[0].id;
 A(!X.planFront(s,f,'월경',['신야'],'공격',true));
 A(X.planFront(s,f,'남방',['완','신야'],'공격',true));
 A(!X.planFront(s,f,'다른 길',['완'],'공격',true));
 for(let j=0;j<50;j++){
  if(j===1||j===6||j===14)s=reload(s);
  tick(s);
  const l=G.ledger(s,N.id);A(l.reserve>=0);A(X.valid(s));
  if(j===0)A(s.gov91.forces[0].column);
  if(j===1&&i%3===2)A(X.stopFront(s,f))
 }
 const o={i,stop:i%3===2,at:s.gov91.forces[0]?.city,history:s.front93.log,orders:s.front93.orders,battles:s.crown92.battles.map(x=>x.site)};
 if(o.stop)A(!o.battles.includes('신야'));records.push(o)
}
A(records.some(x=>x.at==='신야'&&x.battles.includes('완')&&x.battles.includes('신야')));
fs.writeFileSync('evidence/routes93.json',JSON.stringify(records));console.log('PASS',records.filter(x=>x.at==='신야').length)
