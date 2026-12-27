const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
const clone=x=>JSON.parse(JSON.stringify(x)),mid=()=>.51,lo=()=>0,hi=()=>.99;
const start=(era=208)=>G.create({kind:'direct',mode:'history',id:'cao',era},mid);
const ok=s=>A.equal(G.validate(s),true,JSON.stringify([s.card,s.turn,s.city,s.log[0]]));
const raw=new Map(),key='samgukji.life.v60.1';
let bad=false,notice;
const store={getItem:k=>raw.get(k)??null,setItem:(k,t)=>{if(bad)throw Error('quota');raw.set(k,t)}};
const vault=G.vault(store,t=>notice=t);
const roundtrip=s=>{ok(s);A(vault.save(1,s));A.deepEqual(vault.load(1).state,clone(s))};
for(const v of [2,3,4]){
 const file=fs.readFileSync(__dirname+'/v0'+v+'.json','utf8');
 const original=JSON.parse(file).state;
 const s=vault.restore(1,file);ok(s);
 for(const k of G.K)A.equal(s.stats[k],original.stats[k]);
 if(v===4){
  for(const k of ['stats','pack','equip','fid','rank','bonds','turn'])A.deepEqual(s[k],original[k]);
  A.equal(s.xp.str,19);const paceCopy=clone(s);G.switch54(paceCopy,'normal');A.equal(paceCopy.xp.str,29);G.switch54(paceCopy,'fast');A.equal(paceCopy.xp.str,19);
  const k='samgukji.life.v4.3';raw.set(k,file);A.equal(vault.load(3).migrated,4);
  A(vault.save(3,s));A.equal(raw.get(k),file);
 }
 A.deepEqual(vault.restore(2,vault.backup(1)),s);
}
let s=start();roundtrip(s);
const old=raw.get(key);
bad=true;s.stats.gold+=18;A(!vault.save(1,s));A(notice);A.equal(raw.get(key),old);
A.equal(JSON.parse(vault.backup(1)).state.stats.gold,s.stats.gold);
bad=false;roundtrip(s);A(!notice);bad=true;A(!vault.save(1,s));bad=false;A(vault.retry());A(!notice);
raw.set(key,'!!');A(vault.load(1).recovered);roundtrip(s);
for(const x of [Infinity,NaN,undefined]){const p=clone(s);p.stats.int=x;A(!G.validate(p))}
const invalid=clone(s);invalid.rank=99;const latest=raw.get(key);A(!vault.save(1,invalid));A.equal(raw.get(key),latest);roundtrip(s);
console.log('V0.2 · 0.3 · 0.4 migration, backup, quota, retry, recovery OK');
s=start(194);s.positions.허소={city:s.city,id:G.house(s,'허소'),until:10};
A.equal(G.officerPost(s,'sage','허소'),null);
let rolls=[.9999,0];
G.recruit(s,'허소','visit',G.context(s,'회유','허소'),()=>rolls.shift()??0);
A(!s.offers.some(a=>a.type==='counter'));roundtrip(s);
let posts=0;
s=G.create({kind:'chaos'},mid);
for(const f of G.list)for(let rank=0;rank<=6;rank++){
 const a={...s,rank},z=G.officerPost(a,f.id);
 if(f.free||f.id===s.fid)A.equal(z,null);else {A(z?.title);posts++}
}
console.log('허소 & validated offer titles',posts);
for(const mode of ['duel','debate']){
 s=start();G.openBattle(s,'사마의',mode,null,mid);
 const b=s.battle;A(b);A(!G.legal(b,b.enemy,G.moves(b).length-1));
 for(const k of [-1,'0',99,NaN,Infinity,undefined]){A.equal(G.fight(s,k,mid),undefined);A.equal(b.round,1)}
 b.me.energy=0;A(!G.legal(b,b.me,0));b.me.energy=50;
 b.intent=999;G.fight(s,0,mid);A.equal(b.round,2);roundtrip(s);
 const manual=clone(s);s.battle.auto=true;roundtrip(s);
 const again=vault.load(1).state;A(again.battle.auto);
 while(again.battle){
  const i=G.autoChoice(again);G.fight(manual,i,mid);G.fight(again,i,mid);
  roundtrip(again);
 }
 A.deepEqual(again,manual);
 const tick=G.ticks(again);G.fight(again,0,mid);A.equal(G.ticks(again),tick);
 b.me.life=25;A(G.stopReason(s));b.type='battle';b.me.life=38;A(G.stopReason(s));s.stats.hp=22;A(G.stopReason(s));
}
console.log('auto, manual parity, invalid IDs, pauses, reload and settlement OK');
s=start();A.equal(G.issue(s,{key:'visit',name:'사마의'}),'');
const buddy='사마의';s.positions[buddy]={id:G.house(s,buddy),city:'장안',until:1};
A(G.issue(s,{key:'visit',name:buddy}));A(G.hireIssue(s,G.person(s,buddy),'gift'));
A(!G.openBattle(s,buddy,'duel',null,mid)?.battle);
G.patch(s,buddy).dead=true;A(G.issue(s,{key:'visit',name:buddy}));
s=start();
let pairs=0;
for(const n of G.towns){
 G.post(s,n);const paths=G.routes(s);
 A.equal(Object.keys(paths).length,G.towns.length);
 for(const k of G.towns){
  const z=paths[k];A.equal(z.path[0],n);A.equal(z.path[z.path.length-1],k);A(z.time>=z.path.length-1);
  A.equal(z.time===0,k===n);
  z.path.slice(1).forEach((v,i)=>A(G.cities[z.path[i]].links.includes(v)));pairs++;
 }
 for(const name of G.names)if(G.alive(s,name))A(paths[G.place(s,name)]);
}
s=start();s.stats.gold=500;
A.equal(G.route(s,'허구'),null);A(G.route(s,'장안',false,true));
const plan=G.route(s,'장안');G.walk(s,'장안|solo|fast',hi);roundtrip(s);
while(s.trip){A(!G.walk(s,'next',hi).error);roundtrip(s)}
A.equal(s.city,'장안');A.equal(G.ticks(s),plan.time);A.equal(s.stats.gold,500-plan.gold+5*Math.floor(plan.time/3));
s=start();G.walk(s,'완|solo|fast',lo);A(s.roadEvent);roundtrip(s);A(G.walk(s,'cancel',hi).error);G.walk(s,'wait',hi);A(!s.roadEvent);roundtrip(s);
A.equal(typeof G.roadRisk(s,s.city),'number');A.equal(typeof G.risk(s,G.current(s).choices[0]),'string');
console.log('location and routes',G.towns.length,G.edges.length,pairs);
function promoted(){
 const t=start();t.rank=2;t.unit.size=50;t.budget=18;t.stats.gold=300;t.unit.food=40;return t;
}
s=promoted();let ledger=s.nations.cao;
const total=ledger.total,cash=ledger.cash,grain=ledger.grain;
A.equal(G.cap(s),100);
A(!G.command(s,'unit','모집',mid).error);
A.equal(s.stats.gold,300);A(ledger.cash<cash);A(s.unit.size>50);A.equal(ledger.total,total);roundtrip(s);
s.budget=0;A(G.command(s,'unit','훈련',mid).error);A.equal(s.stats.gold,300);
A(!G.command(s,'unit','보급',mid).error);A(ledger.grain<grain);A.equal(s.stats.gold,300);
const before=G.ticks(s);A(!G.command(s,'unit','지원',mid).error);A.equal(G.ticks(s),before);A(G.command(s,'unit','지원',mid).error);A(s.budget>0);A(!G.command(s,'unit','훈련',mid).error);A.equal(s.stats.gold,325);
for(let i=0;i<5;i++)G.payroll(s,{notes:[]});A.equal(s.stats.gold,325);roundtrip(s);
s=vault.load(1).state;G.payroll(s,{notes:[]});A.equal(s.stats.gold,325);
const afterPayroll=s.nations.cao.total;A(afterPayroll>=total);A(!G.command(s,'guards','hire',mid).error);A.equal(s.guards,4);A.equal(s.stats.gold,307);A.equal(s.nations.cao.total,afterPayroll);
const c=G.context(s,'항복','귀순');A(G.transfer(s,'liu',c.notes));G.complete(s,c,mid);A.equal(s.guards,4);A(!s.unit.size);A.equal(s.city,G.home(s,'liu'));roundtrip(s);
s=promoted();s.nations.cao.cash=0;s.nations.cao.grain=0;
for(const x of ['모집','보급','지원'])A(G.command(s,'unit',x,mid).error);
A.equal(s.stats.gold,300);
s=promoted();A(!G.command(s,'startwar','border',()=>.28).error);A(s.war);roundtrip(s);
if(s.war.officer)A.equal(G.place(s,s.war.officer),s.city);
A(s.war.friendly>=s.unit.size);A(s.war.hostile>0);
while(s.war&&s.war.stage<4){A(!G.command(s,'war',s.war.stage===1?'1':'0',mid).error);roundtrip(s)}
const pre=s.nations.cao.total;A(!G.command(s,'field','0',mid).error);for(let j=0;j<2&&s.nations.cao.total===pre;j++)A(!G.command(s,'field','0',mid).error);A(s.nations.cao.total<pre);roundtrip(s);
console.log('treasury, pay, reinforcement, captivity transfer, deployment and casualties OK');
s=promoted();G.capture(s,'liu',{notes:[]});s.card=G.draw(s);roundtrip(s);A.equal(s.card,'rescue');A(!G.apply(s,0,null,mid).error);A.equal(s.stats.gold,300);A(s.captive);roundtrip(s);
s=promoted();G.patch(s,'장료').prisoner=true;
A(G.command(s,'custody','execute|장료',mid).error);A(!G.command(s,'custody','hand|장료',mid).error);A(!s.npcs.장료.prisoner);roundtrip(s);
s=promoted();s.quest=null;const i=G.jobs41(s)[0];
A(G.command(s,'contract','take|'+i,mid).accepted);
A(!G.command(s,'contract','progress',lo).error);roundtrip(s);s=vault.load(1).state;
A(!G.command(s,'contract','progress',lo).error);A.equal(s.jobsDone,1);A(!G.jobs41(s).includes(i));A(G.command(s,'contract','progress',mid).error);roundtrip(s);
console.log('custody and repeatable contracts OK');
require('../js/kit.js');
s=promoted();const base=s.stats.str;
A(G.trade(s,'buy','철검'));A(G.trade(s,'wear','철검'));A(!G.trade(s,'sell','철검'));A.equal(G.effective(s,'str'),base+G.gearBonus(s,'str'));A(G.gearBonus(s,'str')>0);
A(G.trade(s,'wear','철검'));A.equal(G.effective(s,'str'),base);s.locks.철검=true;A(!G.trade(s,'sell','철검'));
for(let i=0;i<4;i++)G.loot(s,G.context(s,'장비','승리'),lo,4,'관우');
A.equal(s.pack.청룡언월도,1);A.equal(s.owners.청룡언월도,'나');A(!G.trade(s,'sell','청룡언월도'));
s.equip=G.recommend(s,'str');A.equal(s.equip[0],'청룡언월도');roundtrip(s);A.equal(G.ticks(s),0);
A(G.trade(s,'buy','비단'));const quote=G.price(s,'비단',true);A(G.trade(s,'sell','비단'));A(G.price(s,'비단',true)<=quote);
A.equal(G.ticks(s),0);roundtrip(s);
console.log('equipment, locks, trophy, sale protection and demand OK');
s=G.create({kind:'chaos'},mid);s.life54="historic";s.pace="normal";s.age=16;s.turn=408;s.stats.hp=70;s.stats.str=60;s.xp.str=129;G.healthTick(s,{notes:[]},()=>.1);A.equal(s.stats.str,59);A.equal(s.xp.str,79);roundtrip(s);
s=start();s.age=16;s.stats.int=35;s.cap.int=80;s.talent='평범한 재능';s.traits=['자립심'];for(let i=0;i<252;i++){s.turn=Math.floor(i/3);if(i%24===0)G.gain(s,'int',8,G.context(s,'회고','사건'))}
console.log('aging, 11 minor int activities in 7 years',s.stats.int,s.xp.int);
console.log('core OK');
