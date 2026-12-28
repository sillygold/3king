'use strict';
const {G,K,A,make,join,marry,reload,db}=require('../v8/setup.cjs'),fs=require('fs'),D=G.Prov,N='허창',B='관도';
const sample=(l=3)=>{let s=make();s.stats.merit=320;s.wonWars=3;s.favor=86;A(D.appoint(s,l,N));return s};
const tick=(s,n=1,world=false)=>{while(n--){s.phase=(s.phase+1)%3;if(!s.phase)s.turn++;if(world)G.tickRealm(s,{notes:[]});else D.tick(s);A(D.valid(s))}};
const rows={};
{
 const V=require('../hero/engine.cjs')(__dirname+'/../fixtures/v08.html');
 let s=V.create({kind:'direct',era:194,id:'cao'},()=>.32);s.age=21;s.rank=4;s.stats.merit=250;s.favor=71;Object.assign(s.stats,{fame:90,cmd:99});
 V.L.sync(s);V.receive7(s,'철검');V.trade(s,'wear','철검');V.Kin.init(s);V.Kin.inventory(s);V.Kin.bond(s,'p0',96,91);V.Kin.tie(s,'p0').travel=300;A(V.Kin.join(s,'p0'));
 let {raw,vault}=db();const v=V.vault({getItem:k=>raw.get(k)||null,setItem:(k,v)=>raw.set(k,v)});A(v.save(1,s));
 let a=vault.load(1).state;
 const keys='stats xp unit legion budget kin8 hero60 armory8 equip pack realm land'.split(' ');
 for(const k of keys)A.equal(JSON.stringify(a[k]),JSON.stringify(s[k]),k);
 A(D.appoint(a,2,N));reload(a);rows.legacy=keys
}
{
 const s=make();s.stats.merit=105;s.stats.pol=96;A.equal(D.offer(s),2);
 A(D.appoint(s,2,N,'keep'));s.turn+=12;A.equal(D.offer(s),0);A(!D.appoint(s,2,'완'));A(D.appoint(s,2,N));A.equal(D.governor(s,N),s.name);
 A(!D.ship(s,N,B,1,0,0));A(!D.assign(s,N,'조조',8));A(!D.assign(s,N,'순유',15));
 A(D.remove(s));A(!D.power(s,N));A.equal(D.offer(s),0);reload(s);rows.decline=true
}
{
 const s=sample();A(D.assign(s,N,'순유',15));A.equal(D.governor(s,N),'순유');A(!D.assign(s,B,'순유',4));
 A(D.expand(s,'백마'));A(!D.expand(s,'합비'));
 A(!D.build(s,N,14,1));A(D.build(s,N,8,1));A(!D.build(s,N,8,1));tick(s,3);A.equal(s.gov91.cities[N].levels[8],1);
 const plan=D.suggest(s,N);A(D.apply(s,N,plan));A(!D.apply(s,N,plan));reload(s);
 s.land[N].owner='mo';D.reconcile(s);A(!D.domain(s).includes(N));A(!D.reserved(s,'순유'));s.favor=9;D.reconcile(s);A(!s.gov91.post);
 rows.assignments=plan
}
{
 let s=sample();const start=s.land[N].garrison,food=s.land[N].rice,L=()=>G.ledger(s,'cao').reserve,old=L();
 join(s);A(D.register(s,N,'p0'));A(!D.register(s,N,'p0'));A(!K.ready(s,'p0'));A(!K.dispatch(s,'p0',0));
 A(!D.form(s,N,0,340,['p0','p0']));A(D.form(s,N,0,543,['p0']));let f=s.gov91.forces[0];
 A.equal(D.food(f),food-s.land[N].rice);A.equal(D.size(f),start-s.land[N].garrison);A.equal(L(),old);
 A(!D.assign(s,N,'p0',1));A(!D.form(s,N,0,130,['p0']));
 A(D.ship(s,N,B,0,0,0,'',f.id));A(!D.order(s,f.id,2));s=reload(s);tick(s,4);
 A.equal(G.place(s,'p0'),B);A.equal(K.profile(s,'p0').place,B);A(D.order(s,f.id,2));tick(s,2);A.equal(s.kin8.ties.p0.record91.merit,3);
 const money=s.land[N].money,target=s.land[B].money;
 A(D.ship(s,N,B,102,70,54,'조인'));A(!D.ship(s,N,B,-1,0,0));A.equal(L(),old);
 A.equal(s.land[N].money,money-54);A.equal(s.land[B].money,target);
 s=reload(s);tick(s,4);A.equal(G.place(s,'조인'),B);A.equal(s.land[B].money,target+54);A.equal(L(),old);
 const evil=structuredClone(s);evil.gov91.forces.push(evil.gov91.forces[0]);A(!G.validate(evil));
 A(D.remove(s));A.equal(L(),old);A.equal(Object.keys(s.gov91.staff).length,0);A(K.list(s).includes('p0'));reload(s);
 rows.ledger={old,after:L()}
}
{
 let s=sample();marry(s);A(K.establish(s,'양씨',1));K.birth(s,1);s.kin8.baby=true;
 const h=K.welcome(s,'하연');A(!D.register(s,N,h));
 for(let i=0;i<648;i++){s.phase=(s.phase+1)%3;if(!s.phase)s.turn++;K.tick(s,{notes:[]})}
 A.equal(K.profile(s,h).age,18);A(D.register(s,N,h));A(D.assign(s,N,h,0));tick(s,3);s=reload(s);
 A.equal(s.kin8.kids[h].career,'공식 장수');A(s.kin8.ties[h].record91.merit);A(K.inherit(s,h));A(!s.gov91.post);A(!s.gov91.staff[h]);
 Object.assign(s.stats,{pol:95,merit:200,fame:65});s.favor=80;s.card='quiet';s.showCard=false;
 A(D.appoint(s,2,N));A(D.register(s,N,'h0'));A(D.assign(s,N,'h0',1));tick(s,3);reload(s);
 rows.family={successor:s.kin8.id,former:D.name(s,'h0'),office:D.lock(s,'h0')}
}
{
 const s=sample(2);const a=s.gov91.cities[N];s.land[N].money=0;s.land[N].rice=0;s.land[N].farm=s.land[N].shop=s.land[N].order=s.land[N].heart=0;
 A(!D.build(s,N,0,1));for(let i=0;i<2;i++){s.turn++;A(D.month(s,N))}
 A.equal(s.gov91.crisis,N);A(D.help(s,N));A(!a.auto[3]);const money=s.nations.cao.cash;A(D.support(s,N));A(!D.support(s,N));A.equal(money-s.nations.cao.cash,60);rows.short=true
}
rows.battle=[];
for(let i=0;i<32;i++){
 const s=sample();s.realm.seed=i*304101+1191;join(s);A(D.register(s,N,'p0'));A(D.form(s,N,i%2?3:1,1800,['p0']));
 const f=s.gov91.forces[0],old=s.stats.merit;let uid;
 if(i%2){
  A(!D.order(s,f.id,3,'완'));s.diplomacy.biao=-2;
  if(i%4===1)s.land['완'].garrison=130;
  A(D.order(s,f.id,3,'완'));uid=f.column;
 }else{
  const col=G.send(s,'biao','완',N,1000);A(col);uid=col.uid;A(D.tickStop(s));A(D.delegate(s,N,uid));A(!D.delegate(s,N,uid));
 }
 reload(s);tick(s,6,true);A(!s.realm.columns.some(c=>c.uid===uid));A(f.units[0].xp>0);A.equal(s.stats.merit,old);A(G.ledger(s,s.fid).reserve>=0);A(!f.column);
 rows.battle.push({i,attack:i%2,msg:s.gov91.reports.find(r=>r.msg.includes('전사'))?.msg,hurt:D.wounds(f),remaining:D.size(f)});
 tick(s,6);A(!D.wounds(f));reload(s)
}
{
 const s=sample(2);A(G.send(s,'biao','완',N,2300));A(s.realm.order.column);
 for(const act of ['yes','work']){const r=G.command(s,'court',act,()=>.32);A(!r?.error,r?.error)}
 A(s.war&&s.war.site===N&&s.war.defending);reload(s);rows.direct=s.war.id
}
fs.writeFileSync('evidence/check91.json',JSON.stringify(rows));console.log('PASS appointments, transport, family and 32 commands',rows.direct)
