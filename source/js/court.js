(()=>{
const G=SG,{factions:F,ticks,dice,one,clamp,say,empire}=G;
const fronts={
 h_yellow:['han','yellow','광종'],h_gate:['shao','dong','장안'],h_lu:['cao','lu','하비'],h_zan:['shao','zan','역경'],
 h_shao:['shao','cao','관도'],h_fleet:['cao','quan','시상'],h_yiling:['shu','wu','강릉'],h_stars:['shu','wei','진창']
};
const luPath=[
 [192,4,'왕윤의 밀서 · 동탁의 호위대가 갈라졌다','장안','dong'],
 [192,6,'이각의 추격 · 장안 탈출','장안','jue'],
 [194,6,'연주의 반기 · 복양을 거점으로 삼다','복양','cao'],
 [195,5,'조조의 반격 · 서주로 가는 길','복양','cao'],
 [196,3,'유비의 객장 · 소패 회담','소패','liu'],
 [196,8,'서주의 주인 · 하비 입성','하비','liu'],
 [197,9,'유비와의 결렬 · 조조군과의 밀약','소패','liu']
];
const scheduled=e=>e.date*12+e.at-(e.id==='h_lu'?1:0);
function initHistory(s,legacy){
 if(s.mode!=='history')return;
 const q=s.realm,t=G.time(s);
 for(const e of G.hist){
  if(s.war?.id===e.id){q.history[e.id]={status:'참전',at:t,site:s.war.site};continue}
  if(s.seen[e.id]!=null||scheduled(e)<t&&(legacy||t>=e.date*12+e.at+e.window)){
   q.history[e.id]={status:s.seen[e.id]!=null?'완료':'시작 이전',at:t};
  }
 }
 if(!legacy&&s.fid==='lu'&&t<196*12+8&&s.land.복양.owner==='lu')G.post(s,'복양');
}
function closeStory(s,id,status){
 if(!id||!s.realm.history[id])return;
 Object.assign(s.realm.history[id],{status,end:G.time(s)});
}
function worldResult(s,col,won,c=null){
 const id=col.story,e=G.byId[id];if(Object.hasOwn(G.battleNames54,id))return G.regionResult54(s,col,won,c);if(!e)return;
 const victor=won?col.fid:col.target,h=G.campaigns[id];if(!h){
  closeStory(s,id,won?'점령':'방어');
  if(!won&&['h_shu','h_wu','h_jing','h_fort'].includes(id)&&!s.flags[e.flag]&&G.exists(s,victor)){
   const keep=s.commendation;
   G.rewrite(s,c||{notes:[]},e,e.flag,e.tag+' · '+F[victor].name+' 방어 성공');
   if(!c||s.fid!==victor)s.commendation=keep;
  }
  return
 }
 const alt=h[5]===victor;
 closeStory(s,id,(F[victor]?.name||'수비군')+' 승리');
 say(s,h[0]+' 종결 · '+(F[victor]?.name||'수비군')+' 승리');
 if(alt&&e.flag){
  if(c&&s.fid===victor){G.rewrite(s,c,e,e.flag,h[0]+' 승리');c.major=c.historical=true}
  else{const commend=s.commendation;G.rewrite(s,{notes:[]},e,e.flag,h[0]+' · '+F[victor].name+' 승리');s.commendation=commend}
 }
 if(id==='h_lu'){
  if(victor==='lu'){G.patch(s,'여포').fid='lu';delete s.realm.npcPrison.여포}
  else if(!s.flags.lu){
   G.patch(s,'여포').dead=true;
   for(const n of empire(s,'lu'))G.conquer(s,n,'cao',0,true);
   G.endHouse(s,'lu','cao');
  }
 }
}
function launchStory(s,id){
 const [atk,def,n]=fronts[id],q=s.realm,e=G.byId[id];
 const dst=s.land[n],base=empire(s,atk).filter(k=>k!==n).sort((a,b)=>s.land[b].garrison-s.land[a].garrison)[0]||G.home(s,atk);
 if(G.stance(s,atk,def)>=3||!G.exists(s,atk)||!G.exists(s,def)||dst.owner!==def||!G.alive(s,G.ruler(s,F[atk]))&&id==='h_lu'||q.columns.some(x=>x.to===n))return false;
 const a=s.land[base],t=s.nations[atk];
 // Concentrate existing reserves in the staging town, never mint reinforcements.
 if(a.owner===atk)a.garrison+=Math.min(G.reserve(s,atk),Math.max(0,Math.ceil(dst.garrison*1.48)-a.garrison));
 const col=G.send(s,atk,base,n,Math.min(t.total*.52,Math.max(1400,dst.garrison*1.42)),{story:id});
 if(!col)return false;
 q.history[id]={at:G.time(s),status:'진군',site:n,column:col.uid};
 say(s,e.tag+' · '+base+'에서 '+n+' 방면으로 출병');
 return true;
}
function checkHistory(s){
 if(!G.historical54(s))return;
 const q=s.realm,t=G.time(s);
 if(q.checked===ticks(s))return;
 q.checked=ticks(s);
 for(const [year,month,text,city,id] of luPath){
  if(t!==year*12+month||!G.alive(s,'여포')||!G.exists(s,'lu')||!G.exists(s,id)||s.flags.dong)continue;
  const key='lu'+year+'_'+month;
  if(q.history[key])continue;
  q.history[key]={at:t,status:text,site:city};say(s,text);
  q.pacts[[id,'lu'].sort().join('/')]=year===196&&month===3?1:-3;
  if(year===196&&month===8&&[null,'liu'].includes(s.land[city].owner)){
   const troops=Math.min(G.reserve(s,'lu'),3600);if(troops)G.conquer(s,city,'lu',troops);
  }
  if(year===195&&s.land.복양.owner==='lu'&&s.land.하비.owner==='lu')G.conquer(s,'복양','cao',Math.min(2300,G.reserve(s,'cao')));
  if(s.fid==='lu'&&!s.war&&!q.order?.column)issueOrder(s,true,null,[192,195].includes(year)?11:year===196?7:5,city,text);
 }
 for(const e of G.hist){
  const id=e.id,prev=q.history[id],d=t-scheduled(e);
  if(prev){
   if(prev.status==='선택 대기'&&(s.seen[id]!=null||t>=e.date*12+e.at+e.window))closeStory(s,id,s.flags[e.flag]?'역사 변경':'완료');
   continue;
  }
  if(d<0)continue;
  if(s.seen[id]!=null){q.history[id]={at:t,status:'완료'};continue}
  const ok=(!e.requiredFlags||e.requiredFlags.every(k=>s.flags[k]))&&(!e.requiresAll||e.requiresAll.every(x=>G.exists(s,x)))&&(!e.requires||e.requires.some(x=>G.exists(s,x)))&&(!e.requiredCharacters||e.requiredCharacters.every(n=>G.alive(s,n)&&!s.npcs[n]?.prisoner&&!q.npcPrison[n]))&&!e.forbiddenFlags?.some(x=>s.flags[x])&&e.parties.some(x=>G.exists(s,x));
  if(!ok||t>=e.date*12+e.at+e.window){q.history[id]={at:t,status:'조건 불충족'};continue}
  if(fronts[id]){
   if(!launchStory(s,id)&&t>=e.date*12+e.at+e.window-1)q.history[id]={at:t,status:'전선 변경'};
   continue;
  }
  const actors=e.parties.filter(x=>G.exists(s,x)),a=actors[0],b=actors[1],site=G.site52(id)||G.home(s,a);
  q.history[id]={at:t,status:e.parties.includes(s.fid)?'선택 대기':'완료',site};
  if(b)q.pacts[[a,b].sort().join('/')]=['h_league','h_court','h_cottage'].includes(id)?3:-3;
  if(id==='h_league')for(const ally of actors.slice(1))q.pacts[['dong',ally].sort().join('/')]=-4;
  if(id==='h_throne'&&a==='dong'&&s.land.낙양.owner==='han'&&!s.flags.eunuch)G.conquer(s,'낙양','dong',Math.min(3000,G.reserve(s,'dong')));
  if(['h_temple','h_pass','h_city','h_jing','h_fort','h_north','h_shu','h_wu','h_xu'].includes(id)&&b){
   const [att,def]=id==='h_jing'&&actors.includes('quan')&&actors.includes('liu')?['quan','liu']:['h_shu','h_wu'].includes(id)?[b,a]:[a,b],from=G.home(s,att),to=G.home(s,def);
   if(s.land[to].owner===def&&s.land[from].owner===att&&!q.columns.some(x=>x.to===to))G.send(s,att,from,to,s.land[from].garrison*.5,{story:id,...(id==='h_jing'?{eta:ticks(s)+2}:{})});
  }
  say(s,e.tag+' · '+actors.map(x=>F[x].name).join(' / '));
 }
}
const duties=[
 ['전쟁 출정','cmd','출정 대열에 합류하라'],['도시 방어','cmd','성문을 지키고 공격을 격퇴하라'],
 ['군량 수송','cmd','창고의 곡식 30석을 군영으로 옮겨라'],['병력 훈련','cmd','수비대와 함께 대열을 정비하라'],
 ['산적 토벌','str','고갯길을 지나는 상단을 지켜라'],['적군 정찰','int','지형을 살피고 봉화를 정비하라'],
 ['장수 등용','cha','주막의 재야 인재를 추천하라'],['외교 사절','cha','인접 세력과 통행 협약을 맺어라'],
 ['농업 개발','pol','수로를 열어 밭에 물을 대라'],['상업 개발','pol','장시를 열고 상단을 유치하라'],
 ['치안 유지','pol','야간 순찰을 조직해 민심을 돌보라'],['도시 이동','cmd','새 임지에 도착하여 보고하라'],['긴급 구원','cmd','포위된 아군을 구원하라']
];
// 기한은 게임 시작부터의 순 단위다. 수락은 무료이고 집결과 실제 이동은 별도다.
const limits=[[2,4],[1,2],[3,9],[3,6],[6,9],[3,6],[6,12],[4,9],[9,18],[9,18],[6,12],[3,6],[1,2]];
G.plan53=s=>{
 const o=s.realm.order;if(!o)return null;
 const travel=G.route(s,o.city)?.time??Infinity,work=1,now=ticks(s),left=o.due-now;
 const col=o.column&&s.realm.columns.find(a=>a.uid===o.column);
 const last=col?Math.min(o.due-work-travel,Math.max(now,col.eta-1)):o.due-work-travel;
 const slack=Math.min(last,o.stage?Infinity:o.startDue)-now;
 const end=G.date({...s,turn:Math.floor(o.due/3),phase:o.due%3});
 return {end,travel,left,work,slack,days:Math.max(0,slack)*10};
};
G.agenda53=s=>{
 const o=s.realm.order,d=G.plan53(s);
 if(!d)return '';
 return `<div class="agenda53"><b>${o.column?'긴급 · ':''}${o.city} · ${G.orderName61(o)}　공적 +${o.reward}</b><span>기한 ${d.end} · ${Math.max(0,d.left)*10}일 남음</span><span>이동 ${isFinite(d.travel)?d.travel*10+'일':'불가'} · ${o.column?'집결':'수행'} 10일　<strong>${d.slack<0?'연기 필요':'자유 '+d.days+'일'}</strong></span></div>`;
};
// Preserve ordinary order types for routing, deadlines and delegation.
const jobs61=[
 ['행차 경호',10,'str','군주의 이동로와 피난처를 확보하라'],
 ['선봉 돌격 준비',5,'str','공격로를 정하고 선봉 군기를 받아라'],
 ['거점 돌파',5,'str','요새로 침투할 선발대를 편성하라'],
 ['정예대 합동 기동',3,'cmd','정예병과 수비대의 합동 기동을 이끌어라'],
 ['전선 증원',11,'cmd','후방 부대를 지원하고 전선을 재편하라'],
 ['정세 분석 회의',5,'int','정찰 장부를 읽고 작전 회의에 참석하라'],
 ['기습 작전 수립',5,'int','유인과 기습에 필요한 전황을 분석하라'],
 ['군량로 방위 전략',5,'int','보급로를 지킬 경계망을 지휘하라'],
 ['위기 수습',10,'int','방어 태세와 동요한 민심을 추슬러라'],
 ['군주 전략 자문',5,'int','다음 전쟁의 방어선과 계책을 주군에게 올려라'],
 ['수해 복구',8,'pol','수로와 민가를 복구해 이재민을 구하라'],
 ['휴전 중재',7,'pol','이웃 영주와 국경 통행을 협상하라'],
 ['국고 감사',9,'pol','사라진 상단 납세금을 추적하라'],
 ['인재 접견',6,'cha','재야 인재의 신분을 확인해 군주에게 천거하라'],
 ['국정 조정',9,'pol','국경 도시의 물자와 외교 정책을 조율하라']
];
G.orderName61=o=>G.L.jobs?.[o.elite7]?.[0]||jobs61[o.job61]?.[0]||duties[o.type][0];
function jobEffect(s,o,c){
 const a=s.land[o.city],h=G.H.init(s),u=s.unit,q=s.realm;
 switch(o.job61){
  case 0:h.cover=s.fid;break;
  case 1:h.vanguard=s.fid;break;
  case 2:h.vanguard=s.fid;h.recon=true;break;
  case 3:h.corps.skill=clamp(h.corps.skill+6);break;
  case 4:u.morale=clamp(u.morale+10);u.food=clamp(u.food+15);break;
  case 5:h.invite=s.fid;h.meetNow=true;h.inviteUntil=ticks(s)+15;break;
  case 6:h.recon=true;break;
  case 7:s.nations[s.fid].grain+=60;h.cover=s.fid;break;
  case 8:q.failures=Math.max(0,q.failures-2);a.wall=clamp(a.wall+9,0,160);break;
  case 9:h.cover=s.fid;h.recon=true;break;
  case 10:a.heart=clamp(a.heart+9);a.rice+=60;break;
  case 11:if(o.other)G.H.peace(s,o.other,1,c);else a.order=clamp(a.order+7);break;
  case 12:s.nations[s.fid].cash+=75;break;
  case 13:h.recommend=true;break;
  case 14:a.farm=clamp(a.farm+6);if(o.other)G.H.peace(s,o.other,1,c);break;
 }
 G.H.deed(s,G.H.posts[o.job61].k,1,c.notes);
 c.fx.fame+=2+o.job61%5
}
function issueOrder(s,now=false,col=null,type,city,text){
 const q=s.realm,f=F[s.fid],t=ticks(s);
 if(G.Crown?.is(s)&&!col)return;
 if(f.free||s.war||!G.exists(s,s.fid)||s.captive||(!now&&(q.order||t<Math.max(q.rest53||0,q.lastIssue+((q.rest53||0)>q.lastIssue?0:10)))))return;
 const lord=G.ruler(s)||'상관',ls=empire(s,s.fid);
 if(col)type=col.fid===s.fid?0:col.to===s.city?1:12;
 city=col?.to||city||(!q.ordersWon?s.city:one(s,ls))||s.city;
 const names=G.names.filter(n=>!G.house(s,n)&&G.alive(s,n)&&!G.busy(s,n)&&G.place(s,n)===city&&!s.npcs[n]?.prisoner);
 const other=G.cities[city].links.map(n=>s.land[n].owner).find(id=>id&&id!==s.fid&&G.exists(s,id));
 const role=type==null&&!text?G.H.post(s):null,job=role&&jobs61[role.id];
 const elite=type==null&&!text&&(s.rank>=4||role||Math.max(...G.K.map(k=>s.stats[k]))>=90)&&(t+q.ordersWon)%4!==0?G.L.mission?.(s,role):null;
 if(elite!=null)type=G.L.jobs[elite][1];else if(job)type=job[1];
 type=type??(s.rank>=4?one(s,[2,5,6,7,11]):undefined)??(!q.ordersWon?(s.path==='army'?5:8):one(s,s.path==='army'?[2,3,4,5,10,11,6]:[7,8,9,10,6,2,11]));
 if(type===6&&!names.length||type===7&&!other||type===2&&s.land[city].rice<30)type=10;
 q.lastIssue=t;
 const route=G.route(s,city);if(!route)return;
 const reward=col?18:10+s.rank*2+(role?5+role.id%5*2:0),dist=route.time;
 const [min,max]=limits[type],span=dist+Math.min(max,min+Math.floor(s.rank/2)+(type===1||type===12?0:1));
 const due=t+span;
 q.order={issuer:lord,type,city,text:text||duties[type][2],fid:s.fid,start:t,startDue:due-dist-1,due,
  column:col?.uid||0,story:col?.story||null,stage:0,reward,supply:0,other:other||null,person:names[0]||null,travel:dist};
 if(elite!=null){if(role)q.order.job61=role.id;q.order.elite7=elite;q.order.text=G.L.jobs[elite][3];q.order.reward+=10}
 else if(role){
  q.order.job61=role.id;q.order.text=job[3];
  if(role.id===11&&!other)q.order.text='협상에 앞서 도시 질서와 사절단의 안전을 확보하라';
  if(role.id===13&&!names.length)q.order.text='지역 인재의 추천서를 심사하고 후보를 발굴하라'
 }
 if(col)say(s,'긴급 군령 · '+city+' '+duties[type][0]);
}
function alertArmy(s,col){
 const q=s.realm;
 if(!col.target||col.delegate91||col.force91||col.called92)return;
 if(![col.fid,col.target].includes(s.fid)&&!G.campaigns[col.story]?.[1].split(' ').includes(s.fid))return;
 if(q.declined===col.uid||q.order?.column===col.uid||q.order?.story&&!col.story)return;
 issueOrder(s,true,col);
 if(q.order?.column===col.uid)col.called92=true;
}
function sanction(s,c){
 const q=s.realm;q.failures++;s.favor=clamp(s.favor-6);s.stats.loy=clamp(s.stats.loy-4);
 c.notes.push('명령 불이행 · 신임 −6, 충성 −4');say(s,'명령 불이행 · 신임 하락');
 if(q.failures>=3){
  q.failures=0;
  if(s.rank){s.rank--;s.since=s.turn;c.notes.push('한 단계 강등')}
  else G.transfer(s,'ronin',c.notes,'파면');
 }
}
function orderTick(s,c){
 const q=s.realm,o=q.order,t=ticks(s);
 if(o&&(!G.exists(s,o.fid)||o.fid!==s.fid||o.column&&!q.columns.some(a=>a.uid===o.column)||!['상관',G.ruler(s)].includes(o.issuer)))q.order=null;
 else if(o&&t>(o.stage?o.due:o.startDue)){q.order=null;q.declined=o.column;sanction(s,c)}
 if(!q.order&&!s.war){
  const a=q.columns.find(a=>a.target&&!a.called92&&!a.relief&&!a.force91&&!a.delegate91&&a.uid!==q.declined&&[a.fid,a.target].includes(s.fid));
  if(a)alertArmy(s,a);else issueOrder(s);
 }
}
function court(s,arg,r){
 const q=s.realm,o=q.order,err=error=>({error});
 if(arg==='request'&&!o&&!s.war&&!F[s.fid].free){
  issueOrder(s,true);
  if(!q.order)return err('신청할 수 있는 군령이 없습니다.');
  return G.free51(s,G.context(s,'정청','자원 신청'));
 }
 if(!o||o.fid!==s.fid||s.war)return err('현재 집행할 군령이 없습니다.');
 if(o.delegate8)return err('가신이 수행 중입니다.');
 const [name,,key]=G.L.jobs?.[o.elite7]||jobs61[o.job61]||[duties[o.type][0],null,duties[o.type][1]],city=s.land[o.city],t=s.nations[s.fid];
 const c=G.context(s,name,'명령 수락');
 if(['work','yes'].includes(arg)&&G.plan53(s).slack<0)return err('기한 연장이나 다른 대응을 선택하세요.');
 if(arg==='no'){q.order=null;q.declined=o.column;c.choice='거부';sanction(s,c)}
 else if(arg==='delay'&&!o.delay){o.delay=true;o.startDue+=2;o.due+=2;c.choice='연기 허가 · 기한 2순 연장';c.notes.push('적군의 진격은 계속된다')}
 else if(arg==='aid'&&s.grant51!==s.turn&&!o.supply&&t.cash>=12){s.grant51=s.turn;o.supply=12;t.cash-=12;s.budget+=12;c.choice='추가 군비 배정';c.notes.push('군비 +12')}
 else if(arg==='alt'&&!o.alt){
  o.alt=true;c.choice='대안 건의';
  if(o.column){o.text='선봉 대신 보급로를 엄호하라';o.reward+=3}
  else{if(o.elite7!=null){delete o.elite7;delete o.job61;o.reward=10+s.rank*2}if(o.job61!=null){delete o.job61;o.reward=10+s.rank*2}o.type=o.type===10?3:10;o.text=duties[o.type][2]}
 }else if(arg==='yes'&&!o.stage){
  o.stage=1;c.notes.push(o.city+' · '+o.text);
 }else if(arg==='work'&&o.stage){
  if(s.trip)return err('여정 중입니다. 도착하거나 이동을 중지하세요.');
  if(o.column)return G.military(s,'startwar',o.story&&fronts[o.story]?o.story:'border',r);
  const distance=G.route(s,o.city)?.time||0;
  if(distance&&ticks(s)+distance>o.due)return err('도착 기한이 부족합니다. 연기나 거부를 선택하세요.');
  if(s.city!==o.city)return err('임지로 먼저 이동하세요.');
  const ok=G.effective(s,key)+o.supply+Math.floor(r()*36)>=([4,5,6,7].includes(o.type)?41:27);
  c.choice=ok?'완수':'차질';q.order=null;
  if(ok){
   if(o.type===2){const n=Math.min(city.rice,30);city.rice-=n;t.grain+=n}
   if(o.type===3){s.unit.drill=clamp(s.unit.drill+10);city.wall=clamp(city.wall+3)}
   if(o.type===4||o.type===10){city.order=clamp(city.order+7);city.heart=clamp(city.heart+5)}
   if(o.type===5){q.intel=ticks(s)+18;q.recon53=o.city;city.wall=clamp(city.wall+4)}
   if(o.type===6&&o.person&&!G.house(s,o.person)&&G.alive(s,o.person)&&!G.busy(s,o.person)&&G.place(s,o.person)===o.city){G.patch(s,o.person).fid=s.fid;G.bond(s,o.person,10,6);q.stats.defections++;c.notes.push(o.person+' 등용')}
   if(o.type===7&&o.other){const k=[s.fid,o.other].sort().join('/');q.pacts[k]=clamp(G.stance(s,s.fid,o.other)+2,-4,4)}
   if(o.type===8||o.type===9){const k=o.type===8?'farm':'shop';city[k]=clamp(city[k]+6);city.pop+=200}
   c.fx={merit:o.reward,loy:3,fame:3};q.rest53=Math.max(ticks(s)+3+Math.floor(r()*3),o.due);q.ordersWon++;
   c.notes.push('자유 활동 '+(q.rest53-ticks(s)-1)*10+'일 · 긴급 소집 제외');
   if(o.due>ticks(s)+1){s.favor=clamp(s.favor+2);c.notes.push('조기 완수 · 신임 +2')}
   if(o.elite7!=null)G.L.jobEffect(s,o.elite7,c);
   if(o.job61!=null&&G.H.post(s)?.id===o.job61)jobEffect(s,o,c);
   if(o.type===2)G.gain(s,'pol',10,c);
   q.failures=Math.max(0,q.failures-1);
   if(G.people[o.issuer])G.bond(s,o.issuer,3,4);
   G.gain(s,key,22,c);say(s,name+' 완수 · '+o.city);
  }else{c.fx={stress:4,merit:2};G.gain(s,key,9,c)}
 }else return err('이미 처리했거나 이달 군비를 받았거나 국고가 부족합니다.');
 if(['yes','alt','aid','delay'].includes(arg))return G.free51(s,c);
 return G.complete(s,c,r);
}
Object.assign(G,{fronts,duties,initHistory,checkHistory,worldResult,closeStory,issueOrder,orderTick,alertArmy,court});
})();
(()=>{
const G=SG;
// Titles use two measurable accomplishments each. Claiming a goal is optional.
const paths={
 unrivalled:['천하무쌍','무력',85,s=>s.stats.str,'일기토 승리',10,s=>s.count.duels],
 marshal:['백전명장','전역 승리',5,s=>s.wonWars,'전공',120,s=>s.realm.glory],
 thinker:['천하제일 군사','지력',82,s=>s.stats.int,'설전 승리',8,s=>s.count.debates],
 minister:['명재상','정치',75,s=>s.stats.pol,'군령 완수',12,s=>s.realm.ordersWon],
 gracious:['인덕의 장수','친구',5,s=>Object.keys(s.bonds).filter(n=>s.bonds[n]>=40).length,'영입',3,s=>s.count.recruits],
 tycoon:['천하의 거상','재산',1400,s=>s.stats.gold,'상인 활동',25,s=>s.labor.trade||0],
 contender:['난세의 패왕','사병',15,s=>s.guards,'개인 가신',3,s=>s.kin8?G.Kin.list(s).length:s.retainers.length]
};
for(const [id,[title,k,t,f,l,u,g]] of Object.entries(paths)){
 G.goals[id]=[title,100,s=>Math.floor(50*Math.min(1,f(s)/t)+50*Math.min(1,g(s)/u)),s=>k+' '+f(s)+'/'+t+' · '+l+' '+g(s)+'/'+u];
}
G.awardTitles=(s,c)=>{
 for(const id of Object.keys(paths)){
  const [name,n,f]=G.goals[id];
  if(!s.realm.titles.includes(name)&&f(s)>=n){s.realm.titles.push(name);c.notes.push('칭호 획득 · '+name)}
 }
};
})();
