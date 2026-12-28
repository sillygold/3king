(()=>{
const G=SG,K=G.Kin,T=G.ticks,C=G.clamp;
K.roles=['호위장','선봉장','부대 지휘관','군사 참모','훈련 담당','군량 담당','재정 담당','인재 담당','외교 담당','저택 관리인','교육 담당','정보 담당'];
K.perks=['호위로 본대 사기 유지','본대 돌격 숙련 보조','지정 부대의 지휘 보정','계략 준비와 정찰','훈련 성공과 연병 경험','보급 성공과 군량 추가','행정 성과와 가계 수입','인재 방문 및 탐색','교류와 신뢰 상승','저택 관리 및 비용 절약','자동 교육 지원','지역 정보와 전장 정찰'];
K.jobs=[
 ['부대 훈련',2,4,2,0,2,'개별 훈련도·부대 경험'],['군량 보충',3,5,1,0,3,'공용 군량 +18'],['물자 구입',3,6,1,6,0,'약재 1개'],
 ['인재 탐색',4,7,3,1,0,'재야 인연 소개'],['지역 정보 수집',1,11,2,0,0,'정찰 정보 90일'],['저택 관리',3,9,2,0,0,'가문 명성·스트레스 완화'],
 ['정찰 군령',1,11,2,0,0,'군령 완수·정찰 보고',5],['호송 군령',2,5,2,0,0,'군령 완수·군량 수송',2],
 ['행정 보조',3,6,2,0,0,'재산·도시 질서'],['자녀 교육',1,10,3,0,0,'자녀 심화 교육']];
K.role=(s,n,i,id)=>{
 if(!K.open(s)||!K.roles[i]||!K.ready(s,n))return false;
 const t=s.kin8.ties[n];
 if(i===2&&(!G.cap(s)||!s.legion?.units.some(u=>u.id===id&&u.size)||K.list(s).some(x=>x!==n&&s.kin8.ties[x].unit===id)))return false;
 t.role=i;t.unit=i===2?id:null;return true
};
K.assist=(s,i,stat)=>Math.max(0,...K.list(s).filter(n=>s.kin8.ties[n].role===i&&K.ready(s,n)).map(n=>Math.floor(K.effective(s,n,stat)/16)));
K.plan=(s,n,i)=>{
 const j=K.jobs[i],t=s.kin8?.ties[n];
 if(!j||!K.ready(s,n)||!K.open(s)||s.unit.deputy===n||s.legion?.units.some(u=>u.lead===n))return null;
 const [title,x,role,time,gold,budget,desc,type]=j,o=s.realm.order;
 if(i===0&&K.list(s).some(v=>s.kin8.ties[v].job?.i===0))return null;
 if(i<2&&(!s.unit.size||!G.cap(s)||i===1&&s.unit.food>=100))return null;
 if(i===9&&!K.young(s).length||i===8&&s.land[s.city].owner!==s.fid)return null;
 if(type!=null&&(!o||o.type!==type||!o.stage||o.delegate8||o.column||o.story||o.job61!=null||o.elite7!=null||o.personal||o.fid!==s.fid||s.rank<2||s.favor<45||o.due<T(s)+time||s.land[o.city]?.owner!==s.fid))return null;
 const level=K.effective(s,n,x),chance=C(29+Math.floor(level*.56)+Math.floor(t.loyal/10)+(t.role===role?14:0)+(s.kin8.home>=2?3:0)-(type?9:0),25,98);
 return {title,x,desc,i,gold,budget,time,chance,city:type?o.city:s.city,fid:s.fid,due:T(s)+time,level,issuer:type?o.issuer:null}
};
K.dispatch=(s,n,i,auto=false)=>{
 const k=s.kin8,j=K.plan(s,n,i);if(!j||j.gold>s.stats.gold||j.budget>s.budget)return false;
 if(auto){
  const a=k.auto;if(a.gold<j.gold||a.budget<j.budget)return false;
  a.gold-=j.gold;a.budget-=j.budget
 }
 s.stats.gold-=j.gold;s.budget-=j.budget;k.ties[n].job=j;
 if(j.issuer)s.realm.order.delegate8=n;
 return true
};
K.finish=(s,n,c)=>{
 const k=s.kin8,t=k.ties[n],j=t.job,o=s.realm.order,u=s.unit,i=j.i,r=K.rand(s)*100;
 if(j.fid!==s.fid||j.issuer&&(o?.delegate8!==n||o.issuer!==j.issuer||o.type!==K.jobs[i][7]||s.land[o.city].owner!==s.fid)||i<2&&!u.size||i===8&&s.land[j.city].owner!==s.fid){
  t.job=null;if(o?.delegate8===n)delete o.delegate8;c.notes.push(K.name(s,n)+' · 상황 변경으로 임무 종료');return
 }
 if(!j.delayed&&!j.issuer&&r>96){j.delayed=true;j.due++;c.notes.push(j.title+' · 10일 지연');return}
 const ok=r<j.chance,big=ok&&r<j.chance*.2,partial=!ok&&r<j.chance+10&&!j.issuer;
 t.job=null;k.counts.jobs++;if(ok)k.counts.success++;
 let msg=K.name(s,n)+' · '+j.title+' '+(big?'대성공':ok?'성공':partial?'부분 성공':'실패');
 if(ok){
  const rate=big?2:1;
  t.merit+=rate*3;K.bond(s,n,1,2,2);
  if(i===0){
   const a=G.L.sync(s).units.filter(v=>v.size).sort((a,b)=>(a.exercise||0)-(b.exercise||0)||a.xp-b.xp)[0];
   if(a&&a.trained8!==T(s)){
    a.trained8=T(s);a.exercise=C((a.exercise||0)+4*rate,0,35);a.spirit=C((a.spirit||0)+2,0,18);
    G.L.earn(s,a,rate*(4+Math.floor(j.level/20)+(t.role===4?3:0)),'가신 연병',c)
   }
  }
  if(i===1)u.food=C(u.food+18*rate+(t.role===5?5:0));
  if(i===2)s.pack.약재=(s.pack.약재||0)+rate;
  if(i===3){const a=K.findGuest(s);if(a)k.visited[a]=T(s)+36;if(a){K.bond(s,a,12,10);msg+=' · '+K.name(s,a)+' 소개'}else s.stats.fame=C(s.stats.fame+1)}
  if(i===4||i===6){s.realm.intel=T(s)+9*rate;s.realm.recon53=j.city}
  if(i===5){s.stats.stress=C(s.stats.stress-rate*5);if(k.clan)k.glory+=rate*(t.role===9?3:1)}
  if(i===7){const city=s.land[j.city],m=Math.min(city.rice,30);city.rice-=m;s.nations[s.fid].grain+=m}
  if(i===8){s.stats.gold=C(s.stats.gold+rate*(t.role===6?5:3),0,999999999);const city=s.land[j.city];city.order=C(city.order+rate*2)}
  if(i===9)for(const a of K.young(s))K.educate(s,a,1);
  if(j.issuer){s.stats.merit=C(s.stats.merit+Math.ceil((o.reward||10)/2),0,999999999);s.realm.ordersWon++;s.realm.order=null}
  if(big&&k.clan)k.glory+=2;
  if(big&&i===3&&r<3&&!s.pack.산술첩)G.receive7(s,'산술첩')
 }else if(partial)K.bond(s,n,1,1);
 else if(j.issuer){delete o.delegate8;if(r>91){t.hurt=T(s)+3;t.loyal=C(t.loyal-6);msg+=' · 부상 30일'}}
 const growth=K.train(s,n,j.x,ok?28:7);if(growth)c.notes.push('가신 '+growth);
 c.notes.push('가신 '+msg);t.last=msg;k.notes.unshift(msg);k.notes.length=Math.min(35,k.notes.length)
};
K.tick=(s,c)=>{
 const k=s.kin8,now=T(s);
 K.familyTick(s,c);
 for(const n of K.list(s)){
  const t=k.ties[n],p=K.profile(s,n);
  if(!p.alive&&(!p.hist||!G.alive(s,n))){K.leave(s,n);c.notes.push(p.name+' · 활동 종료');continue}
  if(t.job&&(!p.alive||p.hurt||p.lord||p.fid&&p.fid!==s.fid)){if(s.realm.order?.delegate8===n)delete s.realm.order.delegate8;t.job=null}
  if(p.lord||p.fid&&p.fid!==s.fid){s.retainers=s.retainers.filter(x=>x!==n);t.away=true;continue}
  t.away=false;t.fid=p.fid;if(p.hist&&!s.retainers.includes(n))s.retainers.push(n);
  if(t.job&&t.job.due<=now)K.finish(s,n,c);
  if(t.job||!K.ready(s,n))continue;
  if(k.oaths[k.id]?.includes(n)&&s.stats.hp<32&&now>=(k.help||0)){s.stats.hp=C(s.stats.hp+5);k.help=now+36;c.notes.push('의형제 '+p.name+'의 응급 처치')}
  if(now%3===0){
   const i=t.focus===5?(now/3)%5:t.focus===6?Math.floor(K.rand(s)*5):t.focus;
   const msg=K.train(s,n,i,14+Math.floor(s.stats[G.K[i]]/20)+(k.home>=2?4:0));
   if(msg)c.notes.push('가신 '+msg);
   if(now%18===0)K.bond(s,n,3,3,2)
  }
  const i=k.auto[n];
  if(i!=null&&now%3===0)K.dispatch(s,n,i===10?(s.realm.order?.type===2?7:6):i,true)
 }
};
K.front=(s,w)=>{
 if(!s.kin8||!w.grid)return;
 const g=w.grid,v=g.units[0];w.team8=[];
 for(const u of g.units)if(!u.side&&u.leader&&s.kin8.oaths[s.kin8.id]?.includes(u.leader)){v.morale=C(v.morale+4);u.morale=C(u.morale+4);break}
 for(const n of K.list(s)){
  const t=s.kin8.ties[n];if(![0,1,2,3,11].includes(t.role)||!K.ready(s,n)||t.away)continue;
  const a=t.role===2?g.units.find(u=>!u.side&&u.det7?.id===t.unit):v;
  if(!a||t.role===2&&a.leader&&a!==v)continue;
  const b=Math.floor(K.effective(s,n,[0,0,2,1][t.role]??1)/10);
  if(t.role===2){a.drill=C(a.drill+b);a.morale=C(a.morale+b);if(a!==v)a.call=K.name(s,n);a.aide8=n}
  if(t.role===1)a.drill=C(a.drill+b);
  if(!t.role)a.morale=C(a.morale+b);
  if([3,11].includes(t.role))w.scout=C(w.scout+b);
  w.team8.push(n)
 }
};
K.battle=(s,w,c)=>{
 const k=s.kin8;k.returned=T(s)+6;if(w.rescued?.length)for(const n of w.rescued)if(G.people[n])K.tie(s,n).rescued=true;
 if(w.win){k.credit++;if(k.clan)K.note(s,(w.id||'전장')+' 승전',9)}
 for(const n of w.team8||[]){
  const t=k.ties[n];if(!t?.swornIn||t.job)continue;
  t.merit+=w.win?12:4;K.bond(s,n,5,4,w.win?6:3);K.train(s,n,t.role===3?1:t.role<2?0:2,46);
  for(const x of s.armory8?.list||[])if(x.owner===n)x.credit++;
  c.notes.push(K.name(s,n)+' 종군 · 전공 +'+(w.win?12:4))
 }
};
})();
