const api=require('../v92/base.cjs'),{G,A,D,K,N,sample,base,marry,tick}=api,X=G.Final;
// Generate late-game fixtures. Do not use these to measure natural progression.
function almost(i=0,child=false){
 const m=child||i%4===3?4:0;
 const s=base(99100+i*773,m,2200);let kid;
 if(child){
  marry(s);K.establish(s,'하늘',2);K.birth(s,1);s.kin8.baby=true;kid=K.welcome(s,'새봄');s.turn=216;s.kin8.kids[kid].values=[76,78,94,76,88];A(D.register(s,'허창',kid))
 }
 A(N.found(s,m,'허창'));
 const c=s.crown92,other=child?'liu':'biao';
 for(const f of G.active(s))if(![N.id,other].includes(f.id))s.lost.push(f.id);
 for(const n of G.towns){
  let b=s.land[n];b.owner=n==='완'?other:N.id;b.garrison=n==='완'?150:350;b.governor=null;b.order=b.heart=85
 }
 s.nations[N.id].total=112000;s.nations[N.id].cash=6000;s.nations[other].total=2400;
 Object.assign(c.deals[other],{war:false,ally:false,score:80});c.prestige=91;
 G.refreshWorld(s);N.sync(s);
 if(kid)A(N.appoint(s,14,kid));
 if(i%4===2)X.record(s,'capture','선행 전투 조건',1);
 A(G.validate(s));return s
}
function finish(i,child=false){
 const s=almost(i,child),c=s.crown92,foe=child?'liu':'biao',v=c.deals[foe];
 A(!X.unify(s));v.ally=true;A(!X.unify(s));v.ally=false;
 if(X.royal(s).slice(0,5).every(x=>x[0])){A(X.petition(s));A(X.king(s,'중원왕'));A(!X.king(s,'두번째'))}
 if(i%4===0){
  A(N.dip(s,foe,12));A(N.command(s,s.gov91.forces[0].id,7,'완'));A(!X.unify(s));
  for(let step=0;step<7&&!c.battles.length;step++)tick(s);
  A(c.battles[0]?.capture,JSON.stringify(c.battles[0]));
 }else{
  A(N.dip(s,foe,14));A(!X.unify(s));const rand=D.rand;D.rand=()=>0;
  try{for(let k=0;k<12&&c.envoy;k++)tick(s)}finally{D.rand=rand}
 }
 A(!X.progress(s).why.length,JSON.stringify(X.progress(s).why));A(X.unify(s));A(!X.unify(s));A(G.validate(s));return s
}
function multi(i,run=true){
 const s=sample(57+i*444,4,2600),c=s.crown92,d=s.gov91;
 A(D.form(s,'허창',0,1800,['조인']));
 A(N.dip(s,'biao',12));A(N.dip(s,'mo',12));
 const a=c.deals.jue;a.ally=true;a.score=75;s.realm.pacts['biao/jue']=-4;
 A(X.planFront(s,d.forces[0].id,'서방 전선',['완'],'공격',true));
 A(X.planFront(s,d.forces[1].id,'동방 전선',['진류'],'균형',true));
 if(run)tick(s);
 return s
}
module.exports={...api,X,almost,finish,multi};
