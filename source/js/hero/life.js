(()=>{
const G=SG,H=G.H,{clamp,ticks:T}=G,own=(o,k)=>Object.hasOwn(o,k);
const pools=Object.values(H.events);
const active=(s,n)=>n&&G.people[n]&&G.people[n].first<=G.year(s)&&G.alive(s,n)&&G.place(s,n)===s.city&&!G.busy(s,n)&&!s.npcs[n]?.prisoner&&!(s.npcs[n]?.hurtUntil>s.turn)&&(!G.house(s,n)||G.exists(s,G.house(s,n)));
H.eligible=(s,e,cache={})=>{
 const h=H.init(s),o=e.condition,arc=h.arcs[e.arc];
 if(h.seen[e.id]||s.stats[G.K[e.k]]<e.min||e.arc>=0&&((arc?.step||0)!==e.stage||arc?.due>T(s)||arc?.closed))return;
 const lord=cache.lord??(cache.lord=G.ruler(s)),local=()=>cache.local??=H.candidates(s,true);
 let n='',other='';
 if(o==='court'&&!lord||o==='unit'&&(!s.unit.size||!lord)||o==='crisis'&&(!lord||G.empire(s,s.fid).length>2&&!s.realm.columns.some(x=>s.land[x.to]?.owner===s.fid))||o==='veteran'&&!s.war&&!s.realm.reports.length||o==='loss'&&!h.lost&&!s.conditions.중상||o==='rank'&&!h.rankNews||o==='badge'&&!h.badges.length||o.startsWith('@')&&(!lord||s.fid!==o.slice(1)))return;
 if(o==='neighbor'){
  other=H.neighbor(s);if(!lord||!other||arc?.other&&other!==arc.other)return;
 }
 if(o==='rival'||o==='local'||o==='champ'||o==='brain'||o==='veteran'||own(G.people,o)){
  const list=local().filter(x=>o==='rival'?h.rivals[x]:o==='champ'||o==='brain'?G.npcStats(s,x)?.[G.K[e.k]]>=80:o==='veteran'?!!s.bonds[x]||!!h.rivals[x]:o==='local'||x===o);
  n=arc?.n||list[0];if(!list.includes(n)||!active(s,n))return;
 }
 if(e.arc>=0&&arc?.fid&&s.fid!==arc.fid)return;
 if(e.group===7&&s.land[s.city].owner!==s.fid&&!(o==='@yang'&&s.city==='하내'))return;
 return {id:e.id,n,other,fid:s.fid,city:s.city,lord:lord||'',house:n?G.house(s,n)||'':''}
};
H.pending=(s,q=H.init(s).pending)=>{
 const e=q&&H.events[q.id];if(!e||!H.safe(s)||q.until<T(s))return;
 const p=H.eligible(s,e);
 if(p&&p.fid===q.fid&&p.city===q.city&&p.lord===q.lord&&p.other===q.other&&p.n===q.n&&p.house===q.house)return e
};
H.queue=s=>{
 const h=H.init(s),now=T(s),gap=now-h.last;
 if(!H.safe(s)||s.realm.order?.urgent||s.realm.order?.column||s.realm.order?.story)return;
 H.review(s);
 if(h.visit&&(!H.visitor(s)||h.visitUntil<now))delete h.visit;
 if(h.invite&&(h.invite!==s.fid||h.inviteUntil<now)){delete h.invite;delete h.meetNow}
 h.waiting=h.waiting.filter(q=>H.pending(s,q));
 if(s.path==='army'&&now-(h.lastMilitary??h.start)>=18&&now>=(h.nextSortieNotice||0)){
  const a=G.sortie61(s);
  if(a&&!a.reason){H.notify(s,'군영 · 자원 작전 모집 · '+a.site+' '+G.ops55[a.id][0]);h.nextSortieNotice=now+18}
 }
 if(h.pending){if(H.pending(s))return;delete h.pending}
 if(h.next>now&&gap<9)return;
 h.next=now+2;
 for(const [i,a] of Object.entries(h.arcs)){
  if(a.step>=3||a.closed)continue;
  if(a.n&&(!G.alive(s,a.n)||a.house!==(G.house(s,a.n)||''))||a.fid&&a.fid!==s.fid||a.other&&!G.exists(s,a.other))a.closed=true;
 }
 if(!h.visit&&gap>=6&&s.stats.cha>=70&&!(h.nextVisit>now)){
  const pool=H.candidates(s,true).filter(x=>x!==G.ruler(s)&&!h.visits?.[x]&&(!G.house(s,x)||G.house(s,x)===s.fid)&&G.person(s,x).trust>=0);
  const score=x=>Math.max(...G.K.map(k=>G.npcStats(s,x)[k]))+(s.stats.cha>=90&&!G.house(s,x)?55:0);
  const n=pool.sort((x,y)=>score(y)-score(x))[0];
  if(n&&(!G.house(s,n)||score(n)>=80)){h.visit=n;h.visitUntil=now+12;h.nextVisit=now+18}
 }
 if(h.meetNow&&h.plan)delete h.meetNow;
 if(!h.meetNow&&s.stats.int>=75&&G.ruler(s)&&!(h.meeting>now)&&!h.plan&&!h.invite&&gap>=5){h.invite=s.fid;h.inviteUntil=now+15;h.meetNow=true}
 if(gap<5||gap<9&&!h.rankNews&&now%4)return;
 const cache={},valid=[];
 for(const e of pools){
  if(h.waiting.some(q=>q.id===e.id))continue;
  const p=H.eligible(s,e,cache);if(!p)continue;
  const priority=e.stage>0?95:e.group===7?90:e.condition==='rank'?86:e.group===4||e.condition==='rival'?80:e.arc>=0?gap>=18?100:65:0;
  const specialty=s.path==='civil'?3:s.path==='strategist'?1:-1;
  const w=priority+(gap>=9&&e.k===specialty?45:0)+e.min/4+((now*19+valid.length*13+s.stats[G.K[e.k]])%23)+(e.k===4&&h.badge>=16?10:0)-(p.n&&p.n===h.recent?25:0);
  valid.push([p,w])
 }
 valid.sort((a,b)=>b[1]-a[1]);
 if(valid.length){
  h.pending=valid[0][0];h.lastOpportunity=now;
  if(!H.important(H.events[h.pending.id]))h.pending.until=now+18
 }
};
H.important=e=>!!e&&(e.stage>0||[0,1,3,4,8,9,10,13,14].includes(e.arc)||['champ','brain','crisis'].includes(e.condition)||
 e.choices.some(([,k])=>k==='객'||k==='승'&&e.min>=85)||e.min>=95);
// Defer choices with their original participants. Never select a response for the player.
H.deferMinor=s=>{
 const h=H.init(s),e=H.pending(s);
 if(e&&!H.important(e)&&h.waiting.length<6){
  h.waiting.push({...h.pending,until:h.pending.until??T(s)+18});
  delete h.pending;h.last=T(s)
 }
};
H.choices=s=>{
 if(!H.safe(s))return [];
 const h=H.init(s),out=[],e=H.pending(s);
 const scene=G.L.pending?.(s);
 const life8=G.Kin.pending(s);if(life8)out.push(['house8',life8.title,life8.urgent]);
 if(scene)out.push(['story7',scene.title,scene.urgent]);
 if(G.L.cupActive(s))out.push(['cup7','대회 속행 · '+G.L.cups[s.cup7.i],true]);
 if(e)out.push(['scene',e.title,H.important(e)]);
 if(H.visitor(s))out.push(['guest','특별 방문 · '+h.visit,false]);
 if(h.review&&H.offers(s).length)out.push(['court','특별 보직 발탁',false]);
 if(h.meetNow&&H.council(s))out.push(['council','군사 회의',false]);
 for(const q of h.waiting){
  const a=H.pending(s,q);
  if(a)out.push(['queued:'+q.id,a.title+' · '+(q.until-T(s))*10+'일 남음',false])
 }
 for(const id of s.realm.saga54?.later55||[])if(G.held61(s,id))out.push(['held:'+id,G.catalog54[id].tag,false]);
 return out
};
const hFull=s=>H.init(s).waiting.length>=6;
H.stop=(s,auto=false,defer=false)=>{
 const rows=H.choices(s);
 const required=rows.find(x=>x[2]);
 if(required)return required[1];
 if(auto&&!['all','personal'].includes(s.stop55)){
  if(H.safe(s)){
   if(defer)H.deferMinor(s);
   return hFull(s)?H.pending(s)?.title||'':''
  }
  return ''
 }
 return rows[0]?.[1]||''
};
H.visitor=s=>{
 const h=H.init(s),n=h.visit;
 return H.safe(s)&&!(h.visitUntil<T(s))&&active(s,n)&&(!G.house(s,n)||G.house(s,n)===s.fid)&&!h.visits?.[n]
};
H.receive=(s,n,yes,r=Math.random)=>{
 const h=H.init(s);
 if(h.visit!==n||!H.visitor(s))return {error:'방문자가 이동했습니다.'};
 const c=G.context(s,n+'의 방문',yes?'차를 함께 마신다':'정중히 전송한다');
 (h.visits??={})[n]=true;delete h.visit;h.last=T(s);c.ticks=yes?1:0;
 if(yes){
  G.bond(s,n,12,6);H.deed(s,4,1,c.notes);c.fx.fame=5;
  if(!G.house(s,n)&&s.stats.cha>=90){h.contact=n;c.notes.push('합류 제안 · 영웅 정보에서 상담하세요. 등용 권한과 신뢰가 필요합니다.')}
  else{h.recommend=true;c.notes.push(n+'의 추천')}
 }
 return G.complete(s,c,r)
};
H.after=(s,c,n)=>{
 if(s.end)return;
 const h=H.init(s);
 if(n&&s.foundGear!==h.gearCount){
  h.gearCount=s.foundGear;
  for(const note of c.notes){
   const item=G.items[note.split(' 장비 · ')[1]],k=G.K.indexOf(item?.key);
   if(k>=0&&(item.t===3||item.grade>=2)){
    h.books??={};if(!h.books[item.name]){h.books[item.name]=true;H.deed(s,k,1,c.notes)}
   }
  }
 }
 if(n){
  if(['하북','북방','요동'].includes(G.cities[s.city]?.region))h.north=true;
  for(const a of H.skills)if(a.level>s.hero60.lastBase?.[a.k]&&a.level<=s.stats[a.key]&&H.learned(s,a.id)&&!h.unlock?.split(' · ').includes(a.name))H.notify(s,'영웅 기술 습득 · '+a.name);
  h.lastBase=G.K.map(k=>s.stats[k]);
  if(s.fid!==h.delegate||s.captive)delete h.delegate;
  H.honours(s,c);H.queue(s)
 }
 if(h.unlock){H.notify(s,'영웅 기술 습득 · '+h.unlock);delete h.unlock}
 if(h.legend!=null){H.notify(s,'위명 획득 · '+H.names[h.legend]);delete h.legend}
 for(const line of c.notes)if(/^(위명 획득|천하 순위|숙련 ·|영웅 기술 습득|군주 또는 소속 변경)/.test(line))H.notify(s,line)
};
H.effectNames={성:'성벽',인:'친분·민심',훈:'훈련',민:'민심',척:'정찰',기:'사기',무:'무장 정비',금:'도시 자금',치:'치안',명:'명성',량:'군량',승:'승부·명성',천:'추천',책:'전략',선:'선봉',호:'엄호',상:'상업',연:'연구',회:'회의 초청',화:'외교',정:'신임',휴:'회복',권:'임시 협동 지휘',농:'농업',객:'초빙 교섭'};
H.choose=(s,id,index,r=Math.random)=>{
 const h=H.init(s),e=H.pending(s);
 if(!e||e.id!==id||![0,1].includes(index))return {error:'장면이 바뀌었습니다. 소속과 위치를 확인하세요.'};
 const q=h.pending,{n,other}=q,[choice,key]=e.choices[index],c=G.context(s,e.title,choice),city=s.land[s.city],u=s.unit,f=G.factions[s.fid];
 const grant=(k,v)=>c.fx[k]=(c.fx[k]||0)+v;
 const local=(k,v,limit=100)=>{const b=city[k];city[k]=clamp(b+v,0,Math.max(b,limit));c.notes.push(s.city+' '+({heart:'민심',wall:'성벽',order:'치안',rice:'군량',money:'자금',shop:'상업',farm:'농업'})[k]+' '+b+' → '+city[k])};
 const train=(k,v)=>{if(u.size){u[k]=clamp(u[k]+v);c.notes.push('부대 '+H.effectNames[key]+' +'+v)}else grant('fame',3)};
 const skill=G.K[e.k],duel=key==='승',rival=n&&[0,1,2,4].includes(e.k),threshold=n?G.person(s,n)[skill]:e.min;
 const won=!duel||r()*100<clamp(63+(s.stats[skill]-threshold)*1.2,25,95);
 h.seen[id]={index,won,t:T(s)};delete h.pending;h.last=T(s);h.recent=n;
 if(e.condition==='rank')delete h.rankNews;
 if(e.arc>=0){
  const a=h.arcs[e.arc]??={step:0,choices:[],fid:s.fid,n,house:q.house,other};
  a.choices.push(index);a.step++;a.due=T(s)+5;
  if(a.step===3){
   a.ending=choice;c.notes.push('이야기 완결 · '+choice);
   const route=a.choices[0]*2+a.choices[1];grant(['merit','fame','loy','fame'][route],8+route);
   if(e.arc===7&&index===0){h.recommend=true;h.delay=0}
   if(e.arc===10&&index===0)H.peace(s,other,2,c);
   if(e.arc===14)h.recommend=true;
  }
 }
 if(n){
  G.bond(s,n,duel?won?2:4:8,duel?1:5,duel?9:0);
  if(rival)H.rival(s,n,e.k,duel?won?1:-1:0);
  c.notes.push(n+' · '+(h.rivals[n]?.type||'교류'))
 }
 switch(key){
  case '성':local('wall',7,160);break;
  case '인':local('heart',4);if(n)G.bond(s,n,8,6);break;
  case '훈':train('drill',9);if(u.size)h.corps.skill=clamp(h.corps.skill+5);break;
  case '민':local('heart',10);break;
  case '척':h.recon=true;local('order',3);break;
  case '기':train('morale',16);break;
  case '무':train('arms',12);break;
  case '금':local('money',85,999999);break;
  case '치':local('order',10);break;
  case '명':grant('fame',9);break;
  case '량':local('rice',140,999999);break;
  case '승':grant('fame',won?10:1);c.result=won?'승부에서 앞서다':'패배를 교훈으로';break;
  case '천':h.recommend=true;grant('fame',5);break;
  case '책':h.recon=true;G.gain(s,'int',18,c);break;
  case '선':h.vanguard=s.fid;train('morale',6);break;
  case '호':h.cover=s.fid;grant('fame',3);break;
  case '상':local('shop',8);break;
  case '연':G.gain(s,'int',32,c);break;
  case '회':h.invite=s.fid;h.inviteUntil=T(s)+15;if(s.stats.int>=75&&!h.plan)h.meetNow=true;grant('merit',6);break;
  case '화':H.peace(s,other,2,c);break;
  case '정':s.favor=clamp(s.favor+10);h.delay=0;break;
  case '휴':grant('hp',9);grant('stress',-7);break;
  case '권':h.delegate=s.fid;c.notes.push('다음 한 전투 · 직속 병력 협동 지휘 허가');break;
  case '농':local('farm',8);break;
  case '객':h.invited=other;H.peace(s,other,1,c);break
 }
 if(e.group===7){h.north=['하북','북방','요동'].includes(G.cities[s.city]?.region)||h.north;grant('merit',7)}
 if(!f.free)grant('merit',won?8:2);grant('fame',won?3:1);
 H.deed(s,e.k,won?1:0,c.notes);G.gain(s,skill,won?28:12,c);
 c.ticks=1;c.kind='영웅';c.notes.push('결과 · '+H.effectNames[key]);return G.complete(s,c,r)
};
})();
