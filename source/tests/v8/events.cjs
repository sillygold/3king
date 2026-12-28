const {G,K,A,make,meet,join,marry,reload}=require('./setup.cjs');
A.equal(new Set(Object.values(K.people).map(x=>x.name)).size,60);A.equal(new Set(K.scenes.map(a=>a.title)).size,120);A.equal(new Set(K.arcs.map(a=>a.title)).size,20);
for(const [n,a] of Object.entries(K.people)){
 A(a.first>=a.birth+18&&G.towns.includes(a.city)&&!G.people[a.name]);
 const s=make();s.start=a.first-1;meet(s,n);A(!K.local(s,n));s.start++;A(K.local(s,n))
}
function child(s,age){
 const k=s.kin8;marry(s);K.birth(s,1);k.baby=true;const id=K.welcome(s,'서현');k.kids[id].talent='시대의 천재';s.turn+=age*12;return id
}
function fixture(g,arc=false){
 const s=make(),k=s.kin8;let n='p0';K.establish(s,'정씨',0);k.glory=55;
 if(!arc){
  if([1,2,8].includes(g))join(s);
  if(g===5){marry(s);n='p5'}else if(g===6)n=child(s,8);else if(![1,2,8].includes(g))meet(s);
 }else{
  if([0,2,3,4,7,8,9,19].includes(g))join(s);else meet(s);
  if(g===2)k.ties[n].rescued=true;
  if(g===4){join(s,'p14');join(s,'p28')}
  if(g===5)A(K.swear(s,n));
  if(g===6||g===16){n='조운';s.city=G.place(s,n);s.location=G.cities[s.city].region;G.bond(s,n,90,80)}
  if(g===8)s.stats.hp=44;
  if(g===9)k.ties[n].loyal=30;
  if([11,12,13].includes(g)){marry(s);n='p5';k.returned=8}
  if([14,15,18].includes(g))n=child(s,g===14?0:g===15?8:19);
 }
 return {s,n}
}
const counts=[0,0,0,0,0,0,0,0,0];
for(const e of K.scenes){
 counts[e.group]++;
 for(let i=0;i<2;i++){
  const {s,n}=fixture(e.group);A(K.eligible(s,n,e.group),e.title);const q=K.queue(s,'episode',n,e.id);const b=reload(s);
  A(K.pending(b));b.kin8.event.city='건업';A(!K.pending(b));b.kin8.event.city=s.city;
  A.equal(K.pending(b).urgent,false);
  const c=K.answer(b,q.token,i);A(c,e.title);A(!K.answer(b,q.token,i));A.equal(b.kin8.seen[e.id],i+1);
  G.complete(b,c,()=>.32);reload(b)
 }
}
A.deepEqual(counts,[20,15,10,15,15,10,15,10,10]);
for(const a of K.arcs)for(let route=0;route<2;route++){
 let {s,n}=fixture(a.id,true);
 for(let j=0;j<3;j++){
  A(K.canArc(s,n,a.id),a.title+' '+j);
  K.queue(s,'arc',n,a.id);
  s=reload(s);const q=K.pending(s);A(q);const critical=j>0||!!G.people[n]||[2,6,7,8,9,12,16,18,19].includes(a.id);
  A.equal(q.urgent,critical);
  if(critical)A(G.H.stop(s,true));else{
   A(!G.H.stop(s,true));s.stop55='personal';A(G.H.stop(s,true));s.stop55='key';A.equal(K.pending(s).token,q.token)
  }
  const c=K.answer(s,q.token,route);A(c);A(!K.answer(s,q.token,route));A.equal(s.kin8.arcs[a.id].step,j+1)
 }
 A.equal(s.kin8.arcs[a.id].done,a.ends[route][0]);if(a.id===19)A.equal(s.kin8.future.plan,!route);reload(s)
}
for(let choice=0;choice<5;choice++){
 const s=make();meet(s);const q=K.queue(s,'visit','p0');A(K.pending(s).urgent);A(K.answer(s,q.token,choice));A(!K.answer(s,q.token,choice));A.equal(K.list(s).length,+!choice);if(choice>=3)A(K.refusal(s,'p0'));reload(s)
}
console.log('PASS 60 adult debut gates, 120 independent × 2 options, 20 arcs × 2 paths × 3 stages, 5 visitor actions')

{
 const s=make();join(s);
 for(const [n,p] of Object.entries(K.people)){
  if(p.first>194||n==='p0')continue;
  meet(s,n);const q=K.queue(s,'visit',n);A.equal(K.pending(s).urgent,p.tier>=3);
  A.equal(!!G.H.stop(s,true),p.tier>=3);A.equal(K.pending(reload(s)).token,q.token)
 }
}
