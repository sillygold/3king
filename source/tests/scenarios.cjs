// Independent checks for the user's five reported play issues and edge cases.
const g=require('./load.cjs'),assert=require('node:assert/strict');
const r=()=>.51;
const start=(id='cao',era=194)=>g.create({kind:g.factions[id].free?'free':'direct',id,era,mode:'history'},r);
const freeTurn=s=>{s.card='quiet';s.pending=null};
const jobs=new Set();
for(const id of Object.keys(g.careers)){
 const s=start(g.factions[id]?.free?id:id==='tribal'?'qiang':'cao');
 if(['strategist','civil'].includes(id))s.path=id;
 assert.equal(g.career(s),id);
 const gold=s.stats.gold,t=s.turn,log=g.direct(s,{key:'work'},r);
 assert(!log.error&&s.stats.gold>gold&&g.ticks(s)===t*3+1&&s.labor[id]===1);
 jobs.add(log.choice);
 assert(g.events.some(e=>e.group==='직업'&&e.allowedCareers?.includes(id)&&g.matches(s,e)));
}
assert.equal(jobs.size,13);
for(const e of g.events.filter(e=>e.group==='세력')){
 let available=false;
 for(const id of e.fids){
  const f=g.factions[id],s=start();s.fid=id;s.start=184;s.rank=f.free?0:1;
  for(let t=Math.max(0,f.startKey-184*12-1);t<=Math.min(1600,f.endKey-184*12-1);t++){
   s.turn=t;
   if(g.exists(s,id)&&g.matches(s,e)){available=true;break}
  }
 }
 assert(available,e.id);
}
console.log('13 careers with distinct paid activities and cards, all 230 faction cards eligible in at least one historical window PASS');
for(const f of g.list.filter(f=>!f.free)){
 const s=start();s.fid=f.id;s.rank=g.ranks(s).length-1;s.stats.gold=500;s.stats.fame=90;
 for(const id of ['boat','pier','c3_c_yangtze','c_night_watch','c_food','c_gamble','m3_cm_01','seed','rice'])assert(!g.matches(s,g.byId[id]),id);
}
let s=start();s.pace='normal';s.stats.gold=1000;s.stats.hp=95;
const before=s.stats.str;
// V0.5.2 allows crossing multiple small XP bars. Check every credited point instead.
let sumXP=s.xp.str;
for(let j=0;j<6;j++){freeTurn(s);const c=g.direct(s,{key:'str',focus:true},r);sumXP+=c.exp.str;
let used=s.xp.str;for(let v=before;v<s.stats.str;v++)used+=g.need(v);assert.equal(sumXP,used);if(j===5)assert(c.notes.some(x=>x.includes('반복')))}
assert.equal(g.ticks(s),6);assert(s.stats.str>before&&s.stats.str<before+12);
s.stats.str=80;s.xp.str=0;s.cap.str=80;
const c=g.context(s,'','');g.gain(s,'str',150,c,'mentor');assert.equal(s.cap.str,81);assert.equal(s.stats.str,80);
s.stats.str=99;s.cap.str=100;s.xp.str=g.need(99)-1;g.gain(s,'str',30,c,'mentor');assert.equal(s.stats.str,100);
console.log('High ranks blocked from nine low-rank/labor cases in 76 groups, training fatigue, mentor breakthrough, level 100 PASS');
s=start();g.afflict(s,'중상',{notes:[]});assert(g.issue(s,{key:'battle',name:'여포'}));
g.direct(s,{key:'treat'},r);assert(!s.conditions.중상);
// Standard preserves the lethal exhaustion case. Hero now gets a medical choice.
s.death54='standard';s.stats.str=0;s.stats.int=0;s.stats.hp=1;freeTurn(s);g.direct(s,{key:'work'},r);assert.equal(s.end,'dead_hp');
s=start();s.stats.str=0;s.stats.int=0;s.stats.hp=1;freeTurn(s);g.direct(s,{key:'work'},r);
assert(!s.end&&s.card==='medical'&&s.conditions.중상&&g.required(s));assert.equal(g.current(s).choices.length,2);
g.apply(s,1,null,r);assert(!s.end&&s.stats.hp>7&&!s.conditions.중상);
s=start();s.stats.loy=0;s.card=g.draw(s,r);assert.equal(s.card,'courtMartial');g.apply(s,1,null,r);assert.equal(s.fid,'ronin');
s=start();s.stats.stress=100;s.turn=11;s.card=g.draw(s,r);const a=g.age(s);g.apply(s,0,null,r);assert.equal(s.turn,13);assert.equal(g.age(s),a+1);
s=start('lu');s.turn=60;s.card=g.draw(s,r);assert.equal(s.card,'fall');const victim=s.fid,change=g.current(s).choices.findIndex(c=>c.action.startsWith('join:'));g.apply(s,change,null,r);assert(!g.exists(s,victim)&&!g.matches(s,g.byId.f_lu));assert(g.validate(s));
s=start();s.card='arc0_0';s.actor='여포';g.apply(s,1,null,r);s.turn=s.stories.arc0.due;g.patch(s,'여포').dead=true;s.card=g.draw(s,r);assert(!s.stories.arc0&&s.count.interrupted===1);
console.log('Trauma, recovery, HP death, court martial, year crossing, collapse and dead story actor PASS');
s=start();s.stats.gold=100;s.rank=0;g.post(s,g.place(s,'관우'));
for(const method of ['office','pay'])assert(g.issue(s,{key:'hire',method,name:'장료'}));
g.direct(s,{key:'hire',method:'honor',name:'관우'},()=>.99);
for(let i=0;i<6;i++){
 s.turn=i;assert.equal(g.hireChance(s,g.person(s,'관우'),'honor'),0);
}
s.turn=6;assert(g.hireChance(s,g.person(s,'관우'),'honor')>0);
s=start();s.stats.gold=100;g.post(s,g.place(s,'장료'));const prob=g.hireChance(s,g.person(s,'장료'),'honor');g.direct(s,{key:'hire',method:'honor',name:'장료'},()=>(prob+1)/100);
assert.equal(s.offers.length,1);s.turn=2;s.card=g.draw(s,r);assert.equal(s.card,'reply');assert(g.validate(s));g.apply(s,0,null,r);assert.equal(g.house(s,'장료'),'cao');assert.equal(s.count.recruits,1);
s=start();s.card='scout';s.pending={id:'scout',target:'liu',n:'유비'};g.apply(s,0,null,r);assert.equal(s.fid,'liu');assert.equal(s.rank,1);assert(!s.log[0].notes.some(x=>x.includes('승진')));
console.log('Authority, six-month lock, conditional recruitment, scout offer without false promotion PASS');
