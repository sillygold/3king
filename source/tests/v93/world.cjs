const {G,K,A,sample,N,D,tick}=require('./setup.cjs'),fs=require('fs');
const rows=[];
for(let i=0;i<100;i++){
 const s=sample(1131+i*36701,i%2?4:0,2700),c=s.crown92,t=s.nations[N.id],d=s.gov91;
 A(N.plan(s,i%8,[...N.defaultBudget],[i%12,(i+1)%12],c.auto));
 const war=i%4>=2;
 if(war){N.dip(s,'biao',12);if(i%8>=4){s.land.완.garrison=400;s.land.양양.garrison=800}A(N.command(s,d.forces[0].id,7,'완'))}
 const snap=()=>{const bs=G.empire(s,N.id).map(n=>s.land[n]),sum=k=>bs.reduce((v,b)=>v+b[k],0);
 return {turn:s.turn,cities:bs.length,cash:t.cash,grain:t.grain,total:t.total,local:sum('money'),food:sum('rice'),heart:sum('heart'),order:sum('order'),facilities:Object.values(d.cities).reduce((v,a)=>v+a.levels.reduce((x,y)=>x+y),0),wars:s.realm.stats.wars,lost:s.lost.length,bytes:Buffer.byteLength(JSON.stringify(s))}};
 G.Final.buildAuto(s);
 D.build(s,'허창',0,1);
 const start=snap();let mid,low=Infinity;
 for(let j=1;j<=1080;j++){
  tick(s);if(j===360)mid=snap();
  if(j%3===0){
   const ledger=G.ledger(s,N.id);low=Math.min(low,ledger.reserve);
   A(ledger.reserve>=0,[i,j,JSON.stringify(ledger)]);A(D.valid(s)&&N.valid(s),[i,j]);A(new Set(d.forces.map(x=>x.id)).size===d.forces.length);
   for(const [n,b] of Object.entries(s.land))A(b.money>=0&&b.rice>=0&&b.garrison>=0&&(!b.owner||s.nations[b.owner]),[i,j,n]);
  }
 }
 rows.push({i,war,start,mid,low,end:snap(),capture:c.battles.filter(b=>b.capture).length,alive:N.is(s)});
 if(i%5===0||i===99){console.log(i);fs.writeFileSync('evidence/world93.json',JSON.stringify(rows))}
}
