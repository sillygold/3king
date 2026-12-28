const {G,K,A,make,marry,join,db}=require('./setup.cjs'),fs=require('fs');
const rows=[];
for(let i=0;i<2100;i++){
 let seed=1017+i*21315;
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const mode=i%7,limit=[1,3,9,18][Math.floor(i/7)%4];
 const s=make(seed,3);s.stats.int=62;s.stats.gold=250;s.stats.hp=85;
 const k=s.kin8;
 if(!mode){delete s.kin8;s.rank=0;s.unit.size=0;delete s.legion}
 if([1,4,6].includes(mode)){join(s);K.role(s,'p0',4)}
 if([2,3,5,6].includes(mode))marry(s);
 if([3,6].includes(mode)){
  K.birth(s,1);k.baby=true;A(K.welcome(s,'성운'));
  s.turn+=84;
 }
 if(mode>=5)K.establish(s,'명문',2);
 if(mode===4||mode===6){k.auto={p0:0,gold:0,budget:4};A(K.dispatch(s,'p0',0,true))}
 const b=s.run55=G.begin55(s,{task:'int',limit}),{vault}=db();
 let saves=0,mandatory=0,house=0;
 while(!b.finished){
  const tick=G.ticks(s);G.step55(s,b,r);
  if(K.pending(s)?.urgent&&G.H.safe(s)){A(b.stop&&b.finished,JSON.stringify({i,limit,tick,q:K.pending(s),card:s.card,b}));house++}
  if(G.required(s)||s.war||s.captive||s.stats.hp<27||s.realm.order?.column){A(b.stop&&b.finished);mandatory++}
  if(tick!==G.ticks(s)){
   A.equal(G.ticks(s),tick+1);A(vault.save(1,s),i+' save '+tick+' '+s.card);const copy=vault.load(1)?.state;A(copy);saves++;
   A.equal(G.ticks(copy),tick+1);A.equal(JSON.stringify(copy.kin8),JSON.stringify(s.kin8));A.deepEqual(copy.armory8,s.armory8)
  }
 }
 const result=G.result55(s,b);A.equal(result.days,saves*10);
 rows.push({mode,limit,days:result.days,stop:result.stop,mandatory,house,saves,jobs:k.counts.jobs})
}
fs.writeFileSync('evidence/auto8.json',JSON.stringify(rows));console.log('PASS',rows.length,'batches')
