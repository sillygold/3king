'use strict';
// Node 22. Reads the actual script tags through the vault, stopping before the audio driver.
const fs=require('node:fs'),load=require('./engine.cjs');
const g=load('dist/index.html'),base=load(__dirname+'/../fixtures/v056.html');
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

function verify(G,base,factory){
 const H=G.H,make=factory(G),rng=()=>.27;
 let count=0;
 const check=(ok,txt)=>{if(!ok)throw Error(txt);count++};
 const mem=()=>({data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v},removeItem(k){delete this.data[k]}});
 const save=s=>{const db=mem(),v=G.vault(db);check(v.save(0,s),'save '+s.card+' '+Object.keys(s.hero60.master)+' '+Object.keys(s.hero60.seen)+' '+[G.H.valid(s),G.valid4(s),G.valid41(s),G.validRealm(s),G.valid51(s)]);return G.vault(db).load(0).state};
 const prep=(id='cao',year=194)=>{
 const s=G.create({kind:'direct',id,era:year},rng);
 s.showCard=false;s.card='quiet';s.quest=null;s.favor=65;s.rank=1;s.stats.merit=100;s.stats.fame=61;s.unit.size=10;
 for(let k of G.K)s.stats[k]=100;
 H.init(s).deeds.fill(6);return s
 };
 let ids=[];
 for(let i=0;i<38;i++){
 const {s,w,go}=make('h_lu',1,2,100),g=w.grid;
 g.units.forEach((x,j)=>{x.pos=[31,30,46,28,40,24,4,2,20,8][j];x.morale=65});
 g.tiles[31]=1;g.tiles[17]=0;g.tiles[38]=0;g.tiles[23]=0;g.tiles[25]=0;
 g.units[1].morale=4;if(i===18){g.units[5].pos=17;g.tiles[24]=0;g.units[8].pos=6}
 const a=H.skills[i],old=s.stats[a.key];s.stats[a.key]=a.level-1;check(!H.learned(s,i),'early '+i);s.stats[a.key]=old;
 let o=H.options(s).find(o=>o.i===i);
 if(!o){ids.push(i);continue}
 const action=[60,i,w.round,o.v].join('|'),initial=w.round;
 const log=G.command(s,'tactic',action,()=>0.01);
 check(!log?.error&&w.round===initial+1&&w.hero60?.used[i]?.count===1&&w.hero60.success[a.k]===1,'action '+i+' '+log?.error);
 check(!H.options(s).some(x=>x.i===i),'cooldown '+i);
 check(!!G.command(s,'tactic',action,rng)?.error,'stale '+i);
 const t=save(s);check(t.war.hero60.used[i].count===1&&t.hero60.master[i]===1&&t.war.hero60.log[0].includes(a.name),'recovery '+i)
 }
 check(ids.length===0,'no targets '+ids);
 for(let i=38;i<60;i++){
 const s=prep();if(i===57)s.city=G.place(s,H.candidates(s).find(x=>!G.house(s,x)&&G.person(s,x).trust>=0));
 s.location=G.cities[s.city].region;const t=G.ticks(s),log=H.policy(s,i,rng);check(!log.error&&G.ticks(s)===t+1&&s.hero60.master[i]===1,'policy '+i+' '+log.error);
 check(H.policy(s,i,rng).error,'policy duplicate');save(s)
 }
 const s=prep();s.favor=0;check(!H.offers(s).length,'trust');s.favor=65;
 const rank=s.rank,pay=G.salary(s);
 check(!H.assign(s,9,rng).error&&H.post(s)?.id===9&&s.rank===rank&&G.salary(s)>pay,'office');
 const q=save(s);q.captive=true;check(!H.post(q),'captive');q.captive=false;q.fid='liu';check(!H.post(q),'switch');
 const z=prep();check(!H.assign(z,-1,rng).error&&!H.post(z),'decline');
 const t=prep();G.patch(s,G.ruler(s)).dead=true;check(!H.post(s),'dead');
 const old=factory(base)('h_lu',1,1,100,false),db=mem(),v=base.vault(db);
 check(v.save(0,old.s),'legacy save');
 const untouched=JSON.stringify(db.data),b=G.vault(db),up=b.load(0);
 check(up?.version===60&&up.migrated===56&&JSON.stringify(db.data)===untouched,'migration');
 // V0.8 introduced individual equipment. Verify this extra field against the V1.0 converter.
 const reference=load(__dirname+'/../fixtures/v100.html').vault(db).load(0).state;
 const {hero60,armory8,...rest}=up.state;
 check(armory8&&JSON.stringify(armory8)===JSON.stringify(reference.armory8),'V1.0 inventory migration');
 check(JSON.stringify(rest)===JSON.stringify(old.s),'changed old');
 check(H.learned(up.state,0)&&!H.learned(up.state,14),'unlock gates');
 check(b.save(0,up.state),'new save');
 check(JSON.stringify(G.vault(db).load(0).state)===JSON.stringify(up.state),'repeat');
 const items=Object.values(H.events);
 check(items.length===145&&items.filter(x=>x.arc<0).length===100&&new Set(items.map(x=>x.body)).size===145,'catalog');
 const results=[];
 for(const a of items){
 for(let j=0;j<2;j++){
 const c=a.condition,f=c.startsWith('@')?c.slice(1):c==='crisis'?'liuyu':'cao',n=G.people[c];
 const s=prep(f,Math.max(G.factions[f].from,190,n?.first||0)),h=s.hero60;
 h.rankNews='무력 1위';h.badges=[0];h.lost=true;s.realm.reports.push({won:true});
 if(c==='rival')H.rival(s,G.ruler(s),0);
 if(n||c==='champ'||c==='brain'){
 const visit=n?c:H.candidates(s).find(x=>G.npcStats(s,x)?.[G.K[a.k]]>=80);
 if(visit&&G.place(s,visit))s.city=G.place(s,visit)
 }
 if(a.stage>0)h.arcs[a.arc]={step:a.stage,due:0,fid:s.fid,choices:[0,1].slice(0,a.stage)};
 s.location=G.cities[s.city].region;const p=H.eligible(s,a);
 if(!p){results.push([a.id,c]);break}
 h.pending=p;
 check(H.stop(s)===a.title,'not stopping '+a.id);
 const after=save(s),log=H.choose(after,a.id,j,rng);
 check(!log.error&&after.hero60.seen[a.id]?.index===j&&G.validate(after),'event '+a.id+' '+log.error);
 check(!!H.choose(after,a.id,j,rng).error,'duplicate '+a.id)
 }}
 return {count,unreached:results}
}

function more(G,base,factory){
 const H=G.H,make=factory(G),rng=()=>.28;
 const data={};let count=0;
 function test(ok,msg){if(!ok)throw Error(msg);count++}
 const fresh=()=>{const s=G.create({kind:'direct',id:'cao',era:194},rng);s.card='quiet';s.showCard=false;s.quest=null;s.realm.order=null;s.stats.gold=1000;s.favor=55;s.stats.merit=99;return s};
 const db={entries:{},getItem(x){return this.entries[x]??null},setItem(x,v){this.entries[x]=v},removeItem(x){delete this.entries[x]}};
 const vault=G.vault(db);
 for(const task of ['str','int','cmd','pol','cha']){
  const s=fresh();s.stats[task]=99;s.xp[task]=G.need(99,s)-1;
  let first=G.direct(s,{key:task},rng);
  test(!first.error&&s.stats[task]===100&&s.xp[task]===0,'99 to 100');
  let t=G.ticks(s),gold=s.stats.gold;
  test(G.direct(s,{key:task},rng).error&&s.stats.gold===gold&&t===G.ticks(s),'training lock');
  test(!G.direct(s,{key:task==='str'?'int':'str'},rng).error,'other training')
 }
 for(let i=0;i<8;i++){
  const {s,w,go}=make('h_lu',1,2,95);
  delete w.grid;w.stage=1;delete w.started60;
  s.favor=64;
  test(H.council(s),'council');
  let log=H.propose(s,i,()=>.01);
  test(!log.error&&s.hero60.plan?.i===i&&!H.council(s),'plan '+i);
  go('war','3');
  test(w.stage===4&&!s.hero60.plan&&w.plan60&&G.validate(s),'mobilization '+i);
  if(i===2)test(w.grid.units.filter(x=>x.side).every(v=>v.food===58),'enemy food')
 }
 for(let n of [0,1,2,3,4,5]){
  const {s,go,w}=make('h_lu',1,2,100,true,n);
  test(n>=3||!H.options(s).some(o=>o.i>=34),'rank');
  const old=G.ticks(s);go('tactic','auto');
  test(w.round===1&&G.ticks(s)===old&&G.validate(s),'battle time '+n);
  const logLength=w.hero60?.log.length||0;test(logLength===1,'automated cast');
  go('tactic','instant');test(G.ticks(s)>old&&w.hero60.log.length>1,'instant');
  go('war','0');go('war','0');
  test(G.validate(s)&&s.realm.reports.length===1,'report');
  let before=s.stats.merit;test(G.command(s,'war','0',rng).error&&s.stats.merit===before,'reward twice')
 }
 for(let i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]){
   const s=fresh();s.hero60.deeds.fill(4);s.unit.size=10;s.rank=1;
   for(let k of G.K)s.stats[k]=95;
   const after=H.assign(s,i,rng);
   test(!after.error&&H.post(s)?.id===i&&s.rank===1&&G.validate(s),'post '+i);
   test(!H.assign(s,i,rng).notes,'repeat post '+i)
 }
 const fail=make('h_lu',1,2,95);let target=H.options(fail.s).find(o=>o.rate<100);
 let lg=G.command(fail.s,'tactic',[60,target.i,0,target.v].join('|'),()=>.999);
 test(!lg.error&&fail.w.hero60.log[0].includes('실패')&&!fail.w.hero60.merit,'failure');
 const s=fresh();s.stats.int=75;s.rank=2;
 const b=G.begin55(s,{limit:9,task:'int'});s.run55=b;let n=0;
 while(!b.finished){
  let tick=G.ticks(s);G.step55(s,b,rng);
  if(tick!==G.ticks(s)){test(G.ticks(s)===tick+1,'skipped');n++}
  test(vault.save(0,s),'checkpoint');
  const l=G.vault(db).load(0).state;test(G.ticks(l)===G.ticks(s)&&JSON.stringify(l.hero60)===JSON.stringify(s.hero60)&&l.stats.gold===s.stats.gold,'checkpoint reload')
 }
 data.ticks=n;data.stop=b.stop;test(n>0,'not started');
 const prev=db.entries['samgukji.life.v60.0'];db.setItem=()=>{throw Error('quota')};
 test(!vault.save(0,s)&&vault.failed()&&db.entries['samgukji.life.v60.0']===prev,'quota');
 const u=fresh();u.stats.cha=100;u.hero60.visit=H.candidates(u,true)[0];
 test(H.stop(u).includes('방문')&&!H.receive(u,u.hero60.visit,true,rng).error,'visitor');
 data.checks=count;return data
}

function tour(G,veteran=false){
 const H=G.H,res=[];
 for(let id of ['liuyu','luZ','biao','zhang','teng','sui','kong','tao','yang','duG']){
 let n=G.factions[id].name.length+155,r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 let s=G.create({kind:'direct',id,era:Math.max(190,G.factions[id].from)},r);
 if(veteran){s.stats.fame=65;s.stats.merit=70;s.favor=55;s.stats.cha=90;s.stats.int=90}
 const orders=new Set(); const t=G.ticks(s),rec={veteran,orders:0,visits:0,id,first:null,city:s.city,events:0,regional:0,battle:0,review:0,encounter:0,before:s.stats.int};
 for(let i=0;i<140&&G.ticks(s)-t<36&&!s.end;i++){
  let log,h=s.hero60;
  const o=s.realm.order;if(o&&[0,1,2,3,4,5,12].includes(o.type))orders.add([o.start,o.type,o.due].join('/'));
  if(s.battle){rec.reason='대결';break}
  if(s.captive){rec.reason='포로';break}
  if(s.war){
    let w=s.war;rec.battle++;
    if(w.stage===4)log=G.command(s,'tactic','instant',r);
    else log=G.command(s,'war',w.stage===1?'3':'0',r)
  }else if(s.showCard||G.required(s)){
    const e=G.current(s);
    for(let j=e.choices.length-1;j>=0;j--){if(['offer','desert52','exile','fight','argue','sparring'].includes(e.choices[j].action))continue;log=G.apply(s,j,undefined,r);if(log&&!log.error)break}
  }else if(H.visitor(s)){rec.visits++;log=H.receive(s,h.visit,true,r)}else if(h.review&&H.offers(s).length){
    rec.review++;log=H.assign(s,H.offers(s)[0].id,r)
  }else if(H.pending(s)){
   let a=H.pending(s);rec.events++;if(a.group===7)rec.regional++;if(h.pending.n)rec.encounter++;
   rec.first??=(G.ticks(s)-t)*10;log=H.choose(s,a.id,0,r)
  }else if(h.meetNow&&H.council(s))log=H.propose(s,2,r);
  else if(s.realm.order&&(s.realm.order.city===s.city||s.realm.order.column)&&G.plan53(s).slack>=0){
    if(s.realm.order.column)rec.battle++;
    log=G.command(s,'court',s.realm.order.stage?'work':'yes',r)
   }
  else log=G.direct(s,{key:s.stats.hp<50||s.stats.stress>=70||s.stats.gold<2?'rest':'int'},r);
  if(log?.error||!log){rec.reason=log?.error||'정지';break}
  if(!G.validate(s)||!H.valid(s))throw Error('save after '+id+' '+s.card);
  if(s.fid!==id){rec.reason='소속 변경';break}
 }
 rec.orders=orders.size;rec.ticks=G.ticks(s)-t;rec.after=s.stats.int;rec.wars=s.realm.stats.wars;rec.glory=s.realm.glory;rec.reports=s.realm.reports.length;rec.muster=s.realm.columns.filter(x=>x.fid===id||s.land[x.to]?.owner===id).length;
 res.push(rec)
 }
 return res
}
function play(G,factory){
 const H=G.H,make=factory(G),rng=()=>.15,recs={};
 function check(ok,m){if(!ok)throw Error(m)}
 const base=(id,k)=>{
  const s=G.create({kind:'direct',id,era:194},rng);
  s.favor=65;s.stats.merit=90;s.stats[k]=94;s.xp[k]=G.need(94,s)-1;
  s.quest=null;s.card='quiet';s.showCard=false;
  const log=G.direct(s,{key:k},rng);check(!log.error&&s.stats[k]===95,'training');
  return s
 };
 // Reposition only a scenario fixture between scenes. There is no shortcut in the game.
 const at=(s,city)=>{s.city=city;s.location=G.cities[city].region;s.card='quiet';s.showCard=false};
 const scene=(s,id,j)=>{
  let q=H.eligible(s,H.events[id]);check(q,id+' eligibility');
  s.hero60.pending=q;let event=H.choose(s,id,j,rng);check(!event.error&&G.validate(s),id+' decision')
 };
 const cast=(f,key)=>{
  const {s,w}=f;
  const a=H.options(s).find(o=>o.i===key);
  check(a,'skill '+key);
  const x=G.command(s,'tactic',[60,key,w.round,a.v].join('|'),rng);
  check(!x.error&&G.validate(s),'turn '+key);return x.choice
 };
 const a=base('lu','str');at(a,G.place(a,'여포'));scene(a,'E56',0);at(a,a.city);
 let fighter=make('h_lu',1,2,{str:95},false,0);
 fighter.s.hero60=JSON.parse(JSON.stringify(a.hero60));
 const use=cast(fighter,10);fighter.go('tactic','instant');fighter.go('war','0');fighter.go('war','0');
 check(fighter.s.realm.reports[0].hero60.merit>0,'fighter merit');
 check(!H.assign(a,1,rng).error&&H.post(a).id===1,'vanguard');
 recs.A=[a.rank,a.stats.str,a.hero60.rivals['여포'].type,H.post(a).name,use,fighter.s.realm.reports[0].merit];
 const b=base('cao','int');at(b,b.city);scene(b,'E23',0);at(b,b.city);
 check(!H.propose(b,2,rng).error&&b.hero60.plan.i===2,'council');
 at(b,b.city);check(!H.assign(b,9,rng).error,'senior');
 const m=make('h_lu',0,2,{int:95});delete m.w.grid;delete m.w.started60;m.w.stage=1;m.s.hero60=b.hero60;m.go('war','3');
 recs.B=[b.stats.int,H.post(b).name,m.w.plan60,m.w.grid.units.find(x=>x.side).food];check(recs.B[3]===58,'supply');
 const u=base('lu','cmd');at(u,u.city);u.rank=3;u.unit.size=100;u.unit.food=90;u.budget=100;
 check(!G.command(u,'unit','훈련',rng).error&&u.hero60.corps.skill>0,'unit drill');
 const j=make('h_lu',1,2,{cmd:95});j.s.hero60=u.hero60;
 j.w.grid.units[1].morale=5;const rescue=cast(j,33);j.go('tactic','instant');j.go('war','0');j.go('war','0');
 check(j.s.hero60.corps.wars===1&&j.s.realm.reports[0].rescue.length>0,'rescue');
 recs.C=[u.unit.drill,rescue,j.s.hero60.corps.skill,j.s.realm.reports[0].merit];
 const p=base('cao','pol');at(p,p.city);p.stats.cha=86;
 const neighbor=H.neighbor(p),before=G.stance(p,p.fid,neighbor);
 check(!H.policy(p,44,rng).error&&G.stance(p,p.fid,neighbor)>before,'diplomacy');
 at(p,G.place(p,'순욱'));scene(p,'E68',0);
 at(p,p.city);check(!H.assign(p,11,rng).error,'diplomatic post');
 recs.D=[p.stats.pol,p.stats.cha,neighbor,before,G.stance(p,p.fid,neighbor),H.post(p).name];
 const e=make('h_lu',1,2,{str:95,int:95});let one=cast(e,10),two=cast(e,21);
 check(e.w.hero60.success[0]&&e.w.hero60.success[1],'hybrid');recs.E=[one,two,e.w.round];
 return recs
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

function run(G,make,n=8,mode=0){
 const results={},zero={win:0,n:0,own:0,merit:0,used:0,turn:0,acts:0,dead:0,loss:0,duels:0,charge:0,scheme:0,capt:0};
 const list=[55,{str:95},{int:95},{cmd:95},{str:95,cmd:95},{int:95,cmd:95},95];
 for(const id of Object.keys(G.fronts))for(const side of [0,1])for(let j=0;j<n;j++){
 const i=mode?mode-1:0;
 const {s,w,go}=make(id,side,j,list[i],mode>1);
 if(!G.validate(s))throw Error('invalid before '+id+' '+j);
 go('tactic','instant');if(w.stage!==5||!G.validate(s))throw Error('war '+id+' '+j+' '+w.stage);
 go('war','0');if(s.war)go('war','0');
 if(!G.validate(s)||s.war)throw Error('invalid after '+id+' '+j);
 const rep=s.realm.reports[0],z=w.hero60;
 for(const key of [id+side,'all',s.realm.auto.style]){
 let a=results[key]??={...zero};a.win+=Number(w.win);a.n++;a.own+=rep.left/rep.player;a.merit+=rep.merit;a.used+=Number(!!z);a.turn+=w.round;a.acts+=z?.log.length||0;a.dead+=Number(!!s.end);a.capt+=Number(!!s.captive);a.loss+=w.first-w.friendly;a.duels+=z?.duels||0;a.charge+=z?.success[0]||0;a.scheme+=z?.success[1]||0;
 }
 }
 return results
}
const result={smoke:verify(g,base,factory),more:more(g,base,factory),paths:play(g,factory),growth:[growth(base),growth(g)],tour:tour(g),advanced:tour(g,true)};
if(result.smoke.unreached.length||JSON.stringify(result.growth[0])!==JSON.stringify(result.growth[1]))throw Error(JSON.stringify(result.smoke));
if(result.tour.some(x=>x.ticks<36||!x.regional))throw Error('regional story regression');
if(!process.argv.includes('--quick')){
 result.balance={};
 for(let k of [-1,0,2,3,4,5,6,7]){
  const engine=k===-1?base:g;
  const data=run(engine,factory(engine),20,k<0?0:k);
  result.balance[k]=data;
 }
 // Only the four deliberately retuned sides can diverge. Keep full replay
 // equality for every other side, and test the four against V0.6 in v61/battles.
 for(const id of Object.keys(g.fronts))for(const side of [0,1]){
  const k=id+side;
  if(['h_gate0','h_yellow0','h_yiling0','h_zan1'].includes(k))continue;
  if(JSON.stringify(result.balance[-1][k])!==JSON.stringify(result.balance[0][k]))throw Error('baseline mismatch '+k)
 }
}
console.log(JSON.stringify(result,null,1));
