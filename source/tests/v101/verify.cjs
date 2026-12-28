'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');
const G=require('../v93/inline.cjs')('SamgukjiSurvival-v1.0.1-WebFinal.html');
const path=require.resolve('../load.cjs');require.cache[path]={id:path,filename:path,loaded:true,exports:G};
const V=require('../hero/engine.cjs')('tests/fixtures/v100.html');
const {make,meet,marry,join,db,reload,sample,finish,multi,tick,almost}=require('../v93/setup.cjs');
const copy=o=>JSON.parse(JSON.stringify(o));
const proof={};const same=(a,b)=>A.deepEqual(copy(a),copy(b));
const state=eng=>eng.create({kind:'direct',era:194,id:'cao'},()=>.32);
A.equal(state(G).pace,'hero');A.equal(db().vault.settings.pace,'hero');
A.deepEqual(G.K,['str','int','cmd','pol','cha']);
function oldCharacter(mode='fast'){
 const s=state(V);
 Object.assign(s,{age:20,rank:4,card:'quiet',quest:null,showCard:false,budget:100,wonWars:5,favor:98});
 if(mode!=='implicit')s.pace=mode;
 Object.assign(s.stats,{int:85,cmd:85,gold:560,merit:560,fame:86,cha:85});
 V.Kin.init(s);V.Kin.inventory(s);V.L.sync(s);V.receive7(s,'오자병법');V.trade(s,'wear','오자병법');
 A(V.L.temper(s,'오자병법',0));A(V.L.temper(s,'오자병법',1));A.equal(V.effective(s,'int'),91);
 s.xp.int=V.need(85,s)/2;V.Kin.bond(s,'p0',96,91);V.Kin.tie(s,'p0').travel=500;A(V.Kin.join(s,'p0'));
 return s
}
function oldSave(s){
 const raw=new Map(),vault=V.vault({getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v)});
 A(vault.save(1,s));return vault.backup(1)
}
proof.saves=[];
for(const m of ['fast','normal','real','implicit']){
 const a=oldCharacter(m);
 A(V.Prov.appoint(a,3,'허창'));A(V.Prov.register(a,'허창','p0'));A(V.Prov.form(a,'허창',3,1200,['p0']));
 V.Crown.consult(a,4);V.Crown.consult(a,3);A(V.Crown.found(a,4,'허창'));A(V.Crown.dip(a,'biao',12));A(V.Crown.command(a,a.gov91.forces[0].id,7,'완'));
 const {vault}=db(),s=vault.restore(1,oldSave(a));
 same(a,s);A.equal(G.age(s),20);A.equal(s.stats.int,85);
 const initial=copy(s);G.switch54(s,'hero');A.equal(G.effective(s,'int'),91);A.equal(s.stats.int,85);A.equal(s.xp.int,285);
 const resumed=reload(s);A.equal(resumed.xp.int,285);A.equal(resumed.pace,'hero');
 G.switch54(resumed,m==='implicit'?'fast':m);
 for(const key of Object.keys(initial))if(key!=='fractions54')same(resumed[key],initial[key]);
 tick(resumed,10);A(resumed.crown92.battles.length);reload(resumed);
 proof.saves.push({from:m,level:85,effective:91,before:initial.xp.int,after:s.xp.int,restored:resumed.xp.int})
}
const count={cycles:0,gains:0,afterChange:0,abilityCap:0};
for(const m of ['fast','normal','real','hero'])for(let level=1;level<=100;level++){
 const start=G.need(level,{pace:m});if(m!=='hero')A.equal(start,V.need(level,{pace:m}));
 const s={age:16,turn:0,phase:0,pace:m,xp:{},cap:{},stats:{},origin:'농민',traits:[],talent:'평범한 재능'};
 for(const k of G.K){s.xp[k]=0;s.stats[k]=level;s.cap[k]=70}
 for(const xp of new Set([0,Math.floor(start*.5),Math.max(0,start-1)])){
  const a=copy(s);a.xp.int=xp;
  for(let j=0;j<10;j++){
   for(const next of ['real','hero','fast','normal',m]){
    G.switch54(a,next);const cost=G.need(level,a);
    A.equal(a.stats.int,level);A.equal(a.xp.int,start?Math.min(cost-1,Math.round(xp*cost/start)):0);
   }
   A.equal(a.xp.int,xp);count.cycles++
  }
  G.switch54(a,'hero');const before=a.xp.int,log={exp:{},notes:[],practice:'int',method52:1,repeat52:.86};G.gain(a,'int',19,log);
  const gained=a.xp.int;G.switch54(a,'real');G.switch54(a,'hero');A.equal(a.xp.int,gained);
  if(level===100){A.equal(gained,0);count.abilityCap++}else {let used=0;for(let l=level;l<a.stats.int;l++)used+=G.need(l,a);if(a.stats.int<100)A.equal(before+log.exp.int,used+gained)}
  count.afterChange++
 }
 for(const age of [16,20,30,52,65])for(const source of [1,.9,1.5,'history','mentor','ordinary']){
  const a=copy(s);a.age=age;const b=copy(a);if(m==='hero')b.pace='fast';
  const c={notes:[],exp:{},repeat52:.86};if(typeof source==='number')Object.assign(c,{practice:'int',method52:source});
  const d=copy(c);for(const [engine,sx,ctx] of [[G,a,c],[V,b,d]])engine.gain(sx,'int',source==='history'?108:19,ctx,source);
  same(c.exp,d.exp);same(a.cap,b.cap);if(m!=='hero'){same(a.stats,b.stats);same(a.xp,b.xp)}
  count.gains++
 }
}
proof.comparisons=count;
const last=make();last.stats.int=99;last.xp.int=2449;join(last);marry(last);
G.receive7(last,'오자병법');G.trade(last,'wear','오자병법');
const context={notes:[],exp:{},method52:1,practice:'int'};const preview=G.forecast53(last,'int');A.equal(last.xp.int,2449);
G.gain(last,'int',13,context);A.equal(context.exp.int,preview[0]);A.equal(last.stats.int,100);A.equal(last.xp.int,0);A(G.effective(last,'int')>100);reload(last);
proof.cap=[last.stats.int,G.effective(last,'int')];
for(const holder of [finish(7,true),multi(13),make()]){
 const {vault}=db();const src=copy(holder);
 A(!G.Crown.atomic(holder,b=>{G.switch54(b,'fast');return true},()=>false));same(holder,src);
 for(const m of ['fast','real','hero']){G.switch54(holder,m);A(vault.transaction(1,holder));same(holder,vault.load(1).state)}
 same(holder.stats,src.stats);same(holder.kin8,src.kin8);same(holder.xp,src.xp);
}
function household(eng,mode){
 const s=oldCharacter();s.pace=mode;
 eng.Kin.bond(s,'p5',96,91);eng.Kin.tie(s,'p5').travel=5000;
 A(eng.Kin.propose(s,'p5'));A(eng.Kin.wed(s,'p5',0));A(eng.Kin.birth(s,1));s.kin8.baby=true;
 const id=eng.Kin.welcome(s,'하연');A(id);const out=[];
 for(let j=0;j<18;j++){
  s.turn+=12;
  for(let i=0;i<12;i++)eng.Kin.train(s,'p0',i%5,32);
  eng.Kin.educate(s,id,4);
  out.push([s.kin8.ties.p0.study.slice(),s.kin8.ties.p0.xp.slice(),s.kin8.kids[id].values.slice()])
 }
 return out
}
proof.family=household(V,'fast');
for(const mode of ['hero','fast','real','normal'])same(proof.family,household(G,mode));
const npcs=['여포','관우','조운','제갈량','사마의'];
function study(eng,n){
 const s=eng.create({kind:'direct',era:eng.people[n].first>192?208:194,id:'cao'},()=>.32);
 const before=eng.npcStats(s,n);
 for(let j=0;j<100;j++)eng.npcTrain(s,n,eng.K[j%5],18);
 return {n,before,after:eng.npcStats(s,n),study:s.study[n]}
}
same(G.rates,V.rates);proof.npcs=npcs.map(n=>study(G,n));same(proof.npcs,npcs.map(n=>study(V,n)));
proof.npcCount=Object.keys(G.rates).length;
for(const item of proof.npcs)A(item.study,item.n);
const mentor=G.catalog54.guide54_0,student=G.create({kind:'direct',id:'liuyu',era:192},()=>.53);
G.Kin.init(student);student.realm.order=null;student.quest=null;student.card='quiet';G.pick54(student,()=>.5);
G.post(student,G.place(student,'여포'));student.bonds.여포=65;G.patch(student,'여포').trust=45;
student.stats.str=80;student.realm.saga54.actor='여포';student.card=mentor.id;student.showCard=true;
A(G.eligible54(student,mentor));const token=G.token52(student,G.current(student)),first=G.apply(student,0,null,()=>.05,token);
A(!first.error);A(student.stats.str>=82);const follow=reload(student);follow.turn+=12;
A(!G.eligible54(follow,mentor));const score=copy([follow.stats,follow.xp]);
A(G.apply(follow,0,null,()=>.05,token).error);same(score,[follow.stats,follow.xp]);
proof.mentor={card:mentor.id,before:80,after:follow.stats.str,duplicate:false};
fs.writeFileSync('evidence/protect101.json',JSON.stringify(proof,null,1));
console.log('PASS',count,proof.mentor,proof.cap)
