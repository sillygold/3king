// Compact, keyboard-accessible tabs share the original dialog and save lifecycle.
(()=>{
const G=SG,H=G.H;
H.ribbon=s=>{
 const h=H.init(s),b=H.names[h.badge],o=H.post(s),next=H.stop(s);
 const story=Object.keys(h.arcs).find(k=>!h.arcs[k].closed&&h.arcs[k].step<3);
 const count=H.choices(s).length+h.inbox.length;
 const label=count?'영웅 소식 '+count+'건'+(next?' · 선택 대기':''):[b,o?.name,story!=null?H.arcs[story]:''].filter(Boolean).join(' · ');
 return label?G.btn('h60:go',G.escape(label)+'　›','ribbon60 '+(next?'primary':'')):''
};
H.ui=(s,raw,dialog,save,outcome)=>{
 const [,op,v,x,y]=raw.split(':'),h=H.init(s),b=G.btn,e=G.escape,i=Number(v),p=H.post(s),w=s.war,esc=t=>e(String(t??''));
 const tab=(key,name,active=false)=>b('h60:'+key,name,active?'primary':'');
 const menu=[['home','영웅'],['book','기술 수첩'],['court','보직'],['titles','위명'],['rival','맞수'],['story','이야기']];
 const page=(title,content,active=op)=>dialog(title,'<section class="hero60"><nav>'+menu.map(([a,n])=>tab(a,n,a===active)).join('')+'</nav>'+content+'</section>',b('close','닫기')+b('ranks54','천하 순위'));
 const row=(label,desc,act='')=>'<section class="hr60"><div><strong>'+label+'</strong><small>'+desc+'</small></div>'+act+'</section>';
 const msg=t=>'<p class="brief60">'+t+'</p>';
 const council=()=>H.council(s)?tab('council','군사 회의 · '+H.chance(s)+'%',true):'';
 const go=act=>H.ui(s,'h60:'+act,dialog,save,outcome);
 if(op==='visit')return outcome(H.receive(s,v,+x===1),'방문');
 if(op==='go'){
  const rows=H.choices(s),notes=h.inbox.splice(0);
  if(notes.length){h.readAt=G.ticks(s);delete h.unlock;delete h.legend;save(true)}
  if(!rows.length&&!notes.length)return go('home');
  return page('영웅 소식',rows.map(([link,name,urgent])=>row(esc(name),urgent?'중요 선택':'선택 대기',link==='house8'?b('k8:story','확인','primary'):link==='story7'||link==='cup7'?b(link==='story7'?'v7:story':'v7:cup','확인','primary'):tab(link,'확인',urgent))).join('')+
   notes.map(n=>row(esc(n),'확인한 소식')).join(''),'home')
 }
 if(op==='queued'){
  const q=h.waiting.find(a=>a.id===v);
  if(!q||!H.pending(s,q)||H.important(H.pending(s)))return go('go');
  h.waiting=h.waiting.filter(a=>a!==q);H.deferMinor(s);
  h.pending=q;save();return go('scene')
 }
 if(op==='guest'&&H.visitor(s)){
   const n=h.visit,free=!G.house(s,n)&&s.stats.cha>=90;
   return dialog('특별 방문 · '+e(n),'<section class="hero60"><div class="identity">'+G.portrait(n)+'<p>'+e(n)+(free?'이 뜻을 함께할 수 있는지 묻습니다. 교류 후 정식 등용 절차를 확인하세요.':'이 당신의 활약을 듣고 찾아왔습니다.')+'</p></div></section>',b('h60:visit:'+e(n)+':0','전송')+b('h60:visit:'+e(n)+':1','접견 · 10일','primary'))
  }
 if(op==='wear'&&h.badges.includes(i)){h.badge=i;save();return go('titles')}
 if(op==='defer'){
  if(v==='meeting'){h.meetNow=false;delete h.invite;h.meeting=G.ticks(s)+9}
  else if(h.pending){delete h.pending;h.last=G.ticks(s)}
  save();return go('home')
 }
 if(op==='request')return outcome(H.assign(s,i,Math.random,true),'보직');
 if(op==='accept')return outcome(H.assign(s,i),'보직');
 if(op==='plan')return outcome(H.propose(s,i),'회의');
 if(op==='use')return outcome(H.policy(s,i),'영웅');
 if(op==='answer')return outcome(H.choose(s,v,+x),'영웅');
 if(op==='field'&&w?.stage===4){
  const options=H.options(s,true).filter((a,j,ls)=>ls.findIndex(q=>q.i===a.i)===j);
  const list=options.map(o=>{
   const a=H.skills[o.i];
   const manual=H.manual(o.i);
   return row(a.name+' · '+(manual?(w.grid.units[o.v].side?'적군':'아군'):esc(o.name)),a.desc+'<br>'+(manual?'대상 선택 후 성공률 확인':o.rate+'%')+' · '+o.left+'회 남음',manual?b('heroAim:'+o.i+':'+w.round,'대상 선택','primary'):b('heroCast:'+o.i+':'+o.v+':'+w.round,'사용','primary'))
  }).join('');
  return dialog('영웅 기술 · '+(w.round+1)+'턴','<section class="hero60">'+msg('1회 행동 · 내 부대 기준으로 사거리 안의 대상 지정. 실패해도 이번 행동을 소모합니다.')+(list||'지금 쓸 수 있는 기술이 없습니다. 적에게 접근하거나 재사용을 기다리세요.')+'</section>',b('cancel5','전장 복귀'),'cancel5')
 }
 if(op==='book'){
  const k=H.fields[i]?i:0;
  const list=H.skills.filter(t=>t.k===k).map(t=>{
   const ok=H.learned(s,t.id),cost=H.cost(t),a=t.id,how=a<38?'전투 › 영웅 기술 · '+t.limit+'회'+(t.limit>1?' · '+t.cd+'턴 간격':''): '정책 · 교류 › 10일 · 공통 60일 간격';
   const act=a>=38&&H.available(s,a)?tab('use:'+a,'실행'):ok?'':'';
   const extra=[44,47,58].includes(a)?' · 인접 세력 필요':a===57?' · 현지 재야 필요':[45,53,54,55,56].includes(a)?' · 현지 인물 필요':a>=34&&a<38?' · 독립 부대 또는 위임 필요':a>=38&&a<53?' · 자국 도시에서':'';
   return row(t.name+' <i>'+(ok?H.stages[H.lvl(s,a)]:'미습득')+'</i>',G.labels[t.key]+' '+t.level+(cost?' · 분야 활약 '+h.deeds[k]+'/'+cost:'')+'<br>'+t.desc+'<br>'+how+extra,act)
  }).join('');
  return page('기술 수첩 · '+H.fields[k],'<div class="tabs60">'+H.fields.map((n,j)=>tab('book:'+j,n,j===k)).join('')+b('legacy60','기타')+'</div>'+msg('기본 '+G.labels[G.K[k]]+' '+s.stats[G.K[k]]+' · '+H.grade(s.stats[G.K[k]])+(k>=3&&h.policy>G.ticks(s)?' · 다음 결단 '+(h.policy-G.ticks(s))*10+'일 후':'')+'<br>상위 기술은 해당 분야 사건과 전공으로 익힙니다.')+list)
 }
 if(op==='court'||op==='apply'){
  const entries=H.offers(s),can=H.safe(s);
  const intro=msg(G.rankName(s)+' · '+(p?p.name+' · 봉록 +'+p.pay+'냥':'보직 미정')+'<br>'+esc(G.ruler(s)||'재야')+' · 신임 '+s.favor+' · 공적 '+s.stats.merit+'<br>계급과 지휘 한도는 그대로 유지됩니다.');
  if(op==='apply')return page('보직 직접 신청',intro+msg('군주가 현재 명성·신임·추천·활약을 반영해 필요한 공적을 정합니다. 승인 시 즉시 교체됩니다.')+H.posts.map(t=>{
   const {reason,merit}=H.officeCheck(s,t);
   return row(t.name+' · '+H.fields[t.k],G.labels[G.K[t.k]]+' '+t.level+' · 신임 12 · 필요 공적 '+merit+'<br>월 +'+t.pay+'냥 · '+t.desc+'<br>'+(reason||(!can?'진행 중인 활동부터 마치세요':'신청 가능')),can&&!reason?tab('request:'+t.id,'신청',true):'')
  }).join(''),'court');
  return page('군주의 특별 발탁',intro+tab('apply','15개 보직 확인 · 직접 신청',true)+council()+(h.plan?msg('채택 · '+esc(H.plans[h.plan.i])):'')+
   (can&&entries.length?entries.map(t=>row(t.name,t.desc+' · 월 +'+t.pay+'냥',tab('accept:'+t.id,'수락'))).join('')+tab('accept:-1','현직 유지')+tab('accept:-3','나중에 직접 신청')+tab('accept:-2','인재 추천'):msg('새 제안이 없습니다. 알림을 꺼도 직접 신청할 수 있습니다.')))
 }
 if(op==='titles'){
  return page('대표 위명',msg('대표 한 가지의 효과만 적용합니다.')+(h.badges.map(j=>row(esc(H.names[j]),['적 사기 −5','정찰 +5','아군 사기 +6','정책 신임 +2','교류 친밀 +2'][H.badge(j)],tab('wear:'+j,h.badge===j?'대표':'선택',h.badge===j))).join('')||'소속 부대의 승리, 정책과 분야별 활약을 쌓아 보세요.')+msg('기존 별칭 · '+esc(s.realm.titles.join(' · ')||'없음')))
 }
 if(op==='rival'){
  const a=s.realm.rival54;
  return page('천하의 맞수',(a&&G.alive(s,a.n)?msg('다음 경쟁 상대 · '+esc(a.n)+' '+G.labels[a.field]):'')+(Object.entries(h.rivals).filter(([n])=>G.alive(s,n)).map(([n,z])=>row(esc(n)+' · '+esc(z.type),esc(z.reaction)+' · '+z.wins+'승 '+z.losses+'패 · '+esc(G.place(s,n)||'이동 중'),b('npc:'+e(n),'인물'))).join('')||'일기토와 설전, 전투와 특별한 만남에서 인연이 시작됩니다.'))
 }
 if(op==='council'&&H.council(s)){
  return dialog('군사 회의','<section class="hero60">'+msg(esc(G.ruler(s))+' · 채택 가능성 '+H.chance(s)+'% · '+(w?'출정 준비 중 1회':'약 10일')+'<br>채택된 작전은 다음 교전에 적용됩니다.')+H.plans.map((x,j)=>row(x.split(' · ')[0],x.split(' · ')[1],tab('plan:'+j,'제안'))).join('')+'</section>',b('h60:defer:meeting','다음에')+b('close','닫기'))
 }
 if(op==='scene'&&H.pending(s)){
  const t=H.pending(s),q=h.pending,a=h.arcs[t.arc],intro=t.stage>0?'지난 선택 · '+esc(H.events['A'+t.arc+'_'+(t.stage-1)].choices[a.choices[t.stage-1]][0]):t.group===7?'지역 이야기 · 창작 분기':H.groups[t.group]||'연속 이야기';
  return dialog(t.title,'<section class="hero60">'+msg(intro+' · '+s.city+' · '+(t.stage>=0?(t.stage+1)+'/3':'한 번의 선택'))+
  '<div class="identity">'+G.portrait(q.n||q.lord||'검객')+'<div><b>'+esc(q.n||G.factions[q.other]?.name||q.lord||'전령')+'</b><p>'+t.body+'</p></div></div>'+
  t.choices.map(([option,key],j)=>b('h60:answer:'+q.id+':'+j,option+'<small>'+G.labels[G.K[t.k]]+' · '+H.effectNames[key]+' · '+(key==='승'?'승부':'안전')+' · 약 10일</small>','option60')).join('')+'</section>',b('h60:defer','이번에는 보류')+b('close','닫기'))
 }
 if(op==='story'){
  return page('영웅의 이야기',(H.pending(s)?tab('scene',H.pending(s).title,true):'')+msg('독립 사건 '+Object.keys(h.seen).filter(x=>x.startsWith('E')).length+' / 100 · 연속 이야기 '+Object.values(h.arcs).filter(a=>a.step===3).length+' / 15')+
   H.arcs.map((t,j)=>{const a=h.arcs[j],u=H.events['A'+j+'_0'];return row(t,a?a.closed?'인연 종료':a.step+' / 3 · '+esc(a.ending||a.n||'다음 기회 대기'):G.labels[G.K[u.k]]+' '+u.min+' 이상 · 인물과 정세에 따라 시작')}).join(''))
 }
 const unit=h.corps;
 return page('난세의 명장',msg(esc(s.name)+' · '+G.rankName(s)+' · '+(p?.name||'보직 미정')+'<br>대표 위명 · '+(H.names[h.badge]||'없음'))+
 (H.stop(s)?tab('go',esc(H.stop(s)),true):'')+council()+
 '<div class="stats60">'+G.K.map((k,j)=>'<span>'+G.labels[k]+' <b>'+s.stats[k]+'</b> → '+G.effective(s,k)+'<small>'+H.grade(s.stats[k])+' · '+H.skills.filter(t=>t.k===j&&H.learned(s,t.id)).length+'기술</small></span>').join('')+'</div><small>기본 → 장비 포함 · 등급은 기본 수치 기준</small>'+
 row(unit.name||'직속 부대',unit.wars+'전 '+unit.wins+'승 · 숙련 '+unit.skill+' · 사기 '+s.unit.morale+' · 신뢰 '+unit.trust+'<br>'+esc(unit.honours.join(' · ')),b('reports','전공'))+
 (h.contact&&G.alive(s,h.contact)&&!G.house(s,h.contact)?b('npc:'+esc(h.contact),'합류 상담 · '+esc(h.contact)):'')+(h.invited?msg(esc(G.factions[h.invited]?.name)+' 초빙 · 세력 메뉴에서 귀순 조건 확인'):'')+
 tab('book:3','정책 결정')+tab('book:4','교류')+b('legacy60','기존 기술 관리'),'home')
};
})();
