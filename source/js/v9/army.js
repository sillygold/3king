(()=>{
const G=SG,D=G.Prov,K=G.Kin,T=G.ticks,C=G.cities;
const sum=(f,k)=>f.units.reduce((a,u)=>a+u[k],0);
D.size=f=>sum(f,'size');
D.food=f=>sum(f,'rice');
D.wounds=f=>sum(f,'hurt');
D.committed=(s,id)=>{
 const d=s.gov91;if(!d)return 0;
 return (id==="realm92"&&s.crown92?.garrison?s.crown92.garrison.reduce((v,f)=>v+D.size(f)+D.wounds(f),0):0)+d.forces.reduce((v,f)=>v+(f.fid===id?(f.column?0:D.size(f))+D.wounds(f):0),0)+d.transit.reduce((v,t)=>v+(t.fid===id?t.size:0),0)
};
D.split=(size,i)=>Math.floor(size/2)+(i?0:size%2);
D.ready=(s,n)=>D.pool(s,n).filter(x=>(s.gov91.staff[x]?.job??-1)===-1);
D.form=(s,n,kind,count,crew)=>{
 if(!D.power(s,n,2)||!s.gov91.post.powers.corps||!D.kinds[kind]||!Number.isInteger(kind)||kind===4&&!D.river(n))return false;
 const d=s.gov91,b=s.land[n],a=d.cities[n],rice=Math.ceil(count/8);
 if(!Number.isSafeInteger(count)||count<120||count>Math.min(5000,b.garrison-100)||b.rice<rice||!crew.length||crew.length>3||new Set(crew).size!==crew.length||crew.some(x=>!D.ready(s,n).includes(x))||d.forces.length>=12)return false;
 const id=++d.seq,f={id,name:n+' '+D.kinds[kind]+' '+id,fid:s.fid,home:n,city:n,kind,crew:[...crew],task:0,units:[0,1].map(i=>({
  id:id+'-'+i,lead:crew[i]||crew[0],size:D.split(count,i),rice:D.split(rice,i),drill:a.drill,morale:70,hurt:0,xp:0,merit:0
 }))};
 b.garrison-=count;b.rice-=rice;d.forces.push(f);
 for(const x of crew){
  d.staff[x]={...d.staff[x],city:n,fid:s.fid,job:-1,force:id,since:T(s)};
  if(s.realm.posts[x])s.realm.posts[x].city=n;
  if(b.governor===x)b.governor=null
 }
 D.report(s,1,f.name+' 편성 · '+count+'명 · 군량 '+rice,n);return true
};
D.disband=(s,f)=>{
 const d=s.gov91;if(!f||!d.forces.includes(f))return false;
 const town=[f.city,f.home,...G.empire(s,f.fid)].find(n=>s.land[n].owner===f.fid);
 if(town){s.land[town].garrison+=(f.column?0:D.size(f))+D.wounds(f);s.land[town].rice+=D.food(f)}
 for(const n of f.crew)if(d.staff[n])delete d.staff[n].force;
 d.forces=d.forces.filter(v=>v!==f);return true
};
D.cancel=(s,col)=>{
 const f=s.gov91?.forces.find(a=>a.column===col.uid);
 G.Crown?.release(s,col);if(f)D.disband(s,f)
};
D.release=(s,cities)=>{
 const d=s.gov91;
 for(const f of [...d.forces])if(cities.includes(f.city)||cities.includes(f.home))D.disband(s,f);
 for(const [n,a] of Object.entries(d.staff))if(cities.includes(a.city))D.unpost(s,n,true);
 for(const c of cities)if(d.cities[c]){d.cities[c].works=null;d.cities[c].guest=null}
 for(const t of d.transit)if(cities.includes(t.from)||cities.includes(t.to))t.recall=true
};
D.evacuate=(s,c)=>{
 const d=s.gov91;if(!d.post.towns.includes(c))return;
 D.release(s,[c]);delete d.cities[c];D.report(s,0,c+' 함락 · 지휘권 반환',c,true)
};
D.ship=(s,from,to,size,rice,money,officer='',force=0)=>{
 const d=s.gov91,a=s.land[from];
 if(!D.power(s,from,3)||!D.power(s,to,3)||!d.post.powers.ship||!C[from].links.includes(to)||![size,rice,money].every(x=>Number.isSafeInteger(x)&&x>=0)||size>a.garrison||rice>a.rice||money>a.money||!size&&!rice&&!money&&!officer&&!force)return false;
 const f=force&&d.forces.find(x=>x.id===force);
 if(officer&&(!D.ready(s,from).includes(officer)||force)||force&&(!f||f.city!==from||f.column||f.trip||f.due||size||rice||money))return false;
 const id=++d.seq,t={id,fid:s.fid,from,to,size,rice,money,officer,force,eta:T(s)+(C[to].terrain==='산지'?3:2)};
 a.garrison-=size;a.rice-=rice;a.money-=money;
 if(officer){
  d.staff[officer]={...d.staff[officer],fid:s.fid,city:from,job:-1,trip:id};
  if(a.governor===officer)a.governor=null
 }
 if(f){f.trip=id;for(const n of f.crew)d.staff[n].trip=id}
 d.transit.push(t);D.report(s,1,from+' → '+to+' 지원 출발 · '+(size||D.size(f||{units:[]}))+'명 · 군량 '+rice+' · '+money+'냥',from);return true
};
D.arrive=s=>{
 const d=s.gov91;
 for(const t of [...d.transit]){
  if(T(s)<t.eta)continue;
  if(!t.checked&&!t.recall){
   t.checked=true;
   if(D.rand(s)*100<Math.max(0,G.roadRisk(s,t.to)-D.work(s,t.from,9)*.3-(d.cities[t.from]?.levels[9]||0)*4)){
    t.eta++;D.report(s,1,t.to+' 수송대 · 우회로 10일 지연',t.from);continue
   }
  }
  const dest=[...(!t.recall?[t.to]:[]),t.from,...G.empire(s,t.fid)].find(c=>s.land[c].owner===t.fid);
  if(dest){const a=s.land[dest];a.garrison+=t.size;a.rice+=t.rice;a.money+=t.money}
  const f=d.forces.find(x=>x.id===t.force);
  if(f){delete f.trip;if(dest)f.city=dest}
  for(const x of f?.crew||[t.officer]){
   const r=d.staff[x];if(!r||r.trip!==t.id)continue;
   delete r.trip;
   if(!dest||!D.domain(s).includes(dest))D.unpost(s,x,true);
   else{r.city=dest;if(G.people[x]&&s.realm.posts[x])s.realm.posts[x].city=dest}
  }
  d.transit=d.transit.filter(a=>a!==t);
  if(dest===t.to&&D.domain(s).includes(dest))s.favor=G.clamp(s.favor+1);
  D.report(s,1,(dest||'전선 해산')+' · '+(dest===t.to?'지원 도착':'지원 회항')+' · '+t.size+'명 · 군량 '+t.rice+' · '+t.money+'냥',dest||'')
 }
 for(const f of [...d.forces]){
  if(f.paired&&!s.realm.columns.some(x=>x.uid===f.paired)){delete f.paired;delete f.due;f.task=0}
  if(f.column&&!s.realm.columns.some(x=>x.uid===f.column)){D.disband(s,f);continue}
  if(f.column||f.trip)continue;
  const a=d.cities[f.city];if(!a)continue;
  for(const u of f.units){
   if(!f.crew.includes(u.lead))u.lead=f.crew[0];
   if(u.hurt&&T(s)>=u.due){u.size+=u.hurt;u.hurt=0}
   if(T(s)%3===0){
    const cost=Math.ceil(u.size/190),stock=s.land[f.city],give=Math.min(Math.max(0,cost-u.rice),stock.rice);
    stock.rice-=give;u.rice+=give;u.morale=G.clamp(u.morale+(u.rice>=cost?1:-6));u.rice=Math.max(0,u.rice-cost)
   }
  }
  if(f.due&&T(s)>=f.due){
   if(f.task===1){s.realm.recon53=f.target;s.realm.intel=T(s)+9;D.report(s,1,f.name+' 정찰 · '+f.target+' 주둔 '+s.land[f.target].garrison,f.city)}
   if(f.task===2){const b=s.land[f.city];b.wall=G.clamp(b.wall+5);D.report(s,1,f.name+' 방어선 완성 · 성벽 '+b.wall,f.city)}
   D.credit(s,f.crew[0],f.task===1?1:2,3);delete f.due;f.task=0
  }
 }
};
D.quality=(s,f)=>{
 const l=s.gov91.cities[f.city].levels,n=f.crew[0],k=s.kin8?.ties[n];
 return (G.Crown?.details(s,f).bonus||0)+(G.Crown?.is(s)?G.Crown.military(s,f):0)+.56+D.score(s,n,8)/300+f.units.reduce((q,u)=>q+(u.morale+u.drill+G.L.grade(u)*10)/950,0)+
  (f.crew[1]?D.score(s,f.crew[1],13)/1300:0)+(f.crew[2]?D.score(s,f.crew[2],12)/1100:0)+
  (l[6]+(f.kind===2?l[4]+(D.specialty(f.city)==='기병'?3:0):f.kind===4?l[14]:l[5]))*.012+Math.min(.08,(k?.skills?.length||0)*.02)
};
D.order=(s,id,task,to)=>{
 const f=s.gov91?.forces.find(x=>x.id===id);
 if(!f||!D.power(s,f.city,2)||!s.gov91.post.powers.corps||f.column||f.trip||f.due||!Number.isInteger(task)||!D.actions[task])return false;
 const n=f.city,d=s.gov91,b=s.land[n],cost=Math.ceil(D.size(f)/55);
 if(task===0)return D.disband(s,f);
 if(task!==2&&!C[n].links.includes(to)||D.food(f)<cost)return false;
 if(task===3){
  const target=s.land[to].owner;
  if(!d.post.powers.attack||!target||target===s.fid||G.stance(s,s.fid,target)>=0||G.truce54(s,s.fid,target)||G.atWar(s,to)||s.realm.columns.some(x=>x.to===to)||D.wounds(f)||D.size(f)<120)return false;
  // Hand off the same soldiers to the world's march ledger. No private reserve or second levy.
  const q=s.realm,col={uid:++q.serial,fid:s.fid,target,from:n,to,leader:null,initial:D.size(f),size:D.size(f),food:cost,eta:T(s)+(C[to].terrain==='산지'?3:2),mode:'진군',force91:f.id,quality91:D.quality(s,f)+(f.kind===3?.17:f.kind===0?.08:0)+D.work(s,n,13)/900};
  q.columns.push(col);q.stats.dispatch++;q.stats.wars++;f.column=col.uid;
 }else f.due=T(s)+2;
 let left=cost;for(const u of f.units){const v=Math.min(left,u.rice);u.rice-=v;left-=v}
 f.task=task;f.target=task===2?n:to;D.report(s,1,f.name+' · '+D.actions[task]+' · 군량 −'+cost,n);return true
};
D.defense=(s,n)=>{
 if(!D.managed(s,n))return s.crown92?.garrison?.filter(f=>f.city===n&&s.land[n].owner===f.fid).reduce((v,f)=>v+D.size(f),0)||0;
 const d=s.gov91,b=s.land[n],a=d.cities[n],l=a.levels;
 let power=b.garrison*((G.Crown?.is(s)&&s.crown92.capital===n?G.Crown.rating(s,10)/520:0)+D.work(s,n,8)/900+D.work(s,n,12)/1800+(l[8]+l[9])*.018+(['산성','성방'].includes(D.specialty(n))?.09:0)+a.drill/1100);
 for(const f of d.forces)if(f.city===n&&!f.trip&&!f.column)power+=D.size(f)*D.quality(s,f)*(f.kind===1?1.25:f.kind===5?1.1:1);
 return power
};
D.result=(s,col,won,lost,dl)=>{
 const d=s.gov91;if(!d?.post)return;
 const attack=d.forces.find(x=>x.column===col.uid);
 const def=D.managed(s,col.to);
 if(!attack&&!def)return;
 const win=attack?won:!won,n=attack?col.from:col.to;
 const teams=attack?[attack]:d.forces.filter(x=>x.city===n&&!x.trip&&!x.column);
 const used92={food:0,drop:0};
 for(const f of teams){
  let hurt=0,drop=0,used=0;
  for(const u of f.units){
   const count=attack?D.split(lost,+u.id.split('-')[1]):Math.floor(u.size*(win?.07:.22));
   const wound=Math.floor(count*.3);
   u.size-=count;u.hurt+=wound;u.due=T(s)+Math.max(1,5-d.cities[n].levels[10]);
   if(attack){s.nations[f.fid].total+=wound;s.realm.stats.loss-=wound}
   else{G.debit(s,f.fid,count-wound);const r=Math.min(u.rice,Math.ceil(u.size/60));u.rice-=r;used+=r}
   u.merit+=win?12:3;u.xp+=win?45:18;u.morale=G.clamp(u.morale+(win?7:-10));drop+=count;hurt+=wound
  }
  if(attack){
   delete f.column;f.task=0;
   // Victors leave a real detachment in the captured city. The rest returns to duty.
   for(const u of f.units){const guard=win&&!col.raid?Math.floor(u.size*.35):0;col.size-=u.size-guard;u.size-=guard}
  }
  used92.food+=used;used92.drop+=drop;
  for(const x of f.crew)D.credit(s,x,2,win?12:4);
  D.report(s,1,f.name+' · '+D.name(s,f.crew[0])+' · '+(attack?'거점 공략':'방어')+(win?' 성공':' 실패')+' · 전사 '+(drop-hurt)+' · 부상 '+hurt+' · 군량 −'+(attack?col.food:used)+' · 장수 공적 +'+(win?12:4),n)
 }
 G.Crown?.summary(s,col,won,lost,dl,used92);
 s.favor=G.clamp(s.favor+(win?2:-2));D.report(s,1,col.to+' '+(col.raid?'거점 교전':won?'함락':'사수')+' · 공격군 손실 '+lost+' · 주둔군 손실 '+dl,n)
};
D.delegate=(s,n,uid)=>{
 const x=D.danger(s,n).find(a=>a.uid===uid);
 if(!x||!D.power(s,n,2)||x.delegate91)return false;
 x.delegate91=true;
 if(s.realm.order?.column===uid){s.realm.order=null;s.realm.declined=uid}
 D.report(s,1,n+' 수비 위임 · '+(D.name(s,D.worker(s,n,8))||D.governor(s,n)||'수비대'),n);return true
};
})();
