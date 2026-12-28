const fs=require('fs'),{X,G,N,D,K,A,tick,almost,multi,finish,sample,db,reload}=require('./setup.cjs');
const proof=[],old=require('../hero/engine.cjs')(__dirname+'/../fixtures/v092.html');
const oldState=old.create({kind:'direct',era:194,id:'cao'},()=>.32);
Object.assign(oldState,{age:21,rank:4,budget:80,quest:null,card:'quiet',showCard:false,favor:97,wonWars:5});
Object.assign(oldState.stats,{fame:91,str:94,cha:94,gold:320,cmd:91,merit:520});
oldState.realm.order=null;oldState.unit.size=800;old.L.sync(oldState);old.Kin.init(oldState);old.Kin.inventory(oldState);
old.receive7(oldState,'철검');old.receive7(oldState,'철검');old.trade(oldState,'wear','철검');
old.Kin.bond(oldState,'p0',96,91);old.Kin.tie(oldState,'p0').travel=500;
A(old.Kin.join(oldState,'p0'));A(old.Prov.appoint(oldState,3,'허창'));A(old.Prov.register(oldState,'허창','p0'));A(old.Prov.form(oldState,'허창',3,1200,['p0']));
old.Crown.consult(oldState,4);old.Crown.consult(oldState,3)
A(old.Crown.found(oldState,4,'허창'));A(old.Crown.dip(oldState,'biao',12));A(old.Crown.command(oldState,oldState.gov91.forces[0].id,7,'완'));
const {raw,vault}=db(),source=old.vault({getItem:k=>raw.get(k)||null,setItem:(k,v)=>raw.set(k,v)});A(source.save(1,oldState));
const loaded=vault.load(1).state;for(const k of Object.keys(oldState))if(oldState[k]!==undefined)A.deepEqual(loaded[k],JSON.parse(JSON.stringify(oldState[k])),k);
tick(loaded,10);A(loaded.crown92.battles.length);reload(loaded);proof.push('V092 state, orders, inventory and settlement');
const key='samgukji.life.v60.1';
const m=multi(577);A(X.call(m,1,'jue'));A(vault.save(1,m));const from=vault.load(1).state;
A(!X.call(from,1,'jue'));tick(from,13);A(vault.save(1,from));const after=vault.load(1).state;
A.equal(after.front93.allies.length,0);const log=after.crown92.battles.length;G.Final.warTick(after);A.equal(after.crown92.battles.length,log);
A(!N.atomic(after,b=>{b.front93.orders.push(...b.front93.orders);return true},()=>false));
const bad=JSON.parse(raw.get(key));bad.state.gov91.forces.push(bad.state.gov91.forces[0]);A.throws(()=>vault.restore(1,JSON.stringify(bad)));
A.throws(()=>vault.restore(1,'{"version":99}'));raw.set(key,'{');A(vault.load(1).recovered);proof.push('damaged, invalid version, duplicate ID, coalition');
const s=almost(3);A(X.petition(s));A(X.king(s,'한왕'));reload(s);
A(N.dip(s,'biao',14));const rand=D.rand;D.rand=()=>0;while(s.crown92.envoy)tick(s);D.rand=rand;
A(vault.save(1,s));A(vault.moment(1,'pre',s));
A(!N.atomic(s,X.unify,()=>false));A(!s.crown92.united);
A(N.atomic(s,X.unify,a=>vault.transaction(1,a)));A(vault.moment(1,'post',s));A(!X.unify(vault.load(1).state));
for(let j=0;j<65;j++){tick(s);A(vault.save(1,s))}
A.equal(vault.snapshots(1).length,7);
const before=vault.snapshots(1).find(q=>q.n==='pre');A(!before.state.crown92.united);A(vault.transaction(2,before.state));A(vault.load(1).state.crown92.united);A(!vault.load(2).state.crown92.united);
const keep=raw.get(key);let blocked=true;
const v=G.vault({getItem:k=>raw.get(k),setItem:(k,val)=>{if(blocked&&k===key){const e=Error('full');e.name='QuotaExceededError';throw e}raw.set(k,val)},removeItem:k=>raw.delete(k)},()=>{});
A(!v.transaction(1,before.state));A.equal(raw.get(key),keep);A.equal(v.snapshots(1).length,2);proof.push('throne, pre, post, rollback, five dates, separate slot, quota');
for(const method of [0,4]){
 const a=sample(51,method,1200);
 if(method===0){A(N.dip(a,'biao',12));G.conquer(a,'허창','biao',0);N.sync(a);tick(a,11);G.direct(a,{key:'int'},()=>.45);A.equal(a.card,'fall')}
 else {A(N.appoint(a,14,'순유'));A(N.abdicate(a,false))}
 A(X.release(a));A(!X.release(a));A.equal(a.fid,'ronin');reload(a);
 const n=N.preview(a,1).n;a.city=n;a.location=G.cities[n].region;A(N.found(a,1,n));tick(a,40);reload(a);
 A.equal(a.final93.archives.length,1);A.equal(G.active(a).some(f=>f.id==='court93_0'),method===4);
 proof.push('new dynasty after '+method)
}
for(const reason of ['capital','health','delegated']){
 const a=sample(71,4,1500);A(N.dip(a,'biao',12));
 if(reason==='health')a.stats.hp=23;
 else{let col=G.send(a,'biao','완','허창',1000);A(col);if(reason==='delegated')A(D.delegate(a,'허창',col.uid))}
 const batch=a.run55=G.begin55(a,{task:'int',limit:9});G.step55(a,batch,()=>.34);
 if(reason!=='delegated')A(batch.stop&&batch.finished);else A(!batch.stop);proof.push([reason,batch.stop||'continue'])
}
fs.writeFileSync('evidence/safety93.json',JSON.stringify(proof));console.log('PASS',proof.length)
