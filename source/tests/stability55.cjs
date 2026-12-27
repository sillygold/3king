const A=require('node:assert/strict'),G=require('./load.cjs'),fs=require('fs');
const original=fs.readFileSync(__dirname+'/v054.json','utf8'),key='samgukji.life.v60.1',old='samgukji.life.v54.1',db=new Map([[old,original]]);
let fail=false,notice='';
const v=G.vault({getItem:k=>db.get(k)??null,setItem:(k,str)=>{if(fail&&k===key)throw Error('full');db.set(k,str)}},n=>notice=n);
const expected=JSON.parse(original).state;G.H.init(expected);
const s=v.load(1).state;
A.deepEqual(s,expected);
for(let i=0;i<100;i++){A(v.save(1,s));A.deepEqual(v.load(1).state,s)}
const safe=db.get(key);s.stats.gold++;
fail=true;A(!v.save(1,s));A(notice);A.equal(db.get(key),safe);A.deepEqual(JSON.parse(v.backup(1)).state,s);
fail=false;A(v.retry());A(!notice);A.deepEqual(v.load(1).state,s);
db.set(key,'{broken');A(v.load(1).recovered);A.deepEqual(v.load(1).state,expected);
A.throws(()=>v.restore(1,'{}'));A.equal(db.get(old),original);
console.log('V54 fixture, 100 copies, quota and malformed imports PASS');
const r=()=>.56;
function base(){
 const s=G.create({kind:'free',id:'farm',era:190},r);
 // Isolate the nine training ticks from all optional story generators, including V0.7.
 G.L.chronicle(s).last=G.ticks(s)+9;
 s.hero60.next=99;s.hero60.last=9; s.history54='open';s.card='quiet';s.stats.int=60;s.stats.gold=500;s.realm.saga54.next=500;s.quest=null;
 return s
}
for(const pace of ['fast','normal','real'])for(const focus of [true,false]){
 const d=base();d.pace=pace;
 const t=structuredClone(d),a=structuredClone(d);
 let x=0;
 for(let i=0;i<9;i++)x+=G.direct(d,{key:'int',focus},r).exp.int;
 const y=G.advance54(t,{task:'int',only:true,focus,limit:9},r);
 const z=G.advance54(a,{task:'int',focus,limit:9},r);
 // Solo runs retain notifications in the inbox. Batched runs deliver them once in the report.
 for(const news of d.hero60.inbox)A.equal(y.news.filter(x=>x===news).length,1);
 A.equal(t.hero60.inbox.length,0);d.hero60.inbox=[];
 A.deepEqual(d,t);A.equal(x,y.exp.int);A.equal(z.days,90);
 A.equal(a.stats.hp,d.stats.hp);A.equal(a.stats.gold,d.stats.gold);
 A.equal(a.log[0].detail52.method,focus?1.5:.9);
 A.equal(d.log[0].detail52.method,focus?1.5:1);
 console.log(pace,focus?'yard':'solo',x,z.exp.int)
}
for(const id of ['h_zan','h_shao']){
 const [atk,def,n]=G.fronts[id],e=G.byId[id],winner=G.campaigns[id][5];
 const b=G.create({kind:'direct',id:winner,era:e.date},r);b.turn=e.at-1;
 b.realm.history[id]={at:G.time(b),site:n,status:'참전'};
 if(winner===atk)G.conquer(b,n,winner,500);
 G.worldResult(b,{story:id,fid:atk,target:def},winner===atk);
 A(b.flags[e.flag]);A(G.exists(b,winner));
 const done=b.realm.history[id].end;A(done);
 for(let j=0;j<18;j++){b.phase=(b.phase+1)%3;if(!b.phase)b.turn++;G.tickRealm(b,{notes:[]})}
 A.equal(b.realm.history[id].end,done);A(G.exists(b,winner));
 console.log('alternate route',id,b.realm.history[id].status,G.year(b),G.alive(b,G.factions[winner].ruler))
}
const data=Object.fromEntries(Object.entries(G.factions).map(([k,f])=>[k,f.name]));
fs.writeFileSync(__dirname+'/names55.json',JSON.stringify(data));
for(const level of ['key','personal','all']){
 const a=base();a.stop55=level;a.xp.int=G.need(60,a)-1;
 const b=G.advance54(a,{limit:9,task:'int'},r);
 if(level==='all'&&b.stop==='천하 소식')A(b.days>=10);else A.equal(b.days,90);A.notEqual(b.stop,'개인 성장');
}
for(const task of ['rest','work','int']){
 const a=base();a.stats.hp=20;const stop=G.advance54(a,{limit:9,task},r);A.equal(stop.days,0)
}
console.log('stop priorities PASS')
