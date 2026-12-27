'use strict';
const old=!!process.env.OLD,G=require(old?'../../v55/tests/load.cjs':'./load.cjs'),fs=require('fs'),A=require('assert/strict');
let seed;
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const db=new Map(),v=G.vault({getItem:k=>db.get(k)??null,setItem:(k,val)=>db.set(k,val)},()=>{});
const out=[],road=['산적의 매복','적군 검문','폭우와 산사태','상단의 부탁','떠돌이 무사','옛 역참의 보물','패잔병의 포위',null];
function player(event){
 const s=G.create({kind:'free',id:'farm',era:190},r);
 s.history54='open';s.stats.gold=130;s.card='quiet';s.quest=null;s.showCard=false;
 if(event){s.trip={path:[],army:false};s.roadEvent=event}
 return s
}
for(const mode of ['safe','fast','active','manual'])for(const limit of [1,3,9,18])for(let i=0;i<80;i++){
 seed=5913+i*515;
 const evt=road[i%8],startHP=i>=72?35:93;
 let s=player(evt);s.stats.hp=startHP;s.stats.int=45+Math.floor(i/8)%3*25;
 if(!old)s.travel56=mode;
 let b=s.run55=G.begin55(s,{task:'int',limit}),writes=0,checks=0,handled=0;
 const required=evt&&(['떠돌이 무사','옛 역참의 보물','패잔병의 포위'].includes(evt)||mode==='manual'||startHP<40);
 while(!b.finished){
  const t=G.ticks(s),prev=s.roadEvent,important=G.mustStop55(s);
  G.step55(s,b,r);
  if(important){A(b.finished);A.equal(t,G.ticks(s))}
  if(prev&&!s.roadEvent)handled++;
  if(G.ticks(s)===t){A(b.finished);break}
  A.equal(G.ticks(s),t+1);writes++;
  A(v.save(1,s));const after=v.load(1).state;
  for(const k of ['card','stats','xp','roadEvent','trip','run55'])A.deepEqual(after[k],s[k]);
  s=after;b=s.run55;
  if(G.mustStop55(s)){A(b.finished&&b.stop);checks++}
 }
 if(required||old&&evt){A.equal(writes,0);A.equal(evt,s.roadEvent)}
 if(!old&&!required&&evt){A(writes>=1);if(!s.roadEvent)A.equal(handled,1)}
 const report=G.result55(s,b);
 A.equal(writes*10,report.days);
 out.push({mode,limit,i,evt,writes,checks,handled,days:report.days,stop:b.stop})
}
fs.writeFileSync(__dirname+'/results56/'+(old?'base':'tuned')+'-road.json',JSON.stringify(out));
console.log(out.length,'sessions',out.reduce((a,x)=>a+x.writes,0),'writes');
if(!old){
 for(const event of road.slice(0,4))for(const mode of ['safe','fast','active']){
  seed=341;const s=player(event);s.travel56=mode;s.stats.int=94;s.stats.hp=97;s.realm.saga54.next=50;
  const ref=structuredClone(s),before=G.ticks(s),rng=()=>.67;
  const dest=mode==='safe'?'wait':'risk';
  A.equal(G.roadPlan56(s).action,dest);
  const log=G.walk(ref,dest,rng);A(!log.error);
  const go=x=>G.advance54(x,{task:'int',limit:1},rng);
  go(s);A(v.save(1,s));
  const z=v.load(1).state;
  if(mode==='safe'){
   A(z.trip.detour56);A(G.walk(z,'risk',rng).error);go(z)
  }
  A(!z.roadEvent&&!z.trip);A.equal(G.ticks(z)-before,dest==='wait'?2:1);
  A.deepEqual(z.stats,ref.stats);A.deepEqual(z.xp,ref.xp);A.deepEqual(z.realm,ref.realm)
 }
 let marches=0;
 for(let i=0;i<45;i++){
  seed=7+i*89;const s=player(null),n=G.cities[s.city].links[0],time=G.leg54(s,s.city,n,false).time;
  s.trip={path:[n],army:false};s.realm.saga54.next=80;
  const copy=structuredClone(s);const log=G.walk(copy,'next',()=>.88);
  A(!log.error);
  const result=G.advance54(s,{task:'journey56',limit:9},()=>.88);
  A.equal(result.days,10*time);A.equal(s.city,n);A.equal(s.stats.gold,copy.stats.gold);
  A.equal(s.unit.food,copy.unit.food);A.equal(s.stats.stress,copy.stats.stress);
  marches++
 }
 console.log(marches,'road legs, 12 paired hazards PASS')
}
