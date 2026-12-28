const {G,K,A,make,join,marry}=require('../v8/setup.cjs'),D=G.Prov,fs=require('fs');
const rows=[];
for(let i=0;i<100;i++){
 const s=make(i+21);s.realm.seed=10001+i*91451;s.stats.merit=300;s.wonWars=3;s.favor=91;
 A(D.appoint(s,3,'허창'));join(s);A(D.register(s,'허창','p0'));A(D.form(s,'허창',1,701,['p0']));
 const d=s.gov91;
 D.apply(s,'허창',D.suggest(s,'허창'));
 A(D.ship(s,'허창','관도',107,50,45));
 let months=0,changes=0,neg=0,cities=0,low=Infinity;
 for(let t=1;t<=720;t++){
  s.turn=t/3|0;s.phase=t%3;
  G.tickRealm(s,{notes:[]});
  if(d.post&&t%3===0){months++;cities+=d.post.towns.length}
  if(d.event&&D.available(s,d.event))D.decide(s,d.event.token,i%2);
  if(t%3)continue;
  A(D.valid(s),JSON.stringify({i,t,staff:d.staff,post:d.post,forces:d.forces}));
  const owners=new Set();
  for(const [n,b] of Object.entries(s.land)){
   A(b.money>=0&&b.rice>=0&&b.garrison>=0&&(!b.owner||s.nations[b.owner]),[i,t,n]);
   const gov=D.governor(s,n);if(gov){A(!owners.has(gov),[i,t,n,gov]);owners.add(gov)}
  }
  for(const f of G.active(s)){const m=G.ledger(s,f.id);low=Math.min(low,m.reserve);if(m.reserve<0)neg++}
  for(const [x,r] of Object.entries(d.staff)){A.equal(r.city,G.place(s,x),[i,t,x]);if(r.job>=0)A.equal(D.worker(s,r.city,r.job),x)}
 }
 rows.push({i,year:G.year(s),months,cities,neg,low,wars:s.realm.stats.wars,left:G.active(s).length,retainer:s.kin8.ties.p0.record91,bytes:Buffer.byteLength(JSON.stringify(s))});
 if(i%5===0||i===99){console.log(i,rows[i].wars,neg);fs.writeFileSync('evidence/world91.json',JSON.stringify(rows))}
}
