(()=>{
const G=SG,D=G.Prov,K=G.Kin,T=G.ticks;
D.name=(s,n)=>n?K.name(s,n):'';
D.worker=(s,c,j)=>Object.keys(s.gov91?.staff||{}).find(n=>{const p=s.gov91.staff[n];return p.city===c&&p.job===j});
D.reserved=(s,n)=>s.gov91?.staff[n];
D.lock=(s,n)=>{const r=D.reserved(s,n);return !r?'':r.trip?'이동 중':r.force?'군단 지휘':r.job===15?'태수':r.job>=0?D.jobs[r.job][0]:'관청 대기'};
D.conflict=(s,n)=>s.unit.deputy===n||s.staff.includes(n)&&s.battle?.name===n||s.legion?.units.some(u=>u.lead===n)||s.kin8?.ties[n]?.job||s.kin8?.ties[n]?.hurt>T(s)||s.kin8?.spouseRole&&K.spouse(s)===n||Object.entries(s.kin8?.kids||{}).some(([a,k])=>k.tutor===n&&K.profile(s,a)?.age<18)||s.realm.npcPrison[n]||s.npcs[n]?.prisoner||s.npcs[n]?.hurtUntil>s.turn||s.realm.columns.some(x=>x.leader===n)||s.realm.posts[n]?.to;
D.suitable=(s,n)=>{
 const k=s.kin8;
 if(!n||n===k?.id||D.conflict(s,n))return false;
 if(G.people[n])return G.alive(s,n)&&G.npcAge(s,n)>=18&&G.house(s,n)===s.fid&&G.ruler(s)!==n;
 if(!k||!(k.kids[n]||k.elders[n]||k.opened[n]))return false;
 const p=K.profile(s,n);return p?.alive&&p.age>=18&&(!p.fid||p.fid===s.fid)
};
D.hireable=(s,c,n)=>!!(G.people[n]&&s.land[c]?.owner===s.fid&&!D.reserved(s,n)&&D.suitable(s,n)&&G.place(s,n)===c&&!G.busy(s,n));
D.candidates=(s,c)=>G.names.filter(n=>D.hireable(s,c,n));
D.guests=s=>{
 const k=s.kin8;if(!k)return [];
 return [...new Set([...K.list(s),...Object.keys(k.kids),...Object.keys(k.elders),...Object.keys(k.opened)])].filter(n=>{
  const p=K.profile(s,n);
  return p?.alive&&p.age>=18&&n!==k.id&&!D.reserved(s,n)&&!D.conflict(s,n)&&p.place===s.city&&(!p.fid||p.fid===s.fid)&&!p.lord&&(k.ties[n]?.swornIn||k.elders[n]||k.kids[n]||p.bond>=60&&p.trust>=40)
 })
};
D.score=(s,n,j)=>{
 if(!n)return 0;
 const stats=(D.jobs[j]?.[1]||'cmd pol').split(' ');
 return Math.floor(stats.reduce((v,x)=>v+K.effective(s,n,G.K.indexOf(x)),0)/stats.length)
};
D.register=(s,c,n)=>{
 if(!D.power(s,c,2)||!s.gov91.post.powers.nominate||s.city!==c||!D.guests(s).includes(n))return false;
 const k=s.kin8,p=K.profile(s,n);
 if(Math.max(...G.K.map(x=>p[x]))<40||G.people[n]&&G.house(s,n)&&!D.hireable(s,c,n))return false;
 if(G.people[n]){
  G.patch(s,n).fid=s.fid;
  s.realm.posts[n]={city:c,fid:s.fid,job:'관청 근무'}
 }
 if(k.kids[n]){k.kids[n].career='공식 장수';k.kids[n].fid=s.fid}
 const t=K.tie(s,n);t.record91??={merit:0,fame:0,trust:40,practice:0};t.record91.fid=s.fid;
 s.gov91.staff[n]={city:c,job:-1,fid:s.fid,official:true,since:T(s)};
 D.report(s,k.kids[n]||k.elders[n]||t.swornIn?6:3,c+' 공식 등용 · '+p.name,c);return true
};
D.assignable=(s,c,n)=>{
 const a=D.reserved(s,n);
 if(G.Crown?.is(s)&&(Object.values(s.crown92.posts).includes(n)||s.crown92.envoy?.n===n))return false;
 return !!(a?a.fid===s.fid&&a.city===c&&!a.trip&&!a.force&&D.suitable(s,n):D.hireable(s,c,n))
};
D.pool=(s,c)=>[...new Set([...Object.keys(s.gov91.staff),...D.candidates(s,c)])].filter(n=>D.assignable(s,c,n));
D.unpost=(s,n,force=false)=>{
 const d=s.gov91,a=d?.staff[n];if(!a||!force&&(G.Crown?.is(s)&&(Object.values(s.crown92.posts).includes(n)||s.crown92.envoy?.n===n)||a.force||a.trip||!D.power(s,a.city)))return false;
 if(a.job===15)s.land[a.city].governor=null;
 if(G.people[n]&&s.realm.posts[n]?.fid===s.fid)s.realm.posts[n].job='관청 근무';
 delete d.staff[n];return true
};
D.assign=(s,c,n,j)=>{
 if(!D.power(s,c)||s.gov91.post.level===1&&![0,1,2].includes(j)||!D.assignable(s,c,n)||!Number.isInteger(j)||j<0||j>15)return false;
 const d=s.gov91,old=d.staff[n];
 if(j===15&&(!d.post.powers.govern||D.score(s,n,14)<65||(G.people[n]?G.person(s,n).loyalty:(s.kin8.ties[n]?.swornIn?s.kin8.ties[n].loyal:70))<50))return false;
 const prev=D.worker(s,c,j);
 if(prev===n||old?.job===15&&j!==15)return false;
 if(prev)d.staff[prev].job=-1;
 if(s.land[c].governor===n||j===15){s.land[c].governor=null;delete s.land[c].nomination91}
 d.staff[n]={...old,city:c,fid:s.fid,job:j,since:T(s)};
 if(G.people[n]&&s.realm.posts[n])Object.assign(s.realm.posts[n],{city:c,job:D.lock(s,n)});
 D.report(s,3,c+' '+D.lock(s,n)+' · '+D.name(s,n),c);return true
};
D.suggest=(s,c)=>{
 const a=s.gov91.cities[c],pool=D.pool(s,c).filter(n=>(D.reserved(s,n)?.job??-1)<0);
 const pref=[0,1,2,5,6,4,7,10],out=[];
 for(const i of new Set([...D.priorities[a.policy].map(x=>pref[x]),14,3,8,12,9,...D.jobs.keys()])){
  if(!pool.length)break;
  if(s.gov91.post.level===1&&i>2)continue;
  if(D.worker(s,c,i))continue;
  const score=n=>D.score(s,n,i)+(/용맹|과감/.test(K.profile(s,n).personality)&&[5,6,8,13].includes(i)?6:0)+(s.staff.includes(n)?2:0);
  pool.sort((x,y)=>score(y)-score(x));out.push([pool.shift(),i])
 }
 return out
};
D.apply=(s,c,plan)=>{
 if(!D.power(s,c)||!plan.length||JSON.stringify(plan)!==JSON.stringify(D.suggest(s,c)))return false;
 return plan.every(([n,i])=>D.assign(s,c,n,i))
};
D.credit=(s,n,x=2,merit=1)=>{
 if(!n)return;
 const entry=s.gov91.staff[n];if(!entry)return;
 entry.merit=(entry.merit||0)+merit;
 if(G.people[n]){
  const p=G.patch(s,n);p.merit=(p.merit||0)+merit;G.npcTrain(s,n,G.K[x],12+merit)
 }else K.train(s,n,x,15+merit);
 const t=s.kin8?.ties[n];if(t){
  const r=t.record91??={fid:s.fid,merit:0,fame:0,trust:40,practice:0};
  r.merit+=merit;r.practice++;r.fame+=merit>=5?2:0;r.trust=G.clamp(r.trust+1);
  if(t.swornIn)t.merit+=merit
 }
};
D.cleanStaff=s=>{
 const d=s.gov91;
 for(const [n,v] of Object.entries(d.staff)){
  if(!D.suitable(s,n)||v.fid!==s.fid||!D.domain(s).includes(v.city)){
   const f=d.forces.find(a=>a.id===v.force);if(f){f.crew=f.crew.filter(x=>x!==n);if(!f.crew.length)D.disband(s,f)}
   D.unpost(s,n,true)
  }
 }
};
})();
