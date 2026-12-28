// Secondary pages use the same modal and single action dispatch as card choices.
SG.pages=({get,dialog,save,perform,select,pair,back})=>{
 const G=SG,{btn,portrait,escape:esc,factions:F}=G,$=k=>document.getElementById(k);
 const meter=(a,b)=>`<div class="meter"><i style="width:${G.clamp(a/b*100)}%"></i></div>`;
 let filter='active',query='';
 function command(a,text,info='',cls=''){
  const s=get(),err=G.issue(s,a);
  const fee=G.cost(a,s);
  const id=['do',a.key,a.name||'',a.field||a.method||a.to||(a.focus?'focus':'')].join(':');
  return `<button class="btn command ${cls}" data-act="${id}" ${err?'disabled':''}>${text||G.titles[a.key]}${err||info||fee?`<small>${err||[info,fee?fee+'냥':''].filter(Boolean).join(' · ')}</small>`:''}</button>`;
 }
 const info=s=>Object.keys(s.conditions).map(k=>k+' '+s.conditions[k]+'개월').join(' · ')||'건강 양호';
 function character(){
  const s=get(),next=G.ranks(s)[s.rank+1],job=G.careers[G.career(s)],g=G.goals[s.goal];
  const promotion=next?G.criteria(s):[],missing=promotion.filter(([,v,n])=>v<n).map(([k])=>k);
  dialog('인물 · 성장',G.identity(s)+btn('h60:home','영웅 정보 · 보직과 위명','primary')+`<p>${esc(s.home)} · ${esc(s.tale)}</p>${btn('skills','기술과 숙련도')}${btn('ranks54','천하 명장 순위','dark')}${G.storyPanel54(s)}<div class="note">건강 ${s.stats.hp} / ${G.maxHP(s)} · ${info(s)}<br>재산 ${s.stats.gold}냥 · 스트레스 ${s.stats.stress} · 누적 부상 ${s.injuries}회</div>
   <div class="row"><h3>인생 목표</h3>${btn('goals',g?'목표 변경':'목표 선택')}</div>
   ${g?`<div>${g[0]} · ${g[2](s)} / ${g[1]} ${g[2](s)>=g[1]?'달성':''}${meter(g[2](s),g[1])}</div>`:''}
   <h3>${s.talent} · ${s.city||s.location}</h3><p>나이 배율 ×${G.ageRate(s,`str`)} · 통솔, 지력, 정치 ×${G.ageRate(s,`int`)}</p><div class="tags">${s.traits.map(n=>`<span class="${G.traits[n].bad?'loss':'gain'}">${n} · ${G.traits[n].info}</span>`).join('')}</div>
   <div class="box"><h3>성장 경험치</h3>${G.K.map(k=>{
    const v=s.stats[k],need=G.need(v,s),eff=G.effective(s,k);
    return `<div><div class="row"><b>${G.labels[k]} ${v}${G.gearBonus(s,k)?' +장비 '+G.gearBonus(s,k):''}${eff!==v?' (현재 '+eff+')':''}</b><small>${need?s.xp[k]+' / '+need+' · 남은 '+Math.max(0,need-s.xp[k]):'완성'} · 잠재력 ${s.cap[k]} · 재능 ×${G.aptitude(s,k)}</small></div>${meter(s.xp[k],need||1)}</div>`;
   }).join('')}</div>
   <div class="pairs">${['loy','merit','fame'].map(k=>pair(G.labels[k],s.stats[k])).join('')+pair('주군 신임',s.favor)}</div>
   <h3>${job[0]}의 길</h3><p>${G.ranks(s).join(' → ')}</p><p>현재 · ${G.rankPerk(s)}${next?'<br>다음 해금 · '+G.rankPerk(s,s.rank+1):''}</p>
   ${next?`<div class="pairs"><b>다음 직책 · ${next}</b>${promotion.map(([k,v,n])=>pair(k,(v>=n?'✓ ':'')+(k==='공석'?(v?'있음':'없음'):v+' / '+n))).join('')}</div><p class="note">${missing.length?'승진에 부족한 항목 · '+missing.join(', '):'승진 요건을 갖췄습니다. 인사 발령을 기다리세요.'}</p>`:F[s.fid].free?'세력에 들어가면 관직을 받을 수 있습니다.':'현 세력의 최고 직책입니다.'}
   <p>칭호 · ${s.realm.titles.map(esc).join(" / ")||"아직 없음"}<br>전공 ${s.realm.glory} · 군령 완수 ${s.realm.ordersWon}건</p><p>누적 공적 ${s.earned} · 획득 명성 ${s.renown}</p>`,back+btn('careerPanel','직업 변경','grow'));
 }
 function goals(){
  const s=get();
  dialog('인생 목표',`<p>선택한 목표 달성 시 18냥을 한 번 받습니다. 하고 싶은 일을 골라 보세요. 언제든 바꿀 수 있습니다.</p>${Object.entries(G.goals).map(([k,[label,limit,val]])=>`<button class="box aim" data-act="goal:${k}"><div class="row"><b>${s.goal===k?'◆ ':''}${label}${s.claims.includes(k)?' · 수령':''}</b><span>${val(s)} / ${limit} ${val(s)>=limit?'✓':''}</span></div>${meter(val(s),limit)}${G.goals[k][3]?'<small>'+G.goals[k][3](s)+'</small>':''}</button>`).join('')}`,btn('person','뒤로')+btn('goal:','목표 해제','dark grow'));
 }
 function actions(focus=false){
  const s=get(),job=G.careers[G.career(s)];
  if(G.required(s))return dialog('직접 행동','<p>지금은 '+G.current(s).tag+' 사건을 먼저 마쳐야 합니다. 선택 후 다시 행동할 수 있습니다.</p>');
  dialog('직접 행동',`<p class="note">일반 행동은 1순 · 치료는 1~3순입니다.<br>건강 ${s.stats.hp} / ${G.maxHP(s)} · 스트레스 ${s.stats.stress} · 재산 ${s.stats.gold}냥</p>
   <div class="grid2">${command({key:'rest'},'휴식','건강 회복 · 긴장 완화')+command({key:'treat'},'치료','질병과 부상 회복')+command({key:'work'},job[2],job[0]+' · 수입 및 경험')+command({key:'finance'},'재산 관리','투자')}</div>
   <h3>수련</h3><div class="tabs">${btn('actions','일반',focus?'':'active')+btn('focus','집중',focus?'active':'')}</div>
   <p>${focus?'수련장 ×1.5 · 건강 −3 · 스트레스 +6':'혼자 ×1 · 건강 −1 · 스트레스 +3'}<br>같은 수련을 반복하면 효율이 떨어집니다.</p>
   <div class="grid2">${G.K.map(key=>command({key,focus},G.train[key],G.labels[key]+' '+s.stats[key])).join('')}${btn('careerPanel','직업 변경','dark')}</div>
   <h3>인맥</h3><div class="grid2">${command({key:'search'},'인재 탐색','가까운 인물 우선')+btn('social','방문 · 대결 · 회유','dark')}</div>
   ${s.lastFound?btn('npc:'+s.lastFound,'최근 발견 · '+s.lastFound):''}`);
 }
 function careerPanel(){
  const s=get();
  dialog('직업 변경',`<p>현재 ${G.careers[G.career(s)][0]} · 재산 ${s.stats.gold}냥</p><p class="note">전직은 1순과 10냥이 듭니다. 직책과 직속 부하를 내려놓으며, 재야 직업은 소속도 떠납니다.</p>
   <div class="grid2">${Object.entries(G.careers).map(([to,[name,k,label]])=>command({key:'career',to},name,G.labels[k]+' · '+label)).join('')}</div>
   ${F[s.fid].free&&!G.required(s)?btn('enlist','새 주군 찾기','dark'):''}`);
 }
 const status=p=>p.alive?(p.prisoner?'포로':p.hurt?'부상':'활동 중'):get().npcs[p.name]?.dead||p.death&&G.year(get())>p.death?'사망':'활동 종료';
 function showList(page=0){
  const s=get();
  const routes=G.routes(s),distance=p=>!p.alive||!routes[p.place]?Infinity:(p.place===s.city?0:G.cities[s.city].links.includes(p.place)?10:100)+routes[p.place].time;
  const result=G.names.filter(n=>G.alive(s,n)||s.bonds[n]!=null||s.favorites.includes(n)).map(n=>G.person(s,n))
   .filter(p=>({local:p.alive&&p.place===s.city,friend:p.alive&&p.fid&&G.ally(s,p.fid),enemy:p.alive&&p.fid&&!G.ally(s,p.fid)&&(s.diplomacy[p.fid]<0||s.war?.enemy===p.fid),neutral:p.alive&&p.fid&&!G.ally(s,p.fid)&&!(s.diplomacy[p.fid]<0||s.war?.enemy===p.fid),free:p.alive&&!p.fid,active:p.alive,known:p.bond||p.trust||p.oath||p.teacher,here:p.alive&&p.fid===s.fid,out:p.alive&&p.fid!==s.fid&&!p.lord,master:p.alive&&G.mentors[p.name],staff:s.staff.includes(p.name),rival:p.rival>=32,fav:s.favorites.includes(p.name),prisoner:p.prisoner&&p.alive})[filter])
   .filter(p=>!query||[p.name,p.courtesy,F[p.fid]?.name||'재야'].join(' ').includes(query))
   .sort((a,b)=>distance(a)-distance(b)||+(s.favorites.includes(b.name))-s.favorites.includes(a.name)||b.bond-a.bond||b.str+b.int-a.str-a.int);
  $('people').innerHTML=`<p>${s.city}에서 가까운 순 · ${result.length}명</p>`+result.slice(page*18,page*18+18).map(p=>`<button class="box npc" data-act="npc:${p.name}">${portrait(p.name)}<div><b>${s.favorites.includes(p.name)?'★ ':''}${p.name}</b> · ${F[p.fid]?.name||'재야'} ${esc(p.post)}<small>${p.place} · ${p.alive&&routes[p.place]?p.place===s.city?'방문 가능':routes[p.place].time+'순 이동 필요':'접근 불가'} · ${status(p)}<br>${p.relation} · 친밀도 ${p.bond}${p.rival>=32?' · 경쟁 중':''}</small></div><span>›</span></button>`).join('');
  if(result.length>18){
   $('people').insertAdjacentHTML('afterbegin',`<div class="row"><button class="btn" id="prev51" ${page?'':'disabled'}>이전</button> ${page+1} / ${Math.ceil(result.length/18)} <button class="btn" id="next51" ${(page+1)*18>=result.length?'disabled':''}>다음</button></div>`);
   $('prev51').onclick=()=>showList(page-1);$('next51').onclick=()=>showList(page+1)
  }
 }
 function social(reset=true){
  if(reset){filter='active';query=''}
  dialog('인맥',btn('k8:home','인연록 · 가신 · 가족 · 저택','primary')+`<div class="row"><input id="query" type="text" placeholder="이름, 자, 세력" aria-label="인물 찾기" value="${esc(query)}">${select('filter',[['active','활동 인물'],['local','현재 도시'],['friend','아군'],['enemy','적군'],['neutral','중립'],['free','재야'],['known','지인'],['here','같은 세력'],['out','영입 후보'],['master','스승 후보'],['staff','직속 부하'],['rival','라이벌'],['prisoner','포로'],['fav','관심 인물']],filter)}</div><div id="people"></div>`);
  showList();$('query').oninput=e=>{query=e.target.value.trim();showList()};$('filter').onchange=e=>{filter=e.target.value;showList()};
 }
 function npc(n,via=false){

  const s=get(),p=G.person(s,n),isStaff=s.staff.includes(n),fav=s.favorites.includes(n);
  const buttons=keys=>keys.map(key=>command({name:n,key})).join('');
  const mentor=G.fields52(s,p),same=p.fid===s.fid;
  dialog(n+' · '+p.relation,btn('k8:detail:'+n,'인연 맺기 · 가신 · 결의')+`<div class="identity">${portrait(n)}<div><b>${p.name}</b> ${p.courtesy==='-'?'':p.courtesy} · ${esc(p.post)}<small>${F[p.fid]?.name||'재야'} · ${p.place} · ${status(p)}${isStaff?' · 직속':''}${s.retainers.includes(n)?' · 가신':''}</small></div></div>
   <div class="note">${G.alive(s,n)?G.npcAge(s,n)+"세 · ":""}현재 활동 · ${G.busy(s,n)||G.escape(s.realm.posts[n]?.job||'휴식')}<br>${p.personality} · ${p.trait} · ${p.signature||p.reason}<br>잠재력 · ${G.K.map(k=>G.labels[k]+' '+G.ceiling(n,k)).join(' · ')}${Object.keys(s.owners).filter(k=>s.owners[k]===n).map(k=>' · '+k).join('')}<br>${G.K.map(k=>G.labels[k]+' '+p[k]).join(' · ')}</div>
   <div class="grid2 pairs">${[['친밀도',p.bond],['신뢰',p.trust],['경쟁심',p.rival],['야심',p.ambition],['충성',p.loyalty],['만족',p.sat],['공적',p.merit],['문하 수련',(p.lessons||0)+'회']].map(([k,v])=>pair(k,v)).join('')}</div>
   ${p.alive?btn('map:'+p.place,p.place===s.city?'현재 위치 · 지도':p.place+' 이동 경로 · '+(G.routes(s)[p.place]?.time||'–')+'순','dark'):''}
   ${p.alive&&p.place!==s.city?`<div class="grid2">${btn('run:letter:'+n,'편지 · 2냥 / 1순')+btn('run:envoy:'+n,'사신 · 8냥 / 2순')}</div><p>직접 방문, 사사, 회유와 대결은 같은 도시에서 가능합니다.</p>`:p.alive?`<div class="grid2">${buttons(p.prisoner?['visit']:['visit','gift'])}</div>
    ${n==='화타'&&!p.prisoner?`<h3>화타의 진료소</h3><div class="grid2">${buttons(['consult','heal','herbs','apprentice'])}</div>`:''}
    ${p.prisoner?`<h3>포로 처리</h3><div class="grid2">${[['hand','상관 인계'],...(s.rank>=3?[['report','처리 방안 보고']]:[]),...(s.rank>=5?[['free','석방 건의'],['swap','교환 건의']]:[])].map(([k,l])=>btn(('run:custody:'+k+'|')+n,l)).join('')}</div>`:''}
    ${(!p.prisoner||s.rank>=5)&&!same&&!p.lord&&!s.retainers.includes(n)?btn('hirePanel:'+n,G.authority(s)+' · 회유','primary'):''}
    <div class="grid2">${buttons(p.prisoner?[]:['duel','debate',...(!G.ally(s,p.fid)&&!F[s.fid].free?['battle']:[]),'oath','pupil'])}</div>
    ${!p.prisoner&&mentor.length?`<h3>스승에게 배우기</h3><div class="grid2">${mentor.map(field=>command({key:'mentor',field,name:n},field==='health'?'의술 배우기':G.labels[field]+' 수련','지도 ×'+G.lesson52(s,p,field).toFixed(2))).join('')}</div>`:''}
    ${same&&!p.lord?`<h3>직속 부하</h3><div class="grid2">${buttons(isStaff?[...G.tasks,'retainer']:['assign'])}</div>`:''}`:''}`,btn(via?'backAtlas':'list',via?'지도':'목록')+btn((via?'fav53:':'fav:')+n,fav?'★ 관심 해제':'☆ 관심 등록','dark grow'),via?'backAtlas':'close');
 }
 function hiring(n){
  const s=get(),p=G.person(s,n);
  dialog('인재 회유',`<div class="identity">${portrait(n)}<div><b>${n}</b> · ${p.personality}<small>충성 ${p.loyalty} · 만족 ${p.sat} · 친밀 ${p.bond}</small></div></div>
   <p class="note">${G.authority(s)} · 재산 ${s.stats.gold}냥 · 중시하는 가치 ${G.motive53(p)}<br>${F[s.fid].free?'동료는 관직 없이 함께 이동합니다.':s.rank<2?'설득이 통하면 상관에게 추천합니다.':'주군의 승인으로 세력에 합류합니다.'} 시도 후 6개월간 다시 제안할 수 없습니다.</p><div class="grid2">${Object.entries(G.methods).filter(([k])=>F[s.fid].free?k==='companion':p.prisoner?k==='release':!['companion','release'].includes(k)).map(([method,m])=>command({key:'hire',name:n,method},m.name,G.hireChance(s,p,method,true)+'%')).join('')}</div>`,btn('npc:'+n,'인물로 돌아가기','dark'));
 }
 function handle(raw){
  const [a,key,name,opt]=raw.split(':'),s=get();
  switch(a){
   case 'actions':actions();break;
   case 'focus':actions(true);break;
   case 'goals':goals();break;
   case 'careerPanel':careerPanel();break;
   case 'goal':s.goal=key||null;save();character();break;
   case 'list':social(false);break;
   case 'npc53':case 'npc':npc(key,a==='npc53');break;
   case 'fav53':case 'fav':s.favorites=s.favorites.includes(key)?s.favorites.filter(k=>k!==key):[...s.favorites,key];save();npc(key,a==='fav53');break;
   case 'hirePanel':hiring(key);break;
   case 'do':perform({key,name,field:opt,to:opt,method:opt,focus:opt==='focus'});break;
   default:return false;
  }
  return true;
 }
 return {character,social,handle};
};
