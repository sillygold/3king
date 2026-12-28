const {G,A,make,reload}=require('../v8/setup.cjs'),D=G.Prov,fs=require('fs');
const rows=[];
for(let i=0;i<104;i++){
 let s=make(917+i);s.stats.merit=240;
 const policy=i%8,n=G.empire(s,s.fid)[i%5];
 A(D.appoint(s,2,n));A(D.recommend(s,n,policy));
 let a=s.gov91.cities[n],b=s.land[n];b.garrison=500+i*12;b.order=40+i%60;b.heart=35+i%60;b.rice=100+i*3;b.money=90+i*5;
 const first={...b},before=s.stats.gold,monthly=[];
 if(i%2&&D.ready(s,n).length)A(D.apply(s,n,D.suggest(s,n)));
 for(let t=1;t<=360;t++){
  s.turn=t/3|0;s.phase=t%3;D.tick(s);
  if(t%3)continue;
  if(t%30===0){const idx=(i+s.turn/10)%15;D.build(s,n,idx,a.levels[idx]+1)}
  const cash=b.money,stock=b.rice,num=b.garrison;
  A(D.month(s,n));const r=a.balance;
  A.equal(b.money,cash+r.rev-r.tax-r.paid-r.used);A.equal(b.garrison,num+r.recruit);
  A.equal(b.rice,stock+r.food-r.crop-r.loss-r.ate+r.bought-Math.ceil(r.recruit/2));
  A(b.rice>=0&&b.money>=0&&b.pop>=1000&&r.used<=a.limit);A.equal(s.stats.gold,before);
  if(t===180){s=reload(s);b=s.land[n];a=s.gov91.cities[n]}
  const beforeDup=JSON.stringify([a,b]);A(!D.month(s,n));D.tick(s);A.equal(JSON.stringify([a,b]),beforeDup);
  monthly.push([b.money,b.rice,b.garrison,r.rev,r.paid,r.ate,r.used,r.crop,r.tax,r.recruit,r.food,r.bought])
 }
 A.equal(a.terms,120);
 rows.push({i,n,policy,first,last:b,grade:D.grade(s,n),build:a.levels,monthly});
}
fs.writeFileSync('evidence/economy91.json',JSON.stringify(rows));console.log('PASS',rows.length,'cities')
