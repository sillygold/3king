'use strict';
const g=require('./load.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
let seed=790372;
const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const basic=(id='cao',era=194,mode='history')=>g.create({mode,era,kind:g.factions[id].free?'free':'direct',id},r);
function prior(s,e){for(const h of g.events)if(h.date*12+h.at<e.date*12+e.at)s.seen[h.id]=0}
const stats={counts:{factions:g.list.length,characters:g.names.length,cards:g.events.length,events:Object.fromEntries(Object.entries(g.events.reduce((o,e)=>{(o[e.group]??=[]).push(e);return o},{})).map(([k,v])=>[k,v.length])),arcs:new Set(g.events.filter(e=>e.arc).map(e=>e.arc)).size,traits:Object.keys(g.traits).length,talents:g.talents.length,endings:Object.keys(g.endings).length,careers:Object.keys(g.careers).length},pool:{},talents:{},distribution:{}};
const unique=list=>assert.equal(new Set(list).size,list.length);
unique(g.list.map(f=>f.id));unique(Object.values(g.people).map(p=>p.id));unique(g.events.map(e=>e.id));unique(g.events.map(e=>e.text.trim()));unique(Object.values(g.endings).map(e=>e[0]));
for(const f of g.list){
 assert(f.startKey<=f.endKey&&f.events.length>0);
 for(const k of f.events)assert(g.byId[k]?.fids.includes(f.id),k);
 if(f.ruler!=='-')assert(g.people[f.ruler]);
 for(const [y,n] of g.reigns[f.id]||[])assert(g.people[n]);
 let ids=[],cur=f;
 while(cur.heir){assert(!ids.includes(cur.id));ids.push(cur.id);const next=g.factions[cur.heir];assert.equal(cur.endKey+1,next.startKey,cur.id);cur=next}
}
for(const p of Object.values(g.people)){
 assert(g.K.every(k=>p[k]>=0&&p[k]<=100));
 assert((!p.birth||p.birth<=p.first)&&p.first<=p.until&&p.houses.every(id=>g.factions[id]),p.name);
}
for(const e of g.events){
 assert(e.text&&e.tag&&e.category&&e.semanticGroup&&e.choices.length>=2&&e.choices.length<=5,e.id);
 for(const k of [...e.fids||[],...e.requires||[],...e.requiresAll||[]])assert(g.factions[k],k);
 for(const k of e.requiredCharacters||[])assert(g.people[k]);
 for(const key of [...e.allowedCareers||[],...e.excludedCareers||[]])assert(g.careers[key]);
 for(const c of e.choices){
  assert(c.label&&c.months>=1);
  for(const v of [c.fx,c.loss,...Object.values(c.results||{}).map(v=>v.fx)])for(const [k,n] of Object.entries(v))assert(g.labels[k]&&Number.isInteger(n),e.id);
 }
 if(e.arc&&!e.stage)for(const i of [1,2])assert.equal(g.byId[e.arc+'_'+i].stage,i);
 if(e.group==='역사'){
  const s=basic('farm',184);s.turn=(e.date-184)*12+e.at-1;s.fid=e.parties.find(id=>g.exists(s,id));prior(s,e);
  assert(g.matches(s,e)&&g.exists(s,s.fid),e.id);assert.equal(g.draw(s,r),e.id,e.id);
  s.turn--;assert(!g.matches(s,e));s.turn+=e.window+1;assert(!g.matches(s,e));
 }
}
console.log('Data, references, semantic groups, 38 monthly windows and succession OK');
for(const y of Object.keys(g.eras).map(Number)){
 const f=g.available('history',y),a=g.available('history',y,'main'),b=g.available('history',y,'minor');
 stats.pool[y]=[f.length,a.length,b.length];
 assert(f.every(x=>x.startKey<=y*12+1&&y*12+1<=x.endKey&&!x.free)&&a.every(x=>x.major)&&b.every(x=>!x.major)&&a.length+b.length===f.length);
 for(let i=0;i<1000;i++)for(const kind of ['all','main','minor']){
  let v=g.resolve({kind,era:y,mode:'history'},r);assert((kind==='main'?a:kind==='minor'?b:f).some(f=>f.id===v.fid));
 }
}
for(const mode of ['history','fiction']){
 const choices=g.available(mode,194);
 const freq=Object.fromEntries(choices.map(f=>[f.id,0]));
 for(let i=0;i<50000;i++)freq[g.resolve({kind:'all',era:194,mode},r).fid]++;
 const n=50000/choices.length;
 const chi2=Object.values(freq).reduce((sum,x)=>sum+(x-n)**2/n,0);
 stats.distribution[mode]={freq,chi2};
 assert(chi2<choices.length+5*Math.sqrt(2*choices.length));
}
assert.throws(()=>g.resolve({mode:'history',era:184,kind:'direct',id:'cao'},r));
assert.throws(()=>g.resolve({mode:'history',era:500,kind:'minor'},r));
for(let i=0;i<50000;i++){const t=g.talent(r);stats.talents[t]=(stats.talents[t]||0)+1}
for(const [k,w] of g.talents)assert(Math.abs(stats.talents[k]-w*50)<5*Math.sqrt(w*50));
console.log('Uniform factions, filtered pools, talent distribution OK');
for(const mode of ['history','fiction']){
 const s=basic('farm',184,mode);
 for(let i=0;i<150*12;i++){
  s.turn=i;
  const lords=[];
  for(const f of g.active(s)){
   const n=g.ruler(s,f);
   if(!n)continue;
   assert.equal(g.house(s,n),f.id,n+' '+g.year(s));lords.push(n);
  }
  unique(lords);
 }
}
for(const [key,target,n] of [['yellow','yellow','장각'],['dong','dong','동탁'],['lu','lu','여포'],['zan','zan','공손찬'],['shao','shao','원소'],['fleet','cao','조조'],['yiling','shu','유비'],['north','shu','제갈량'],['gaoping','caoshuang','조상'],['shu','shu','강유'],['jianSaved','jian','손견']]){
 const e=g.byId[key==='dong'?'d_wangyun':key==='jianSaved'?'c3_h191_sunjian':'h_'+key],s=basic('farm',184);
 s.fid=e.fids?.[0]||target;g.post(s,g.site52(e.id));
 if(key==='jianSaved')s.positions.손견={id:'jian',city:s.city,until:999};
 s.turn=(e.date-184)*12+e.at-1;prior(s,e);s.card=g.draw(s,r);
 assert.equal(s.card,e.id);g.apply(s,0,null,()=>.01);assert(s.flags[key],key);
 assert(g.validate(s),key);
 s.turn+=4;prior(s,{date:g.year(s),at:g.month(s)+1});
 if(g.byId['after_'+key])assert.equal(g.draw(s,r),'after_'+key,key);
 s.turn=(Math.max(e.date+3,g.factions[target].end+1)-184)*12;
 assert(g.exists(s,target),key);
 if(key!=='shu')assert(g.alive(s,n),n);
 if(key==='gaoping')assert(!g.exists(s,'sima'));
 if(key==='fleet')assert(!g.exists(s,'wei'));
 if(key==='jianSaved')assert(!g.exists(s,'ce'));
}
{
 const a=basic('yellow',184);a.turn=2;g.post(a,'광종');a.card=g.draw(a,r);
 g.apply(a,0,null,()=>0);
 assert(a.flags.yellow&&!g.matches(a,g.byId.y_surrender));
 const b=basic();b.traits=['강인한 체질'];b.stats.hp=97;
 g.direct(b,{key:'rest'},r);assert.equal(b.stats.hp,108);roundtripLater(b);
 function roundtripLater(b){assert(g.validate(JSON.parse(JSON.stringify(b))))}
}
console.log('150 years of unique leaders in both modes, 11 alternate histories OK');
let mem={},store={getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v};
const legacy=JSON.stringify(require('./v02.json'));
mem['samgukji.life.v2.1']=legacy;
mem['samgukji.life.v2.settings']=JSON.stringify({volume:31,sound:false});
mem['samgukji_survival_endings_v1']='["lubu"]';
let vault=g.vault(store),d=vault.load(1);
assert(d.migrated&&vault.ids.has('lubu')&&!vault.settings.sound);
assert.equal(d.state.stats.int,100);assert.equal(d.state.stats.str,94);assert.notEqual(d.state.card,'boat');assert.equal(d.state.rank,4);
vault.restore(2,legacy);assert(vault.ids.has('hero'));
function roundtrip(s){
 assert(g.validate(s),[s.card,s.turn,s.fid,JSON.stringify(s.log[0])].join(' '));
 vault.save(1,s);vault=g.vault(store);
 const a=vault.load(1);assert(!a.error&&!a.recovered);
 assert.deepEqual(a.state,JSON.parse(JSON.stringify(s)));
 vault.restore(3,vault.backup(1));assert.deepEqual(vault.load(3).state,a.state);
}
roundtrip(d.state);assert.equal(mem['samgukji.life.v2.1'],legacy);
let s=basic();roundtrip(s);const previous=structuredClone(s);g.apply(s,0,null,r);roundtrip(s);
mem['samgukji.life.v60.1']='damaged';assert(vault.load(1).recovered);assert.deepEqual(vault.load(1).state,previous);
assert.throws(()=>vault.restore(3,'{"state":null}'));assert.equal(vault.load(3).state.turn,s.turn);
for(const type of ['duel','battle','debate','hire']){
 s=basic();const n=type==='hire'?'장료':'여포';g.post(s,g.place(s,n));
 if(type==='hire'){for(const method of ['duel','debate'])assert(g.direct(s,{key:type,name:n,method},r).error);assert(!s.battle);continue}
 assert(g.direct(s,{key:type,name:n,method:type==='hire'?'debate':null},r).battle);
 g.fight(s,0,r);roundtrip(s);assert.equal(s.turn,0);
 let i=0;while(s.battle){g.fight(s,s.battle.me.energy>=15?0:s.battle.talk?5:2,r);assert(++i<=12)}
 assert.equal(g.ticks(s),1);roundtrip(s);
}
s=basic();s.rank=4;g.post(s,g.place(s,'화타'));g.direct(s,{key:'hire',name:'화타',method:'honor'},()=>0);
assert.equal(g.house(s,'화타'),'cao');roundtrip(s);assert.equal(vault.load(1).state.count.recruits,1);
assert(g.hireIssue(s,g.person(s,'화타'),'honor'));
g.direct(s,{key:'assign',name:'화타'},r);assert(s.staff.includes('화타'));roundtrip(s);
Object.assign(s.npcs.화타,{loyalty:0,sat:0});g.staffTick(s,{notes:[]},()=>0);assert(!s.staff.length&&g.house(s,'화타')!=='cao');
s=basic();g.post(s,g.place(s,'관우'));s.bonds.관우=90;s.stats.fame=30;g.patch(s,'관우').trust=70;
for(let i=0;i<8;i++){s.card='quiet';s.stats.gold=20;assert(!g.direct(s,{key:'mentor',name:'관우',field:'str'},r).error)}
assert(s.traits.includes('무쌍의 재목'));roundtrip(s);
s=basic();s.npcs.여포={dead:true};for(const key of ['hire','battle','duel'])assert(g.issue(s,{key,name:'여포',method:'gift'}));
s=basic();s.stats.str=0;s.stats.int=0;s.card='quiet';g.apply(s,0,null,r);assert(!s.end&&s.stats.int===0&&!g.matches(s,g.byId.sp_lubu));
s.stats.str=99;s.stats.hp=g.maxHP(s);s.card='quiet';const log=g.apply(s,0,null,r);assert(!log.deltas.some(d=>d.key==='hp'));
s.stats.str=100;s.stats.int=100;s.flags.assassin=true;s.flags.zhuge=true;g.retire(s);assert.equal(s.end,'assassin');assert(s.also.includes('zhuge'));roundtrip(s);assert(vault.ids.has('zhuge'));
s=basic();s.stats.str=100;s.stats.int=100;g.retire(s);assert.equal(s.end,'peace');
console.log('v2 migration, backups, 3 slots, import errors, combat, mentors, recruitment, staff betrayal, no stat auto-end OK');
for(let i=0;i<30;i++)for(const side of [0,1]){
 s=basic('cao',194,'fiction');s.path=g.byId['arc'+i+'_0'].allowedCareers?.includes('civil')?'civil':'army';s.rank=3;
 s.card='arc'+i+'_0';s.actor='여포';
 const e=g.current(s);assert(g.matches(s,e));
 g.apply(s,side,null,r);while(s.battle)g.fight(s,s.battle.talk?s.battle.me.energy>=15?0:5:6,r);
 assert.equal(s.count.started,1);roundtrip(s);
 const item=s.stories[e.arc];s.turn=item.due;s.recent.push('일상');s.card=g.draw(s,()=>.6);
 assert.equal(s.card,item.next);roundtrip(s);
 g.apply(s,1,null,r);while(s.battle)g.fight(s,s.battle.talk?s.battle.me.energy>=15?0:5:6,r);
 assert.equal(s.count.completed,1);roundtrip(s);
}
console.log('All 60 story branches resumed and completed OK');
s=basic('qiang',184);s.rank=4;
for(const k of ['boat','c3_c_yangtze','pier','c_night_watch','m3_cm_01'])assert(!g.matches(s,g.byId[k]));
s=basic();s.turn=36;assert(!g.eligible(s));Object.assign(s.stats,{merit:550,fame:87,str:68,loy:88});s.favor=93;s.since=34;assert(!g.eligible(s));s.since=20;assert(!g.eligible(s));s.realm.ordersWon=1;assert(g.eligible(s));
s=basic('cao',219);s.turn=11;s.phase=2;s.card='quiet';g.apply(s,0,null,r);assert.equal(s.fid,'wei');assert.equal(g.ruler(s),'조비');assert.equal(g.age(s),s.age+1);
s=basic();s.turn=1;s.realm.saga54.next=4;s.seen=Object.fromEntries(g.events.map(e=>[e.id,0]));assert(['quiet','routine'].includes(g.draw(s,()=>.5)));assert.equal(s.exhaustions,1);
const reached=new Set();
for(const id of ['wei','farm']){
 s=basic(id,249);s.turn=780;
 if(id==='wei'){s.rank=6;s.path='civil'}
 for(const key in s.count)s.count[key]=70;
 s.count.losses=0;s.diplomacy={dong:1,cao:1,lu:1,zan:1,liu:1};s.stats.fame=97;
 for(const key in g.careers)s.labor[key]=60;
 s.changes=['a','b','c'];s.earned=980;s.traits=['왕좌지재'];s.stats.gold=3000;
 for(const key of g.K)s.stats[key]=96;
 for(const key in g.endingRules)s.flags[key]=true;
 for(const [k,rule] of Object.entries(g.endingRules))if(rule(s,true))reached.add(k);
 s.count.promotions=0;s.stats.fame=0;
 for(const [k,rule] of Object.entries(g.endingRules))if(rule(s,true))reached.add(k);
}
assert.deepEqual(Object.keys(g.endingRules).filter(k=>!reached.has(k)),[]);
console.log('All conditional ending predicates true on threshold fixtures (not full route playthroughs)');
fs.writeFileSync(path.join(__dirname,'verified.json'),JSON.stringify(stats,null,2));
console.log('PASS',stats.counts);
