(()=>{
const G=SG,{btn,portrait,icon,escape:esc,factions:F}=G;
const tools={
 sword:'M3 21L9 15M5 12L12 19M8 15L18 4L21 3L20 7L10 17M4 4L8 5L18 16M19 12L12 19M15 15L21 21',
 case:'M5 5H19V19H5ZM2 5H22M2 19H22M9 10H15M9 14H14',
 bag:'M9 8L6 3Q12 5 18 3L15 8C27 21 19 22 12 22C4 22 -2 20 9 8ZM7 8H17M12 12V18M9 15H15',
 tent:'M2 20L12 5L22 20ZM12 5V1L18 3L12 5M9 20L12 14L15 20',
 heart:'M4 7H20V21H4ZM9 7V3H15V7M8 14H16M12 10V18',
 map:'M2 6L9 3L15 6L22 3V18L15 21L9 18L2 21ZM9 3V18M15 6V21',
 armor:'M8 3Q12 9 16 3L22 7L19 12L17 11V21H7V11L5 12L2 7ZM7 15H17',
 find:'M14 14L21 21M3 10A7 7 0 1 0 17 10A7 7 0 1 0 3 10Z',
 bow:'M4 3Q21 3 21 20ZM4 20L20 4M12 4H20V12',
};
const glyph=k=>tools[k]?`<svg class="icon" viewBox="0 0 24 24"><path d="${tools[k]}"/></svg>`:icon(k);
const nav=[['person','person','인물'],['gear','armor','장비'],['social','social','인맥'],['faction','faction','세력'],['log','save','기록'],['settings','settings','설정']];
const grid=[['hall','case','정청'],['tent5','sword','군영'],['shop','bag','시장'],['inn','tent','주막'],['study','bow','수련장'],['home5','heart','자택'],['social','social','인물 방문'],['map','map','천하 지도'],['explore','find','지역 탐험'],['work','faction','직업 활동']];
G.tripPlan=s=>{
 const j=s.contract||s.quest;if(!j)return null;
 const city=j.city||s.city,q=G.route(s,city),remain=j.due-G.ticks(s);
 const item=s.quest&&G.quests[s.quest.id],steps=s.contract?2-j.step:j.step===3?1:j.step===4?2:(item.level===1?3:4+Number(!!item.epilogue))-j.step;
 const short=!!q&&q.time+steps>remain;
 return {q,remain,city,steps,short,label:s.war?'임무 일시 중단':s.trip?'이동 계속':!q?'임무 재검토':short&&!j.extended?'기한 연장 요청':s.city!==city?'임무 지역으로 이동':j.returning?'임무 수행':s.quest&&j.step===3?'보고 및 보상':'임무 계속'}
};
const closer=s=>[...new Set([s.lastFound,...s.retainers,...s.favorites,G.ruler(s),...Object.keys(s.bonds)])].filter(n=>G.alive(s,n)).slice(0,3);
const badge=(s,k)=>s.conditions.중상?'중상':s.conditions.전염병?'전염병':s.stats.hp<22?'건강 위험':s.stats.stress>80?'과로 주의':'';
function hub(s){
 const f=G.Crown.meta(s,s.fid),e=G.current(s),p=s.quest,q=G.quests[p?.id],w=s.war,goal=G.goals[s.goal],news=s.news[0],chief=G.ruler(s);
 const o=s.realm.order,focus=G.required(s)||!o&&!w&&e.group==='돌발',watch=w&&w.stage===4,face=focus?e.speaker:o?o.issuer:watch?(w.officer&&G.alive(s,w.officer)&&G.house(s,w.officer)===w.enemy&&!s.npcs[w.officer]?.prisoner?w.officer:'적 선봉'):p?.patron||chief||closer(s)[0]||'전령';
 const status=G.ranks(s)[s.rank+1],missing=status&&G.criteria(s).find(([,v,n])=>v<n);
 const headline=focus?e.tag:w?w.op55?.label||w.name:o?o.city+' · '+G.orderName61(o):s.contract?s.contract.city+' · '+G.work41[s.contract.i][0]:q?q.title:'새 의뢰가 도착했습니다';
 const blurb=focus?e.text:w?(w.stage===4?w.terrain+' · 우리 부대 '+s.unit.size+'명 / 적 선봉 '+w.foes+'명':G.operations[w.stage]+' · '+(G.campaigns[w.id]?.[3]||'국경을 넘어온 부대를 막아내자.')):o?esc(o.text)+' · 공적 '+o.reward+' · '+(o.column?'진격 중':'1순'):s.contract?G.work41[s.contract.i][4]:q?[q.intro,q.crisis,'길을 막아선 상대와 승부하거나 우회하자.','의뢰인에게 돌아가 포상을 받자.',q.epilogue?.[0]][p.step]:'의뢰를 골라 장비와 기술을 얻고, 더 어려운 도전에 나서자.';
 const link=G.tripPlan(s);
 const destiny=G.unlocked(s)?'run:claim':'goals';
 const next=goal?goal[0]+'　'+Math.min(goal[1],goal[2](s))+' / '+goal[1]:'목표 선택';
 const actions=grid.map(([a,i,l])=>`<button data-act="${a}" class="${!G.cap(s)&&a==='unit'||a==='army'&&f.free?'sealed':''}">${G.badge(i)}<span>${l}</span></button>`).join('');
 const headline55=s.realm.feed[0]||(news?G.byId[news.id].tag:'');
 const topic55=/함락|멸망|전투|진군|긴급/.test(headline55)?'전황':'천하 소식';
 const notice=w?`<button class="dispatch" data-act="chron">${glyph('case')}<span>천하 동향</span></button>`:o&&!focus?`<button data-act="quests" class="dispatch">${glyph('case')}<span>${link?link.label+' · '+link.city:'임무 게시판'}</span><b>›</b></button>`:`<button data-act="incident" class="dispatch">${glyph('case')}<span>${G.required(s)?'긴급':'사건'} · ${e.tag}</span><b>›</b></button>`;
 return `<header><div class="brand"><span class="seal">亂<br>世</span> 삼국지 생존기</div><div class="calendar">${icon('calendar')}${G.date(s)} · ${G.age(s)}세</div><div class="tools">${btn('slots','저장')+G.circle('help','help','도움말')}</div></header>
 <section class="basecamp">
 <div class="attributes"><button class="profile" data-act="person">${portrait('검객')}<span><strong>${esc(s.name)}</strong> · ${G.rankName(s)} <em>${G.H.names[s.hero60?.badge]||badge(s)}</em><small>${f.name}<span class="btalent51">　${s.talent}</span><i class="miniDuty"> · 공적 ${s.stats.merit} 신임 ${s.favor}</i></small></span></button>
 <button class="where41" data-act="map"><b>${glyph('map')} ${s.city} · ${s.roadEvent?'길 위의 사건':s.trip?'여정 계속':'천하 지도'} ›</b><span>군비 ${s.budget} · 직속 ${s.unit.size} · 총병력 ${s.nations[s.fid]?.total.toLocaleString()||0}</span></button>
 <div class="numbers">${['hp','loy','stress','gold','fame','str','int','cmd','pol','cha'].map(k=>`<div class="stat ${k}" data-stat="${k}"><label>${G.labels[k]}</label><b>${G.K.includes(k)?s.stats[k]+(G.gearBonus(s,k)?'<em>+'+G.gearBonus(s,k)+'</em>':''):s.stats[k]}</b><div class="track"><i style="width:${Math.min(100,s.stats[k])}%"></i></div></div>`).join('')}</div>
 <button data-act="person" class="advance">${status?'다음 · '+status+'　'+(missing?missing[0]+' '+missing[1]+'/'+missing[2]:'발탁 대기'):'직업 숙련 '+G.level(s)+'단계'} ›</button>
 <button data-act="skills" class="scrolllink">${icon('book')} 기술 수첩　${Object.keys(s.skills).length}</button></div>
 <div class="central">
 <section class="scrollpaper ${o&&!focus&&!w?'agendaPaper':''}">${G.vista(s)}
 <div class="rolltitle"><b>${!o&&!focus&&!w&&s.realm.rest53>G.ticks(s)?'자유 활동 '+(s.realm.rest53-G.ticks(s))*10+'일':focus?'긴급 보고':w?'출정 중':o?o.column?'긴급 소집':'군주 명령':q?'진행 임무':s.contract?'지역 의뢰':'임무 게시판'}</b><span>${focus?G.category(e):w?w.weather:o?((o.stage?o.due:o.startDue)-G.ticks(s))+'순 남음':p?'기한 '+(p.due-G.ticks(s))+'순':s.location}</span></div>
 ${o&&!focus&&!w?G.agenda53(s):''}<div class="letter">${portrait(face||'검객','mug')}<div><small>${esc(face||'전령')} · ${p&&!focus&&!w&&!o?p.place:s.location}</small><h2>${headline}</h2><p>${blurb}</p></div></div>
 <button class="actionseal" data-act="${focus?'incident':w?'army':o?'hall':'quests'}">${focus?'사건 확인':w?'작전 계속':o?o.stage?'명령 수행':'군령 확인':link?link.label:'임무 선택'}　›</button></section>
 ${G.Crown.is(s)?G.Crown.ribbon(s):G.Prov.ribbon(s)}${G.Final.ribbon(s)}<div class="quickline">${notice}<button class="dispatch fast54" data-act="time54"><svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor"><path d="M2 4l10 8-10 8zm10 0 10 8-10 8z"/></svg><span>시간 진행 · ${G.nowStory54(s)}</span><b>›</b></button></div>
 <div class="freeline"><i></i><b>${s.city} · 공적 ${s.stats.merit} · 신임 ${s.favor}</b><i></i></div>
 <div class="orders">${actions}</div>
 </div>
 <div class="chronicle">
 <h3>${glyph('faction')} ${f.name} · ${chief||'재야'}</h3>
 <button data-act="faction" class="claninfo">${f.trait} · 안정 ${f.stability}/9</button>
 <button data-act="army" class="warnews">${w?(w.op55?.label||w.name)+' · '+G.operations[w.stage]:G.upcoming(s).length?G.campaigns[G.upcoming(s)[0]][0]+' 참전 가능':'평시 · '+s.location} ›</button>
 <button data-act="chron" class="notice" aria-label="천하 소식 · ${esc(headline55)}">${topic55}${headline55?' · '+esc(headline55.replace(/^.*?월 [상중하]순 · /,'').split(' · ')[0].slice(0,9)):''} ›</button>
 <div class="faces">${closer(s).map(n=>`<button data-act="npc:${n}">${portrait(n)}${n}</button>`).join('')}</div>
 <h3>${icon('save')} 최근 기록</h3>
 ${s.log.length?G.journal(s,true):`<p>${esc(s.home)}</p><p>${esc(s.tale)}</p><p>첫 임무를 마치면 장비와 기술을 얻습니다.</p>`}
 </div></section>
 <nav class="bottom">${nav.map(([a,i,l])=>`<button data-act="${a}">${glyph(i)}${l}</button>`).join('')}</nav>`;
}
G.hub=hub;
G.hubPages=({dialog,get,save,render,outcome,select,back,ready,toast,sound})=>{
 const command=(key,l,style='')=>btn('run:'+key,l,style);
 const ret=(a,l='돌아가기')=>btn(a,l);
 const ops=(arr,k)=>`<div class="grid2">${arr.map((l,i)=>command(k+':'+i,l)).join('')}</div>`;
 const goalBar=(n,m)=>`<div class="meter"><i style="width:${G.clamp(100*n/m)}%"></i></div>`;
 function quests(s){
  const p=s.quest,j0=s.contract||p,plan=G.tripPlan(s);
  if(j0){
   const {q,steps,city,remain,short}=plan;
   const cancel=command(s.contract?'contract:cancel':'quest:9','반납 · 1순');
   if(s.war)return dialog('임무 일시 중단','전역을 마치고 복귀하세요.'+(s.war.ordered?' 군령 중에는 기한이 줄지 않습니다.':''),back+btn('army','전장으로'));
   if(s.trip||s.city!==city||short&&!j0.extended){
    const path=q?q.path.join(' → ')+' · '+q.time+'순 · 최대 위험 '+q.danger+'% · 여비 '+q.gold+'냥':'경로 없음 · 지도를 확인하거나 임무를 재검토하세요.';
    return dialog('임무 지역 · '+city,`<h3>${s.city} → ${city}</h3><p>${path}</p><p>기한 ${remain}순 남음 · 수행 최소 ${steps}순<br>길 위의 사건은 추가 시간이 듭니다.</p>${short?'<b>기한 내 완수가 어렵습니다.</b>':''}
     <div class="grid2">${short&&!j0.extended&&q?btn('extend51','기한 연장 요청 · 1회','primary'):''}
     ${s.trip?btn('map:'+city,'이동 계속','primary'):q?.time?command('walk:'+city+'|solo|fast','임무 지역으로 이동','primary'):''}
     ${btn('map:'+city,'지도와 우회로 확인')}</div>`,back+cancel)
   }
  }
  if(s.contract){
   const j=s.contract,[name,k,a,b,story]=G.work41[j.i];
   return dialog(j.city+' · '+name,`<h3>${j.step+1}단계 / 총 2단계 · ${j.step?'최종 단계 수행 대기':'시작 대기'} · ${j.due-G.ticks(s)}순 남음</h3><p>${story} · 1순</p><p>난이도 ${j.level} · ${G.labels[k]} 판정 · 한 번 이상 성공 시 ${12+j.level*6}냥 이상, 공적 ${4*j.level}. 실패 시 건강 −5</p>${command('contract:progress',j.step?b:a,'primary')+command('contract:help','조력자와 함께 · 4냥 / +20%p')}`,back+command('contract:cancel','반납'))
  }
  if(!p){
   const available=G.quests.filter(q=>!s.done[q.id]&&q.level<=G.clearance(s)).sort((a,b)=>+(b.id===s.retryQuest)-+(a.id===s.retryQuest));
   return dialog('임무 게시판',`<p>현지 수락 · 이동 없음 · 수락 즉시<br>지역 의뢰 2순 · 고유 임무 3~6순</p><p>완료 ${Object.keys(s.done).length} / 40 · ${G.grades[G.clearance(s)-1]}까지 수락 가능<br>의뢰 1 · 4 · 9 · 16건 완료 또는 두 단계씩 승진하면 상위 등급이 열립니다.</p><h3>${s.city} 지역 의뢰 · 반복 가능</h3>${G.jobs41(s).map(i=>command('contract:take|'+i,G.work41[i][0]+' · '+G.labels[G.work41[i][1]])).join('')}<h3>고유 임무</h3>`+available.map(q=>`<div class="box"><b>${q.title} · ${G.grades[q.level-1]}</b><p>${q.intro}<br>수행 ${q.level===1?3:q.epilogue?5:4}순 이상 · 기한 ${8+q.level*2}순</p>${btn('take:'+q.id,(q.id===s.retryQuest?'재도전':'수락')+' · '+G.prize(q).gold+'냥','dark')}</div>`).join(''));
  }
  const q=G.quests[p.id],reward=G.prize(q),stage=p.step,step=q.steps[stage];
  const progress=q.level===1?Math.min(stage+1,3)+' / 3':q.epilogue?(stage===3?5:stage===4?4:stage+1)+' / 5':(stage+1)+' / 4';
  const narrative=[q.intro,(p.success?q.branch[p.route[0]]:'첫 시도는 빗나갔다')+'. '+q.crisis,'마지막 길목을 '+(p.enemy||'경비대')+' 측이 막았다.','의뢰를 마쳤다. 공을 누구에게 돌릴까?',q.epilogue?.[0]][stage];
  const action=stage===4?[0,1].map(i=>command('quest:'+i,q.epilogue[i+1]+'<small>보고 시 '+G.awardText(q.epilogue[3+i])+'</small>','command')).join(''):step?step.map((a,i)=>command('quest:'+i,a.label+'<small>'+G.labels[a.key]+' · '+G.chances(s,p,a.key)+'% · 1순'+(stage?'':'<br>성공 후 완수 · '+G.awardText(q.branch[2+i]))+'</small>','command')).join(''):stage===2?(p.enemy?command('quest:0','일기토')+command('quest:1','설전'):'')+command('quest:2',p.route[1]?'밀약을 지켜 우회 · 2순':'철수 엄호 · 건강 −6'):command('quest:0','전공 보고 · 추가 공적','primary')+command('quest:1','공을 나눔 · 인맥');
  const alt=G.alternative(s);
  const extra=alt?`<div class="box"><b>특별 해결 · ${alt.cost}</b><p>${alt.label} · 1순<br>확정 보상 · ${G.awardText(alt.gain)}${q.level>1?' · 대결 생략':''}</p>${alt.available?command('quest:3','이 방법으로 해결','dark'):'<small>조건을 갖추면 선택할 수 있습니다.</small>'}</div>`:'';
  dialog(q.title,`<div class="identity">${portrait(p.patron)}<div><b>${p.patron}</b> · ${F[p.fid].name}<small>${p.place} · ${q.kind} · ${G.grades[q.level-1]}</small></div></div>
  <div class="row"><h3>${progress.replace(' / ','단계 / 총 ')}단계 ${stage===3?'· 최종 단계 수행 대기':''}</h3><b>${p.due-G.ticks(s)}순 남음</b></div>
  <p class="storyline">${narrative}</p><div class="grid2">${action}</div>${extra}
  <div class="box">완료 보상 · ${reward.gold}냥 · 공적 ${reward.merit} · 명성 ${reward.fame}<p>${p.success?'선택 보상 · '+G.awardText(q.branch[2+p.route[0]])+'<br>':''}첫 완수 또는 두 번 이상 성공하면 장비와 기술을 얻습니다. 실패 시 건강 −4, 어려움 이상 연속 실패 시 재도전할 수 있습니다.</p></div>`,back+command('quest:9','반납 · 1순'));
 }
 const inventory=G.kitView({dialog,get,save,back,select,sound,toast}),kit=inventory.show;
 function skills(s){
  dialog('기술 수첩',`<p>같은 분야에서 한 가지를 장착합니다. 지정 행동을 쓰면 자동 발동하며 해당 행동의 비용만 듭니다. 숙련 두 단계마다 효과가 1%p 증가합니다.</p>`+G.families.map((f,i)=>`<h3>${f} · ${s.activeSkills[i]||'미장착'}</h3><div class="grid2">${Object.values(G.skills).filter(a=>a.f===i).map(a=>{
   const v=s.skills[a.name],battle=i===0||i===3,m=battle?G.moves({talk:i===3})[a.move]:[G.orders[a.move],7];
   const label=a.move===8?'후퇴 확률':battle&&m[1]<0?'피해 경감':battle?'피해':'전력';
   return `<button class="btn command ${s.activeSkills[i]===a.name?'dark':''}" data-act="skill:${a.name}" ${v?'':'disabled'}>${a.name} · ${v||'미습득'}<small>${m[0]} · ${battle?m[1]>0?m[1]+' 소모':-m[1]+' 회복':'군량 7'}<br>${label} +${a.power+Math.floor((v||0)/2)}${battle||a.move===8?'%':''}</small></button>`
  }).join('')}</div>`).join(''),back+btn('study','수련'));
 }
 function army(s){
  const w=s.war,u=s.unit;
  if(w?.stage===4)return G.openBoard();
  if(F[s.fid].free)return dialog('출정 조건','먼저 세력에서 주군을 선택하세요.',back+btn('faction','세력'));
  if(!w)return dialog('출정 · 전역 선택',`<p>${u.size?'지휘 병력 '+u.size+'명':'본대에 배속되어 임무를 수행합니다.'} · 현재 군량 ${u.food}</p>`+
   (()=>{
    const a=G.sortie61(s);if(!a)return '';
    return '<section class="box"><h3>자원 작전 · '+a.site+' 방면 '+G.ops55[a.id][0]+'</h3><p>창작 국경 작전 · '+a.aim+'<br>약 '+a.days+'일 · '+a.risk+' · 성공 시 전공 가산 +'+a.merit+' (합산 상한 25)<br>통솔·무력 · 일반 병사 이상 · 직속 '+u.size+'명</p>'+(a.reason?esc(a.reason):command('startwar:vol|'+a.key,'작전 신청 · 집결','primary'))+'</section>'
   })()+
   G.upcoming(s).map(id=>`<section class="box"><h3>${G.campaigns[id][0]}</h3><p>${G.campaigns[id][3]}</p>${command('startwar:'+id,'역사 전역 참전','primary')}</section>`).join('')+
   command('startwar:border','변경의 불길 · 일반 참전','primary')+(s.rank>=3?command('startwar:raid','산성 탈환 · 독립 작전'):'<p>산성 탈환 · 3차 승진 필요</p>')+'<p>작전 결정권은 5차 승진 시 열립니다. 소속과 시대가 맞으면 역사 전역에도 참여할 수 있습니다.</p>');
  const field=w.stage===4;
  const moves=field?`<div class="warbuttons">${G.orders.map((n,i)=>command('field:'+i,n,i===8?'dark':'')).join('')}</div><p class="warlog">${esc(w.log[0]||'')||'병종에 맞춰 진형을 고르세요. 이동 또는 공격으로 한 턴을 보냅니다.'}</p>`:
    w.stage===1?G.prep(s):w.stage===5?G.afterFight(s):ops(w.stage===3&&s.rank<5?G.strategies[w.stage].slice(0,1):G.strategies[w.stage],'war');
  dialog(w.op55?.label||w.name,`${G.H.council(s)?btn('h60:council','군사 회의','primary'):''}${w.op55&&w.rules56&&w.stage<4?'<p class="note">'+G.operation56(w).risk+' · '+G.operation56(w).limit+'턴 · 전공 +'+G.operation56(w).merit+' (합산 한도 25)<br>'+G.operation56(w).aim+'</p>':''}<div class="row warhead"><h3>${field?(w.wave?'주요 전투':'첫 교전')+' · '+w.terrain:G.operations[w.stage]}</h3><b>${field?w.round+1+' / 8합':w.weather}</b></div>
   <div class="front41">${s.rank<3?'상관 지휘 · 엄호대':s.rank<5?'독립 부대':'작전 지휘'} · 전체 참전 아군 ${w.friendly.toLocaleString()} / 적군 ${w.hostile.toLocaleString()}</div>
   <div class="warframe"><div>교전 · ${w.aux?u.size?'연합대':'지원대':u.type}<b>${u.size}명</b>사기 ${u.morale} · 군량 ${u.food}</div><div>${F[w.enemy]?.name||'도적'} · ${w.enemyType}<b>${w.foes}명</b>${w.officer&&G.alive(s,w.officer)&&G.house(s,w.officer)===w.enemy&&!s.npcs[w.officer]?.prisoner?w.officer:'적 선봉'} · ${w.weather}</div></div>
   ${field?'':`<p>${w.stage>=5?w.win?'승전보가 울렸다.':'남은 이들을 거두고 돌아가자.':(w.op55?G.operation56(w).aim:w.objective)||G.campaigns[w.id]?.[3]||'정찰 후 본대와 합류해 적을 추격하라.'}</p>`}
   ${moves}<details><summary>전투 지침 · 기록</summary><p>기병은 돌격, 궁병은 집중 사격, 안개 속에서는 매복이 유리합니다. 방어로 피해를 줄이고 지력이 높으면 계략으로 적의 허점을 노리세요. 군량이 바닥나면 건강이 감소합니다. 전술 지도에 승리 조건이 표시됩니다.</p>${w.log.map(x=>'<p>'+esc(x)+'</p>').join('')}</details>`,back+(w.stage>=4?'':command('war:leave','철군')));
 }
 function unit(s){
  const u=s.unit,t=s.nations[s.fid];
  const funds=`<div class="box">세력 총병력 ${t?.total.toLocaleString()||0}명 · ${s.city} 주둔 ${s.land[s.city].garrison.toLocaleString()}명<br>세력 재정 ${t?.cash||0}냥 · 비축 군량 ${t?.grain||0}<br>배정 군비 ${s.budget}냥 · 개인 재산 ${s.stats.gold}냥 · 월 봉록 ${G.salary(s)}냥</div>`;
  const own=`<h3>개인 사병 ${s.guards} / 20명</h3><p>사병은 여정과 전투를 돕습니다. 4명당 매월 개인 재산 1냥을 씁니다.</p>${command('guards:hire','4명 고용 · 개인 18냥')}${s.guards?command('guards:release','4명 해산'):''}`;
  if(!G.cap(s))return dialog('부대 관리',funds+own+'<p>첫 승진부터 직접 지휘합니다. 일반 병사는 출정에서 소속 부대와 전투할 수 있습니다.</p>',back+btn('person','승진 조건'));
  dialog('부대 · '+u.type,`${btn('v7:camp','정예 군단 · 편성','primary')}${funds}<h3>직속 병력 ${u.size} / ${G.cap(s)}명 · 부관 ${u.deputy||'없음'}</h3>
  <div class="pairs squadStats">${['사기','훈련','피로','군량','장비','경험'].map((n,i)=>'<div>'+n+'<b>'+u[['morale','drill','fatigue','food','arms','xp'][i]]+'</b></div>').join('')}</div>
  <div class="grid2 unitOrders">${['모집','훈련','정비','보급','휴식','지원'].map((n,i)=>command('unit:'+n,['병력 충원 요청','병사 훈련 · 군비 4 · 군량 3 · 통솔 EXP','정비 · 군비 8','군량 지원 요청','부대 휴식','군비 요청 · 월 1회 즉시'][i])).join('')}</div><p>개인 재산은 차감되지 않습니다. 병종 변경은 훈련도 5를 소모합니다. 지원 요청 외 정비는 1순입니다.</p>
  <h3>병종 변경</h3><div class="grid2">${G.types(s).filter(t=>t!==u.type).map(n=>command('unit:'+n,n+(!G.troops.includes(n)?' · 특수':''))).join('')}</div>
  ${btn('donate41','개인 재산 기부')}${own}<h3>부관 임명</h3>${s.staff.map(n=>command('unit:'+n,n)).join('')||'3차 승진 후 인맥에서 직속 부하를 임명하세요.'}`,back+btn('army','출정','primary'));
 }
 return raw=>{
  const [a,b,d]=raw.split(':'),s=get();
  if(!s||s.end||s.battle)return false;
  if(inventory.act(a,b,s))return true;
  const go=(k,label)=>btn('do:'+k+'::',label);
  switch(a){
   case 'incident':s.showCard=true;save();render();break;
   case 'backHub':if(G.catalog54[s.card]&&!G.required(s))s.realm.saga54.next=G.ticks(s)+4;s.showCard=false;save();render();break;
   case 'army':army(s);break;
   case 'unit':unit(s);break;
   case 'extend51':{
    const plan=G.tripPlan(s),j=s.contract||s.quest;
    if(j&&plan?.short&&!j.extended&&plan.q&&!s.war){j.extended=true;j.due=G.ticks(s)+plan.q.time+plan.steps+3;save();render()}
    quests(s);break
   }
   case 'quests':quests(s);break;
   case 'take':if(G.take(s,+b)){save();quests(s)}break;
   case 'shop':kit(s,true);break;
   case 'gear':kit(s);break;
   case 'owners':dialog('전승 속 명품',Object.entries(s.owners).map(([n,x])=>`<div class="row"><b>${n}</b><span>${x==='나'?x:G.alive(s,x)?x+' · '+G.person(s,x).place:x+' · 활동 외'}</span></div>`).join(''),ret('gear'));break;
   case 'legacy60':skills(s);break;
   case 'skill':if(s.skills[b]){s.activeSkills[G.skills[b].f]=b;save();skills(s)}break;
   case 'buy':case 'sell':case 'wear':{
    const scroll=document.querySelector('.dialog-body').scrollTop;
    if(!G.trade(s,a,b))dialog('거래 불가','재산과 재고, 착용 여부를 확인하세요.',ret(a==='buy'?'shop':'gear'));
    else {save();sound('up');kit(s,a==='buy');document.querySelector('.dialog-body').scrollTop=scroll}
    break}
   case 'study':G.study54(s,dialog);break;
   case 'work':{
    const job=G.career(s),[name,key,label,pay]=G.careers[job];
    const [special,benefit,fee]=G.trades[job],reason=G.tradeIssue(s);
    dialog(name+'의 길',`<p>일반 활동 1순 · 숙련 ${G.level(s)} / 5 · 활동 ${s.labor[job]||0}회 · ${G.labels[key]} 성장<br>6회마다 수입이 3냥씩 늘고 기술을 배웁니다.</p>`+go('work',label+' · 기본 '+(pay+G.level(s)*3)+'냥')+go('finance','재산 관리 · 투자 5냥')+`<div class="box"><b>${special} · ${['army','strategist','tribal'].includes(job)?'군비 ':''}${fee}냥</b><p>${benefit}${job==='trade'?' · 짐꾼 '+(s.porters||0)+'명':''}</p>${reason?'<small>'+reason+'</small>':command('profession',special+' · 1순','dark')}</div>`+btn('careerPanel','직업 변경')+btn('actions','모든 직접 행동'));break}
   case 'health':dialog('휴식과 치료',`<p>건강 ${s.stats.hp}/${G.maxHP(s)} · 긴장 ${s.stats.stress}<br>${Object.keys(s.conditions).join(' · ')||'건강 양호'} · 연속 휴식 ${s.streak}회 · 4회부터 2순<br>휴식을 반복하면 효율이 낮아집니다. 중상과 심각한 질환은 치료해야 낫습니다.${s.conditions.중상||s.conditions.전염병||s.conditions.만성질환?'<br><strong>치료 권장 · 건강이 매월 줄어듭니다.</strong>':''}</p>`+go('rest','휴식 · '+(s.streak>=3?2:1)+'순')+go('treat','치료 · 9냥 / '+(s.conditions.중상||s.conditions.만성질환?3:s.conditions.전염병?2:1)+'순')+btn('gear','약재 확인'));break;
   case 'search':dialog('인재 탐색 · '+s.city,`<p>이곳에서 활동하는 장수, 재야 학자와 무사를 찾습니다. 인물이 없으면 비용을 돌려받습니다.</p>`+go('search','주변을 탐문한다 · 3냥 / 1순')+(s.lastFound?btn('npc:'+s.lastFound,'최근 발견 · '+s.lastFound):'')+btn('social','인물 방문 및 회유'));break;
   case 'explore':dialog(s.city+' 일대',command('explore','옛길 탐험 · 1순 / 건강 −3','primary')+btn('map','천하 지도 · 이동')+btn('bulletin','천하 소식'));break;
   case 'bulletin':dialog('천하 소식',s.news.map(x=>`<div class="box"><b>${G.byId[x.id].tag}</b><p>${esc(x.date)} · ${x.how==='간접'?'간접 개입':'전령의 보고'} · ${G.site52(x.id)}<br>${esc(G.byId[x.id].text)}</p>${btn('map:'+G.site52(x.id),'현장과 주변 경로')+btn('map','안전한 길 찾기')}${F[s.fid].free&&G.newsReady(s,G.byId[x.id])?btn('enlist','새 주군 찾기'):''}${x.how==='간접'&&G.newsReady(s,G.byId[x.id])&&G.scope(s,G.byId[x.id])==='간접'&&!x.sent&&G.time(s)-G.byId[x.id].date*12-G.byId[x.id].at<G.byId[x.id].window?command('support:'+x.id,'지원 · 8냥 / 1순'):x.sent?'지원 완료':''}</div>`).join('')||'아직 도착한 소식이 없습니다.');break;
   case 'travel':case 'run':
    if(!ready())break;
    {
     const log=a==='travel'?G.command(s,'travel',document.getElementById('place').value):G.command(s,b,d);
     if(log?.accepted){save();render();quests(s);break}
     outcome(log,b==='unit'?'부대':b==='field'?'전투':'행동');
     if((['field','war','startwar'].includes(b)||b==='court')&&!log?.error&&s.war&&!s.battle&&!s.showCard&&!s.end&&!document.querySelector('dialog[open]'))army(s);
    }break;
   default:return false;
  }
  return true;
 };
};
})();
