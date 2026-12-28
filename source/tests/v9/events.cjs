const {G,K,A,make,join,marry,reload}=require('../v8/setup.cjs'),fs=require('fs'),D=G.Prov;
const rows=[];
A.equal(D.scenes.length,100);A.equal(D.arcs.length,15);
A.equal(new Set(D.scenes.map(e=>e.title)).size,100);
A.deepEqual(Array.from({length:8},(_,i)=>D.scenes.filter(e=>e.group===i).length),[15,15,15,15,10,10,10,10]);
const base=make();base.stats.merit=300;base.favor=90;base.wonWars=3;
join(base);join(base,'p14');marry(base);K.birth(base,1);base.kin8.baby=true;
const h=K.welcome(base,'시아');base.turn=216;base.kin8.kids[h].values=[70,70,70,82,67];
A(D.appoint(base,3,'허창'));
for(const x of ['p0','p14',h])A(D.register(base,'허창',x));
A(D.form(base,'허창',0,800,['p0']));
base.kin8.future={plan:true};base.gov91.cities['허창'].guest='하의';
for(const kind of ['scene','arc'])for(const item of kind==='scene'?D.scenes:D.arcs)for(let branch=0;branch<2;branch++){
 const i=item.id;let s=structuredClone(base),n='허창';
 if(kind==='arc'&&i===10){
  s=G.create({kind:'direct',id:'shao',era:194},()=>.32);
  Object.assign(s,{age:21,rank:4,favor:90,wonWars:4});Object.assign(s.stats,{cmd:92,int:90,merit:300});K.init(s);K.inventory(s);G.L.sync(s);n='업';A(D.appoint(s,3,n))
 }
 const b=s.land[n];Object.assign(b,{wall:82,heart:79,shop:60,farm:55,money:500,rice:1000,order:70});
 if(kind==='scene'&&item.group===7||kind==='arc'&&i===1)b.wall=45;
 if(kind==='arc'&&i===13)Object.assign(b,{shop:98,order:98,farm:98,heart:99});
 if(kind==='arc'&&i===4){const guest=G.names.find(x=>G.alive(s,x)&&!G.house(s,x)&&s.realm.posts[x]);A(guest);s.positions[guest]={id:G.house(s,guest),city:n,until:s.turn+2};s.gov91.cities[n].guest=guest}
 const path=[];
 for(let stage=0;stage<(kind==='arc'?3:1);stage++){
  const d=s.gov91,q=d.event={n,token:++d.seq,[kind]:i,fid:s.fid};
  A(D.available(s,q),[kind,i,n,stage]);const e=D.choices(s,q);
  const [v,fx]=e.routes[branch];A(Object.keys(fx).length&&Object.keys(fx).every(k=>D.effects[k]));path.push([e.body,v]);
  const t=G.ticks(s);if(!stage){const r=reload(s);A.deepEqual(r.gov91,d)}
  A(D.decide(s,q.token,branch),[kind,i,branch]);A(!D.decide(s,q.token,branch));A.equal(G.ticks(s),t);
  A(D.valid(s));
 }
 if(kind==='scene')A(s.gov91.seen[i]);else{A(s.gov91.stories[i].done);if(i===14)A.equal(s.gov91.future.willing,!branch)}
 rows.push({kind,i,branch,path})
}
fs.writeFileSync('evidence/events91.json',JSON.stringify(rows));console.log('PASS',rows.length)
