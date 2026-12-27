'use strict';
const G=require('./load.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
let seed=794651;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const start=(id='cao',era=194)=>G.create({mode:'history',kind:G.factions[id].free?'free':'direct',id,era},rand);
const freq=Object.fromEntries(G.list.filter(f=>!f.free).map(f=>[f.id,0]));
for(let i=0;i<76000;i++){
 const v=G.resolve({mode:'history',kind:'full'},rand),f=G.factions[v.fid];
 const date=v.start*12+(v.offset||0)+1;
 assert(!f.free&&date>=f.startKey&&date<=f.endKey);freq[v.fid]++;
}
const chi=Object.values(freq).reduce((t,n)=>t+(n-1000)**2/1000,0);
assert(chi<130);assert.equal(Object.keys(freq).length,76);
for(const id in freq){
 const s=G.create({mode:'history',era:'random',kind:'direct',id},rand);
 assert(G.exists(s,id)&&G.validate(s),id);
}
for(let i=0;i<1000;i++){
 const s=G.create({},rand);assert.equal(s.mode,'history');assert(G.validate(s),s.fid);
}
console.log('76000 full random OK',Math.min(...Object.values(freq)),Math.max(...Object.values(freq)),chi);
fs.writeFileSync(__dirname+'/random.json',JSON.stringify({freq,chi},null,2));
let s=start('luZ');s.turn=61;s.card=G.draw(s,rand);
assert(!G.matches(s,G.byId.h_zan)&&s.news.find(x=>x.id==='h_zan'&&x.how==='소식'));assert.notEqual(s.card,'h_zan');
s=start('luZ');s.turn=61;s.diplomacy.zan=1;s.card=G.draw(s,rand);
assert(s.news.some(x=>x.id==='h_zan'&&x.how==='간접'));assert(!G.command(s,'support','h_zan',rand).error);
assert(G.command(s,'support','h_zan',rand).error);
for(const e of G.hist){
 assert(e.parties.length&&e.parties.every(x=>G.factions[x]));
 const state=start('farm',184);state.turn=(e.date-184)*12+e.at-1;
 assert.notEqual(G.scope(state,e),'직접');
 assert(!G.matches(state,e));
}
for(const e of G.events){
 s.card=e.id;s.actor='관우';s.foe='lu';let d=G.current(s);
 assert(![d.speaker,d.text,...d.choices.map(c=>c.label)].join('').includes('{fac'),e.id);
}
console.log('38 participant sets, indirect and nonparticipant, 737 bindings PASS');
const memory=new Map();
let bad=false,warning='';
const store={setItem(k,v){if(bad)throw Error('quota');memory.set(k,v)},getItem:k=>memory.get(k)??null};
let vault=G.vault(store,t=>{warning=t});
for(const f of ['v02','v03']){
 const raw=fs.readFileSync(__dirname+'/'+f+'.json','utf-8'),o=JSON.parse(raw);
 const a=vault.restore(1,raw);
 assert.deepEqual(o.state.stats,a.stats);assert.equal(a.phase,0);
 assert.deepEqual(a,vault.load(1).state);
}
s=start();
assert(vault.save(1,s));
const old=memory.get('samgukji.life.v60.1');bad=true;
G.direct(s,{key:'str'},rand);assert(!vault.save(1,s));assert(warning);assert.equal(old,memory.get('samgukji.life.v60.1'));
assert.equal(JSON.parse(vault.backup(1)).state.phase,1);assert(!vault.retry());bad=false;assert(vault.retry());assert(!warning);
vault=G.vault(store);assert.equal(vault.load(1).state.phase,1);
const illegal=JSON.parse(vault.backup(1));illegal.state.owners.적토마='나';assert.throws(()=>vault.restore(1,JSON.stringify(illegal)));
illegal.state.owners.적토마='여포';illegal.state.quest.step=100;assert.throws(()=>vault.restore(1,JSON.stringify(illegal)));
console.log('v02 + v03 statistics preserved, quota failure + recovery + export, malformed equipment and quest reject PASS');
function roundtrip(s){
 const copy=JSON.parse(JSON.stringify(s));
 if(!G.validate(copy)){fs.writeFileSync('/tmp/v4-bad-save.json',JSON.stringify(copy));throw Error([s.fid,s.card,s.turn,s.quest?.id,s.war?.stage,'invalid save'].join(' '))}
 assert(vault.save(2,s));assert.deepEqual(G.vault(store).load(2).state,copy);
}
function clear(s){
 let j=0;
 while(G.required(s)){
  if(j++>18)throw Error('blocked '+s.card);
  const v=G.current(s).choices;
  const i=v.findIndex(o=>!G.choiceIssue(s,o)&&!['offer','work','exile','argue','fight','sparring'].includes(o.action));
  G.apply(s,i<0?0:i,null,()=>.1);
  if(s.battle)G.fight(s,s.battle.talk?7:6,rand);
 }
}
s=start();
for(let i=0;i<36;i++){
 clear(s);const b=G.ticks(s);
 const x=G.direct(s,{key:i%3===2?'rest':'work'},rand);
 assert(!x.error&&G.ticks(s)===b+1);
}
s=start('trade');
let age=G.age(s);
for(let i=0;i<36;i++){s.card='quiet';G.direct(s,{key:i%3?'rest':'work'},rand)}
assert(G.age(s)===age+1&&G.year(s)===195&&G.month(s)===1&&s.phase===0);
G.afflict(s,'중상',{notes:[]});for(let i=0;i<25;i++){s.card='quiet';s.pending=null;assert(!G.direct(s,{key:'rest'},rand).error)}
assert(G.ticks(s)>36+25);assert(s.conditions.중상);s.card='quiet';s.pending=null;assert(!G.direct(s,{key:'treat'},rand).error);assert(!s.conditions.중상);
console.log('Three phases / 36 actions, rollover, rest vs major wounds PASS');
const zero=()=>0;
for(const q of G.quests){
 s=start();s.quest=null;s.rank=5;
 for(let k=0;k<18;k++)if(k!==q.id)s.done[k]=true;
 assert(G.take(s,q.id,rand));assert(q.branch.length===4&&q.branch.every(Boolean));
 for(let j=0;s.quest&&j<8;j++){
  clear(s);roundtrip(s);
  const cmd=G.command(s,'quest',s.quest.step===2?'2':String(j%2),zero);
  assert(!cmd.error,cmd.error);roundtrip(s)
 }
 assert(s.done[q.id],q.title);assert(!G.take(s,q.id));
}
s=start();s.quest=null;assert(G.take(s,0));
G.command(s,'quest','0',zero);G.command(s,'quest','1',zero);
let log=G.command(s,'quest','0',zero);assert.equal(log.result,'임무 완료');
assert(G.unlocked(s));let t=G.ticks(s);const gold=s.stats.gold;
G.command(s,'claim',null,rand);assert.equal(s.stats.gold,gold+18);assert.equal(G.ticks(s),t);assert(G.command(s,'claim').error);roundtrip(s);
s=start();s.quest=null;s.rank=3;assert(G.take(s,9));G.command(s,'quest','0',()=>.999);G.command(s,'quest','0',()=>.999);
assert.equal(s.retryQuest,9);assert(G.take(s,9));assert(s.quest.attempt);
s.quest.due=G.ticks(s);G.direct(s,{key:'rest'},rand);assert(!s.quest);
console.log('40 quests, failure, deadline, retry, 1x claim and reloading every stage PASS');
s=start();s.equip={};s.stats.gold=10000;
assert.equal(Object.keys(G.items).length,100);assert.equal(Object.keys(G.skills).length,40);
assert.equal(Object.keys(G.goals).length,40);
for(const [n,a] of Object.entries(G.items)){
 const stat=s.stats[a.key];s.pack[n]=1;
 if(G.heirlooms[n])s.owners[n]='나';
 assert(G.trade(s,'wear',n));assert.equal(G.gear(s,a.t),a.value);assert.equal(s.stats[a.key],stat);
 assert(!G.trade(s,'sell',n));assert(G.trade(s,'wear',n));roundtrip(s);
}
for(const a of Object.values(G.skills)){
 s.skills[a.name]=1;s.activeSkills[a.f]=a.name;
 assert(G.invoke(s,a.f,a.move,[])>0);assert.equal(s.skills[a.name],2);
}
s=start();
for(let j=0;j<4;j++)G.direct(s,{key:'str'},rand);
assert(Object.keys(s.skills).length);
const c=G.context(s,'test','test');G.loot(s,c,zero,1,'관우');G.loot(s,c,zero,1,'관우');assert.equal(s.pack.청룡언월도,1);
assert.equal(s.owners.청룡언월도,'나');roundtrip(s);
s=start('trade');s.stats.gold=200;G.post(s,'낙양');t=G.ticks(s);
const price=G.price(s,'소금');assert(G.trade(s,'buy','소금'));assert.equal(s.stats.gold,200-price);assert.equal(t,G.ticks(s));
assert(G.price(s,'소금',true)<price);
G.command(s,'walk','허창|solo|fast',()=>.99);while(s.trip)assert(!G.command(s,'walk','next',()=>.99).error);
assert(G.price(s,'소금',true)>price);G.trade(s,'sell','소금');assert(s.stats.gold>200);assert(G.ticks(s)>t);
console.log('100 items, unique owners, 40 skills, 40 goals, trade and travel PASS');
s=start();s.rank=2;s.unit.size=0;s.stats.gold=100;s.card='quiet';
assert(!G.command(s,'unit','모집',rand).error&&s.unit.size===33);
clear(s);G.command(s,'unit','호표기',rand);assert.equal(s.unit.type,'호표기');
assert(G.troops.length===7&&G.specials.length===6);
// Isolate this tactical scenario from random draws in earlier suites.
seed=1;
for(const id of ['border','raid',...Object.keys(G.campaigns)]){
 // A single defensive script now loses some matchups. Validate every result and require a real win for each campaign.
 let bloodyWin=false;
 for(let attempt=0;attempt<90;attempt++){
 const h=G.campaigns[id],e=G.byId[id];s=start('cao',190);
 if(h){
  s=start(h[5],e.date);s.turn=e.at-1;G.refreshWorld(s);
  assert(G.upcoming(s).includes(id),id);
 }
 s.realm.auto.style=['방어','균형','공격'][attempt%3];s.quest=null;s.rank=3;s.unit.type=G.troops[attempt%7];s.card='quiet';s.stats.cmd=92;s.stats.str=85;s.stats.int=77;
 Object.assign(s.unit,{size:300,arms:92,drill:90,morale:90,food:100});
 const run=(op,v)=>{let a=G.command(s,op,v,attempt?rand:()=>.34);assert(!a.error,id+' '+a.error);roundtrip(s);clear(s)};
 run('startwar',id);
 // Guard the objective when outnumbered. Advancing blindly is no longer a guaranteed win.
 for(let i=0;s.war&&i<32;i++){
  const w=s.war;
  if(w.stage!==4)run('war',w.stage===1?'2':w.stage===0&&w.defending?'1':'0');
  else if(!attempt&&w.defending)run('tactic','3|'+w.grid.units[0].pos+'|'+w.round);
  else run('tactic','auto');
 }
 assert(!s.war&&s.realm.reports.length===1,id);
 assert.equal(s.wonWars,Number(s.realm.reports[0].won));
 if(!s.wonWars)continue;
 assert(!s.war&&s.wonWars===1,id);
 // An unhit garrison can win, and reaching a supply point can refill its food.
 assert(s.unit.size<=300&&s.unit.food<=100&&s.unit.xp>0);
 if(s.unit.size===300||s.unit.food===100)continue;
 assert(s.unit.size<300&&s.unit.food<100&&s.unit.xp>0);
 bloodyWin=true;
 if(h)assert(s.flags[e.flag],id);
 break;
 }
 assert(bloodyWin&&!s.war&&s.wonWars===1,id);
}
console.log('Recruit troops, unique unit, 8 historical + 2 general campaigns, casualties and rewards PASS');
s=start();G.command(s,'startwar','border',rand);
G.command(s,'war','0',rand);G.command(s,'war','3',rand);assert.equal(s.war.stage,4);assert(s.war.aux>0);
s.rank=1;s.unit.size=10;s.card='quiet';
G.command(s,'field','1',()=>.99);assert(s.war.aux>=0&&s.unit.size>=0);roundtrip(s);
console.log('Mid-campaign command transfer and total casualty bounds PASS');
console.log('ALL PASS')
