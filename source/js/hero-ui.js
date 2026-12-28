(()=>{
const G=SG,{btn,labels:L,escape:esc}=G;
G.study54=(s,dialog)=>{
 const row=k=>{
  const v=s.stats[k],n=G.need(v,s),xp=s.xp[k],name=G.train[k].split(' (')[0];
  const train=focus=>{
   const a={key:k,focus},why=!n?'완성':G.issue(s,a);
   const [lo,hi]=G.forecast53(s,k,focus);
   return `<button class="btn ${focus?'dark':''}" data-act="do:${k}::${focus?'focus':''}" ${why?'disabled title="'+esc(why)+'"':''}>${focus?'수련장':'혼자'} ${why?(!n?'완성':'불가'):'+'+lo+'~'+hi}</button>`
  };
  return `<section class="studyrow"><div><b>${name} <em>${L[k]} ${v}</em></b><span>${n?xp+' / '+n+' EXP':'최고 단계'}</span></div><i><u style="width:${n?100*xp/n:100}%"></u></i><div>${train(false)}${train(true)}</div></section>`
 };
 const duration=`<select id="duration54" aria-label="수련 기간"><option value="1">10일</option><option value="3">30일</option><option value="9">90일</option></select>`;
 dialog('개인 수련',`<div class="study54"><div class="period54"><strong>${G.paces[s.pace||'fast']} · ${s.stats.gold}냥</strong>${duration}${btn('learn54','상세')}</div><small>10일당　혼자 1냥 · 건강 −1　/　수련장 4냥 · 건강 −2</small>${G.K.map(row).join('')}</div>`,btn('close','닫기')+btn('skills','기술 수첩','dark'));
};
G.learn54=(s,dialog)=>dialog('수련 상세',`<p>${s.talent} · ${G.age(s)}세 · ${G.paces[s.pace||'fast']}</p><p>표시된 EXP는 10일 예상치입니다. 긴 수련은 매 10일 비용과 상태를 다시 확인합니다. 병사 훈련은 군영에서 군비를 사용합니다.</p>`+G.K.map(k=>`<p><b>${L[k]} ${s.stats[k]} · 잠재력 ${s.cap[k]}</b><br>나이 ×${G.ageRate(s,k)} · 재능 ×${G.aptitude(s,k)} · 수련 ${s.training[k]||0}회<br>${G.issue(s,{key:k})||G.issue(s,{key:k,focus:true})||''}</p>`).join(''),btn('study','수련장으로'),'study');
})();
(()=>{
const G=SG,{btn,escape:esc}=G;
G.autoPrefs=s=>`<details class="opts54"><summary>자동 진행 · 위임과 정지 조건</summary>${SG.btn("v7:auto","군단 자동 관리")+SG.btn("k8:auto","가신 자동 위임")}<label>특별 보직 알림<select id="office61">${[['upper','상위 보직만 알림'],['new','모든 신규 보직 알림'],['off','보직 제안 알림 끄기']].map(([k,n])=>'<option value="'+k+'" '+(G.H.init(s).alert===k?'selected':'')+'>'+n+'</option>').join('')}</select></label><label>정지 기준<select id="stop55">${['긴급 사건만 정지','중요 사건 정지','모든 개인 사건 정지','모든 사건 정지'].map((v,i)=>{const code=['urgent','key','personal','all'][i];return `<option value="${code}" ${G.Final.mode(s)===code?'selected':''}>${v}</option>`}).join('')}</select></label><label>이동 대응<select id="travel56">${Object.entries(G.travelModes56).map(([id,name])=>`<option value="${id}" ${s.travel56===id?'selected':''}>${name}</option>`).join('')}</select></label><small>안전은 20일 우회, 빠른 이동은 안전한 길 우선, 적극 대응은 경미한 부상 위험을 감수합니다. 고위험·기연은 직접 결정합니다.</small>${Object.entries(G.autoFields).map(([id,v])=>`<label><input type="checkbox" data-opt54="${id}" ${s.auto54?.[id]===false?'':'checked'}>${v}${['alert','rare','notice'].includes(id)?'에 정지':''}</label>`).join('')}<small>긴급 군령, 결단이 필요한 역사, 전투, 승진, 포로와 건강 위험은 항상 멈춥니다.</small></details>`;
G.timePanel54=(s,dialog)=>{
 const entry=G.tasks54(s),auto=s.auto54||{};
 dialog('시간 진행 · '+s.city,`<div class="time54"><b>${G.date(s)} · 건강 ${s.stats.hp} · ${s.stats.gold}냥</b>
 ${G.agenda53(s)}<label class="field">주력 활동<select id="task54">${Object.entries(entry).map(([k,v])=>`<option value="${k}" ${auto.task===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label><input id="yard54" type="checkbox" ${auto.focus?'checked':''}> 개인 수련 시 수련장 이용 · 10일 4냥</label>
 <div class="grid2">${[1,3,9,18,36,0].map(x=>btn('run54:'+x,x===0?'다음 중요 사건':x===36?'1년 진행':x*10+'일 진행',x===9?'primary':'dark')).join('')}</div>
 <small>자동 혼자 수련 90% · 수련장 150% · 1년 360일</small>
 ${G.autoPrefs(s)}${G.storyPanel54?.(s)||''}</div>`,btn('close','닫기')+btn(G.unlocked(s)?'run:claim':'goals',G.unlocked(s)?'목표 보상':'인생 목표')+btn('ranks54','명장 순위'));
};
G.summary54=(s,v,dialog)=>{
 const label={...G.labels,size:'직속 병력',drill:'훈련도',orders:'군령 완료',budget:'군비'};
 const more=G.required(s)||s.showCard;
 dialog(v.days+'일 활동 결과',`<div class="time54"><b>${G.date(s)}</b>
 <div class="note">${esc(v.stop||(v.actions.includes('차질')?'명령에 차질이 있었습니다.':'예정한 활동을 마쳤습니다.'))}${v.special?' · 주요 소식 '+v.special+'건':''}</div>
 ${(v.city91||[]).map(x=>'<p>'+esc(x)+'</p>').join('')}
 <div class="diff54">${v.changes.map(([k,b,a])=>`<div>${label[k]||k} <b class="${(k==='stress')===(a>b)?'loss':'gain'}">${b} → ${a}</b></div>`).join('')}</div>
 <b>${Object.entries(v.exp).map(([k,n])=>G.labels[k]+' +'+n+' EXP').join(' · ')}</b>
 <small>${esc([...new Set(v.actions)].map(a=>{const n=v.actions.filter(x=>x===a).length;return n>1?a+' '+n+'회':a}).join(' · '))}</small>
 ${G.H.choices(s).length?'<p>영웅 소식 · 선택 대기 '+G.H.choices(s).length+'건</p>':''}
 ${more?'<p>다음 선택 · '+esc(G.current(s).tag)+'</p>':''}
 ${v.news?.length?'<details class="opts54"><summary>영웅·천하 소식과 봉록 · '+v.news.length+'건</summary>'+v.news.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':''}</div>`,btn('close','닫기')+G.Prov.ribbon(s)+(G.H.stop(s)?btn('h60:go','영웅 소식','primary'):more?btn('incident','사건 확인','primary'):s.roadEvent?btn('map','이동 사건 확인','primary'):s.realm.order?btn('hall','정청으로','primary'):btn('time54','다음 활동','primary')))
};
})();
(()=>{
const G=SG,{btn,escape:esc}=G;
const active=s=>Object.entries(s.realm.saga54?.trail||{}).filter(([,v])=>v.next);
G.nowStory54=s=>active(s).length?'이야기 '+active(s).length:'이야기';
G.storyPanel54=s=>{
 const a=s.realm.rival54,b=active(s);
 return '<div class="thread54">'+(a&&G.people[a.n]?btn('npc:'+a.n,'라이벌 · '+a.n+'　'+G.labels[a.field]+' '+G.npcStats(s,a.n)[a.field]):'')+
 b.map(([id,u])=>`<p><b>${G.chapters54[id]}</b> · ${u.step}막 완료<br>${esc(u.actor?u.actor+' · '+G.place(s,u.actor):u.city)}　${u.due>G.ticks(s)?'다음 단서까지 최소 '+10*(u.due-G.ticks(s))+'일':'후속 사건 대기'}</p>`).join('')+'</div>'
};
G.ranksPanel54=(s,dialog,key='str',gear=false,full=false)=>{
 const board=G.list54(s,key,gear),k=key+Number(gear),q=s.realm,prev=(q.ranking54??={})[k]||{};
 const me=board.find(a=>!a.n),rows=board.filter(a=>full||!a.n||board.indexOf(a)<20);
 const titles={str:'무력',int:'지력',cmd:'통솔',pol:'정치',cha:'매력',all:'종합',fame:'명성',glory:'누적 전공'};
 const menu=`<div class="optsRank54"><select aria-label="순위 분야" id="league54">${Object.entries(titles).map(([x,t])=>`<option value="${x}" ${x===key?'selected':''}>${t}</option>`).join('')}</select><label><input type="checkbox" id="with54" ${gear?'checked':''}>장비 포함</label><label><input type="checkbox" id="all54" ${full?'checked':''}>전체</label></div>`;
 const list=rows.map(({n,v,index})=>{
  const delta=(prev[n||'me']||index)-index,p=n?G.person(s,n):null;
  const info=n?[n,G.npcAge(s,n),G.factions[p.fid]?.name||'재야',p.post||'재야',p.place]:[s.name,G.age(s),G.factions[s.fid].name,G.rankName(s),s.city];
  return `<button class="rank54 ${!n?'mine':''}" data-act="${n?'npc:'+n:'person'}"><b>${index}</b><span>${esc(info[0])} · ${info[1]}세<small>${esc(info.slice(2).join(' · '))}</small></span><i class="${delta>0?'gain':'loss'}">${delta?(delta>0?'▲':'▼')+Math.abs(delta):'–'}</i><strong>${v}</strong></button>`
 }).join('');
 q.ranking54[k]=Object.fromEntries(board.map(x=>[x.n||'me',x.index]));
 dialog('천하 명장 순위',menu+`<p class="ranknote54">나의 ${titles[key]} ${me.v} · ${board.length}명 중 ${me.index}위<br>직전 조회 대비 · ${key==='fame'?'장수 명성은 역량과 공훈으로 추정':key==='glory'?'장수는 기록된 군공 기준':gear?'기본 + 장착품 (장수는 명품)':'기본 능력 기준'}</p>`+list,btn('close','닫기')+btn('person','내 인물','dark'))
};
})();
