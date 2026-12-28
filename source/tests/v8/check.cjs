'use strict';
const {G,K,A,make,meet,join,marry,reload,db,step}=require('./setup.cjs');
require('../../js/kit.js');
const old=require('../hero/engine.cjs')(__dirname+'/../fixtures/v07.html');
const clone=x=>JSON.parse(JSON.stringify(x));
function migration(){
 const s=old.create({kind:'direct',era:194,id:'cao'},()=>.32);
 s.stats.gold=256;s.card='quiet';s.rank=4;s.showCard=false;
 old.receive7(s,'철검');old.receive7(s,'철검');A(old.trade(s,'wear','철검'));A(old.L.temper(s,'철검',0));
 const state=clone(s);
 const files={},store={getItem:k=>files[k]||null,setItem:(k,v)=>files[k]=v};
 A(old.vault(store).save(1,s));const v=G.vault(store),b=v.load(1).state;
 for(const key of Object.keys(state))A.deepEqual(b[key],state[key],key);
 const items=b.armory8.list.filter(x=>x.name==='철검');A.equal(items.length,2);A(items.every(x=>x.level===1&&x.lock));A(K.worn(b,items[0]));A(!K.worn(b,items[1]));
 const n='p0';join(b,n);
 const i=items[1].id;
 A(!K.gear(b,'give',items[0].id,n,true));A(!K.gear(b,'give',i,n));A(K.gear(b,'give',i,n,true));A(!K.gear(b,'give',i,n,true));A(!K.gear(b,'wear',i));A(!K.gear(b,'sell',i));
 A(K.gear(b,'temper',i,1));A(!K.gear(b,'temper',i,1));A.equal(items[0].level,1);A.equal(items[1].level,2);
 const c=reload(b);A(K.gear(c,'return',i,n));A(K.gear(c,'lock',i));A(K.gear(c,'sell',i));A(!K.gear(c,'sell',i));A.equal(c.pack.철검,1);A.equal(c.equip[0],'철검');reload(c);
 const x=clone(c);x.armory8.list.push(x.armory8.list[0]);A(!G.validate(x));
 const d=make();join(d);G.receive7(d,'장창');const y=d.armory8.list.at(-1);A(K.gear(d,'give',y.id,'p0'));A(!G.trade(d,'wear','장창'));A(!G.trade(d,'sell','장창'));A(!G.L.temper(d,'장창',0));A(!Object.values(G.recommend(d,'str')).includes('장창'));A(K.leave(d,'p0'));A(!y.owner);reload(d)
}
migration();console.log('PASS genuine V07 synthetic slot, individual copies, equipment conservation');
for(const [rank,max] of [0,1,3,5,8,12].entries()){
 const s=make(12,rank);s.stats.fame=60;A.equal(K.cap(s),max);
 for(const n of Object.keys(K.people).filter(n=>K.people[n].first<=194).slice(0,max+1)){meet(s,n);if(K.list(s).length===max)A(!K.join(s,n));else A(K.join(s,n))}
 A.equal(K.list(s).length,max);reload(s)
}
{
 const s=make(),n='조운';meet(s,n);A(!K.join(s,n));G.patch(s,n).fid=null;s.city=G.place(s,n);s.location=G.cities[s.city].region;A(K.join(s,n));A(!K.join(s,n));A(K.role(s,n,11));A(K.dispatch(s,n,4));A(!K.dispatch(s,n,4));A.equal(G.busy(s,n),'가신 임무');G.patch(s,n).dead=true;step(s);A(!K.list(s).length);A(!K.dispatch(s,n,4));reload(s)
}
for(let i=0;i<12;i++){
 const s=make();join(s);A(K.role(s,'p0',i,1));A.equal(reload(s).kin8.ties.p0.role,i);
}
for(let i=0;i<10;i++){
 const s=make(),n='p0';join(s);const k=s.kin8;
 if(i===9){marry(s);K.birth(s,1);k.baby=true;K.welcome(s,'소연');s.turn+=72}
 if(i===6||i===7){
  G.issueOrder(s,true,null,i===6?5:2,s.city);G.court(s,'yes',()=>.9);
  const o=s.realm.order;o.story=true;A(!K.plan(s,n,i));o.story=false;
  s.favor=0;A(!K.plan(s,n,i));s.favor=85
 }
 A(K.dispatch(s,n,i),i);A(!K.dispatch(s,n,i));A(!K.role(s,n,2,1));const copy=reload(s);
 for(let j=0;j<5;j++)step(copy);
 A(!copy.kin8.ties[n].job);A.equal(copy.kin8.counts.jobs,1);reload(copy);
 if(i===6||i===7)A.equal(copy.realm.ordersWon,1)
}
{
 const s=make(),n='p0';const t=join(s);
 A(K.dispatch(s,n,8));const money=s.stats.gold;t.job.chance=1;s.kin8.seed=346;step(s);step(s);A.equal(s.stats.gold,money);A.equal(s.kin8.counts.success,0);
 t.loyal=15;K.after(s,{},1);const q=K.pending(s);A(q.urgent);A(K.answer(s,q.token,0));A(t.loyal>19);
 const h=make();meet(h,n);h.age=17;A(!K.propose(h,n));A(!K.swear(h,n));h.age=18;A(K.swear(h,n));A(!K.swear(h,n));A(!K.propose(h,n));A(!K.list(h).length);reload(h);
 const e=make();meet(e,n);A(K.propose(e,n));A(!K.swear(e,n));A(!K.wed(e,n,9));A(K.wed(e,n,0));A(!K.propose(e,'p14'));A(K.birth(e,1));for(let i=0;i<27;i++)step(e);A(K.pending(e).urgent);
 const child=K.welcome(e,'서린');A(!K.welcome(e,'중복'));K.establish(e,'홍련',1);A(!K.inherit(e,child));
 join(e,'p14');const army=e.unit.size,cash=e.budget;A(army>0&&cash>0);const net=e.nations[e.fid].cash+cash;
 e.turn+=216;const snapshot=clone(e);A(K.inherit(e,child));A(!K.inherit(e,child));A.equal(e.kin8.elders.h0.name,snapshot.name);A.equal(e.stats.gold,snapshot.stats.gold);A.equal(e.nations[e.fid].cash,net);A.equal(e.rank+e.budget+e.unit.size,0);
 A.equal(e.kin8.ties.p14.loyal<snapshot.kin8.ties.p14.loyal,true);A.deepEqual(e.armory8,snapshot.armory8);A.deepEqual(e.realm.history,snapshot.realm.history);reload(e)
}
console.log('PASS limits, historical life gates, roles 12, tasks 10, failure, consent, oaths, succession');
const battle=require('../v7/battles.cjs');
for(const mode of ['base','officer','busy']){
 const a=battle('h_lu',0,20,'B'),s=a.s;
 if(mode!=='base'){join(s);A(K.role(s,'p0',2,1));if(mode==='busy'){A(K.dispatch(s,'p0',4));s.kin8.ties.p0.job.due+=10} }
 const w=a.start();A.equal(!!w.grid.units[0].aide8,mode==='officer');a.go('tactic','instant');a.go('war','0');a.go('war','0');
 if(mode==='officer')A(s.kin8.ties.p0.merit>0);
}
console.log('PASS retainer deployments + mission exclusion');
{
 const s=G.create({kind:'free',id:'ronin',era:194},()=>.32);
 Object.assign(s,{age:21,card:'quiet',quest:null,showCard:false});
 K.init(s);K.inventory(s);A(K.establish(s,'자유',0));marry(s);A(K.birth(s,1));s.kin8.baby=true;
 const a=K.welcome(s,'산아');s.turn+=216;A(K.inherit(s,a));A.equal(s.fid,'ronin');A.equal(s.budget,0);reload(s)
}
