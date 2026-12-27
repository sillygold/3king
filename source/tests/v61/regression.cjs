'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),G=require('../load.cjs'),H=G.H;
const v60=require('../hero/engine.cjs')(__dirname+'/../fixtures/v060.html');
const rng=()=>.27;
const blank=(eng=G)=>{
 const s=eng.create({kind:'direct',id:'cao',era:194},rng);
 Object.assign(s,{showCard:false,card:'quiet',quest:null,rank:1,favor:65});
 s.unit.size=10;s.stats.merit=100;s.stats.fame=61;
 for(const k of eng.K)s.stats[k]=100;
 eng.H.init(s).deeds.fill(6);return s
};
function store(){const data=new Map();return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}}
function reload(s,eng=G){
 const db=store();A(eng.vault(db).save(0,s));
 const prior=db.getItem('samgukji.life.v60.0');
 const a=G.vault(db).load(0).state;A.equal(db.getItem('samgukji.life.v60.0'),prior);
 A(G.validate(a));return a
}
const s=blank();H.review(s);A.equal(H.offers(s).length,15);A.equal(s.hero60.proposals.length,15);
A(!H.assign(s,-1,rng).error);
const q=reload(s);
for(const m of [4,12,180]){
 q.turn=m;H.review(q);A(!q.hero60.review);A.equal(H.offers(q).length,0)
}
q.turn=0;
q.hero60.alert='off';A(!H.assign(q,9,rng,true).error);A(!H.assign(q,0,rng,true).error);A.equal(q.rank,1);
q.regents??={};q.regents.cao='하후돈';A.equal(G.ruler(q),'하후돈');
H.review(q);A.equal(H.offers(q).length,0);A(!H.post(q));
q.hero60.alert='upper';H.review(q);A.equal(H.offers(q).length,15);
A(!H.assign(q,-3,rng).error);A(!H.offers(reload(q)).length);
q.fid='liu';A(H.offers(q).length>0);
const u=blank();for(const k of G.K)u.stats[k]=55;u.stats.str=70;
H.review(u);A.deepEqual(H.offers(u).map(p=>p.id),[0]);
A(!H.assign(u,0,rng).error);u.stats.str=80;u.stats.pol=70;H.review(u);
A.deepEqual(H.offers(u).map(p=>p.id),[2,1]);u.hero60.alert='new';A(H.offers(u).some(p=>p.id===10));
u.favor=0;A(H.assign(u,1,rng,true).error);
const jobs=[];
for(const p of H.posts){
 let complete=0,offered=0,name;
 for(let j=0;j<20;j++){
  const a=blank();a.rank=j%2?1:4;a.unit.size=a.rank===1?10:1000;
  A(!H.assign(a,p.id,rng,true).error);
  G.issueOrder(a,true);const o=a.realm.order;
  A.equal(o.job61,p.id);name=G.orderName61(o);offered++;
  const prev=a.hero60.deeds[p.k],old=a.stats.merit;
  A(!G.command(a,'court','yes',rng).error);
  const done=G.command(a,'court','work',()=>j/21);
  A(!done.error,done.error);A(a.stats.merit>=old+o.reward);
  A(a.hero60.deeds[p.k]>prev);A(G.validate(a));complete++
 }
 jobs.push({post:p.name,name,offered,complete})
}
A.equal(new Set(jobs.map(x=>x.name)).size,15);
const a=blank();a.hero60.review=true;A(!H.stop(a,true));
for(const stop of ['all','personal']){a.stop55=stop;A(H.stop(a,true))}
a.stop55='key';H.notify(a,'영웅 기술 습득 · 강타');H.notify(a,'영웅 기술 습득 · 강타');A.equal(a.hero60.inbox.length,1);
a.hero60.inbox=[];
const event=Object.values(H.events).find(e=>!H.important(e)&&H.eligible(a,e));
a.hero60.pending=H.eligible(a,event);H.deferMinor(a);
const held=reload(a);A.equal(held.hero60.waiting.length,1);A(H.pending(held,held.hero60.waiting[0]));
held.turn+=7;A(!H.pending(held,held.hero60.waiting[0]));
const strict=Object.values(H.events).find(e=>H.important(e)&&H.eligible(a,e));a.hero60.pending=H.eligible(a,strict);
A.equal(H.stop(reload(a),true,true),strict.title);
const old=blank(v60);v60.H.assign(old,9,rng);old.hero60.unlock='교란';old.stats.str=78;old.xp.str=27;
const snapshot=JSON.parse(JSON.stringify(old)),m=reload(old,v60);
A(m.hero60.inbox.includes('영웅 기술 습득 · 교란'));delete snapshot.hero60.unlock;
for(const [k,v] of Object.entries(snapshot)){
 if(k!=='hero60')A.deepEqual(m[k],v,k);
 else for(const [key,val] of Object.entries(v))A.deepEqual(m[k][key],val,key)
}
A.deepEqual(reload(m),m);
function factory(G){
function make(id='h_lu',side=1,i=0,level=95,advanced=true,rank=4){
 let seed=(i+38+G.byId[id].date)*143387;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'direct',id:G.fronts[id][side],era:G.byId[id].date},r);
 s.turn=G.byId[id].at-1;s.rank=rank;s.phase=0;s.quest=null;s.card='quiet';
 for(let k of G.K)s.stats[k]=typeof level==='object'?level[k]||55:level;
 if(advanced&&G.H)G.H.init(s).deeds.fill(4);
 Object.assign(s.unit,{size:rank===0?0:rank===1?10:rank===2?100:1000,morale:100,food:100,drill:70,arms:70,type:G.troops[Math.floor(i/4)%7]});
 s.realm.auto.style=['공격','균형','방어','생존'][i%4];
 const go=(a,b)=>{let q=G.command(s,a,b,r);if(q?.error)throw Error(id+' '+a+' '+b+' '+q.error);return q};
 go('startwar',id);go('war','0');go('war','3');
 return {s,w:s.war,r,go}
}
return make}
const former=factory(v60)('h_lu',1,2,100);
const gold=reload(former.s,v60);A.deepEqual(gold.war,JSON.parse(JSON.stringify(former.w)));A(G.H.options(gold,true).length);
const skills=[];
for(let i=0;i<38;i++){
 const {s,w}=factory(G)('h_lu',1,2,100),g=w.grid;
 g.units.forEach((x,j)=>{x.pos=[31,30,46,28,40,24,4,2,20,8][j];x.morale=65});
 g.tiles[31]=1;for(const p of [17,38,23,25])g.tiles[p]=0;
 g.units[1].morale=4;if(i===18){g.units[5].pos=17;g.tiles[24]=0;g.units[8].pos=6}
 const opts=H.options(s,true).filter(o=>o.i===i),target=opts.at(-1);
 A(target);const prev=JSON.stringify([w,s.xp,s.hero60]);
 const cast=v=>G.command(s,'tactic',[60,i,w.round,v].join('|'),()=>.01);
 A(cast(999)?.error);A.equal(JSON.stringify([w,s.xp,s.hero60]),prev);
 const t=w.round;A(!cast(target.v).error);A.equal(w.round,t+1);
 const a=reload(s);A.equal(a.war.hero60.used[i].count,1);A.equal(a.hero60.master[i],1);
 A(!H.options(a,true).some(o=>o.i===i));
 skills.push({id:i,manual:H.manual(i),choices:opts.length})
}
function growth(G){
 const totals={};
 const names=['직접','자동','수련장','전쟁과 사건'];
 for(let kind=0;kind<4;kind++){
  const rows=[];
  for(let i=0;i<40;i++){
   let seed=i+43,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   let s=G.create({kind:'direct',id:'cao',era:194},r);
   Object.assign(s,{age:16,talent:'평범한 재능',pace:'fast',origin:'농민'});s.stats.int=60;s.xp.int=0;
   let row=[];
   for(let n=0;n<144;n++){
    s.turn=n;s.phase=0;
    let c=G.context(s,'검증','병법 공부');
    if(kind!==3){c.practice='int';c.method52=[1,.9,1.5][kind];c.repeat52=1}
    G.gain(s,'int',kind===3?n%3===0?26:19:13+Math.floor(r()*12),c,kind===3&&n%3===0?'history':'');
    if([47,95,143].includes(n))row.push(s.stats.int)
   }
   rows.push(row)
  }
  totals[names[kind]]=[0,1,2].map(i=>rows.reduce((a,x)=>a+x[i],0)/rows.length)
 }
 return totals
}
const growth60=growth(v60),growth61=growth(G);A.deepEqual(growth60,growth61);
fs.writeFileSync(__dirname+'/checks.json',JSON.stringify({jobs,skills,growth60,growth61},null,1));
console.log('PASS office, job, notification, expiry, V0.6 vault, targeting, growth')
