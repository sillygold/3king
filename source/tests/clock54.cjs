const A=require('node:assert/strict'),G=require('./load.cjs'),fs=require('fs');
const r=()=>.53;
function base(){
 const s=G.create({kind:'direct',id:'liuyu',era:190},r);
 s.realm.order=null;s.realm.rest53=40;s.quest=null;s.history54='open';s.realm.saga54.next=60;
 s.card='quiet';s.stats.gold=100;s.auto54={alert:false,notice:false,rare:false};return s
}
let s=base();A(!G.tasks54(s).train);A(G.advance54(s,{task:'train',limit:9}).stop);
const t=structuredClone(s);
const v=G.advance54(s,{task:'str',limit:9,only:true},r);A.equal(v.days,90);
for(let i=0;i<9;i++)G.direct(t,{key:'str'},r);
A.deepEqual(s,t);A.equal(s.training.str,9);
s=base();s.stats.gold=2;let z=G.advance54(s,{task:'int',limit:3,only:true},r);A.equal(z.days,20);A.equal(s.stats.gold,0);
s=base();s.stats.hp=25;A.equal(G.advance54(s,{task:'cmd',limit:9},r).days,0);
s=base();s.quest={due:2};A.equal(G.advance54(s,{task:'cmd',limit:3},r).days,0);
s=base();s.history54='classic';A.equal(G.advance54(s,{task:'int',limit:9,only:true},r).days,10);A.equal(s.card,'north1');
s=base();s.rank=2;s.unit.size=80;s.budget=40;const initial=s.unit.drill;z=G.advance54(s,{task:'train',limit:1},r);A.equal(z.days,10);A(s.unit.drill>initial);A.equal(s.stats.gold,100);A(s.budget<40);
s=base();z=G.advance54(s,{task:'cha',limit:18},r);A(z.days<=180&&z.days>=10);
s=base();s.captive=true;A.equal(G.advance54(s,{task:'str',limit:1},r).days,0);
console.log('same direct vs batch, bounds, history, low money, health, quest, prison and unit PASS');
let seed=734,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const result=[];
for(const n of ['farm','trade','ronin','liuyu','zan','cao','shao','dong','biao','qiang']){
 const s=G.create({kind:G.factions[n].free?'free':'direct',id:n,era:190},rand),row={id:n,events:[],years:0};s.quest=null;
 for(let i=0;i<150&&!s.end&&G.ticks(s)<108;i++){
  const t=G.ticks(s),e=G.catalog54[s.card];
  if(e){
   row.events.push([t,e.id,e.kind]);
   const log=G.apply(s,+(rand()>.5),null,rand);A(!log.error,log.error);
  }else if(G.required(s)){
   const choices=G.current(s).choices;
   const i=choices.findIndex(c=>!['fight','argue','sparring','scout','work','offer','desert52','exile'].includes(c.action)&&!G.choiceIssue(s,c));
   if(i<0||G.apply(s,i,null,rand)?.error)break
  }else if(s.realm.order&&(s.realm.order.column||s.realm.order.city!==s.city)){
   G.command(s,'court','no',rand)
  }else if(s.realm.order){
    if(!s.realm.order.stage)G.command(s,'court','yes',rand);
    G.command(s,'court','work',rand)
  }else G.direct(s,{key:t%4===0&&s.stats.gold?'int':s.stats.hp<43||s.stats.stress>59?'rest':'work'},rand);
  if(t===G.ticks(s))break;
  A(G.validate(s),[n,s.card,G.ticks(s)].join(' '));
 }
 row.t=G.ticks(s);row.last=s.card;result.push(row)
}
console.log(result.map(x=>[x.id,x.t,x.events.length]));fs.writeFileSync(__dirname+'/cadence54.json',JSON.stringify(result))
