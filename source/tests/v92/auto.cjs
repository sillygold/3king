const {G,K,A,make,join,marry,db}=require('../v8/setup.cjs'),fs=require('fs'),D=G.Prov;
const rows=[];
for(let i=0;i<3240;i++){
 let seed=1017+i*21315;
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const mode=i%9,limit=[1,3,9,9,9,18][Math.floor(i/9)%6],s=make(seed,4);
 Object.assign(s.stats,{int:62,merit:mode?210:30,hp:92});
 s.favor=90;
 if(mode>=5){
  const {sample,N}=require('./base.cjs');const a=sample(seed,mode===5?0:4,mode>=7?2500:0);
  Object.assign(s,a);
  if(mode>=7){A(N.dip(s,'biao',12));if(mode===8)A(N.command(s,s.gov91.forces[0].id,7,'완'))}
 }else if(mode){
  if(mode>=2){s.stats.merit=310;s.wonWars=3}
  A(D.appoint(s,mode>=2?3:2,s.city));D.recommend(s,s.city,i%8);
  if(mode>=3){join(s);A(D.register(s,s.city,'p0'));A(D.assign(s,s.city,'p0',6))}
  if(mode>=4)marry(s);
  if(mode===5)A(D.ship(s,'허창','관도',122,30,8));
  if(mode===6)A(G.send(s,'biao','완','허창',500))
 }
 const b=s.run55=G.begin55(s,{task:'int',limit}),{vault}=db();
 let saves=0,mandatory=0;
 while(!b.finished){
  const tick=G.ticks(s);G.step55(s,b,r);
  if(G.required(s)||s.war||s.captive||s.stats.hp<27||s.realm.order?.column||D.tickStop(s)){A(b.stop&&b.finished);mandatory++}
  if(tick!==G.ticks(s)){
   A.equal(G.ticks(s),tick+1);A(vault.save(1,s),i+' save '+tick+' '+s.card);const copy=vault.load(1)?.state;A(copy);saves++;
   A.equal(G.ticks(copy),tick+1);A.equal(JSON.stringify(copy.crown92),JSON.stringify(s.crown92));A.equal(JSON.stringify(copy.gov91),JSON.stringify(s.gov91))
  }
 }
 const result=G.result55(s,b);A.equal(result.days,saves*10);
 rows.push({mode,limit,days:result.days,stop:result.stop,mandatory,saves,report:result.city91.length})
}
fs.writeFileSync('evidence/auto92.json',JSON.stringify(rows));console.log('PASS',rows.length,'batches')
