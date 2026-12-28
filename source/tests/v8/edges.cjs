'use strict';
const {G,K,A,make,join,meet,step,reload,marry}=require('./setup.cjs');
{
 const s=make(),k=s.kin8;
 k.frequency=0;A(!K.local(s,'p0'));k.frequency=1;
 // Consent is not automatic even at the lowest eligible friendship and trust.
 const n=Object.keys(K.people).find(n=>K.people[n].persona==='신중'&&K.people[n].first<=194);
 A(n);K.tie(s,n).travel=100;K.bond(s,n,70,55);A(K.match(s,n));A(!K.propose(s,n));
 A(!K.match(s,n));A(!K.spouse(reload(s)));
}
{
 const s=make();for(let i=0;i<6;i++){
  const n=Object.keys(K.people).filter(x=>K.people[x].first<=194)[i];meet(s,n);A.equal(K.swear(s,n),i<5)
 }
 A.equal(s.kin8.oaths.h0.length,5);A(!K.list(s).length);reload(s)
}
{
 const s=make();join(s);const k=s.kin8;
 k.auto={p0:0,gold:100,budget:0};
 const cash=s.stats.gold,army=s.budget;
 A(!K.dispatch(s,'p0',0,true));A.equal(s.stats.gold,cash);A.equal(s.budget,army);
 A(K.dispatch(s,'p0',4));s.fid='biao';step(s);step(s);
 A(!k.ties.p0.job);A(!k.counts.success)
}
{
 const s=make(),k=s.kin8;
 join(s);G.receive7(s,'철검');const it=s.armory8.list.find(x=>x.name==='철검');
 A(K.gear(s,'give',it.id,'p0'));k.ties.p0.loyal=10;K.after(s,{},1);
 const q=K.pending(s);A(q.urgent);A(K.answer(s,q.token,1));A(!it.owner);A(!K.list(s).length);A(!K.join(s,'p0'));reload(s)
}
{
 let s=make();marry(s);K.establish(s,'인연',1);K.birth(s,1);
 for(let i=0;i<27;i++)step(s);
 s=reload(s);const id=K.welcome(s,'도경');A(id);s.turn+=216;
 A(K.career(s,id,1));A(K.list(s).includes(id));A(K.heirs(s).includes(id));s=reload(s);
 A(K.inherit(s,id));A(!K.list(s).includes(id));A.equal(s.kin8.id,id);reload(s)
}
console.log('PASS consent refusal, five oaths, budget separation, changed allegiance, crisis departure and adult heir leaving service')
