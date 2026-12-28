const api=require('../v8/setup.cjs'),{G,K,A,make,join}=api,D=G.Prov,N=G.Crown;
function base(seed=17,m=0,size=0){
 const s=make(seed);s.realm.seed=seed>>>0;s.stats.merit=530;s.wonWars=5;s.favor=96;
 if([1,5].includes(m)){G.transfer(s,'ronin',[]);s.city='건녕';s.location=G.cities[s.city].region;s.stats.fame=80;s.unit.size=0;G.L.sync(s);if(m===5)s.former92={id:'dong',year:192}}
 else A(D.appoint(s,m===2?2:3,'허창'));
 join(s);if(![1,5].includes(m)){A(D.register(s,s.city,'p0'));if(size)A(D.form(s,s.city,3,size,['p0']))}
 N.consult(s,4);N.consult(s,3);return s
}
function sample(seed=17,m=0,size=0){let s=base(seed,m,size);let a=N.preview(s,m);A(N.found(s,m,a.n),JSON.stringify(a.why)+' method '+m);return s}
function tick(s,n=1){while(n--){s.phase=(s.phase+1)%3;if(!s.phase)s.turn++;G.tickRealm(s,{notes:[]})}}
module.exports={...api,D,N,base,sample,tick}
