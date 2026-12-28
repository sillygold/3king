(()=>{
const G=SG,K=G.Kin,T=G.ticks,E=x=>G.escape(String(x??''));
const roof='<svg viewBox="0 0 200 110" aria-hidden="true"><circle cx="145" cy="36" r="29" fill="#fbd784"/><path fill="#8fa593" d="M0 105L54 50l24 17 20-31 38 33 34-17 30 13v45H0"/><path fill="#082825" d="M0 101l21-11 19 3 26-12 35 9V67l-24-6q26 0 45-20l4-12 4 12q20 20 45 20l-24 6v21l24-4 25 10v16H0"/><path fill="#ffdb87" d="M108 68h9v18h-9zm13 0h9v18h-9zm13 0h9v18h-9z"/></svg>';
const names=['무장형','책사형','지휘관형','문관형','인덕형','균형형','자율 성장'],edu=['무술','병법','지휘','정치','교섭','균형 교육','자율 성장'];
const loyalty=x=>['이탈 위험','불안정','동행','신뢰','충성','생사 동행'][[20,40,60,80,95].filter(v=>x>=v).length];
const friend=x=>['낯선 인물','아는 사이','동료','친구','절친','각별한 인연'][[20,40,60,80,95].filter(v=>x>=v).length];
K.ui=(s,raw,{dialog,save,ask,act,render,outcome,select,toast,$})=>{
 const k=K.init(s),[,op,n='',x='',y='']=raw.split(':'),id=Number(n),z=Number(x),m=s.stats;
 const p=K.profile(s,n),t=k.ties[n],a=K.people[n],team=K.list(s),oath=k.oaths[k.id]||[],wife=K.spouse(s),children=K.childIDs(s),q=K.pending(s);
 const b=(link,label,hi=false)=>G.btn('k8:'+link,label,hi?'primary':''),go=link=>act('k8:'+link),value=key=>$(key)?.value||'';
 const sel=(key,arr,v)=>select(key,arr.map((label,i)=>[i,E(label)]),v);
 const close=G.btn('close','닫기','dark'),back=(link='home')=>b(link,'돌아가기')+close;
 const page=(title,html,nav=back())=>dialog(title,'<section class="v7 kin8 '+(op==='team'?'team8':'')+'">'+html+'</section>',nav);
 const issue=(txt='조건이나 현재 위치가 바뀌었습니다.')=>toast(txt);
 const done=(ok,next,msg='변경 기록을 저장했습니다.')=>{
  if(!ok)return issue();
  if(!save())return dialog('저장 실패','저장 공간을 확인하세요. 변경 내용은 현재 창에만 남아 있습니다.',G.btn('slots','저장 관리')+close);
  render();if(next)go(next);if(msg)toast(msg)
 };
 const spend=c=>{if(c)outcome(G.complete(s,c),'인연');else issue('아직 상대의 동의나 행동 조건이 충분하지 않습니다.')};
 const portrait=n=>n===k.id?G.sd('검객','',s):k.kids[n]?G.sd('검객','',{...s,name:k.kids[n].name,look:G.look51(k.kids[n].name),equip:{},kin8:{born:k.kids[n].born}}):G.portrait(K.name(s,n));
 const head=(tag,title,sub,who,seal='緣')=>'<div class="mast8">'+roof+(who?portrait(who):'<i class="stamp8">'+seal+'</i>')+'<div><small>'+E(tag)+'</small><strong>'+E(title)+'</strong><span>'+E(sub)+'</span></div></div>';
 const cell=(l,sub,button='',face='')=>'<div class="cell8">'+face+'<div><strong>'+l+'</strong><small>'+sub+'</small></div>'+button+'</div>';
 const grid=h=>'<div class="grid8">'+h+'</div>',list=h=>'<div class="list8">'+h+'</div>',note=h=>'<div class="brief8">'+h+'</div>';
 const meter=v=>'<div class="meter8"><i style="width:'+G.clamp(v)+'%"></i></div>';
 const stats=who=>'<div class="strip8">'+G.K.map((v,i)=>'<div>'+G.labels[v]+'<b>'+K.effective(s,who,i)+'</b></div>').join('')+'</div>';
 const buttons=[['home','전체 인맥'],['friends','친구'],['oaths','의형제'],['team','가신'],['family','가족'],['favorites','관심 인물']];
 const tabs='<nav class="tabs8">'+buttons.map(([l,label])=>b(l,label,l===op)).join('')+'</nav>';
 const foot=b('clan','가문 · 저택')+b('gear','장비 대장')+close;
 const title=n=>E(K.name(s,n));
 const job=t=>t?.job?t.job.title+' · '+Math.max(0,t.job.due-T(s))*10+'일 남음':t?.hurt>T(s)?'치료 중':t?.away?'다른 세력 근무':'대기';
 const card=n=>{
  const r=K.profile(s,n),v=k.ties[n];if(!r)return '';
  const key=G.K.reduce((a,b)=>r[a]>=r[b]?a:b);
  return cell(title(n)+'　'+G.labels[key]+' '+r[key],(!r.alive?'활동 불가':v?.swornIn?K.roles[v.role]+' · 충성 '+v.loyal+'　<br>'+E(job(v)):E(r.place)+' · '+r.age+'세 · '+friend(r.bond)+'<br>'+(r.hist?'역사 인물':K.people[n]?'창작 인재':'가족')),b('detail:'+n,'상세'),portrait(n))
 };
 const detail='detail:'+n;
 if(['home','friends','oaths','team','favorites'].includes(op)){
  const locals=K.locals(s),all=[...new Set([...locals,...Object.keys(k.ties),...Object.keys(s.bonds),...s.favorites])].filter(n=>n!==k.id&&!k.kids[n]&&!k.elders[n]&&K.profile(s,n)?.alive);
  const ids=op==='friends'?all.filter(n=>K.profile(s,n).bond>=60):op==='oaths'?oath:op==='favorites'?[...s.favorites,...Object.keys(k.ties).filter(n=>k.ties[n].star)]:op==='team'?team:all;
  const header=head(G.date(s)+'　·　'+s.city,op==='team'?'개인 가신단':op==='oaths'?'의형제 '+oath.length+' / 5':s.name+'의 인연록',G.rankName(s)+'　가신 '+team.length+' / '+K.cap(s)+'　명성 '+m.fame);
  const empty={team:'십장부터 모집할 수 있습니다. 같은 도시에 있는 인재와 교류한 후 상세에서 합류를 제안하세요.',oaths:'성인 친구와 친밀도 75, 신뢰 45 이상을 쌓고 동의를 얻어 결의합니다. 소속은 바뀌지 않습니다.',friends:'친밀도 60부터 친구로 표시됩니다.'};
  return page(op==='team'?'가신 '+team.length+' / '+K.cap(s):'인맥',header+tabs+(q?b('story','인연 소식 · '+E(q.title),q.urgent):'')+(op==='team'?grid(b('lesson','집단 지도')+b('auto','자동 위임')):op==='home'?grid(G.btn('social','역사 인물 찾기')+b('prefs','방문 설정')):'')+list(ids.map(card).join('')||note(empty[op]||'아직 기록된 인물이 없습니다.'))+(op==='home'?b('journal','인연 이야기 기록'):''),foot)
 }
 if(op==='detail'&&p){
  const local=K.local(s,n),ready=K.ready(s,n),why=K.refusal(s,n);
  const header=head(p.hist?'역사 인물 · '+(G.factions[p.fid]?.name||'재야'):a?'창작 인재 · '+K.fields[a.field]+'형':'가족',p.name+'　'+p.age+'세',p.place+' · '+p.personality+' · '+p.trait,n);
  const bio=a?note(E(a.story)+'<small>'+a.city+' 출신 · '+a.sex+' · '+['일반','유망','뛰어난 인재','천재','희귀'][a.tier]+' · '+a.value+' 중시 · '+a.prefers+' 선호</small>'):'';
  const status=cell(oath.includes(n)?'의형제':wife===n?'배우자':friend(p.bond),'친밀 '+p.bond+'　신뢰 '+p.trust+'　'+(a?'잠재력 '+p.cap:'')+(t?.swornIn?'<br>'+loyalty(t.loyal)+' · 충성 '+t.loyal+meter(t.loyal):''),!p.hist?b('star:'+n,t?.star?'★ 관심':'☆ 관심'):G.btn('npc:'+n,'인물 정보'));
  const assigned=(s.armory8?.list||[]).filter(it=>it.owner===n).map(it=>E(it.name)+' +'+it.level);
  const role=t?.swornIn?cell(K.roles[t.role]+' · '+E(job(t)),'전공 '+t.merit+' · '+names[t.focus]+' · 독립 '+E(t.attitude)+'<br>'+E(t.skills.join(' · ')||'습득 특기 없음')+'<br>'+'지급 장비 · '+(assigned.join(' / ')||'없음')+'<br>'+E(t.last||'')):'';
  const actions=t?.swornIn?grid((ready?b('role:'+n,'역할 · 육성')+b('mission:'+n,'임무 위임',true):'')+b('gear:'+n,'장비 지급·회수')+(ready?b('interact:'+n+':gift','포상 4냥 · 10일'):'')+(t.hurt>T(s)?b('interact:'+n+':heal','치료 4냥 · 10일'):'')+(!t.job?b('leave:'+n,'가신 해제'):'')):(why?note(E(why)):b('join:'+n,'개인 가신 합류 제안',true));
  const connect=local&&K.open(s)&&!t?.job&&!k.elders[n]?grid(b('interact:'+n+':meet','교류 · 10일')+b('interact:'+n+':aid','고민 상담 · 10일')+(p.bond>=40?b('study:'+n,'합동 수련'):'')+(K.oathOK(s,n)?b('pledge:'+n,'의형제 결의',true):'')+(K.match(s,n)&&!k.promise?b('promise:'+n,'혼인 제안',true):'')):'';
  return page('인연 상세',header+'<div class="pane8"><div>'+stats(n)+status+bio+'</div><div>'+role+actions+connect+'</div></div>'+(local&&!wife&&!p.hist&&!k.kids[n]?'<small>혼인은 두 성인의 친밀 70 · 신뢰 55 이상과 상호 동의가 필요합니다.</small>':''),back(t?.swornIn?'team':'home'))
 }
 if(op==='star'){K.mark(s,n);const v=K.tie(s,n);v.star=!v.star;return done(true,'favorites')}
 if(['join','pledge','promise','leave'].includes(op)&&p){
  const lines={join:['가신 합류',p.name+' · 저도 함께 걷고 싶습니다. 정식 관직이나 병력 지휘권은 별도입니다.','받아들인다'],pledge:['의형제 결의','한쪽이 위기에 처하면 서로 돕고 각자의 주군을 존중합니다. 10일이 지납니다.','결의한다'],promise:['혼인 제안','두 사람이 모두 동의하면 혼례를 준비합니다. 10일이 지납니다.','뜻을 전한다'],leave:['가신 해제','지급 장비가 돌아오고 개인 가신 관계가 끝납니다.','해제한다']};
  const [h,desc,ok]=lines[op];
  return page(h,head('인연 · '+s.city,p.name,friend(p.bond)+' · 신뢰 '+p.trust,n)+note(E(desc))+(op==='pledge'?'<small>결의를 맺어도 지휘권이나 재산은 바뀌지 않습니다.</small>':''),b(detail,'취소')+b(op==='join'?'take:'+n:op==='leave'?'release:'+n:'interact:'+n+':'+(op==='pledge'?'swear':'promise'),ok,true))
 }
 if(op==='take')return done(K.join(s,n),'team','가신이 합류했습니다.');
 if(op==='release')return done(K.leave(s,n),'team');
 if(op==='interact')return spend(K.interact(s,n,x,+y));
 if(op==='study'||op==='lesson'){
  const single=op==='study';
  return page('합동 지도',note('한 번에 10일이 지납니다. 주인공의 기본 능력치 85부터 지도할 수 있으며 95부터 효과가 향상됩니다.')+G.K.map((v,i)=>cell(G.labels[v]+' '+m[v],single?'함께 수련':'임무 중인 가신 제외',(single?b('interact:'+n+':study:'+i,'수련'):'')+(m[v]>=85&&(single?t?.swornIn:true)?b(single?'interact:'+n+':guide:'+i:'teach:'+i,'지도',true):''))).join(''),back(single?detail:'team'))
 }
 if(op==='teach')return spend(K.lesson(s,id));
 if(op==='role'&&t?.swornIn){
  const units=G.L.sync(s).units.filter(u=>u.size);
  return page('역할 배정',head('개인 가신 · '+K.roles[t.role],p.name,'충성 '+t.loyal+' · 전공 '+t.merit,n)+stats(n)+'<label>가신 역할'+sel('role8',K.roles,t.role)+'</label><label>부대 지휘관으로 배정할 때'+select('unit8',units.length?units.map(u=>[u.id,E(u.name)+' · '+u.size+'명']):[[0,'직속 부대 없음']],t.unit)+'</label><label>육성 방향'+sel('focus8',names,t.focus)+'</label><details><summary>역할별 효과 12종</summary>'+K.roles.map((r,i)=>cell(r,K.perks[i])).join('')+'</details>',b(detail,'취소')+b('set:'+n,'배정 확정',true))
 }
 if(op==='set'){
  if(!K.role(s,n,+value('role8'),+value('unit8')))return issue('직속 부대와 다른 지휘관의 배정 상태를 확인하세요.');
  t.focus=+value('focus8');return done(true,detail)
 }
 if(op==='mission'){
  const jobs=K.jobs.map((_,i)=>K.plan(s,n,i)).filter(Boolean);
  return page('임무 위임',head(K.roles[t.role],p.name,'재산 '+m.gold+'냥 · 배정 군비 '+s.budget+'냥',n)+list(jobs.map(j=>cell(E(j.title)+' · '+j.time*10+'일',E(j.city)+' · '+j.chance+'% · '+(j.issuer?'부상 위험':'저위험')+'<br>'+j.desc+'<br>재산 '+j.gold+'냥 / 군비 '+j.budget+'냥',b('send:'+n+':'+j.i,'위임'))).join(''))+note('수락한 일반 정찰·호송만 위임 가능 · 백인장과 신임 45 이상, 임지와 남은 기한을 확인합니다.'),back(detail))
 }
 if(op==='send')return done(K.dispatch(s,n,z),detail,'임무 배정 완료');
 if(op==='auto')return page('가신 자동 위임',note('매월 가신별로 하나씩 배정합니다. 허용액은 누적 잔액이며 자동으로 충전되지 않습니다.')+grid('<label>개인 재산 한도<input type="number" min="0" id="cash8" value="'+k.auto.gold+'"></label><label>배정 군비 한도<input type="number" min="0" id="budget8" value="'+k.auto.budget+'"></label>')+team.map(n=>'<label>'+title(n)+select('auto8'+n,[[-1,'위임 안 함'],[0,'부대 훈련'],[1,'군량 보충'],[3,'인재 탐색'],[5,'저택 관리'],[9,'자녀 교육'],[10,'허가된 일반 군령']],k.auto[n]??-1)+'</label>').join('')+'<details><summary>최근 보고</summary>'+k.notes.map(E).join('<br>')+'</details>',back('team')+b('autoSave','저장',true));
 if(op==='autoSave'){
  const cash=v=>G.clamp(Math.floor(+value(v)||0),0,999999);k.auto={gold:cash('cash8'),budget:cash('budget8')};
  for(const n of team)if(+value('auto8'+n)>=0)k.auto[n]=+value('auto8'+n);
  return done(true,'team')
 }
 if(op==='gear'){
  const arm=K.inventory(s),only=t?.swornIn?n:'',destination='gear:'+only;
  const cards=arm.list.filter(i=>!only||!i.owner||i.owner===only).sort((a,b)=>Number(b.owner===only)-Number(a.owner===only)).map(i=>{
   const g=G.items[i.name],worn=K.worn(s,i),price=G.L.price(s,i.name,i.level);
   const label=E(G.L.item(s,i.name).display)+' +'+i.level+'　#'+i.id;
   const r=(key,label,hi)=>b('item:'+i.id+':'+key+':'+(only||i.owner||'')+':'+i.level,label,hi);
   const wear=i.owner?title(i.owner):worn?'주인공':'보관 중';
   return '<div>'+cell(label,wear+' · 전공 '+i.credit+' · '+(i.lock?'잠김 ':'')+(i.fav?'★ 관심':'')+'<br>'+G.labels[g.key]+' +'+Math.round(g.value*[100,105,110,116,123,130][i.level])/100,
    i.owner?r('return','회수'):only&&!worn&&!g.custom?r('give','지급',true):r('wear',worn?'해제':'장착'),G.itemIcon(i.name))+
    '<details><summary>개별 관리 · '+(i.level===5?'강화 완료':'강화 '+price+'냥')+'</summary>'+grid((!g.custom?r('lock',i.lock?'잠금 해제':'잠금'):'')+r('fav',i.fav?'관심 해제':'즐겨찾기')+(i.level<5?r('temper','강화 '+price+'냥'):'')+(!i.owner&&!worn&&!g.custom&&!G.heirlooms[i.name]&&!i.lock&&!i.fav?r('sell','판매 '+G.price(s,i.name,true)+'냥'):''))+'</details></div>'
  }).join('');
  return page('개별 장비 대장',head('보유 '+arm.list.length+'점 · 재산 '+m.gold+'냥',only?p.name+'에게 지급':'장비 보관실',only?'같은 부위는 먼저 회수하세요.':'가신 상세에서 지급할 수 있습니다.',only,'庫')+list(cards||'보관 중인 장비가 없습니다.')+'<details><summary>지급 · 회수 기록</summary>'+arm.history.map(E).join('<br>')+'</details>',back(only?detail:'home')+G.btn('gear','기존 장비'))
 }
 if(op==='item'){
  const item=s.armory8.list.find(i=>i.id===id);if(!item)return issue();
  const dest='gear:'+y,apply=()=>done(K.gear(s,x,id,x==='temper'?+raw.split(':')[5]:y,true),dest);
  if(x==='sell'||x==='give'&&(item.fav||item.lock))return ask('개별 장비 확인',E(item.name)+' #'+id+' · '+(x==='sell'?'판매하면 되돌릴 수 없습니다.':'잠금 또는 관심 장비입니다. '+title(y)+'에게 지급할까요?'),apply,'k8:'+dest,x==='sell'?'판매':'지급');
  return apply()
 }
 if(op==='prefs')return page('인연 설정',note('이미 만난 인물과 맺은 관계는 유지됩니다. 새로운 창작 인재의 출현을 조절합니다.')+sel('freq8',['등장 안 함','지역 등장 및 방문','방문만'],k.frequency),back()+b('frequency','저장',true));
 if(op==='frequency'){k.frequency=+value('freq8');return done(true,'home')}
 const duo=n=>'<div class="photo8"><div>'+portrait(k.id)+title(k.id)+'</div><i>結</i><div>'+portrait(n)+title(n)+'</div></div>';
 if(op==='family'){
  const spouse=wife&&K.profile(s,wife);
  return page('가족',tabs+(wife?duo(wife)+cell(title(wife)+' · '+spouse.age+'세',spouse.alive?'혼인 '+Math.floor((T(s)-k.married)/36)+'년 · 신뢰 '+spouse.trust:'활동 종료',b('detail:'+wife,'상세')):k.promise?duo(k.promise)+b('wedding','혼례 준비',true):note('혼인은 선택 사항입니다. 성인과 인연을 쌓으면 인물 상세에서 제안할 수 있습니다.'))+
   (spouse?.alive?'<details open><summary>가족 생활</summary>'+grid('<label>배우자 활동'+sel('spouse8',['기존 활동','저택 관리','가문 재정','교육','교류'],k.spouseRole||0)+'</label><label>자녀 계획'+sel('birth8',['비활성화','자녀 희망','자연스러운 성장'],k.birth)+'</label>')+b('familySave','함께 결정하기')+'</details>'+(k.baby?b('baby','출생 · 이름 정하기',true):k.due?'<small>가족을 맞이할 준비 중입니다.</small>':''):'')+
   '<h3>자녀 '+children.length+'명</h3>'+list(children.map(n=>{const child=K.profile(s,n);return cell(title(n)+' · '+child.age+'세',K.stage(child.age)+' · '+E(child.age<18?edu[k.kids[n].focus]:k.kids[n].career),b('child:'+n,child.age<18?'교육':'진로'),portrait(n))}).join('')||'자녀가 없습니다.')+grid(b('tree','가족 관계도')+b('heirs','계승')),foot)
 }
 if(op==='familySave'){
  const v=+value('spouse8'),p=K.profile(s,wife);if(!p?.alive||!K.open(s))return issue();
  if((v===3&&p.int<45)||(v===2&&p.pol<45)||(v===4&&p.cha<45))return issue('배우자가 자신의 적성에 맞는 다른 일을 원합니다.');
  k.spouseRole=v;return done(K.birth(s,+value('birth8')),'family')
 }
 if(op==='tree')return page('가족 관계도',Object.keys(k.pairs).filter(n=>n==='h0'||k.kids[n]).map(n=>cell(title(n)+(k.elders[n]?(k.elders[n].alive?' (은퇴)':' (작고)'):'')+'　♡　'+title(k.pairs[n]),'자녀　'+(Object.entries(k.kids).filter(([,a])=>a.parents.includes(n)).map(([id])=>title(id)).join(' · ')||'없음'))).join('')||title(k.id),back('family'));
 if(op==='wedding'&&k.promise)return page('두 사람의 혼례',duo(k.promise)+note('혼인 후에도 각자의 일과 소속을 유지합니다. 자녀 계획은 기본적으로 꺼져 있습니다.')+list(K.weddings.map((h,i)=>cell(h,K.fees[i]+'냥 · 명성 +'+[0,2,4,5][i]+(i===3?' · 신임 70 필요':''),b('wed:'+k.promise+':'+i,'선택',!i))).join('')),b('break','약속 취소')+b('family','나중에'));
 if(op==='break'){k.promise=null;return done(true,'family')}
 if(op==='wed')return ask('혼인 확인',title(n)+'와 '+K.weddings[z]+'를 올립니다. 재산 '+K.fees[z]+'냥을 사용합니다.',()=>done(K.wed(s,n,z),'family','혼례를 마쳤습니다.'),'k8:wedding','혼인한다');
 if(op==='baby'||op==='story'&&q?.kind==='baby')return page('새로운 가족',head('가족 · '+G.date(s),'아이의 첫 이름','이름을 정하면 가문 기록에 남습니다.',null,'福')+'<label>자녀 이름<input id="name8" maxlength="12" value="'+E(Array.from(s.name)[0]+['하연','서진','유하','윤재','은호'][k.seq%5])+'"></label>',back('family')+b('welcome','이름 확정',true));
 if(op==='welcome')return done(K.welcome(s,value('name8')),'family');
 if(op==='child'&&children.includes(n)){
  const a=k.kids[n],tutors=K.tutors(s);
  return page('자녀 · '+K.stage(p.age),head(a.year+'년생 · '+p.age+'세',p.name,a.persona+' · '+a.talent,n)+stats(n)+note('부모 '+a.parents.map(title).join(' · ')+'　잠재력 '+p.cap)+
   (p.age<18?'<label>교육 방향'+sel('direction8',edu,a.focus)+'</label><label>지도자'+select('tutor8',[...new Set(tutors)].map(id=>[id,id==='teacher'?'일반 교사':title(id)]),a.tutor)+'</label><small>6세부터 생일마다 성장합니다. 지도자가 자리를 비우면 교사가 대신합니다. 성인이 되기 전에는 전투에 참여할 수 없습니다.</small>'+b('educate:'+n,'교육 설정 저장',true):
    a.career==='가족'?grid(['가문 일원','가신으로 합류','세력 문관','가문 책사'].map((v,i)=>b('career:'+n+':'+i,v)).join(''))+note('문관은 정치 60 · 신임 40, 책사는 지력 65가 필요합니다.'):note(a.career)+b('detail:'+n,'인물 상세')),back('family'))
 }
 if(op==='educate'&&K.young(s).includes(n)){
  const a=k.kids[n];a.focus=+value('direction8');a.tutor=value('tutor8');return done(true,'family')
 }
 if(op==='career')return done(K.career(s,n,z),'family');
 if(op==='clan'){
  const c=k.clan;
  return page('가문과 저택',(c?head(K.clans[K.grade(s)]+'　·　'+c.year+'년 창설',c.name+'　가주 '+s.name,'가문 명성 '+k.glory+' · 승전 '+k.credit,null,K.crests[c.crest]):head('가문 창설','나의 문장과 이름','가족이나 가신 없이도 창설할 수 있습니다.',null,'家')+grid('<label>가문 이름<input id="clan8" maxlength="12" value="'+E(Array.from(s.name)[0])+'씨"></label><label>문장'+sel('crest8',K.crests,0)+'</label>')+b('establish','무료 창설',true))+
  cell(K.homes[k.home],'가신 '+team.length+'명 · 자녀 '+children.length+'명 · 개인 '+m.gold+'냥<br>가문 금고 '+k.wealth+'냥 · 군비 '+s.budget+'냥',b('estate','저택'))+(k.wealth?b('withdraw','가문 금고에서 '+k.wealth+'냥 인출'):'')+grid(b('family','가족')+b('team','가신')+b('heirs','후계자')+b('journal','가문 역사'))+note('직속대 '+(s.legion?.units.map(v=>E(v.name)).join(' · ')||'없음')+'<br>가보 '+Object.values(s.equip).map(E).join(' · ')+(k.future?'<br>훗날의 선택 · '+(k.future.plan?'독립 준비':'주군 지지'):'')),back())
 }
 if(op==='withdraw'&&K.open(s)&&k.wealth&&m.gold+k.wealth<=999999999){m.gold+=k.wealth;k.wealth=0;return done(true,'clan')}
 if(op==='establish')return done(K.establish(s,value('clan8'),+value('crest8')),'clan');
 if(op==='estate'){
  const facilities=[['가족 거처','family','가족과 교육'],['장비 보관실','gear','보관 · 지급'],['가신 숙소','team','역할 관리'],['회의실','auto','자동 위임'],['무술 수련장','lesson','수련 경험 증가'],['병법 서재','family','연간 교육 향상'],['정원','friends','우정 관리'],['교육실','family','강사 선택'],['마구간','gear','명마 관리'],['전공 전시실','journal','가문 기록']];
  return page('개인 저택',head('거처 '+(k.home+1)+'단계',K.homes[k.home],'개인 재산 '+m.gold+'냥 · 유지비 없음',null,'宅')+(k.home<5?b('expand:'+k.home,K.homes[k.home+1]+' 확장 · '+K.price(s)+'냥',true):'')+list(facilities.map(([l,r,d],i)=>cell(l,d,i<2+k.home*2?b(r,'이동'):'확장 필요')).join('')),back('clan'))
 }
 if(op==='expand')return ask('저택 확장',K.price(s)+'냥을 사용합니다.',()=>done(K.expand(s,id),'estate'),'k8:estate','확장');
 if(op==='heirs')return page('가문 계승',head('가주 · '+s.name,k.clan?.name||'가문 미창설','성인 자녀만 선택할 수 있습니다.',null,'承')+note('계승 후 개인 재산 전액과 장비, 저택, 부대 전통을 이어받습니다. 병력과 군비를 반납하고 계급은 처음부터 시작합니다. 가신과의 신뢰도 새로 쌓습니다.')+K.heirs(s).map(n=>cell(title(n),K.profile(s,n).age+'세 · '+E(k.kids[n].talent),b('inherit:'+n,'계승',true),portrait(n))+stats(n)).join('')+'<small>가문 창설 후 전투, 긴급 소집, 위임 임무와 여행이 끝나면 계승할 수 있습니다.</small>',s.end?close:back('clan'));
 if(op==='inherit')return ask('가주를 바꿀까요?',title(n)+'의 능력과 재능으로 이어갑니다. 이 선택은 되돌릴 수 없습니다.',()=>done(K.inherit(s,n),'clan','새로운 가주가 되었습니다.'),'k8:heirs','계승 확정');
 if(op==='journal')return page('가문 역사',note('독립 사건 '+Object.keys(k.seen).length+' / 120　·　이야기 '+Object.values(k.arcs).filter(x=>x.done).length+' / 20')+K.arcs.map(a=>{const v=k.arcs[a.id];return v?cell(a.title,E(v.done||v.step+' / 3 · 다음 만남을 기다리는 중')):''}).join('')+'<h3>연대기</h3>'+k.history.map(E).join('<br>'),back('clan'));
 if(op==='story'&&q){
  const e=K.arcs[q.id],arc=q.kind==='arc'&&k.arcs[q.id],t=k.ties[q.n];
  const hint=q.kind==='visit'?(K.people[q.n]?.story||'이곳에서 새 길을 찾고 있습니다.')+' · '+(K.refusal(s,q.n)||'뜻을 함께하고 싶습니다.'):q.kind==='warning'?(t.grievance||'신뢰가 흔들리고 있습니다.'):q.kind==='episode'?K.groups[K.scenes[q.id].group]:!arc?e.start:arc.step===1?arc.route[0]?e.two:e.one:'지난 결정 · '+(arc.route[1]?e.b:e.a);
  return page('인연 이야기',head(q.kind==='arc'?'연속 이야기　'+((arc?.step||0)+1)+' / 3':G.date(s),q.title,K.name(s,q.n)+' · '+s.city,q.n)+note(E(hint))+K.routes(s,q).map((l,i)=>q.kind==='visit'&&(!i&&K.refusal(s,q.n)||i===2&&!G.ruler(s))?'':b('answer:'+q.token+':'+i,E(l),!i)).join('')+'<small>선택에 10일이 걸립니다.</small>',(k.kids[q.n]&&K.profile(s,q.n).age<18?b('child:'+q.n,'자녀 정보'):b('detail:'+q.n,'인물 상세'))+b('defer:'+q.token,'보류'))
 }
 if(op==='defer'&&q&&id===q.token){k.held={...k.event,until:T(s)+9};k.event=null;k.next=T(s)+9;return done(true,'home')}
 if(op==='answer')return spend(K.answer(s,id,z));
 issue()
};
})();
