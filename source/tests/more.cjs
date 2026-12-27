const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
const storage=new Map(),v=G.vault({getItem:k=>storage.get(k)??null,setItem:(k,t)=>storage.set(k,t)});
const check=s=>{A(G.validate(s),s.card);A(v.save(1,s));A.deepEqual(v.load(1).state,JSON.parse(JSON.stringify(s)))};
const mid=()=>.51,start=()=>G.create({kind:'direct',mode:'history',id:'cao',era:208},mid);
let s=start();s.rank=4;s.stats.gold=600;
const n='관우';A.equal(G.hireChance(s,G.person(s,n),'gift'),0);
A(!G.command(s,'letter',n,mid).error);
s.positions[n]={id:G.house(s,n),city:s.city,until:6};
const before=G.hireChance(s,G.person(s,n),'gift');A(before>0&&before<=2);
A(!G.direct(s,{key:'hire',name:n,method:'gift'},()=>.99).error);
A.equal(G.hireChance(s,G.person(s,n),'gift'),0);check(s);
s=start();s.rank=5;G.patch(s,n).prisoner=true;
const released=G.hireChance(s,G.person(s,n),'release');
A(released>before);A(!G.direct(s,{key:'hire',name:n,method:'release'},()=>0).error);A.equal(G.house(s,n),'cao');A.equal(G.place(s,n),s.city);A(!G.person(s,n).prisoner);check(s);
s=v.load(1).state;A.equal(s.count.recruits,1);A(G.direct(s,{key:'hire',name:n,method:'release'},mid).error);A.equal(s.count.recruits,1);
console.log('관우 gift / prisoner probability',before,released,'cooldown and enlistment OK');
for(const i of [0,1,2,3,4]){
 s=start();G.patch(s,'장비').prisoner=true;
 G.capture(s,'liu',{notes:[]});s.card=G.draw(s);A.equal(s.card,'rescue');check(s);
 const x=G.apply(s,i,null,()=>.999);A(!x.error);check(s);
 if(i===1||i===2)A(s.captive);
 if(i===3)A.equal(s.fid,'liu');
 if(i===4)A(!s.npcs.장비.prisoner);
}
console.log('5 prisoner decisions OK');
s=start();s.age=15;s.stats.int=35;s.talent='평범한 재능';s.traits=['자립심'];s.origin='농민';s.cap.int=95;s.equip={};s.stats.gold=50000;
const counts=[];
for(const level of [35,60,70,80,90,95,99]){
 s.age=15;s.stats.int=level;s.xp.int=0;
 let i=0;
 while(s.stats.int===level&&i<1000){const c=G.context(s,'검증','집중');c.practice='int';G.gain(s,'int',24,c);i++}
 counts.push(i);
}
A.equal(s.stats.int,100);A.equal(s.xp.int,0);A(counts[0]<counts[2]&&counts[2]<counts[3]&&counts[3]<counts[4]&&counts[4]<counts[5]);
console.log('Study actions 15y / base 24 XP / cap 95',counts.join('/'));
s=start();s.age=15;s.stats.str=40;s.talent='평범한 재능';s.cap.str=85;s.traits=['자립심'];s.origin='농민';
G.switch54(s,"normal");for(const age of [15,19,20,24,25,29,30,40,50,60]){
 s.turn=(age-15)*12;
 A.equal(G.age(s),age);
 A.equal(G.ageRate(s,'str'),age<20?2.5:age<25?2:age<30?1.5:age<40?1:age<50?.85:age<60?.65:.45);
}
console.log('age factors 15–60 OK');
for(const kind of ['duel','debate']){
 const d=require('./v04.json');const a=JSON.parse(JSON.stringify(d));
 const s=a.state;
 G.openBattle(s,'사마의',kind,null,mid);
 s.battle.intent=kind==='duel'?6:99;
 const restored=v.restore(3,JSON.stringify(a));
 A(G.legal(restored.battle,restored.battle.enemy,restored.battle.intent));
 check(restored);
}
console.log('V4 invalid intent repair OK');
for(let i=0;i<3;i++){
 s=start();s.rank=2;s.unit.size=30;
 const j=s.epoch,case0=G.context(s,'시험','시험');
 if(i===0)s.land[s.city].owner='unknown';
 if(i===1)s.positions.허소={id:'unknown',city:s.city,until:1};
 if(i===2)s.trip={army:false,path:['운남']};
 A(!G.validate(s));
}
console.log('invalid world references rejected');
