const {G,A,make,join,D,N,reload}=require('../v93/setup.cjs'),fs=require('fs');
function prepared(){
 const s=make();A.equal(s.pace,'hero');
 for(const k of G.K)s.stats[k]=85;
 Object.assign(s.stats,{merit:350,fame:80,gold:500});
 s.favor=90;s.wonWars=3;G.H.init(s).deeds.fill(6);G.H.review(s);return s
}
const s=prepared(),available=G.H.applications(s).map(p=>p.id);
A(available.includes(0));A(!G.H.assign(s,0,()=>.27,true).error);A(G.H.post(s));
const t=prepared(),types=G.L.types.filter(v=>G.L.open(t,v)).map(v=>v.id);A(types.length);
A(G.L.make(t,{name:'백호',model:'검',color:1,key:'str',power:'격파',desc:'칼끝의 노을'}));
A(G.trade(t,'wear',G.L.signature));reload(t);
const q=prepared();join(q);A(D.appoint(q,2,'허창'));A(D.appoint(q,3,'허창'));
N.consult(q,4);N.consult(q,3);A(N.found(q,3,'허창'));A(N.is(reload(q)));
const proof={maxStat:85,rank:4,merit:350,fame:80,gold:500,favor:90,won:3,available,appointed:0,types,craft:true,join:true,governor:true,region:true,founded:true};
fs.writeFileSync('evidence/access101.json',JSON.stringify(proof));console.log(proof)
