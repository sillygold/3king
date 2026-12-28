(()=>{
const G=SG,F=G.factions;
const ticks=s=>s.turn*3+s.phase;
const regions=[...new Set(G.list.filter(f=>!f.free).map(f=>f.region))];
const homes=['기근을 견딘 소작농 가문','글과 예를 익힌 서원 집안','저잣길을 지킨 장사꾼 집안','무너진 성을 등진 피란민','먼 길을 오간 역참 집안'];
const tales=['빚을 갚아 잃어버린 논을 되찾고 싶다.','불탄 서고에서 건진 한 권이 꿈을 바꿨다.','어릴 적 나를 구한 장수를 찾고 있다.','고향을 지킬 힘을 얻으러 길을 나섰다.','강 너머의 세상을 직접 보고 싶다.'];
function init4(s,r,fresh){
 const f=F[s.fid],i=Math.floor(r()*5);
 Object.assign(s,{phase:0,offset:s.offset||0,tutorial:{},home:homes[i],tale:tales[i],location:f.free?G.pick(regions,r):f.region,
  showCard:false,activity:'',streak:0,news:[],heard:{},pack:{},equip:{},owners:{},skills:{},activeSkills:{},training:{},market:{},claims:[],retainers:[],
  quest:null,done:{},retryQuest:null,war:null,unit:{size:0,type:'보병',morale:65,drill:15,fatigue:0,food:50,arms:15,deputy:null,xp:0},explored:0,wars:0,wonWars:0,discoveries:0,foundGear:0});
 if(G.stock)G.stock(s,r);
 if(fresh){
  s.stats.gold+=i*3;
  const starter=G.pick(['철검','마포옷','역마','산술첩','나무패'],r);
  s.pack[starter]=1;s.equip[G.items[starter].t]=starter;
  const friend=G.findActor(s,{},r,true)||G.ruler(s)||G.findActor(s,{local:true},r)||G.findActor(s,{},r);
  if(friend){G.bond(s,friend,12,6);s.favorites.push(friend)}
  s.goal='first';G.take(s,G.starter(s),r);
 }
}
function valid4(s){
 return s.start>=184&&s.start<=265&&Number.isInteger(s.phase)&&s.phase>=0&&s.phase<=2&&Number.isInteger(s.offset)&&s.offset>=0&&s.offset<12&&regions.includes(s.location)&&!!s.unit&&!!s.tutorial&&Array.isArray(s.news)&&s.news.every(x=>G.byId[x.id]?.parties&&typeof x.date==='string')&&(!G.checkAdventure||G.checkAdventure(s));
}
Object.assign(G,{init4,ticks,valid4,regions});
})();
(()=>{
const G=SG,F=G.factions;
const friends=s=>Object.keys(s.bonds).filter(n=>s.bonds[n]>=40&&G.alive(s,n)).length;
const countGrade=(s,g)=>Object.keys(s.pack).filter(n=>G.items[n]?.grade>=g).length;
const level=s=>Math.min(5,Math.floor((s.labor[G.career(s)]||0)/6));
const milestones={
 first:['첫 임무',1,s=>Object.keys(s.done).length],arm:['첫 장비',1,s=>countGrade(s,0)],muscle:['무력 50',50,s=>s.stats.str],duel:['대련 첫 승',1,s=>s.count.duels],friend:['장수와 벗이 되기',1,friends],
 centurion:['백인장',2,s=>G.career(s)==='army'?s.rank:0],troop:['병력 500명',500,s=>s.unit.size],rare:['희귀 이상 장비 세 종류',3,s=>countGrade(s,2)],teacher:['명장에게 배우기',1,s=>s.count.lessons],three:['세 인재 등용',3,s=>s.count.recruits],
 legend:['전설 명품 획득',1,s=>countGrade(s,4)],craft:['직업 숙련 5단계',5,level],war:['첫 출정 승리',1,s=>s.wonWars],war5:['다섯 전역 제패',5,s=>s.wonWars],hero:['영웅 임무',1,s=>Object.keys(s.done).filter(id=>G.quests[id].level>=4).length],
 rescue:['열 번의 의뢰',10,s=>Object.keys(s.done).length],sub:['개인 가신',1,s=>s.kin8?G.Kin.list(s).length:s.retainers.length],student:['기술 수집가',10,s=>Object.keys(s.skills).length],master:['숙련 30',30,s=>Math.max(0,...Object.values(s.skills))],
 heal:['명의의 길',20,s=>s.count.patients],traveler:['다섯 번의 탐험',5,s=>s.explored],sages:['설전 10승',10,s=>s.count.debates],heroic:['명장과 세 번 겨루어 승리',3,s=>s.count.giant]
};
Object.assign(G.goals,milestones);
const unlocked=s=>G.goals[s.goal]&&G.goals[s.goal][2](s)>=G.goals[s.goal][1]&&!s.claims.includes(s.goal);
function afterAction(s,c,r){
 G.refreshWorld(s);
 if(s.contract&&(G.ticks(s)>s.contract.due||s.contract.fid!==s.fid)){s.lastJob=s.contract.i;s.contract=null;c.notes.push('지역 의뢰 기한 또는 소속 변경으로 종료')}
 if(c.fid!==s.fid){
  if(s.realm){s.realm.order=null;s.realm.victor=null;s.realm.failures=0}
  s.trip=null;s.roadEvent=null;
  if(c.stay52)c.notes.push(s.city+' 체류 · 새 본거지는 지도에서 이동');
  else if(!F[s.fid].free)G.post(s,G.home(s,s.fid));
  s.budget=0;
  if(s.war){s.war=null;c.notes.push('소속 변경 · 전역 종료')}
  if(!c.notes.some(x=>x.includes('계승')))s.unit.size=0;
 }
 if(s.quest&&(s.quest.fid!==s.fid||G.ticks(s)>s.quest.due))G.crisis(s,c,'기한 만료 또는 소속 변경');
 if(s.quest&&G.people[s.quest.patron]&&!G.alive(s,s.quest.patron))s.quest.patron=G.ruler(s)||'마을 어른';
 if(s.quest?.enemy&&(!G.alive(s,s.quest.enemy)||G.house(s,s.quest.enemy)===s.fid||s.npcs[s.quest.enemy]?.prisoner))s.quest.enemy=null;
 G.syncUnit?.(s,c);if(s.end)return;
 G.progress(s,c,r);G.awardTitles(s,c);
 if(c.action==='work'&&s.labor[G.career(s)]%6===0&&s.labor[G.career(s)]<=30){
  c.notes.push('직업 숙련 '+level(s)+'단계 · 수입 증가');G.teach(s,G.career(s)==='army'?0:3,c,r);
 }
 if(unlocked(s)&&!s.log[0]?.notes.includes('목표 달성 · 보상 받기'))c.notes.push('목표 달성 · 보상 받기');
}
function travel(s,place){return G.route(s,place)?.time??null}
function command(s,op,arg,r=Math.random){
 const err=error=>({error});
 if(s.battle||s.end)return err('진행 중인 대결을 먼저 마치세요.');
 if(G.required(s)&&!(op==='walk'&&G.depart52(s,arg))&&!(op==='startwar'&&s.card===arg)&&op!=='claim')return err('긴급 사건을 먼저 확인하세요.');
 if(s.war&&!['tactic','war','field','unit'].includes(op))return err('전역을 먼저 마치세요.');
 if(op==='court')return G.court(s,arg,r);
 if(op==='tactic')return G.tactic(s,arg,r);
 if(op==='custody')return G.custody(s,arg,r);
 if(op==='contract')return G.contract(s,arg,r);
 if(op==='guards')return G.privateArmy(s,arg,r);
 if(op==='walk')return G.walk(s,arg,r);
 if(op==='letter'||op==='envoy'){
  const cost=op==='letter'?2:8;if(!G.alive(s,arg)||s.stats.gold<cost||s.npcs[arg]?.prisoner)return err('해당 인물 또는 재산을 확인하세요.');
  const msg=G.context(s,cost===2?'서신 교류':'사신 파견',arg);msg.fx.gold=-cost;msg.ticks=cost===2?1:2;
  G.bond(s,arg,cost===2?3:7,cost===2?1:4);G.gain(s,'cha',cost===2?7:15,msg);msg.notes.push(arg+' · 친밀도 '+s.bonds[arg]);
  return G.complete(s,msg,r);
 }
 if(op==='profession')return G.profession(s,r);
 if(op==='quest')return s.quest?G.questAction(s,+arg,r):err('의뢰 없음');
 if(['unit','war','startwar','field'].includes(op))return G.military(s,op,arg,r);
 const c=G.context(s,'여정',op);c.action=op;
 switch(op){
 case 'claim':
  if(!unlocked(s))return err('수령할 보상이 없습니다.');
  s.claims.push(s.goal);c.choice=G.goals[s.goal][0];s.goal=null;c.fx.gold=18;c.notes.push('목표 보상');c.ticks=0;break;
 case 'support':{
  const item=s.news.find(x=>x.id===arg);
  if(!item||!G.newsReady(s,G.byId[arg])||G.scope(s,G.byId[arg])!=='간접'||item.how!=='간접'||item.sent||s.stats.gold<8||!G.hist.some(e=>e.id===arg&&G.time(s)-e.date*12-e.at<e.window))return err('지원 기한 경과 또는 자금 부족');
  c.choice='구호 자금 전달';c.fx={gold:-8,fame:3,merit:4};item.sent=true;break}
 case 'travel':return G.walk(s,arg,r);
 case 'explore':{
  c.choice=s.location+' 탐험';s.explored++;const v=r();G.gain(s,'int',11,c);
  if(v<.32)G.loot(s,c,r,v<.008?4:v<.045?3:v<.16?2:1);
  else if(v<.65){c.fx.gold=12;c.notes.push('옛 상단의 주머니');G.gain(s,'pol',12,c)}
  else {c.notes.push('잊힌 길목을 기록했다');G.gain(s,'int',10,c);c.fx.fame=2}
  c.fx.hp=-3;break}
 case 'use':
  if(!s.pack[arg]||!['약재','군량','예물'].includes(arg))return err('보유 물품을 확인하세요.');
  if(arg==='약재'){G.cure(s,5);c.fx.hp=24;s.medicine++}
  if(arg==='군량')s.unit.food=G.clamp(s.unit.food+45);
  if(arg==='예물'){
   const n=s.favorites.find(n=>G.alive(s,n)&&G.place(s,n)===s.city)||G.names.find(n=>n===G.ruler(s)&&G.place(s,n)===s.city);if(!n)return err('관심 인물을 먼저 등록하세요.');
   G.bond(s,n,15,7);c.notes.push(n+'에게 전달 · 친밀도 '+s.bonds[n])
  }
  c.choice=arg+' 사용';if(!--s.pack[arg])delete s.pack[arg];break;
 default:return err('잘못된 행동');
 }
 return G.complete(s,c,r);
}
Object.assign(G,{level,command,travel,unlocked,afterAction});
})();
