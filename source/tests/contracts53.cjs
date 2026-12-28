const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
require('../js/ui-manager.js');require('../js/panels.js');
const make=(f='cao')=>{
 const s=G.create({mode:'history',era:208,kind:G.factions[f].free?'free':'direct',id:f},()=>.44);
 s.stats.gold=350;s.card='quiet';s.quest=null;s.showCard=false;return s
};
const same=(s,n)=>{s.positions[n]={id:G.house(s,n),city:s.city,until:12};return G.patch(s,n)};
const eq=A.equal,clone=structuredClone;
const save=(obj,version=54)=>{
 const m=new Map(),key='samgukji.life.v'+version+'.1',t=JSON.stringify({version,time:Date.now(),state:obj});m.set(key,t);
 const v=G.vault({getItem:k=>m.get(k)??null,setItem:(k,t)=>m.set(k,t)});
 const b=v.load(1);A(b?.state,'load '+JSON.stringify(b)?.slice(0,120));
 A(v.save(1,b.state));if(version===52)eq(m.get(key),t);
 const c=v.load(1).state;A.deepEqual(c,JSON.parse(JSON.stringify(b.state)));return c;
};
let s=JSON.parse(fs.readFileSync(__dirname+'/v052.json')).state;
// v0.8 adds a per-instance ledger during migration. Keep full equality, including the old fields.
const original=clone(s);G.H.init(original);G.Kin.migrate(original);s=save(s,52);A.deepEqual(s,original);
for(const pace of ['real','normal','fast']){s.pace=pace;s=save(s);A.deepEqual(s.xp,original.xp);A.deepEqual(s.stats,original.stats)}
for(const type of ['duel','debate']){
 s=make();const n='화타';same(s,n);s.rank=5;
 A(G.openBattle(s,n,'hire',{invite:true},()=>.5).error);
 A(G.direct(s,{key:'hire',method:type,name:n}).error);
 A(G.direct(s,{key:type,name:n},()=>.5).battle);
 const prior=G.house(s,n);s.battle.from={invite:true,method:type};s.battle.type='hire';
 s=save(s,52);eq(s.battle.from,null);eq(s.battle.type,type);
 s.battle.enemy.life=1;
 for(let j=0;s.battle&&j<12;j++)G.fight(s,type==='duel'?1:0,()=>.25);
 A(!s.battle);eq(G.house(s,n),prior);eq(s.count.recruits,0);
}
console.log('52 round trip, growth mode changes, blocked and migrated challenges OK');
for(const k of ['consult','heal','herbs','apprentice','mentor']){
 s=make();s.stats.fame=70;s.stats.hp=58;s.bonds.화타=88;let a=same(s,'화타');a.trust=60;
 const before=s.stats.gold,t=G.ticks(s);
 const res=G.direct(s,{key:k,name:'화타',field:'health'},()=>.53);
 A(!res.error,k+':'+res.error);A(G.ticks(s)>t);A(s.stats.gold<before);save(s);
 if(k==='consult'||k==='heal')A(s.stats.hp>58);
 if(k==='herbs')A(s.pack.약재);
 if(k==='apprentice')A(a.teacher);
}
s=make('trade');s.bonds.화타=54;same(s,'화타').trust=33;
A(!G.direct(s,{key:'hire',name:'화타',method:'companion'},()=>0).error);
A(s.retainers.includes('화타'));eq(G.house(s,'화타'),null);save(s);
s=make();same(s,'화타');A(G.hireIssue(s,G.person(s,'화타'),'office'));
A(!G.direct(s,{key:'hire',name:'화타',method:'lord'},()=>0).error);
A(s.offers.length===1);eq(G.house(s,'화타'),null);A(!s.retainers.includes('화타'));
console.log('doctor, personal companion, low rank recommendation OK');
for(const rank of [0,1,2,3,4,5,6]){
 s=make();s.rank=rank;G.patch(s,'장비').prisoner=true;
 for(const op of ['execute','ransom','hand','report','swap','free']){
  const copy=clone(s),res=G.custody(copy,op+'|장비',()=>0);
  const allowed=op==='hand'||op==='report'&&rank>=3||rank>=5&&['free','swap'].includes(op);
  eq(!res.error,allowed);eq(copy.npcs.장비.prisoner,!allowed);
 }
}
for(const [i,v,leave] of [[0,.95,false],[0,0,true],[1,0,true],[2,0,true],[3,.5,true]]){
 s=make();G.capture(s,'liu',{notes:[]});s.card=G.draw(s);s=save(s,52);
 A(!G.current(s).choices.some(o=>o.fx.gold<0));A(!G.apply(s,i,null,()=>v).error);eq(!s.captive,leave);save(s)
}
s=make();G.capture(s,'liu',{notes:[]});s.card=G.draw(s);
for(let j=0;s.captive&&j<8;j++){A(!G.apply(s,0,null,()=>.99).error);s=save(s)}
A(!s.captive);console.log('jail release, exchange authority, loyalty and timeout OK');
for(let i=0;i<G.duties.length;i++){
 s=make();G.issueOrder(s,true,null,i,'여남');const o=s.realm.order,d=G.plan53(s);
 A(o);eq(d.travel,G.route(s,'여남').time);eq(d.slack,d.left-d.travel-1);A(d.slack>=0);A(G.agenda53(s).includes(d.end))
}
s=make();G.issueOrder(s,true,null,3,s.city);const t=G.ticks(s);
G.court(s,'yes',()=>.8);eq(G.ticks(s),t);G.court(s,'work',()=>.96);eq(s.realm.ordersWon,1);
A(s.realm.rest53-G.ticks(s)>=2);G.issueOrder(s);A(!s.realm.order);
G.issueOrder(s,true);A(s.realm.order);s.turn=10;G.orderTick(s,{notes:[]});A(s.realm.failures);
console.log('13 orders, release, voluntary request and timeout OK');
s=make();s.mode='fiction';s.rank=5;G.view=s;
let content,checks=0;
const pages=G.pages({get:()=>s,dialog:(a,b,c)=>content=a+b+(c||''),pair:(k,v)=>k+' '+v});
for(const n of G.names){
 const p=G.patch(s,n),city=s.city,sel=G.cities[city].links[0];
 for(const mode of ['재야','아군','적군','중립','외지','친구','친우','스승','가신','포로','이동','출정','사망']){
  Object.assign(p,{dead:mode==='사망',prisoner:mode==='포로',teacher:mode==='스승',fid:mode==='아군'||mode==='출정'?'cao':mode==='적군'?'liu':mode==='중립'?'quan':null});
  s.bonds[n]=mode==='친구'?44:mode==='친우'?79:0;
  s.retainers=mode==='가신'?[n]:[];
  s.positions[n]={id:G.house(s,n),city:mode==='외지'?sel:city,until:2};
  const old=s.realm.posts[n];if(mode==='이동')s.realm.posts[n]={to:sel};
  if(mode==='출정')s.realm.columns.push({uid:1,leader:n,from:city,to:sel,eta:3,fid:'cao',size:1010});
  pages.handle('npc:'+n);A(!/undefined|NaN|null|Infinity/.test(content),n+mode);
  if(mode==='사망'||mode==='외지')A(!content.includes('data-act="do:visit:'));
  if(mode==='이동')A(G.issue(s,{key:'visit',name:n}));
  if(mode==='출정'){eq(G.busy(s,n),'출정 중');A(G.issue(s,{key:'visit',name:n}));s.realm.columns.pop()}
  if(mode==='이동')s.realm.posts[n]=old;
  if(mode==='재야'){pages.handle('hirePanel:'+n);A(!/undefined|NaN|null|Infinity/.test(content),n)}
  checks++;
 }
 delete s.npcs[n];delete s.positions[n];
}
console.log('panels',checks,'hire panels',G.names.length);
