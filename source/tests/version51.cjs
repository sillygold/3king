'use strict';
const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
require('../js/hub.js');
const r=()=>.43,copy=s=>JSON.parse(JSON.stringify(s));
function ok(s,k,v,d=r){
 const x=G.command(s,k,v,d);
 A(!x.error,[k,v,x.error].join(' '));
 A(G.validate(copy(s)),[k,v,s.war?.stage,'invalid'].join(' '));
 return x
}
const newLife=()=>G.create({kind:'direct',id:'cao',era:194},r);
const testSVG=v=>{A(v.includes('<svg'));A(!/undefined|NaN|Infinity|<image|https?:/.test(v))};
A.equal(G.names.length,316);A.equal(Object.keys(G.rates).length,G.names.length);A.equal(G.rates.여포.str,95);
const faces=new Map(),unique=new Set();
for(const n of G.names){
 const p=G.rates[n];A(p.reason);
 for(const k of G.attributes51)A(p[k]>0&&p[k]<=97&&G.people[n][k]===p[k]);
 const svg=G.sd(n,'',null);testSVG(svg);unique.add(svg);faces.set(n,svg);
}
A.equal(unique.size,316);A.equal(Object.keys(G.specs).length,41);
for(const n of G.names)A.equal(faces.get(n),G.sd(n,'',null));
for(const n of Object.keys(G.items))testSVG(G.itemIcon(n));
A.equal(new Set(Object.keys(G.heirlooms).map(n=>G.itemIcon(n))).size,12);
const s=newLife();s.equip={};
const casual=G.sd('검객','',s);
for(const [i,item] of ['철검','가죽갑옷','적토마',null,'백우선'].entries()){
 if(!item)continue;
 s.equip={[i]:item};A.notEqual(casual,G.sd('검객','',s),item);
}
const looks=new Set();
for(const age of [16,25,44,65]){
 const x=copy(s);x.age=age;looks.add(G.sd('검객','',x));
}
A.equal(looks.size,4);
const a=newLife(),n='조조';
const old=G.npcStats(a,n);
for(let i=0;i<250;i++)G.workXP(a,n,'무예 수련');
A(G.npcStats(a,n).str>old.str);
for(let i=0;i<140;i++)G.npcTrain(a,n,'int',310);
A.equal(G.npcStats(a,n).int,100);A(G.valid51(a));A(G.ceiling(n,'int')<100);
A(G.curve(60,0,95)<G.curve(30,0,95));
console.log('316 stable SD portraits / 41 art directions / 100 item SVG / 12 distinct treasures / growth / aging OK');
for(const name of ['v05','v05war']){
 const raw=fs.readFileSync(__dirname+'/'+name+'.json','utf8'),before=JSON.parse(raw).state;
 const keep=new Map([['samgukji.life.v5.1',raw]]);
 const store={getItem:k=>keep.get(k)??null,setItem:(k,v)=>keep.set(k,v)};
 const v=G.vault(store),m=v.load(1).state;A(G.validate(m));
 for(const k of ['name','age','talent','cap','stats','xp','equip','rank','bonds','fid','city','turn','phase','pack','staff','realm','unit'])A.deepEqual(m[k],before[k],k);
 if(before.quest)for(const k in before.quest)A.deepEqual(m.quest[k],before.quest[k],k);
 A(v.save(1,m));A.equal(keep.get('samgukji.life.v5.1'),raw);A.deepEqual(m,G.vault(store).load(1).state);
 if(m.war){
  A.equal(m.war.grid.n,5);A.equal(m.war.grid.detail.assigned,before.unit.size);
  A.equal(m.war.friendly,before.war.friendly);ok(m,'tactic','instant');ok(m,'war','0');ok(m,'war','0');A(!m.war);
 }
 console.log(name,'load, unchanged, re-save OK')
}
const t=newLife();t.rank=1;t.card='quiet';t.unit.size=10;
const start=G.ticks(t),xp=copy(t.xp);
for(const x of ['alt','aid','yes']){ok(t,'court',x);A(G.command(t,'court',x,r).error)}
A(G.command(t,'unit','지원',r).error);A.equal(G.ticks(t),start);A.deepEqual(t.xp,xp);
ok(t,'unit','훈련');A.equal(G.ticks(t),start+1);
const m=newLife();m.card='quiet';m.quest=null;
G.post(m,'하내');ok(m,'contract','take|'+G.jobs41(m)[0]);A.equal(G.ticks(m),0);G.post(m,'백마');
const plan=G.tripPlan(m);A.equal(plan.label,'임무 지역으로 이동');A(G.command(m,'contract','progress',r).error);
ok(m,'walk','하내|solo|fast',()=>.95);A.equal(m.city,'하내');A.equal(G.ticks(m),plan.q.time);A.equal(G.tripPlan(m).label,'임무 수행');
ok(m,'contract','progress',()=>.05);A.equal(m.contract.step,1);ok(m,'contract','progress',()=>.05);A(!m.contract);
console.log('no free action exploit, paid training, Baima -> Henei and completion OK');
for(const rank of [0,1,2,3,5,6]){
 const id=rank===6?'h_stars':'h_shao',e=G.byId[id],b=G.create({kind:'direct',id:G.campaigns[id][5],era:e.date},r);
 b.turn=e.at-1;b.card='quiet';b.quest=null;b.rank=rank;
 Object.assign(b.unit,{size:[0,10,100,500,1000,3000,10000][rank],morale:100,food:100});
 if(rank===6){
  const dest=b.land.진창;
  // Isolate large formation geometry with explicit treasury and reserve fixture.
  b.nations.shu.total+=270000;b.nations.wei.total+=200000;dest.garrison=70000;
 }
 ok(b,'startwar',id);const w=b.war;
 ok(b,'war','0');ok(b,'war','3');const g=w.grid;
 const check=()=>{
  for(const side of [0,1]){
   const team=g.units.filter(v=>v.side===side);
   A.equal(team.reduce((a,u)=>a+u.size,0),w.contingents[side].size+(side?0:b.unit.size));
  }
  A.equal(w.friendly,w.contingents[0].size+b.unit.size);
 };
 check();A.equal(g.units.length,new Set(g.units.map(u=>u.pos)).size);
 if(rank<3){
  A.equal(g.detail.assigned,b.unit.size);A(g.units[0].size>b.unit.size);
  A.equal(g.company.parent,0);A.equal(g.detail.parent,g.company.id);
  for(let job=0;job<10;job++){
   const isolated=copy(b),dst=G.choice51(isolated,job)[0];A(dst!=null);
   ok(isolated,'tactic',job+'|'+dst+'|0',()=>.02);
   A.equal(isolated.war.grid.detail.wins,1)
  }
 }else{A(!g.detail);A.equal(g.units[0].size,b.unit.size)}
 if(rank===6)A(g.n===9&&g.units.length>=20&&g.units.length<=30);
 console.log(id,rank,'own',b.unit.size,'unit',g.units[0].size,'total',w.first,'n',g.n,'units',g.units.length);
 const x=copy(b);ok(x,'tactic','instant');
 while(w.stage===4){ok(b,'tactic','auto');check();A(w.round<=14)}
 A.deepEqual([w.friendly,w.hostile,w.win],[x.war.friendly,x.war.hostile,x.war.win]);
 ok(b,'war','0');ok(b,'war','0');A(!b.war);A.equal(b.realm.reports.length,1)
}
const y=newLife();y.card='quiet';y.quest.due=22;
ok(y,'startwar','border');y.war.ordered=true;
const remaining=y.quest.due-G.ticks(y);
ok(y,'war','0');ok(y,'war','3');ok(y,'tactic','instant');
A.equal(y.quest.due-G.ticks(y),remaining);ok(y,'war','0');ok(y,'war','0');A(y.quest.due-G.ticks(y)>=remaining);
console.log('compulsory campaign deadline suspended and return time granted OK');

