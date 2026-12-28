'use strict';
const fs=require('fs'),{G,A,N,K,D,base,sample,reload,tick,marry,db}=require('./base.cjs');
const out={routes:[],offices:[],foreign:[],events:[],heirs:[]};
const V=require('../hero/engine.cjs')(__dirname+'/../fixtures/v091.html');
{
 const s=V.create({kind:'direct',era:194,id:'cao'},()=>.32);
 Object.assign(s,{age:21,rank:4,card:'quiet',favor:97,showCard:false,wonWars:4});
 Object.assign(s.stats,{cmd:91,fame:75,merit:510,gold:230});s.unit.size=800;V.L.sync(s);V.Kin.init(s);V.Kin.inventory(s);V.receive7(s,'철검');V.receive7(s,'철검');V.trade(s,'wear','철검');
 V.Kin.bond(s,'p0',95,90);V.Kin.tie(s,'p0').travel=240;A(V.Kin.join(s,'p0'));A(V.Prov.appoint(s,3,'허창'));A(V.Prov.register(s,'허창','p0'));A(V.Prov.form(s,'허창',3,901,['p0']));
 const {raw,vault}=db(),prior=V.vault({getItem:k=>raw.get(k)||null,setItem:(k,v)=>raw.set(k,v)});A(prior.save(1,s));
 const a=vault.load(1).state;
 for(const key of ['stats','xp','unit','legion','budget','kin8','hero60','armory8','equip','pack','realm','land','gov91'])A.equal(JSON.stringify(a[key]),JSON.stringify(s[key]),key);
 const data=JSON.stringify(a);
 const error=G.vault({getItem:k=>raw.get(k),setItem(){throw Error('full')}},()=>{});
 A(!N.found(a,3,'허창',{},v=>error.transaction(1,v)));A.equal(JSON.stringify(a),data);A.equal(error.raw(1),vault.raw(1));
 A(N.found(a,3,'허창',{},v=>vault.transaction(1,v)));A.equal(vault.load(1).state.crown92.name,'한울');A.equal(a.pack.철검,2);out.migration='PASS'
}
for(let m=0;m<6;m++){
 const s=base(998,m,[1,5].includes(m)?0:900);
 const capital=N.preview(s,m).n;
 const invalid=structuredClone(s);invalid.captive=true;A(!N.found(invalid,m,capital));invalid.captive=null;invalid.stats.gold=0;A(!N.found(invalid,m,capital));
 const prior=JSON.stringify(s),a=N.preview(s,m,capital);A.equal(JSON.stringify(s),prior);
 const sum=k=>Object.values(s.nations).reduce((total,b)=>total+b[k],0);
 const total=sum('total'),cash=sum('cash')+s.budget+s.stats.gold,grain=sum('grain'),items=JSON.stringify(s.armory8);
 A(!N.found(s,m,capital,{name:'<x>'}));A.equal(JSON.stringify(s),prior);
 A(N.found(s,m,capital));A(!N.found(s,m,capital));A(N.is(s));A.equal(total,sum('total'));A.equal(cash,sum('cash')+s.budget+s.stats.gold);A.equal(grain,sum('grain'));A.equal(JSON.stringify(s.armory8),items);
 A(s.crown92.founders.includes('p0'));A.equal(s.nations[N.id].total,a.shift);A(a.towns.every(n=>s.land[n].owner===N.id));
 const copy=reload(s);A.deepEqual(copy.crown92,s.crown92);A.deepEqual(copy.gov91,JSON.parse(JSON.stringify(s.gov91)));
 out.routes.push({m,towns:a.towns,shift:a.shift,joined:a.join.length,ledger:G.ledger(s,N.id),reaction:a.relation})
}
for(let i=0;i<15;i++){
 const s=sample(9,4),x=N.pool(s,i).find(n=>N.appoint(s,i,n));A(x,N.offices[i]);A(!N.appoint(s,i,x));A(!N.appoint(s,i===1?0:1,x));tick(s,1);reload(s);out.offices.push([N.offices[i],x])
}
for(let i=0;i<15;i++){
 const s=sample(71,4),x='biao',v=s.crown92.deals[x],a=s.nations[N.id],b=s.nations[x];
 A(N.appoint(s,8,'순유'));if([5,8].includes(i))v.ally=true;if([10,13].includes(i))v.war=true;
 if(i===11){s.realm.npcPrison.조인={id:x,city:'완',due:7};s.realm.npcPrison.채모={id:N.id,city:'허창',due:7};A.equal(G.house(s,'채모'),x)}
 if(i===14)v.score=90;
 let opts=N.terms(s,x,i);A(opts,'terms '+i);
 for(const ok of opts.odds===100?[true]:[false,true]){
  let z=structuredClone(s);A(N.dip(z,x,i,9));
  if(opts.odds<100){A(!N.dip(z,x,i));A(!D.assign(z,'허창','순유',1));z=reload(z);z.phase=opts.span%3;z.turn=opts.span/3|0;
   const old=D.rand;D.rand=()=>ok?0:.999999;try{N.foreign(z)}finally{D.rand=old}
   A(z.crown92.history.some(h=>h.msg.includes(ok?'성립':'결렬')),i+' '+ok);
   z.turn=z.crown92.envoy.eta/3|0;z.phase=z.crown92.envoy.eta%3;N.foreign(z);A(!z.crown92.envoy)
  }
  if(ok&&i===7)A(!N.dip(z,x,12));
  if(ok&&i===11)A(!z.realm.npcPrison.채모&&!z.realm.npcPrison.조인);
  if(ok&&[9,10].includes(i)){A(!N.dip(z,x,12));z.turn+=4;N.foreign(z);A(N.dip(z,x,12))}
  if(ok&&i>=13)A(!G.exists(z,x));
  A.equal(G.stance(z,x,N.id),G.stance(z,N.id,x));reload(z);
  out.foreign.push({i,ok,odds:opts.odds})
 }
}
{
 const s=sample(42,4,1000);A(N.appoint(s,14,'순유'));let old=s.nations[N.id].total;
 A(N.abdicate(s,false));A.equal(G.ruler(s),'순유');A.equal(s.crown92.garrison.length,1);A.equal(s.nations[N.id].total,old);reload(s);out.heirs.push('NPC')
}
{
 const s=base(42,4,1000);marry(s);K.establish(s,'하늘',2);K.birth(s,1);s.kin8.baby=true;
 const n=K.welcome(s,'새봄');A(!D.register(s,'허창',n));s.turn=216;s.kin8.kids[n].values=[76,78,94,76,88];A(D.register(s,'허창',n));A(N.found(s,4,'허창'));A(N.appoint(s,14,n));
 A(N.abdicate(s,true));A.equal(s.kin8.id,n);A(N.is(s));A.equal(s.gov91.forces.length,1);reload(s);out.heirs.push('child')
}
{
 const s=sample(22,4);const a=s.crown92;let t=s.nations[N.id],prior=s.stats.gold;A(!N.balance(s,'완',1));A(N.balance(s,'허창',35));A(N.balance(s,'허창',-35));A.equal(s.stats.gold,prior);
 for(let i=0;i<12;i++){s.turn++;A(N.plan(s,i%8,a.budget,[i],a.auto));N.month(s);A(a.active.includes(i));let cash=t.cash;N.month(s);A.equal(cash,t.cash)}reload(s);
 const n=N.recruits(s)[0];A(n);A(N.hire(s,n));A(!N.hire(s,n));reload(s);out.court='PASS';
}
A.equal(N.scenes.length,120);A.equal(new Set(N.scenes.map(e=>e.title)).size,120);A.equal(N.arcs.length,20);
const early=base(17,0);marry(early);K.link(early.kin8,'p0');
const late=sample(17,4,1800);marry(late);late.land.허창.wall=50;late.crown92.deals.biao.ally=true;late.crown92.deals.liu.war=true;late.crown92.prestige=90;late.crown92.battles=[{win:true}];late.gov91.forces[0].units[0].xp=700;A(N.appoint(late,0,'순유'));A(N.appoint(late,14,'전주'));
for(const e of [...N.scenes,...N.arcs])for(const branch of [0,1]){
 let s=structuredClone((e.mid?N.arcs.indexOf(e)<2:!e.group)?early:late);
 if(e.id==='crown/10')s.crown92.old='biao';
 if(e.id==='crown/15')s=sample(17,0);
 for(let j=0;j<(e.mid?3:1);j++){
  A(N.choose(s,e.id,branch,j),e.id+' '+j);A(!N.choose(s,e.id,branch,j));s=reload(s);s.turn++;
 }
 A(!N.choose(s,e.id,branch));out.events.push([e.id,branch,s.tales92.paths[e.id]])
}
fs.writeFileSync('evidence/check92.json',JSON.stringify(out));console.log('PASS',out.routes.length,out.offices.length,out.foreign.length,out.events.length)
