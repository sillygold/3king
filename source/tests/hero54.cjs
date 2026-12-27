const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('fs');
const r=()=>.53,copy=structuredClone;
function setup(id='liuyu',era=190){
 const s=G.create({kind:'direct',id,era},r);
 s.realm.order=null;s.quest=null;s.card='quiet';s.pending=null;s.showCard=false;
 G.pick54(s,r);return s
}
function valid(s){
 A(G.validate(s),'invalid '+s.card+' '+JSON.stringify(s.log[0]));
 const data=new Map(),v=G.vault({getItem:k=>data.get(k),setItem:(k,x)=>data.set(k,x)});A(v.save(1,s));A.deepEqual(v.load(1).state,JSON.parse(JSON.stringify(s)));
}
const prev=require('./v053.json'),data=new Map([['samgukji.life.v53.1',JSON.stringify(prev)]]);
const v=G.vault({getItem:k=>data.get(k),setItem:(k,x)=>data.set(k,x)});
const from=v.load(1).state;
for(const k of Object.keys(prev.state).filter(k=>k!=='xp'))A.deepEqual(from[k],prev.state[k],k);
A(v.save(1,from));A.equal(data.get('samgukji.life.v53.1'),JSON.stringify(prev));valid(from);
let src=copy(from);G.switch54(src,'normal');A.deepEqual(src.xp,prev.state.xp);
console.log('v53 → 54',prev.state.xp,from.xp);
const base=setup('liuyu',192),all=Object.values(G.catalog54),lines=new Set(G.events.map(e=>e.text));
A(all.length>=150);A(Object.keys(G.chapters54).length>=20);
for(const e of all){
 A(!lines.has(e.text));lines.add(e.text);
 for(const id of e.next)A(G.catalog54[id].previous.includes(e.id));
 for(let i=0;i<2;i++){
  const s=e.guide&&G.people[e.npc].first>192?setup('cao',208):copy(base),z=s.realm.saga54;
  s.stats.merit=70;s.favor=65;
  if(e.north)s.realm.north54={phase:1,wait:e.id,outcome:e.id==='northEnd'?'화해':'',envoy:0,prep:0};
  if(e.stat)s.stats[e.stat]=e.min;
  if(e.alias)s.realm.titles.push(e.alias);
  if(e.warStory)s.realm.reports.push({name:'교전',site:s.city,won:false});
  if(e.region)G.post(s,G.towns.find(n=>G.cities[n].region===e.region));
  const n=e.npc||(e.actor==='exile'?'화타':e.actor||e.rival?'유우':'');
  if(n){
   G.post(s,G.place(s,n));s.bonds[n]=50;G.patch(s,n).trust=40;
   if(e.actor==='teacher')G.patch(s,n).teacher=true;
   if(e.actor==='exile'){G.patch(s,n).fid=null;s.realm.stats.eliminated=1;G.post(s,G.place(s,n))}
   if(e.rival)s.realm.passed54=n;
   z.actor=n;
  }
  if(e.step>1){
   z.trail[e.arc]={next:e.id,due:0,actor:n,fid:s.fid,reports:0,city:s.city};
   z.past[e.previous[i% e.previous.length]]={n:1,i,at:0,win:true};
  }
  s.card=e.id;s.showCard=true;
  A(G.eligible54(s,e),e.id+' '+G.place(s,n)+' '+s.city+' '+G.house(s,n));
  if(n){const dead=copy(s);G.patch(dead,n).dead=true;A(!G.eligible54(dead,e))}
  valid(s);
  const card=G.current(s);A(!/undefined|NaN/.test(JSON.stringify(card)));A(card.choices.every(o=>o.label&&o.tip54));
  const token=G.token52(s,card),log=G.apply(s,i,null,()=>.1,token);
  A(!log.error,log.error);A(G.ticks(s)===1);A(z.past[e.id]);A(log.exp[e.choices[i].key]>0,e.id);
  if(e.next.length)A.equal(z.trail[e.arc].next,e.next[i]||e.next[0]);
  A(!G.eligible54(s,e));valid(s);
  A(G.apply(s,i,null,r,token).error);A(G.ticks(s)===1);
 }
}
console.log(all.length,'events,',all.length*2,'choices, restore before and after, no stale reward');
for(const mode of ['historic','long','never']){
 let s=setup();s.age=16;s.turn=12*80;s.life54=mode;
 const c=G.context(s,'검사','수명');G.healthTick(s,c,()=>0);
 A.equal(!!c.ageDeath,mode!=='never')
}
for(const id of ['str','cmd','pol','int','cha','all','glory','fame']){
 const s=setup();G.patch(s,'유우').dead=true;
 const b=G.list54(s,id,true);A(!b.some(x=>x.n==='유우'));A(b.every((x,i)=>Number.isFinite(x.v)&&(!i||b[i-1].v>=x.v)));A.equal(b.filter(x=>x.n===null).length,1)
}
for(const target of ['spy','peace','third','late','open','dead','victory']){
 const s=setup(),q=s.realm;
 if(target==='open')s.history54='open';
 if(target==='dead')G.patch(s,'공손찬').dead=true;
 let joined=false;
 for(let j=1;j<=144;j++){
  s.phase=j%3;s.turn=j/3|0;
  q.order=null;q.failures=0;q.rest53=500;
  if(target==='late'&&j>=116){s.nations.liuyu.cash=0;s.nations.liuyu.grain=0}
  if(target==='third'&&j===117)q.columns.push({fid:'cao',target:'zan',from:'진류',to:'북평',uid:++q.serial,mode:'진군',size:200,initial:200,eta:140,leader:null});
  G.tickRealm(s,{notes:[]});
  const x=q.north54;
  if(x?.wait&&!x.outcome){x.wait='';if(target==='peace')x.envoy++}
  if(q.order?.story==='you54'&&['victory','spy'].includes(target)){
   A(!G.command(s,'court','yes',r).error);A(!G.command(s,'court','work',r).error);A.equal(s.war.story,'you54');valid(s);
   const w=s.war;
   for(let a=0;a<20&&s.war;a++){
    const log=w.stage===4?G.command(s,'tactic','instant',r):G.command(s,'war',w.stage===1?'3':'0',r);
    A(!log.error,log.error);valid(s)
   }
   A(!s.war);A.equal(s.realm.reports.length,1);
   A.equal(s.land[w.site].owner,w.win?'liuyu':'zan');joined=true;break;
  }
 }
 const x=q.north54;
 console.log(target,x?.outcome,joined);
 if(target==='peace')A.equal(x.outcome,'양군 화해');
 if(target==='open')A(!x);
 if(target==='dead')A.equal(x.outcome,'전선 해체');
 if(target==='third')A.equal(x.outcome,'제3세력 개입');
 if(target==='late')A.equal(x.outcome,'장기 대치');
 if(['spy','victory'].includes(target))A(joined)
}
fs.writeFileSync(__dirname+'/catalog54.json',JSON.stringify(G.catalog54));
console.log('PASS')
