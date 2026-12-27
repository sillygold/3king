const G=require('./load.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
let seed=12731;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const starter=G.create({kind:'chaos'},rand);
const report={characters:G.names.length,duels:0,debates:0,sima:0,rounds:0,longest:0,records:[],strategies:[]};
function allFinite(x){
 if(typeof x==='number')assert(Number.isFinite(x));
 if(typeof x==='string')assert(!/NaN|undefined|Infinity/.test(x));
 if(x&&typeof x==='object')for(const v of Object.values(x)){assert.notEqual(v,undefined);allFinite(v)}
}
const clone=x=>JSON.parse(JSON.stringify(x));
function begin(n,talk,me,theirs){
 const s=clone(starter);
 s.positions[n]={id:G.house(s,n),city:s.city,until:100};
 if(me){
  s.equip={};s.traits=[];s.stats.hp=100;
  for(const k of G.K){s.stats[k]=me;G.patch(s,n)[k]=theirs}
 }
 assert(G.openBattle(s,n,talk?'debate':'duel',null,rand).battle,n);
 return s;
}
function run(n,talk,policy,me,theirs,strict=false){
 const s=begin(n,talk,me,theirs);
 let count=0,log;
 while(s.battle){
  const b=s.battle,idx=b.intent;
  assert(G.legal(b,b.enemy,idx),n);
  if(strict){allFinite(b);assert(G.validate(s),n+' round '+count)}
  let i;
  if(policy==='예고 대응')i=(talk?[1,4,1,4,2,6,4]:[3,0,4,1,1,3])[idx];
  else if(policy==='첫 기술 반복')i=0;
  else if(policy==='무작위')i=G.pick(G.moves(b).map((_,i)=>i).filter(k=>G.legal(b,b.me,k)),rand);
  else i=G.autoChoice(s,policy);
  if(!G.legal(b,b.me,i))i=talk?5:2;
  assert(G.legal(b,b.me,i));
  log=G.fight(s,i,rand);
  assert(log&&!log.error);assert(++count<=12);
 }
 assert.equal(G.ticks(s),1);
 assert(!/NaN|Infinity|undefined/.test(log.rounds.join(' ')),n);
 if(strict){
  assert(G.validate(s),n+' after');allFinite(log);
  assert(G.validate(clone(s)),n+' roundtrip');
 }
 report.longest=Math.max(report.longest,count);report.rounds+=count;
 return log.result;
}
for(const n of G.names)for(const t of [false,true]){
 run(n,t,'균형',null,null,true);report[t?'debates':'duels']++;
}
for(let i=0;i<3000;i++){run('사마의',false,['균형','공격','생존'][i%3],null,null,true);report.sima++}
console.log('등록 인물',report.characters,'일기토 및 설전 각각 1회, 사마의',report.sima,'추가 대련 완료');
for(const talk of [false,true]){
 const n=talk?'제갈량':'여포';
 for(const [a,b] of [[40,90],[60,70],[75,75],[90,75],[90,100]]){
  for(const strategy of a===b?['무작위','첫 기술 반복','예고 대응','균형','공격','생존']:['균형']){
   const record={mode:talk?'설전':'일기토',a,b,strategy,count:500,win:0,draw:0};
   for(let i=0;i<record.count;i++){
    const v=run(n,talk,strategy,a,b);record.win+=+['승리','대승'].includes(v);record.draw+=+(v==='무승부');
   }
   report.strategies.push(record);
   console.log(record.mode,a,b,strategy,record.win/5+'%',record.draw,'draws')
  }
 }
}
console.log('최장',report.longest,'합 / 전체',report.rounds,'합');
fs.writeFileSync(__dirname+'/combats.json',JSON.stringify(report,null,2))
