const {G,X,N,D,finish,reload,almost,multi,A,tick,db}=require('./setup.cjs'),fs=require('fs');
const end=[],front=[];
for(let i=0;i<100;i++){
 const child=i%8===7,s=finish(i,child),c=s.crown92;
 const t=reload(s);tick(t,6);A(G.validate(t));A(!X.unify(t));
 if(child){
  const before=[t.nations[N.id].cash,t.nations[N.id].total,G.ticks(t)];
  A(N.abdicate(t,true,()=>true));A.deepEqual([t.nations[N.id].cash,t.nations[N.id].total,G.ticks(t)],before);reload(t)
 }
 end.push([i,c.united.method,c.united.main,c.king?.title,child]);
 const b=multi(i),v=b.gov91.forces[0],uid=v.column,ally='jue';
 A.equal(b.realm.columns.length,2);A(X.call(b,uid,ally));A(!X.call(b,uid,ally));const initial=b.front93.allies[0].size;
 const u=reload(b);if(i%4===0)A(N.dip(u,ally,8));
 if(i%6===1)u.crown92.deals.biao.war=false;
 for(let j=0;j<16;j++){
  tick(u);
  for(const x of [N.id,ally])A(G.ledger(u,x).reserve>=0,[i,j,x]);
  A(X.valid(u)&&D.valid(u)&&N.valid(u),[i,j])
 }
 A(!u.front93.allies.length);A(G.validate(u),[i,u.card]);reload(u);
 front.push([i,initial,u.front93.log,u.crown92.battles.map(a=>a.capture)]);
 if(i%10===9){fs.writeFileSync('evidence/end93.json',JSON.stringify(end));fs.writeFileSync('evidence/front93.json',JSON.stringify(front));console.log(i+1)}
}
