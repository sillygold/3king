(()=>{
const G=SG,T=G.ticks;
G.mustStop55=s=>reason(s);
// A first rumour can wait. Never resolve a choice on behalf of the player.
G.optional55=e=>!!e&&(!e.stop||e.kind==='지역'||e.id==='over54'||
 e.id.startsWith('merit54_')&&e.min<90&&e.id!=='merit54_1'||e.arc&&e.step===1&&
 ['shadow54','split54','bamboo54','forge54','falcon54','willow54','horse54','echo54','silk54','watch54','stars54','salt54','sea54'].includes(e.arc));
G.tasks54=s=>({...Object.fromEntries(G.K.map(k=>[k,G.train[k]])),rest:'휴식',work:'재산 확보 · 직업 활동',
 ...(s.trip?{journey56:'현재 여정 계속'}:{}),
 ...(G.cap(s)&&s.unit.size?{train:'직속 병사 훈련',refill:'병력 충원',spirit:'사기 관리',food:'군량 관리',camp:'부대 휴식'}:{}),
 ...(!G.factions[s.fid].free?{jobs:'일반 군령 수행',band:'산적 토벌',grain:'군량 수송',scout:'정찰',desk:'내정 업무'}:{})});
G.autoFields={delegate:'기한이 온 일반 군령 수행',care:'피로 시 휴식·부대 보급'};
const groups={jobs:[2,3,4,5,8,9,10,11],grain:[2],band:[4],scout:[5],desk:[8,9,10,11]};
const orderType={grain:2,band:4,scout:5,desk:8};
const unitOps={train:'훈련',refill:'모집',spirit:'휴식',food:'보급',camp:'휴식'};
const danger=s=>s.stats.hp<27||s.stats.stress>=88||s.conditions.중상||s.conditions.전염병;
// Use the same exposure as walk(). Merchant help is harmless, a rare find
// or hostile encirclement is always a decision, unknown hazards fail closed.
G.travelModes56={safe:'안전 우선',fast:'빠른 이동',active:'적극 대응',manual:'직접 선택'};
G.roadPlan56=s=>{
 const e=s.roadEvent,mode=s.travel56||'safe',p=s.stats;
 if(!e)return null;
 const chance=Math.min(100,G.effective(s,'int')+s.guards);
 const front=G.atWar(s,s.city),hostile=G.side(s,s.city)==='적군';
 const combat=e==='산적의 매복'||e==='적군 검문';
 const fragile=p.hp<=39||p.stress>=79||s.conditions.중상||s.conditions.전염병;
 const danger=combat&&(front&&chance<75||hostile&&chance<40);
 let risk='높음';
 if(!fragile&&!danger){
  if(e==='상단의 부탁')risk='낮음';
  else if(combat||e==='폭우와 산사태')risk=combat&&(hostile||front)||chance<72?'중간':'낮음';
 }
 let action=null;
 if(risk!=='높음'&&mode!=='manual'&&!['personal','all'].includes(s.stop55)){
  const fast=e==='상단의 부탁'||chance>=90&&p.hp>=50&&p.stress<=65;
  const active=chance>=55&&p.hp>=60&&p.stress<=60&&!front;
  action=!s.trip?.detour56&&mode!=='safe'&&(fast||mode==='active'&&active)?'risk':'wait';
 }
 return {risk,action}
};
function reason(s,plan){
 if(s.end)return '인생의 끝';
 if(s.captive)return '포로 생활';
 if(s.war||s.battle)return '전투 중';
 if(G.required(s)||G.current(s).group==='역사')return G.current(s).tag;
 const quiet=G.Final.quiet(s,plan);
 if(quiet)G.Final.hold(s);
 const e=G.catalog54[s.card];
 if(s.showCard&&(e&&!G.optional55(e)||G.current(s).choices.some(o=>['offer','exile','desert52'].includes(o.action))))return G.current(s).tag;
 if(s.realm.order?.urgent)return '긴급 군령 · '+s.realm.order.city;
 if(s.realm.order?.column)return '긴급 소집 · '+s.realm.order.city;
 if(s.realm.order?.story)return '역사 작전 · '+s.realm.order.text;
 const region=G.Prov.tickStop(s,quiet);if(region)return region;
 const hero=quiet?G.Final.deadline(s):G.H.stop(s,true,!!plan);if(hero)return hero;
 if(danger(s))return '건강 위험 · 치료나 휴식 필요';
 const j=s.contract||s.quest;
 if(j&&j.due-T(s)<=2+(G.route(s,j.city||s.city)?.time||0))return '의뢰 기한 임박';
 if(s.roadEvent&&(plan?.only||!G.roadPlan56(s).action))return s.roadEvent+' · 위험 '+G.roadPlan56(s).risk;
 return '';
}
function single(s,plan,left,r){
 const {task:k,only,focus}=plan,a=s.auto54||{},q=s.realm,err=error=>({error});
 if(s.roadEvent){
  const decision=G.roadPlan56(s);
  if(only||!decision.action)return err(s.roadEvent);
  return G.walk(s,decision.action,r,true)
 }
 if(k==='journey56')return s.trip?G.walk(s,'next',r,true):err('목적지 도착');
 if(plan.rest55){delete plan.rest55;return G.direct(s,{key:'rest',second55:true},r)}
 const rest=()=>{
  if(s.streak<3)return G.direct(s,{key:'rest'},r);
  plan.rest55=true;
  const c=G.context(s,'장기 휴식','휴식 첫 10일');c.action='rest';
  const n=s.streak,log=G.complete(s,c,r);s.streak=n;return log
 };
 if(!Object.hasOwn(G.tasks54(s),k))return err('현재 직책으로 수행할 수 없습니다.');
 if(q.order?.column)return err('긴급 소집');
 if(!q.order&&groups[k]){
  if(orderType[k]!==undefined)G.issueOrder(s,true,null,orderType[k],s.city);
  else G.court(s,'request',r);
 }
 const o=q.order,d=G.plan53(s);
 if(o?.delegate8&&groups[k])return s.streak>=3&&left<2?err("가신이 군령 수행 중"):rest();
 if(!o?.delegate8&&o&&(groups[k]||d.slack<=0)){
  if(only||!groups[k]&&a.delegate===false||!(groups[k]||groups.jobs).includes(o.type)||o.story)return err('군주 명령 확인 · '+G.orderName61(o));
  if(!o.stage){const take=G.court(s,'yes',r);if(take.error)return take}
  if(s.city!==o.city){
   const to=s.trip?.path||G.route(s,o.city)?.path.slice(1);
   if(!to?.length||to[to.length-1]!==o.city)return err('임지 이동 필요 · '+o.city);
   return G.walk(s,s.trip?'next':o.city+'|solo|fast',r,true)
  }
  return G.court(s,'work',r)
 }
 if(s.trip)return err('여정 계속 또는 이동 중지 필요');
 if(!only&&a.care!==false&&(s.stats.hp<39||s.stats.stress>73)&&k!=='rest'){
  if(s.streak>=3&&(left<2||d&&d.slack<2))return err('연속 휴식에 20일 필요');
  return rest()
 }
 if(!only&&!unitOps[k]){const auto=G.L.maintain(s,plan,r);if(auto)return auto}
 if(unitOps[k]){
  const u=s.unit;let op=unitOps[k];
  if(a.care!==false&&k==='train'&&(u.food<3||u.fatigue>=90))op=u.food<3?'보급':'휴식';
  if(op==='훈련'&&u.drill>=100||op==='휴식'&&u.fatigue===0&&u.morale>=100)return err('부대 정비 완료');
  return G.command(s,'unit',op,r);
 }
 if(groups[k])return err('수행할 일반 명령이 없습니다.');
 if(k==='rest'&&s.streak>=3&&(left<2||d&&d.slack<2))return err('연속 휴식에 20일 필요');
 if(s.stats[k]>=100&&G.K.includes(k))return err('최고 단계 도달');
 return k==='rest'?rest():G.direct(s,{key:k,focus:!!focus,autoSolo55:!only&&!focus},r)
}
const view=s=>({...s.stats,size:s.unit.size,drill:s.unit.drill,orders:s.realm.ordersWon,budget:s.budget});
const allowed=p=>p&&(p.only?[1,3,9]:[1,3,9,18,36]).includes(p.limit)&&typeof p.task==='string';
G.validBatch55=s=>{
 const b=s.run55;
 if(s.stop55&&!['urgent','key','personal','all'].includes(s.stop55)||s.trip?.left55!=null&&(!Number.isInteger(s.trip.left55)||s.trip.left55<1||s.trip.left55>5))return false;
 if(s.travel56!==undefined&&!Object.hasOwn(G.travelModes56,s.travel56))return false;
 if(s.trip?.detour56!==undefined&&(s.trip.detour56!==true||!s.roadEvent||s.trip.left55||!['폭우와 산사태','상단의 부탁','산적의 매복','적군 검문'].includes(s.roadEvent)))return false;
 if(!b)return true;
 const good=x=>typeof x==='string'&&x.length<=512&&!/[<>]/.test(x);
 const list=x=>Array.isArray(x)&&x.length<=100&&x.every(good);
 return allowed(b.plan)&&good(b.plan.task)&&Number.isSafeInteger(b.start)&&b.start>=0&&T(s)-b.start>=0&&T(s)-b.start<=b.plan.limit&&
  typeof b.finished==='boolean'&&good(b.stop)&&list(b.news)&&list(b.actions)&&Number.isSafeInteger(b.special)&&
  b.before&&Object.keys(view(s)).every(k=>Number.isFinite(b.before[k]))&&b.exp&&Object.entries(b.exp).every(([k,v])=>G.K.includes(k)&&Number.isFinite(v))
};
G.begin55=(s,p)=>allowed(p)?{plan:{...p},...(G.Crown?.is(s)?{country92:[s.nations[s.fid].cash,s.nations[s.fid].grain,s.nations[s.fid].total]}:{}),start:T(s),...(s.gov91?.post?{province:G.Prov.snapshot(s)}:{}),before:view(s),exp:{},actions:[],news:[],stop:'',special:0,finished:false}:null;
G.result55=(s,b)=>{
 const now=view(s),changes=Object.keys(now).filter(k=>now[k]!==b.before[k]).map(k=>[k,b.before[k],now[k]]);
 return {...b,changes,city91:[...(b.country92&&G.Crown?.is(s)?[['국고','군량','병력'].map((k,i)=>{const delta=s.nations[s.fid][['cash','grain','total'][i]]-b.country92[i];return k+' '+(delta>0?'+':'')+delta}).join(' · ')]:[]),...G.Prov.diff(s,b),...(s.crown92?.history||[]).filter(r=>r.at>b.start).slice(0,6).map(r=>r.msg)],days:10*(T(s)-b.start)}
};
G.step55=(s,b,r=Math.random)=>{
 if(!b||b.finished)return false;
 const q=s.realm,p=b.plan,t=T(s),left=p.limit+b.start-t;
 const end=why=>{b.stop=why;b.finished=true;return false};
 const collect=()=>{
  const h=G.H.init(s);
  for(const item of h.inbox.splice(0))if(!b.news.includes(item))b.news.push(item);
  if(b.news.length>100)b.news.splice(0,b.news.length-100)
 };
 collect();
 const check=reason(s,p);if(check||left<=0)return end(check);
 const rank=s.rank,army=q.stats.wars,old=q.order?.start,f=s.fid,loot=s.foundGear,head=q.feed[0],bulletin=s.news[0],previous=s.card;
 const log=single(s,p,left,r);
 if(!log||log.error||t===T(s))return end(log?.error||'다음 행동을 직접 선택하세요');
 if(T(s)!==t+1)throw Error('한 순을 초과한 자동 행동');
 for(const [k,v] of Object.entries(log.exp||{}))b.exp[k]=(b.exp[k]||0)+v;
 b.actions.push(log.choice);
 const fresh=(list,point)=>list.slice(0,point?Math.max(0,list.indexOf(point)):list.length);
 b.news.push(...fresh(q.feed,head),...fresh(s.news,bulletin).map(x=>x.date+' · '+(G.byId[x.id]?.tag||'전령')), ...log.notes.filter(v=>/^(월 봉록|가신 |가족 |혼인 기념일)|가신 연병|세 · (유년기|기초 교육|재능 발견|진로 준비|성인)/.test(v)));
 if(q.ordersWon>b.before.orders&&log.deltas.some(x=>x.key==='merit'))b.news.push(log.title+' · 공적 갱신');
 if(b.news.length>100)b.news.splice(0,b.news.length-100);
 collect();
 let stop=reason(s,p);
 const personal=s.stop55==='personal'||s.stop55==='all';
 if(!stop&&s.showCard&&(previous!==s.card||G.optional55(G.catalog54[s.card]))){
  if(personal)stop=G.current(s).tag;
  else if(G.catalog54[s.card]){
   const delayed=s.realm.saga54.later55??=[];
   if(G.optional55(G.catalog54[s.card])){
    if(!delayed.includes(s.card)){
     delayed.push(s.card);
     const z=s.realm.saga54;
     (z.hold61??={})[s.card]={actor:z.actor,city:s.city,fid:s.fid,until:T(s)+18};
     b.news.push('선택 보류 · '+G.current(s).tag)
    }
    s.showCard=false;s.card='quiet'
   }
  }
 }
 if(!stop&&!G.Final.quiet(s,p)&&G.H.safe(s)){const event=G.Kin.pending(s);if(event?.urgent)stop=event.title}
 if(!stop)stop=G.Prov.tickStop(s,G.Final.quiet(s,p));
 if(stop||s.showCard)b.special++;
 if(!stop&&s.fid!==f)stop='소속 변경';
 if(!stop&&s.rank!==rank)stop='승진';
 if(!stop&&!G.Final.quiet(s,p)&&s.foundGear>loot&&(personal||log.notes.some(n=>/희귀|전설|영웅/.test(n))))stop='장비 발견';
 if(!stop&&q.order&&q.order.start!==old&&(personal||p.only))stop='군주 소집';
 if(!stop&&personal&&log.deltas.some(x=>x.key==='bond'))stop='인물 교류';
 if(!stop&&s.stop55==='all'&&(q.stats.wars>army||q.feed[0]!==head||bulletin!==s.news[0]))stop='천하 소식';
 if(b.news.length>100)b.news.splice(0,b.news.length-100);
 if(stop||left===1)return end(stop);
 return true
};
G.advance54=(s,p,r=Math.random,checkpoint)=>{
 const b=G.begin55(s,p);if(!b)return {error:'진행 기간 오류'};
 while(!b.finished){
  G.step55(s,b,r);
  if(checkpoint&&!checkpoint(s,b)){b.stop='저장 실패';break}
 }
 return G.result55(s,b)
};
})();
