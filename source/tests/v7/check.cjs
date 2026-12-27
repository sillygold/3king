'use strict';
const A=require('assert/strict'),make=require('./battles.cjs'),G=SG,L=G.L,R=()=>.27,fs=require('fs');
const old=require('../hero/engine.cjs')(__dirname+'/../fixtures/v061.html');
function seed(g=G,fid='cao'){
 const s=g.create({kind:'direct',id:fid,era:fid==='cao'?194:Math.max(g.factions[fid].from,190)},R);
 Object.assign(s,{rank:4,card:'quiet',quest:null,showCard:false,favor:60,budget:80});
 Object.assign(s.stats,{str:98,int:98,cmd:98,fame:60,merit:120,gold:600});
 Object.assign(s.unit,{size:Math.min(g.cap(s),1000),xp:310,food:88,drill:70,morale:90,arms:50});
 return s
}
function store(s,g=G){
 const m=new Map(),db={setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)??null};
 A(g.validate(s),'invalid '+s.fid+' '+s.card+' '+s.war?.stage);A(g.vault(db).save(0,s));
 const result=G.vault(db).load(0)?.state;A(result,'load');A(G.validate(result));return result
}
const s0=seed(old),s=store(s0,old),m=L.sync(s);
for(const k of ['unit','stats','card','rank','xp','bonds','favor','pack','equip','budget'])A.equal(JSON.stringify(s[k]),JSON.stringify(s0[k]),k);
A.equal(m.units[0].xp,s0.unit.xp);A.equal(m.units[0].wars,0);
A.deepEqual(store(s).legion,m);
function doIt(s,k,x,n,id=1){
 const log=L.manage(s,k,id,x,n,R);A(!log?.error,log?.error);
 A.equal(L.sum(s.legion.units),s.unit.size);store(s)
}
doIt(s,'name','용의군단');doIt(s,'flag',2);doIt(s,'split',0,450);
doIt(s,'move',2,120);A.equal(L.sum(m.units,'xp'),310);
for(let i=0;i<8;i++)doIt(s,'preset',i);
doIt(s,'merge',1,0,2);A.equal(L.sum(m.units,'xp'),310);A.equal(m.units.length,1);
A(L.manage(s,'split',1,0,0).error);
const dead=seed();L.sync(dead);dead.unit.size=0;L.sync(dead);
doIt(dead,'recruit',1);A(dead.unit.size>0);A.equal(dead.legion.units[0].xp,310);
const w=seed();L.init(w).wounds=[{fid:w.fid,id:1,due:3,n:50}];w.turn=2;w.unit.size=400;
const total=w.nations[w.fid].total;L.after(w,{notes:[]},1);A.equal(w.unit.size,450);A.equal(w.nations[w.fid].total,total+50);L.after(w,{notes:[]},1);A.equal(w.unit.size,450);
const low=seed();low.unit.xp=0;const trainee=L.sync(low).units[0];for(const k of [10,50,90,150,200,300])L.earn(low,trainee,k,'훈련',{notes:[]});A.equal(L.grade(trainee),5);
const auto=seed();auto.unit.size=10;auto.unit.food=0;L.init(auto).auto={food:true,fill:true,train:true,max:5};
const p={};const before=auto.stats.gold;
L.maintain(auto,p,R);A(auto.unit.food>0);A(p.spent7<=5);A.equal(auto.stats.gold,before);store(auto);
console.log('PASS migration, partition, presets, wounds, ranks, budget');
for(const t of L.types){
 const s=seed();A(L.open(s,t));doIt(s,'convert',t.id);A.equal(s.legion.units[0].spec,t.id);
 const ctx=make('h_lu',1,t.id,'B');ctx.u.spec=t.id;ctx.s.legion.known=[t.id];
 doIt(ctx.s,'split',0,350);const w=ctx.start();store(ctx.s);
 const u=w.grid.units[0],v=w.grid.units.find(x=>x.side);
 A.equal(L.type(u),t);A.equal(L.range(u),t.range);A(Number.isFinite(L.mod(ctx.s,w,u,v,1)));A(L.rations(ctx.s,u,3)>0);
 A.equal(w.grid.units.filter(a=>!a.side).reduce((n,x)=>n+x.size,0),w.friendly);
 ctx.go('tactic','auto');store(ctx.s);if(w.stage===4)ctx.go('tactic','instant');
 ctx.go('war','0');ctx.go('war','0');A.equal(ctx.u.wars,1);A.equal(L.sum(ctx.s.legion.units),ctx.s.unit.size);store(ctx.s)
}
console.log('PASS 24 field conversions, split deployment, auto, settlement');
const gears=seed();
for(const n of L.gearList){
 const a=G.items[n];A(G.receive7(gears,n));A(G.trade(gears,'wear',n));A.equal(G.gearBonus(gears,a.key),a.value);A(L.art(gears,a.power));
 for(let i=0;i<5;i++){A(L.temper(gears,n,i));A(!L.temper(gears,n,i))}
 A.equal(G.gearBonus(gears,a.key),Math.round(a.value*1.3));A(!L.temper(gears,n,5));A(!G.trade(gears,'sell',n));A(G.trade(gears,'wear',n));
 const clone=store(gears);A(!G.trade(clone,'sell',n));clone.locks[n]=false;A(G.trade(clone,'sell',n));gears.stats.gold=600;
}
const c={name:'백호',model:'검',color:1,key:'str',power:'격파',desc:'칼끝의 노을'};
A(L.make(gears,c));A(!L.make(gears,c));A(G.trade(gears,'wear',L.signature));A(G.effective(gears,'str')>100);store(gears);
G.openBattle(gears,'조인','duel',null,R);A(gears.battle);store(gears);
console.log('PASS 80 relics, equip, upgrade ×400, locks, sale, custom weapon, duel');
for(const id of [19,20,24,25,26,30,32]){
 let count=0;
 for(let i=0;i<32&&!count;i++){
 const d=make('h_lu',1,i,'F'),w=d.start();const row=L.options(d.s,id).find(e=>e.code);if(!row)continue;
 const before=JSON.stringify(w);A(G.command(d.s,'tactic','60|'+id+'|0|1234',R)?.error);A.equal(JSON.stringify(w),before);
 const q=G.command(d.s,'tactic','60|'+id+'|0|'+row.code,R);A(!q.error,q.error);A.equal(w.round,1);A.equal(w.hero60.used[id].count,1);A.equal(w.grid.fx7.to,row.point);store(d.s);count++
 }
 A(count,'no blank cell for '+id)
}
console.log('PASS 7 empty-area skill choices');
const scenes=()=>{let s=seed();const u=L.sync(s).units[0];Object.assign(u,{wars:5,wins:5,xp:580,marks:{3:1}});return s};
for(const e of L.scenes)for(let k=0;k<2;k++){
 const s=e.group===6?seed(G,e.gate):scenes();L.sync(s);
 const who=L.cast(s,false,e.id)[0];
 if(e.group===4)A(who);
 L.chronicle(s).pending={arc:false,id:e.id,uid:++s.arc7.serial,city:s.city,fid:s.fid,unit:1,who};
 A(L.pending(s),'scene '+e.id);
 const v=store(s);A(!L.answer(v,1,k,R).error);A(L.answer(v,1,k,R).error);A.equal(v.arc7.seen[e.id].choice,k);store(v)
}
console.log('PASS 100 scenes × both choices, reload and stale answer');
for(const e of L.arcs)for(let k=0;k<2;k++){
 let s=scenes();if(e.gate==='horse'){s.city='진류';const n='조순';G.patch(s,n).fid='cao';s.positions[n]={id:'cao',city:s.city,until:5}}
 if(e.gate==='custom'){L.make(s,c);G.trade(s,'wear',L.signature);L.work(s).fame=3}
 if(e.gate==='cup'){L.startCup(s,0);s.cup7.done='우승';s.cup7.past=['지역 무술 대회 우승']}
 for(let j=0;j<3;j++){
  s.card='quiet';s.showCard=false;s.quest=null;
  const who=L.cast(s,true,e.id)[0];
  if(['horse','star','sage'].includes(e.gate))A(who,'cast '+e.title);
  const book=L.chronicle(s);book.pending={arc:true,id:e.id,uid:++book.serial,city:s.city,fid:s.fid,unit:1,who};
  A(L.pending(s),e.title);A(G.H.stop(s,true));const result=L.answer(s,book.serial,j===1?0:k,R);A(!result.error,result.error);
  s=store(s)
 }
 A.equal(s.arc7.arcs[e.id].done,k?e.right:e.left)
}
console.log('PASS 15 arcs × two complete paths');
for(let i=0;i<9;i++){
 let s=seed();A(L.startCup(s,i));A(!L.startCup(s,i));
 for(let j=0;j<3&&!s.cup7.done;j++){
  s.card='quiet';s.showCard=false;
  const result=L.cupRound(s,0,R);A(!result.error,result.error);
  for(let v=0;v<14&&s.battle;v++)G.fight(s,G.autoChoice(s),R);
  s=store(s)
 }
 A(s.cup7.done);A(!L.startCup(s,i))
}
console.log('PASS 9 tournaments and cooldown');
const service=seed();
doIt(service,'split',0,344);
const start=L.sum(service.legion.units,'xp');
function advance(v,n){
 v.turn+=Math.floor((v.phase+n)/3);
 v.phase=(v.phase+n)%3;
 L.after(v,{notes:[]},n);
}
advance(service,8);
const resumed=store(service);
advance(resumed,0);
A.equal(L.sum(resumed.legion.units,'xp'),start);
advance(resumed,1);A.equal(L.sum(resumed.legion.units,'xp'),start+32);
resumed.unit.food=0;advance(resumed,9);A.equal(L.sum(resumed.legion.units,'xp'),start+32);
A.equal(resumed.legion.service,0);store(resumed);
console.log('PASS garrison pool, split, zero time, reload and no rations');
