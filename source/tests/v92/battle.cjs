const {G,K,A,base,N,D,tick}=require('./base.cjs'),fs=require('fs');
const rows=[];
for(let i=0;i<2048;i++){
 const g=i%8,att=(i>>3)%2,seed=(Math.imul(i>>4,2654435761)+915)>>>0;
 let s=base(seed,4),n=g===5?'하후돈':'p0',d=s.gov91;
 if(![4,5].includes(g))s.kin8.ties.p0.study=[0,1,2,3,4].map((_,j)=>Math.max(0,(g?95:55)-K.people.p0.values[j]));
 if(g===3){
  D.unpost(s,n,true);G.receive7(s,'천명신궁');A(K.gear(s,'give',s.armory8.list.find(x=>x.name==='천명신궁').id,n,true));A(D.register(s,'허창',n))
 }
 A(D.form(s,'허창',att?3:1,g===7?850:2400,[n]));
 if(g===6)A(D.form(s,'허창',3,1200,['조인']));
 if(g===2)for(const u of d.forces[0].units)Object.assign(u,{drill:95,morale:95,xp:810});
 A(N.found(s,4,'허창'));d=s.gov91;
 const f=d.forces[0];A(N.dip(s,'biao',12));
 const b=s.land[att?'완':'허창'],nat=s.nations[b.owner];
 const defenders=att?1000+(i>>4)%6*460:300;
 nat.total+=defenders-b.garrison;b.garrison=defenders;
 for(const a of ['양양','관도','허도북영','백마'])s.land[a].garrison=800;
 const style=['균형','공격','방어','생존'][(i>>4)%4];
 if(att)A(N.command(s,f.id,7,'완',{wing:d.forces[1]?.id,style,limit:40}));
 else{const col=G.send(s,'biao','완','허창',3000+(i>>4)%6*620);A(col);A(D.delegate(s,'허창',col.uid))}
 for(let k=0;k<9&&!d.last92;k++)tick(s);
 A(d.last92);A.equal(d.last92.att,!!att);A(D.valid(s)&&N.valid(s));A(G.ledger(s,s.fid).reserve>=0);
 rows.push({g,i,seed,style,...d.last92});
 if(i%256===255||i===15){console.log(i);fs.writeFileSync('evidence/combat92.json',JSON.stringify(rows))}
}
