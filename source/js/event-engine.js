(()=>{
const G=SG,{events,option,people,factions:F,year,age,month,active,alive,pick,expired,clamp}=G;
const byId=G.byId=Object.fromEntries(events.map(e=>[e.id,e]));
const calendar={yellow:3,eunuch:8,throne:9,league:1,gate:3,border:6,dong:4,xu:9,land:8,court:8,dian:1,lu:11,zan:2,shao:10,cottage:11,bridge:10,fleet:11,pass:8,city:6,temple:8,jing:11,dynasty:10,yiling:6,tribes:7,north:3,stars:8,fort:8,gaoping:1,shu:10,wu:1};
const officerOnly='tax trial registry envoy gift map elder c_spy'.split(' ');
const low='boat c_food c_night_watch c_gamble c_fire c_wounded rope torch boot flag wine muster forge salt well bell mill horse letter hunt inn cart ox flood tea kite lost rider chess orphanage iron fair l_brother'.split(' ');
const anyFree='rain fever rash tea lamp lantern song songbook soup well hunt inn letter letter2 elder refuge chess book c_book'.split(' ');
const groups=[['식량',/군량|굶주|보급|배급|식량/],['화재',/불씨|불길|화공|횃불/],['질병',/역병|약초|병상|오한|열병/],['수해',/장마|홍수|물난리/],['잠입',/첩자|밀서|내통/],['기마',/기병|말안장|군마|고삐/],['궁술',/활시위|화살|궁술/],['정치',/뇌물|부패|횡령/],['도적',/산적|도적/],['무예',/창술|대련|일기토/],['장부',/장부|호적|세금/],['고향',/고향|향수/],['술',/술잔|잔치|연회/],['방어',/수비|성문|성벽/]];
const involved={
 h_lu:'여포',h_shao:'원소 조조',h_fleet:'조조 손권',h_yiling:'유비',h_cottage:'유비',h_shu:'강유',h_gaoping:'조상',h_league:'동탁',h_xu:'조조',h_pass:'한수',h_fort:'공손연',d_wangyun:'동탁',h_bridge:'유비 장비',
 c3_h190_luoyang:'동탁',c3_h195_emperor:'이각 곽사',c3_h234_wuzhang2:'제갈량 사마의',c3_h257_shouchun:'사마소',c3_f_sunquan_tiger:'장소',c3_f_yuanshao_split:'곽도',c3_f_hanfu:'원소',c3_f_taoqian:'미축',c3_f_zhangmiao2:'조조 원소',c3_f_baoxin:'조조 원소',c3_f_wangkuang:'동탁 왕광',c3_f_zangba:'손관',c3_f_guosi:'이각',c3_f_niufu:'우보',c3_f_hanxuan2:'위연',c3_f_jinxuan:'금선 공지',c3_f_liuzhang:'유비 장송 황권',c3_f_liuyao:'유요 허소',c3_f_wanglang:'손책 왕랑',c3_f_yongkai:'손권 여개',c3_f_baibo2:'우보',c3_f_wei2:'제갈량',c3_f_sima2:'사마사',c3_f_caoshuang:'조상',m3_ev_fac_yuan_tan:'원상',m3_ev_fac_zhang_chao:'장막',m3_ev_fac_wang_kuang:'동탁',m3_ev_fac_li_jue:'곽사',m3_ev_fac_liu_qi:'조조',m3_ev_fac_han_xuan:'황충',m3_ev_fac_liu_yao:'손책',m3_ev_fac_gongsun_yuan:'사마의'
};
const bucket=new Map(),hist=[];
for(const e of events){
 e.kind??=e.tag;e.fids??=e.faction?[e.faction]:null;
 if(e.speaker==='한헌제')e.speaker='헌제';
 if(e.id==='c3_h184_guangzong2')e.forbiddenFlags=['yellow'];
 if(e.id==='h_yiling')e.forbiddenFlags=['jing'];
 if(e.id==='h_gate')e.requires=['dong'];
 if(e.id==='h_shu')e.forbiddenFlags=['north','stars'];
 if(e.id==='h_stars')e.forbiddenFlags=['north'];
 if(involved[e.id])e.requiredCharacters=involved[e.id].split(' ');
 if(e.id==='c3_h234_wuzhang2'){e.at=7;e.window=2;e.forbiddenFlags=['north']}
 if(e.id==='c3_h219_baiyi')e.at=10;
 if(e.id==='c3_f_shu3')e.from=235;
 if(e.id==='c3_f_wei2'){e.from=228;e.to=234}
 if(e.id==='c3_f_lijue')e.forbiddenFlags=['dong'];
 if(e.id==='c3_f_gsgong')e.from=224;
 if(e.id==='c3_f_guosi')e.to=197;
 if(e.id==='c3_f_niufu')e.to=192;
 if(e.id==='c3_f_hanfu')e.to=191;
 if(e.id==='seed'||e.id==='rice'||e.id==='kiln'){e.maxRank=1;e.maxWealth=90}
 if(e.id==='boat')e.maxFame=40;
 if(e.id==='m3_cm_57')e.injured=true;
 if(e.id==='c3_o_orphan')e.minAge=20;
 if(e.id==='m3_cm_54'||e.id==='m3_cm_55'||e.id==='m3_cm_51')e.employed=true;
 if(e.id==='h_dynasty')e.forbiddenFlags=['fleet'];
 if(e.id==='h_gaoping')e.forbiddenFlags=['fleet'];
 if(e.id==='h_shu')e.requiresAll=['wei','shu'];
 if(e.id==='h_fleet')e.requiresAll=['cao','quan'];
 if(e.id==='h_shao')e.requiresAll=['cao','shao'];
 if(e.id==='h_yiling')e.requiresAll=['shu','wu'];
 if(e.id==='h_lu')e.requiresAll=['cao','lu'];
 if(e.id==='h_gaoping')e.requiresAll=['caoshuang','sima','wei'];
 if(e.id==='h_wu')e.requiresAll=['wu','west'];
 if(e.id==='h_yellow')e.requiresAll=['yellow','han'];
 if(e.id==='h_fort')e.requiresAll=['wei','yuanG'];
 if(e.id==='h_north'||e.id==='h_stars')e.requiresAll=['wei','shu'];
 if(e.id==='c3_c_yangtze')e.maxRank=1;
 if(e.id==='c3_f_shu2')e.from=223;
 if(e.id==='c3_n_hermit')e.requiredCharacters=['사마휘'];
 if(e.id==='after_lu')e.requiredCharacters=['진궁'];
 if(['c3_f_wu_sea','c3_c_envoy'].includes(e.id))e.long=true;
 for(const c of e.choices){
  const times=Object.values(c.results||{}).map(v=>v.months||1);
  if(times.length&&Math.max(...times)>1)c.period=Math.min(...times)+'~'+Math.max(...times)+'개월';
 }
 if(e.id==='h_gaoping')e.requiredCharacters=['조상'];
 if(e.group==='역사'){
  e.at??=calendar[e.flag];e.window??=3;hist.push(e);
 }
 if(e.arc==='arc0'){e.enemy=true;e.employed=true}
 
 if(low.includes(e.id))e.maxRank=1;
 if(e.id==='boat')e.maxWealth=65;
 if(e.id==='d_treasure'){e.requiredLocation='낙양';e.requiredCharacters=['동탁'];e.months=[2,3,4]}
 if(officerOnly.includes(e.id))e.minRank=Math.max(1,e.minRank||0);
 if(e.id==='l_cao_invite')e.requiredCharacters=['조조'];
 if(e.id==='sp_lubu'){e.min.str=78;e.requiredRelationship={name:'여포',min:30}}
 if(e.id==='sp_zhuge'){e.min.int=80;e.minRank=3;e.allowedCareers=['strategist','civil']}
 if(e.id==='y_surrender'){e.forbiddenFlags=['yellow'];e.to=185;e.requiredCharacters=['유비']}
 if(e.id==='oath')e.requiredRelationship={name:'여포',min:12};
 if(e.id==='c3_c_old_wound')e.injured=true;
 if(e.fids)for(const id of e.fids)if(!F[id].events.includes(e.id)&&e.group==='세력')F[id].events.push(e.id);
 if(e.group==='공용'&&!anyFree.includes(e.id)&&!e.allowedCareers){
  if(['정치','군영생활','보급','전투','배신','귀순'].includes(e.kind)||e.id.startsWith('m3_cm_')&&e.maxRank!=null)e.employed=true;
  if(e.maxRank===undefined&&!['일상생활','질병','훈련','경제','인간관계'].includes(e.kind)&&!e.minRank)e.maxRank=2;
  if(/짐꾼|막일|신병인|신참|장작|품을 팔|일손|삯을|갑옷을 닦|보초|주사위|취사|내 몫/.test(e.text))e.maxRank=1;
 }
 e.category=e.group==='역사'?'역사':e.fids&&!e.free?'세력':e.group==='돌발'||e.group==='특수'?'돌발':e.group==='연속'||e.kind==='인간관계'||e.group==='가상'?'인연':e.group==='직업'||e.employed||e.maxRank!=null||e.minRank!=null||e.free?'직업':'일상';
 e.semanticGroup??=groups.find(([,re])=>re.test(e.text))?.[0]||e.kind;
 if(['직업','돌발','연속','세력'].includes(e.semanticGroup))e.semanticGroup=e.speaker;
 e.cool=Math.max(e.cool||0,e.category==='돌발'?60:people[e.speaker]?48:e.category==='직업'||e.category==='세력'?36:24);
 if(e.category==='역사'){e.once=true;e.semanticGroup=e.tag}
}
function base(s,e,career){
 const f=F[s.fid];
 if(e.fids&&!e.fids.includes(s.fid)||e.free&&!f.free||e.employed&&f.free)return false;
 if(e.origin&&s.origin!==e.origin||e.minRank>s.rank||e.maxRank<s.rank)return false;
 if(e.allowedCareers&&!e.allowedCareers.includes(career)||e.excludedCareers?.includes(career)||e.factionTypes&&!e.factionTypes.includes(f.type))return false;
 if(e.regions&&!e.regions.includes(s.location)||e.region&&e.region!==s.location||e.requiredLocation&&![s.city,s.location].includes(e.requiredLocation))return false;
 if(e.group==='가상'&&s.mode!=='fiction')return false;
 if(e.id==='boat'&&!['farm','ronin','militia','army','hunter'].includes(career))return false;
 if(['civil','strategist','medic','trade','farm','smith','sage'].includes(career)&&['군영생활','전투'].includes(e.kind)&&!e.fids)return false;
 return true;
}
function valid(s,e,w){
 const y=year(s),seen=s.seen[e.id];
 if(e.parties&&s.mode==='history'){
  if(s.trip||s.captive)return false;
  const h=s.realm?.history[e.id];
  if(h&&h.status!=='선택 대기'&&!(h.status==='완료'&&!e.parties.includes(s.fid)))return false;
  if(!e.parties.some(x=>G.exists(s,x))||e.flag&&s.flags[e.flag])return false;
 }
 if(e.stage){
  const a=s.stories[e.arc];
  if(!a||a.next!==e.id||a.due>s.turn||a.fid&&a.fid!==s.fid||a.name&&(!alive(s,a.name)||G.house(s,a.name)!==a.house||s.npcs[a.name]?.prisoner||s.realm?.npcPrison[a.name]))return false;
 }
 if(seen!=null&&(e.once||s.turn-seen<e.cool))return false;
 if(e.maxFame<s.stats.fame||e.minAge>age(s)||e.maxAge<age(s)||e.maxWealth<s.stats.gold||e.injured&&!s.injuries)return false;
 if(e.previous&&!s.choices.includes(e.previous)||e.ifFlag&&!s.flags[e.ifFlag]||e.flagNeeded&&!s.flags[e.flagNeeded]||e.notFlag&&s.flags[e.notFlag])return false;
 if(e.requiredFlags?.some(k=>!s.flags[k])||e.forbiddenFlags?.some(k=>s.flags[k]))return false;
 if(e.delayFlag&&s.turn-(s.flagTime[e.delayFlag]??s.turn)<24)return false;
 if(e.min&&Object.entries(e.min).some(([k,n])=>s.stats[k]<n)||e.max&&Object.entries(e.max).some(([k,n])=>s.stats[k]>n))return false;
 if(s.mode==='history'){
  if(e.long&&(schedule[y]||[]).concat(schedule[y+1]||[]).some(h=>{
   const wait=(h.date-y)*12+h.at-month(s);
   return wait>0&&wait<6&&s.seen[h.id]==null;
  }))return false;
  if(e.date&&e.at){if(e.date<s.start)return false;let d=(y-e.date)*12+month(s)-e.at;if(d<0||d>=e.window)return false}
  else if(e.date&&e.date!==y)return false;
  if(y<e.from||y>e.to||e.months&&!e.months.includes(month(s)))return false;
 }
 if(e.requiresAll&&!e.requiresAll.every(k=>w.ids.has(k)))return false;
 if(e.requires&&!e.requires.some(k=>w.ids.has(k)))return false;
 if(e.requiredCharacters?.some(k=>!alive(s,k)||s.npcs[k]?.prisoner||s.realm?.npcPrison[k]))return false;
 if(e.requiredRelationship&&(s.bonds[e.requiredRelationship.name]||0)<e.requiredRelationship.min)return false;
 if(people[e.speaker]){
  if(!alive(s,e.speaker)||s.npcs[e.speaker]?.prisoner||s.realm?.npcPrison[e.speaker])return false;
  if(e.fids&&!F[s.fid].free&&e.category==='세력'&&e.id!=='y_surrender'&&e.id!=='c3_f_liudai'&&G.house(s,e.speaker)!==s.fid)return false;
 }
 if(e.id==='refuge'||e.id==='hire')return w.all.some(v=>v.id!==s.fid);
 return true;
}
const parties={
 yellow:'yellow han he liu jian',eunuch:'he ten han shao',throne:'dong han ten',league:'dong cao shao shuY jian zan liu hanfu dai guang bao qiao mo kong',gate:'dong cao shao shuY jian zan liu',
 border:'hanfu shao zan',dong:'dong han',xu:'cao tao liu kong',land:'tao liu',court:'cao han yang white',dian:'cao xiu',lu:'lu cao liu',zan:'zan shao',shao:'shao cao liu',cottage:'liu',bridge:'liu cao',fleet:'cao quan liu qi',pass:'cao ma sui',city:'liu zhang',temple:'cao luZ',jing:'cao liu quan',dynasty:'han wei cao',yiling:'shu wu quan',tribes:'shu meng yong gao zhou',north:'shu wei',stars:'shu wei',fort:'wei yuanG',gaoping:'sima wei caoshuang',shu:'shu wei sima',wu:'wu west'
};
for(const e of hist)e.parties=e.fids||parties[e.flag].split(' ');
function scope(s,e){
 if(!e.parties||e.parties.includes(s.fid))return '직접';
 const region=s.location||F[s.fid].region;
 return e.parties.some(id=>G.exists(s,id)&&(G.ally(s,id)||region===F[id].region))?'간접':'소식';
}
function news(s,r){
 if(!G.historical54(s)||!s.news)return;
 for(const e of schedule[year(s)]||[]){
  if(s.heard[e.id]||!valid(s,e,G.world(s)))continue;
  const how=scope(s,e);if(how==='직접')continue;
  s.heard[e.id]=true;s.news.unshift({id:e.id,date:G.date(s),how});
 }
}
G.newsReady=(s,e)=>!!e?.parties&&s.mode==='history'&&scope(s,e)!=='직접'&&valid(s,e,G.world(s));
Object.assign(G,{hist,scope,news});
function matches(s,e){return scope(s,e)==='직접'&&base(s,e,G.career(s))&&valid(s,e,G.world(s))}
function pool(s){
 const key=[s.mode,s.fid,s.path,s.rank,s.origin,s.location,s.city].join('/');
 if(!bucket.has(key))bucket.set(key,events.filter(e=>!e.stage&&!(e.group==='역사'&&s.mode==='history')&&base(s,e,G.career(s))));
 return bucket.get(key);
}
const category=e=>e.group==='역사'?'역사 사건':e.group==='세력'?'세력 전용':e.group==='연속'?'인연 · '+(e.step+1)+'막':e.group==='돌발'?'돌발 사건':e.group==='특수'?'희귀 사건':e.tag;
function format(s,str){
 const who=s.actor||'동료',foe=F[s.foe]?.name||'이웃 군영';
 return str.replace(/\{(lord|mate|foe|fac|near|hero)(?::([^}]+))?\}/g,(_,k,j)=>{
  const v=({lord:G.Crown?.is(s)?'정청':G.ruler(s)||'상관',mate:who,foe,fac:F[s.fid].name,near:foe,hero:who})[k];
  return v+(j?((v.charCodeAt(v.length-1)-44032)%28?j:({이:'가',은:'는',과:'와',을:'를',으로:'로'}[j]||j)):'');
 });
}
function bind(s,e){
 if(!e.dynamic&&!e.text.includes('{')&&!/[{$]/.test(e.speaker)&&!e.choices.some(c=>c.label.includes('{')))return e;
 const speaker=e.speaker.startsWith('$')?(s.actor||'전령'):format(s,e.speaker);
 return {...e,speaker,text:format(s,e.text),choices:e.choices.map(c=>({...c,label:format(s,c.label)}))};
}
function system(id,tag,speaker,text,...codes){
 return {id,group:'상황',tag,speaker,text,choices:codes.map(option)};
}
function current(s){
 const k=s.card;
 if(Object.hasOwn(G.catalog54,k))return G.read54(s,G.catalog54[k]);
 if(Object.hasOwn(byId,k))return G.card52(s,bind(s,byId[k]));
 if(s.pending?.id===k)return G.pendingCard(s);
 const f=G.Crown?.meta(s,s.fid)||F[s.fid],ruler=G.Crown?.is(s)?'정청':SG.ruler(s)||'상관';
 switch(k){
 case 'medical':{
  const e=system(k,'진료 요청','의원','쉬어도 낫지 않는 상처와 병은 따로 치료해야 합니다. 약값이 부족하다면 마을의 일을 도와 갚으세요.','의원을 부른다/체26재-9심-8///clinic','일손으로 갚는다/체17심7명-2///charity','아직 버틸 수 있다/심3');
  if(s.stats.hp<=16){
   e.text='건강 위기 · 지금은 활동을 멈추고 진료를 받아야 합니다. 치료를 거부하면 다음 한 달 안에 사망할 수 있습니다.';
   if(s.rescue55>G.ticks(s))e.choices.pop();
   else e.choices[2].label='치료 거부 · 사망 위험'
  }
  e.choices[0].cost=9;return e;
 }
 case 'routine':return system(k,'일상생활','기록관','길었던 한 달을 갈무리한다. 새달을 어떻게 맞을까?','기록을 정리한다/지2심-5','몸을 푼다/체6무2');
 case 'quiet':return system(k,'일상생활','여행자','한적한 역참에 찬 바람이 분다. 다음 소식을 기다리며 신을 벗었다.','발을 씻고 쉰다/체9심-4','마당을 쓴다/명3체-1');
 case 'fall':{
  const a=active(s).filter(v=>v.id!==s.fid);
  const victor=a.find(v=>v.id===s.realm?.victor)||a.find(v=>v.id===({yellow:'han',dong:'jue',zan:'shao',lu:'cao',shu:'wei',wu:'west',shao:'cao',liu:'wei',zhang:'liu',yuanG:'wei',han:'wei'})[f.id])||a.find(v=>v.major)||a[0];
  const choices=s.lost.includes(f.id)?[]:['끝까지 지킨다/무5명12충10/통53/체-26/defend'];
  if(victor)choices.push(victor.name+' 귀순/심6///join:'+victor.id);
  if(a.length>1)choices.push('타 세력에 망명/심4///exile');
  choices.push('무소속이 된다/심-8///work','잔병을 모아 의용군을 꾸린다/명9통5/통55/체-12/independent');
  return system(k,'세력 위기',ruler,`${f.name}의 깃발이 쓰러진다. 성문이 열리기 전, 누구와 운명을 함께하겠는가?`,...choices);
 }
 case 'courtMartial':return system(k,'군율 위반','감찰관','충성을 의심받아 포승에 묶였다. 판결을 뒤집으려다 실패하면 처형될 수 있다.','증거를 들어 항변한다/충38정4/정48/체-20/trial','파면을 받아들인다/명-5///dismiss','옥살이로 갚는다/체-9심12충27공-12////2');
 case 'ill':return system(k,'질병','의원','긴장이 한계에 이르러 밤새 열이 끓는다. 지금은 발길을 멈춰야 한다.','두 달 푹 쉰다/심-62체20재-8////2','일을 줄인다/심-37공-6체5',...(!f.free?['군영을 떠난다/심-55명-3///dismiss']:[]));
 case 'poor':if(s.rank>=2)return system(k,'재정 위기','집사','개인 금고가 비었습니다. 이달 녹봉이 들어오기 전까지 가솔의 살림을 어찌할까요?','사비 지출을 줄인다/재9심5','봉록을 앞당긴다/재15명-4');return system(k,'빈곤','죽집 주인','동전 한 닢이 없구려. 일손을 보태겠소, 다음에 갚겠소?','장작을 팬다/체-4재11무3','외상으로 먹는다/재4명-3체8');
 case 'promote':return system(k,'승진',ruler,`그동안의 공을 높이 사서 ‘${SG.ranks(s)[s.rank+1]}’ 자리를 권하네. 더 무거운 책임을 지겠는가?`,'직책을 받는다/명4심6///promote','공을 나눈다/매4충8공-6///decline');
 case 'treaty':{
  const t=s.treaty;
  return system(k,'외교',SG.ruler(s,F[t.a])||'사신',`${F[t.a].name} · ${F[t.b].name} 사이에 ${t.ally?'동맹이 맺어졌다. 교역로를 열어 보겠는가?':'충돌이 벌어졌다. 국경을 넘어 피란민이 몰려온다.'}`,
  ...(t.ally?['교역로를 연다/재19공7/정44/재-7','사절을 접대한다/매4명4체-4']:['휴전을 청한다/정7공14/매48/체-8','후방을 지킨다/통5심4']));
 }
 default:throw Error('알 수 없는 사건');
 }
}
const schedule={};
for(const e of hist.sort((a,b)=>a.at-b.at)){
 for(let i=e.date;i<=e.date+(e.at+e.window>13?1:0);i++)(schedule[i]??=[]).push(e);
}
const splits=[['역사',10],['세력',20],['직업',25],['인연',15],['돌발',15],['일상',15]];
const index=new WeakMap();
function present(s,e,r){
 if(/[{$]/.test(e.speaker)||e.text.includes('{')||e.dynamic){
  const ally=e.speaker==='$mate';
  s.actor=e.speaker==='$lord'?(G.people[G.ruler(s)]?G.ruler(s):null):e.speaker.startsWith('$')||e.text.includes('{mate')||e.text.includes('{hero')?s.stories[e.arc]?.name||G.findActor(s,e,r,ally):null;
  if(!s.actor&&e.dynamic)return null;
  if(s.city&&e.local&&s.actor&&!G.local52(s,s.actor)){s.actor=null;return null}
  s.foe=pick(active(s).filter(f=>f.id!==s.fid),r)?.id||null;
 }
 return e.id;
}
function draw(s,r=Math.random,extra=false){
 s.actor=null;s.foe=null;s.pending=null;
 if(s.war)return 'quiet';
 if(s.captive){s.pending={id:'rescue'};return 'rescue'}
 if(expired(s))return 'fall';
 news(s,r);
 const f=F[s.fid],w=G.world(s);
 if(!f.free&&!s.stats.loy)return 'courtMartial';
 if((!s.death54||s.death54==='hero')&&s.stats.hp<=16)return 'medical';
 if(s.stats.stress>=100)return 'ill';
 if(G.historical54(s))for(const e of schedule[year(s)]||[])if(matches(s,e)&&!(s.realm?.history[e.id]&&G.fronts[e.id]))return e.id;
 for(const key in s.flags){const a=byId['after_'+key];if(a&&s.recent[s.recent.length-1]!==a.semanticGroup&&s.turn-s.flagTime[key]>=4&&matches(s,a))return a.id}
 const pending=G.nextPending(s,r);
 if(pending)return pending;
 if((s.conditions.전염병||s.conditions.중상||s.conditions.만성질환)&&s.stats.hp<48&&s.turn-(s.seen.medical??-6)>=6)return 'medical';

 if(!s.stats.gold&&s.turn-(s.seen.poor??-10)>=6)return 'poor';
 if(G.eligible(s)&&s.turn-(s.seen.promote??-6)>=6)return 'promote';
 for(const [arc,h] of Object.entries(s.stories)){
  if(h.due>s.turn)continue;
  const e=byId[h.next];
  if(!matches(s,e)||h.name&&(!alive(s,h.name)||s.npcs[h.name]?.prisoner||s.npcs[h.name]?.hurtUntil>s.turn||G.house(s,h.name)!==h.house)||h.fid&&h.fid!==s.fid){
   delete s.stories[arc];s.count.interrupted++;s.milestones.push(G.date(s)+' · '+e.tag+'의 인연이 끊어졌다.');continue;
  }
  if(s.recent[s.recent.length-1]!==arc)return present(s,e,r)||e.id;
 }
 const story=G.pick54(s,r);
 if(story)return story;
 if(s.mode==='fiction'&&s.treaty&&s.turn-(s.seen.treaty??0)>=24&&r()<.09)return 'treaty';
 if(s.turn===0){
  const opening=f.events.map(id=>byId[id]).find(e=>e&&matches(s,e));
  if(opening)return present(s,opening,r)||opening.id;
 }
 if(s.fid==='yellow'&&month(s)>3&&!s.recent.includes(byId.y_surrender.semanticGroup,-3)&&matches(s,byId.y_surrender))return 'y_surrender';
 const candidates=pool(s);
 if(!index.has(candidates)){const groups={};for(const e of candidates)(groups[e.category]??=[]).push(e);index.set(candidates,groups)}
 const groups=index.get(candidates);
 let options=splits.filter(([k])=>groups[k]);
 if(extra&&r()<.15)options=[['돌발',1],...options.map(([k,n])=>[k,n*.0001])];
 while(options.length){
  let t=r()*options.reduce((a,b)=>a+b[1],0);
  const idx=options.findIndex(([,p])=>(t-=p)<0);
  const [[kind]]=options.splice(idx<0?0:idx,1);
  let weight=0,chosen=null;
  for(const e of groups[kind]||[]){
   if(e.id===s.card||scope(s,e)!=='직접'||!valid(s,e,w)||s.recent.includes(e.semanticGroup,-3)||e.chance&&r()>=e.chance)continue;
   let value=s.seen[e.id]==null?(e.category==='돌발'||e.category==='세력'?7:4):Math.min(3,(s.turn-s.seen[e.id])/e.cool);
   if(s.recent.includes(e.semanticGroup))value*=.35;
   if(s.seen[e.id]!=null)value*=.015;
   if(e.kind==='전투'&&!s.war)value*=.18;
   if(s.activity===e.kind||s.activity===e.category)value*=5;
   if(r()*(weight+=value)<value)chosen=e;
  }
  if(chosen){const id=present(s,chosen,r);if(id)return id}
 }
 s.exhaustions++;s.debug=G.date(s)+' · 유효 후보 없음 (소속·직업·시기·인물·재등장 조건 검사 후)';
 return s.card==='quiet'?'routine':'quiet';
}
function chance(s,c){
 if(!c.test)return 100;
 const skill=G.K.includes(c.test)?G.effective(s,c.test):s.stats[c.test];
 return clamp(Math.round(55+(skill-c.dc)*1.14-s.stats.stress*.12+G.bonus(s,'roll')+(c.rankBonus||0)*s.rank),5,95);
}
function risk(s,c){
 const n=chance(s,c);
 return n===100?(c.fx.hp<=-6?'낮은 위험':'안전'):n>=68?'낮은 위험':n>=48?'보통':n>=28?'높은 위험':'매우 높은 위험';
}
const required=s=>!!G.catalog54[s.card]?.north||['fall','ill','courtMartial','promote','medical'].includes(s.card)||!!s.pending||!!byId[s.card]?.stage||!!(s.mode==='history'&&byId[s.card]?.mandatory);
Object.assign(G,{category,matches,current,draw,chance,risk,format,required,system});
})();
