(()=>{
const G=SG,D=G.Prov,K=G.Kin,N=G.Crown,T=G.ticks,E=v=>G.escape(String(v??'')),fmt=x=>x.toLocaleString('ko-KR');
const flag=(o={})=>{
 const tail=['H12','L12 54','L40 60L12 80','L45 96L12 80','L12 100','L65 66L47 86L30 66L12 80','L12 32','L27 94L12 76'][o.shape||0];
 const ink=o.faction?.color||N.colors[o.color||0],badge=N.badges[o.badge||0];
 return `<svg class="flag92" viewBox="0 0 88 102" aria-label="${badge} 문장"><path stroke="#cfac72" stroke-width="5" d="M9 99V8"/><path fill="#f4d58a" d="M9 0L15 7L9 14L3 7Z"/><path fill="${ink}" stroke="#f3cc80" stroke-width="2" d="M12 13H82V80${tail}Z"/><path stroke="#f0ca76" fill="none" d="M18 19H76V70L18 59Z" opacity=".45"/><circle cx="46" cy="39" r="18" fill="#f6db9a"/><text text-anchor="middle" x="46" y="47" font-family="serif" font-weight="bold" font-size="23" fill="${ink}">${badge}</text><text x="46" y="72" font-size="14" font-weight="bold" text-anchor="middle" fill="#fff0c3">${E(o.mark||'志')}</text></svg>`
};
const row=(t,m,b='')=>'<div class="row91"><div><strong>'+t+'</strong><small>'+m+'</small></div>'+b+'</div>',note=t=>'<div class="strip92">'+t+'</div>',grid=h=>'<div class="grid91">'+h+'</div>',tabs=h=>'<div class="tabs92">'+h+'</div>';
const seat=(t,n,m,o)=>'<div class="seat92">'+flag(o)+'<div><small>'+t+'</small><strong>'+n+'</strong>'+m+'</div></div>';
const nums=a=>'<div class="numbers91">'+a.map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')+'</div>';
const b=(k,v,hi=false)=>G.btn('n92:'+k,v,hi?'primary':''),fold=(a,h)=>'<details><summary>'+a+'</summary>'+h+'</details>';
N.ribbon=s=>s.war||s.battle||s.end||s.captive?'':G.btn('n92:home',E(s.crown92.name)+' · '+(D.tickStop(s)||'군주 정청')+'　›','ribbon91');
N.ui=(s,raw,{dialog,save,ask,act,render,select,toast,$})=>{
 const [,op,x='',y='',z='']=raw.split(':'),c=s.crown92,d=s.gov91,k=s.kin8,king=N.is(s),close=G.btn('close','닫기');
 const go=r=>act('n92:'+r),v=n=>$(n)?.value||'',val=n=>Number(v(n)),selectN=(n,a,sel=0)=>select(n,a.map((l,i)=>[i,E(l)]),sel);
 const page=(title,h,foot)=>dialog(title,'<section class="v7 kin8 reg91 royal92">'+h+'</section>',foot||((op==='home'?'':b('home',king?'군주 정청':'독립 준비'))+close));
 const done=(ok,r='home')=>{if(!ok)return toast('조건과 보유 자원 또는 저장 공간을 확인하세요.');render();if(r)go(r)};
 const commit=(fn,r)=>done(N.atomic(s,fn,save),r);
 const human=n=>E(K.name(s,n)),name=i=>E(N.meta(s,i)?.name),input=(id,value,max)=>`<input id="${id}" value="${E(value)}" maxlength="${max}">`;
 const tales=()=>N.list(s).map(e=>row(e.title,e.mid?'연속 이야기 · '+((s.tales92?.paths[e.id]?.length||0)+1)+'막':N.groups[e.group],b('read:'+e.id,'살펴보기'))).join('');
 if(op==='story')return page('천하의 기록',tales()||note('상황이 달라지면 새 안건이 열립니다.'));
 if(op==='read'){
  const e=N.list(s).find(v=>v.id===x);if(!e)return go('story');
  const path=s.tales92?.paths[x]||[],j=path.length;
  const text=!e.mid?e.title:!j?e.start:j===1?e.mid[path[0]]:(path[1]?'모두의 의견을 들었다. ':'측근과 상의를 마쳤다. ')+e.mid[path[0]]+' 이제 결단을 내리자.';
  const labels=!e.mid?[e.action,'기록으로 남긴다']:!j?e.open:j===1?['소수 협의','공개 논의']:e.end.map(a=>a[0]);
  return page(e.title,seat(G.date(s),e.mid?'제 '+(j+1)+' 막':N.groups[e.group],c?.capital||s.city,c)+'<div class="story92">'+E(text)+'</div>'+labels.map((l,i)=>b('choose:'+x+':'+i+':'+j,l,!i)).join(''))
 }
 if(op==='choose')return commit(o=>N.choose(o,x,+y,+z));
 if(!king){
  if(c)return page('건국 연대기',c.history.map(h=>row(h.date,E(h.msg))).join(''),close);
  if(op==='consult')return commit(o=>N.consult(o,+x),'will:'+y+':'+z);
  const m=x?+x:G.factions[s.fid].free?1:Math.max(0,d?.post?.level>=3?3:d?.post?.level===2?2:0),a=N.preview(s,m,y),route=m+':'+a.n;
  const link=key=>key+':'+route,people=a.people.map(h=>row(E(h.name)+' · '+h.role,h.city+' · '+N.stances[h.attitude],'<span class="stamp92">'+(h.join?'합류':'잔류')+'</span>')).join('');
  const stats=nums([['이전 병력',fmt(a.shift)],['초기 군량',fmt(a.grain)],['국고',fmt(a.cash)+'냥'],['개인 재산',s.stats.gold+'냥'],['가문 금고',(k?.wealth||0)+'냥'],['직속 이전',a.personal]]);
  const review=note('확보 도시　'+(a.towns.join(' · ')||'없음')+'<br>기존 관계　'+a.relation+' · 인접 '+(a.borders.map(name).join(' · ')||'없음')+'<br>개인 출자　'+a.cost+'냥 · 군단 '+a.forces.length+'개');
  if(op==='will')return page('독립 참여 의사',seat(N.methods[m],'합류 '+a.join.length+'명','장수와 가족의 뜻을 확인합니다.')+grid(N.choices.map((l,i)=>s.prep92?.[i]?note('✓ '+l):b('consult:'+i+':'+route,l)).join(''))+note('출자 증액은 60냥, 군량은 20냥으로 100석입니다. 건국 시 한 번만 결제합니다.')+(people||'아직 뜻을 함께할 인물이 없습니다.'),b(link('prep'),'준비 현황')+close);
  if(op==='setup'&&!a.why.length){
   const hint=['청연','한울','진명','동하','금릉','비연'][m],field=(l,h)=>'<label>'+l+h+'</label>';
   return page('국호와 깃발',seat(a.n+' · '+N.methods[m],hint+'군',human(k?.id)||E(s.name)+'의 나라',{mark:hint[0],shape:m,badge:m,color:m})+
   grid(field('국호',input('country',hint,10))+field('세력 이름',input('title92',hint+'군',14))+field('깃발 모양',selectN('shape',N.shapes,m))+field('대표 색',selectN('color','비취 적홍 쪽빛 자주 황토 솔잎 먹빛 금빛 바다 보라 주홍 청회 매화 녹두 남보라 갈색'.split(' '),m))+field('문장',selectN('badge',N.badges,m))+field('깃발 글자',input('mark',hint[0],2)))+field('건국 방침',selectN('aim',N.aims))+field('나라 소개',input('intro','백성과 함께 일어선 나라',60)),b(link('prep'),'보류')+b(link('confirm'),'깃발과 결과 확인',true))
  }
  if(op==='confirm'&&!a.why.length){
   const opt={name:v('country'),title:v('title92'),mark:v('mark'),intro:v('intro'),shape:val('shape'),badge:val('badge'),color:val('color'),aim:val('aim')};
   return ask('독립 확정','<section class="v7 kin8 reg91 royal92">'+seat(N.methods[m]+' · '+N.aims[opt.aim],E(opt.name)+' · '+E(opt.title),'군주 '+E(s.name)+' · 수도 '+a.n,opt)+stats+review+people+'</section>',()=>done(N.found(s,m,a.n,opt,save),'founded'), 'n92:'+link('setup'),'건국 확정')
  }
  if(op==='switch')return go('prep:'+val('method92'));
  if(op==='pick')return go('prep:'+m+':'+v('site92'));
  return page('독립 준비',seat(G.date(s)+'　·　명성 '+s.stats.fame,N.methods[m],a.why.length?'준비할 일 '+a.why.length+'건':'건국 가능')+
   grid(selectN('method92',N.methods,m)+b('switch','방식 변경'))+(N.candidates(s,m).length?grid(select('site92',N.candidates(s,m).map(n=>[n,n]),a.n)+b('pick:'+m,'거점 선택')):'')+
   (a.why.length?note(a.why.join(' · ')):'')+stats+review+grid(b(link('will'),'참여 의사 · '+a.join.length+'명')+b('story','건국 일화'))+
   (a.why.length?'':b(link('setup'),'국호와 깃발 설정',1)),close)
 }
 const cap=c.capital,t=s.nations[N.id],dom=D.domain(s);
 const head=seat(N.grade(s)+'　·　'+G.date(s),E(c.name)+'　'+E(s.name),cap+' 도읍 · '+N.aims[c.aim],c);
 const metrics=nums([['보유 도시',dom.length+'곳'],['소속 장수',N.people(s).length+'명'],['군단',d.forces.length+'개'],['병력',fmt(t.total)],['국고',fmt(t.cash)+'냥'],['군량',fmt(t.grain)]]);
 const menu=tabs(b('plan','정청',1)+b('cities','도시')+b('staff','인사')+b('army','군단')+b('foreign','외교')+b('council','회의'));
 if(op==='home'||op==='founded'){
  const alert=D.tickStop(s);
  return page(op==='home'?'군주 정청':'건국 완료',head+metrics+grid(G.btn('x93:front','전선 · 연합군')+G.btn('x93:land',G.Final.title(s)+' · 통일')+G.btn('x93:in','중요 안건함')+G.btn('x93:works','도시 특화'))+(alert?b('council','긴급 · '+E(alert),true):'')+menu+grid(G.btn('map:'+cap,'국가 지도')+b('heir','왕위 계승'))+row('최근 소식',E(c.history[0]?.msg),b('history','연대기')),close)
 }
 if(op==='history')return page('국가 연대기',head+note(E(c.intro)+'<br>'+E(c.origin.msg))+c.history.map(r=>row(r.date,E(r.msg))).join(''));
 if(op==='cities')return page('도시와 예산',head+grid(G.btn('map:'+cap,'세계 지도')+G.btn('p9:region:'+cap,'관할도 · 지원'))+dom.map(n=>row((n===cap?'★ ':'')+n+' · '+D.policy[d.cities[n].policy],s.land[n].money+'냥 · 군량 '+s.land[n].rice,G.btn('p9:home:'+n,'운영'))+tabs(b('cash:'+n+':50','지원 50')+b('cash:'+n+':-50','회수 50')+(n!==cap?b('capital:'+n,'천도'):G.btn('p9:staff:'+n,'장수')))).join(''));
 if(op==='cash')return commit(o=>N.balance(o,x,+y),'cities');
 if(op==='capital')return ask('수도 이전',x+'으로 도읍을 옮깁니다.',()=>commit(o=>N.capital(o,x)),'n92:cities');
 if(op==='plan'){
  const boxes=(id,list,fn)=>'<div class="grid91 toggle91">'+list.map((v,i)=>'<label><input type="checkbox" id="'+id+i+'" '+(fn(i)?'checked':'')+'>'+v+'</label>').join('')+'</div>';
  return page('국가 정책과 위임',selectN('aim',N.aims,c.aim)+note('정책은 최대 3개입니다. 월별 도시당 비용을 예산 한도에서 지출합니다.')+boxes('pp',N.policies.map(([l,cost,,eff])=>l+' '+cost+'냥<br>'+eff),i=>c.policies.includes(i))+
   fold('국가 예산 · 합계 100%',tabs(N.budget.map((l,i)=>'<label>'+l+'<input type="number" id="bb'+i+'" min="0" max="100" value="'+c.budget[i]+'"></label>').join('')))+fold('자동 통치',boxes('aa',N.autoLabels,i=>c.auto[i])),b('home','취소')+b('apply','적용',1))
 }
 if(op==='apply')return commit(o=>N.plan(o,val('aim'),N.budget.map((_,i)=>val('bb'+i)),N.policies.map((_,i)=>i).filter(i=>$('pp'+i).checked),N.autoLabels.map((_,i)=>$('aa'+i).checked)));
 if(op==='staff'||op==='heir'){
  const i=op==='heir'?14:+x,who=c.posts[i],people=N.pool(s,i);
  const candidates=people.map((n,j)=>{
   const p=K.profile(s,n);
   return row(human(n)+(j===0&&c.auto[1]?' · 추천':'')+'　적성 '+N.eff(s,n,i),p.place+' · '+E(p.trait)+' · '+(k.ties[n]?.swornIn?'가신':'장수')+' · 충성 '+(k.ties[n]?.swornIn?k.ties[n].loyal:p.loyalty??'일반')+'<br>'+G.K.map(key=>G.labels[key]+' '+p[key]).join(' '),b('post:'+i+':'+n,'임명',!j))
  }).join('');
  return page(i===14?'국가 계승':'관직 임명',grid(selectN('job92',N.offices,i)+b('job','후보 조회'))+row(N.offices[i]+' · '+(who?human(who):'임명 후보'),N.jobs[i]+(i===13?' · 최대 1,000명 편성':''),who?b('free:'+i,'해임'):b('hire','인재 등용'))+
   (i===14?note('성인 소속 장수 중 신뢰가 충분한 인물에게 맡길 수 있습니다. 주인공 변경은 가문을 세운 뒤 성인 자녀에게만 가능합니다.')+(who?b('pass:0','군주직만 양위')+(K.heirs(s).includes(who)?b('pass:1','후계자로 계속 플레이'):''):''):'')+
   fold('재직 명부',Object.entries(c.posts).map(([j,n])=>row(N.offices[j],human(n)+' · '+D.lock(s,n),b('staff:'+j,'보기'))).join('')+G.btn('p9:staff:'+cap,'도시 근무 장수'))+(candidates||note('위치·임무·자격을 충족하는 대기 장수가 없습니다.')))
 }
 if(op==='job')return go('staff:'+val('job92'));
 if(op==='post'||op==='free')return ask(N.offices[x]+' '+(y?'임명':'해임'),(c.posts[x]?human(c.posts[x])+' 사임 · ':'')+(y?human(y)+' 담당 · '+N.jobs[x]:''),()=>commit(o=>y?N.appoint(o,+x,y):N.dismiss(o,+x),'staff:'+x),'n92:staff:'+x);
 if(op==='pass')return ask('양위 확인',human(c.posts[14])+'에게 군주직을 넘깁니다. '+(+x?'기존 가문 계승 규칙에 따라 주인공을 변경합니다.':'현재 주인공은 장수로 남습니다.'),()=>{if(N.abdicate(s,!!+x,save)){render();act('close')}else toast('진행 중인 원정과 후계 조건을 확인하세요.')},'n92:heir');
 if(op==='hire')return page('인재 등용',note('장수의 명성, 신뢰, 충성도와 인재 정책이 반영됩니다. 거절 후 90일 동안 재교섭할 수 없습니다.')+(N.recruits(s).map(n=>row(human(n)+' · '+(s.realm.npcPrison[n]?'포로':K.profile(s,n).place),'예상 '+N.chance(s,n)+'% · '+E(K.profile(s,n).trait),b('invite:'+n,'등용'))+(s.realm.npcPrison[n]?b('release:'+n,'석방'):'')).join('')||'지금은 후보가 없습니다.'));
 if(['invite','release'].includes(op))return commit(o=>N.hire(o,x,op==='release'),'council');
 if(op==='foreign'){
  const targets=G.active(s).filter(f=>f.id!==N.id&&G.empire(s,f.id).length&&c.deals[f.id]);
  const h=x||targets[0]?.id,r=c.deals[h],e=c.envoy;
  if(!r)return page('외교','교섭할 상대가 없습니다.');
  return page('외교',grid(select('target92',targets.map(f=>[f.id,f.name]),h)+b('switchDip','교섭 상대 선택'))+
   seat(name(h)+' · '+N.status(r),'관계 '+r.score,(r.ally?'동맹 ':r.defense?'공동 방어 ':'')+(r.trade?'교역 중 ':'')+(r.until>T(s)?'휴전·불가침 '+(r.until-T(s))*10+'일':'')+' · '+G.home(s,h),c)+
   (e?note((e.n?human(e.n):'전령')+' · '+(e.phase==='이동'?e.from+' → '+e.target:e.target+' → '+e.from)+' · '+e.phase+' 중 · '+(e.eta-T(s))*10+'일'):select('span92',[[9,'협정 90일'],[18,'협정 180일'],[36,'협정 1년']],9)+
    N.diplomacy.map((l,i)=>{const a=N.terms(s,h,i);return a?row(l,a.odds+'% · '+(a.odds===100?'즉시':a.span*10+'일 편도')+' · '+a.cash+'냥'+(i===4?' · 군량 100':''),b('dip:'+h+':'+i,'검토')):''}).join(''))+fold('외교 규칙','동맹을 끝낸 뒤 휴전 기간이 지나야 선전포고가 가능합니다. 항복은 적보다 병력이 25% 넘게 많아야 하며 합병은 관계 55 이상과 병력 우세가 필요합니다.'))
 }
 if(op==='switchDip')return go('foreign:'+v('target92'));
 if(op==='dip'){const span=val('span92');return ask(N.diplomacy[y],name(x)+' · '+([9,10].includes(+y)?span*10+'일 · ':'')+'이 결정을 국사에 기록합니다.',()=>commit(o=>N.dip(o,x,+y,span),'foreign:'+x),'n92:foreign:'+x)}
 if(op==='army')return page('군단과 원정',grid(G.btn('p9:army:'+cap,'수도 군단 편성')+b('cities','도시별 편성'))+d.forces.map(f=>{
  const col=s.realm.columns.find(v=>v.uid===f.column),eta=col?.eta||f.due||d.transit.find(v=>v.id===f.trip)?.eta;
  return row(f.name+' · '+human(f.crew[0]),f.city+' · '+D.size(f)+'명 · 군량 '+D.food(f)+' · 정예 '+G.L.grade(f.units[0])+'단계<br>'+(eta?(col?.to||f.target||'이동')+' '+(col?.mode||'임무')+' · '+Math.max(0,eta-T(s))*10+'일':'대기 중'),!f.trip?b('march:'+f.id,'명령'):null||'')
 }).join('')+note('원정에는 인접한 적대 도시와 선전포고가 필요합니다. 동맹과 휴전은 공격을 막습니다.')+b('history','전투 기록'));
 if(op==='march'){
  const f=d.forces.find(a=>a.id===+x);if(!f)return go('army');
  if(f.due||f.column)return page(f.name,row('작전 중',f.target||f.city,b('order:'+x+':9','철수')));
  const links=G.cities[f.city].links,h=y||links.find(n=>c.deals[s.land[n].owner]?.war)||links[0],q=N.previewArmy(s,f,h);
  return page('군단 원정',seat(f.name,h+' 방면',human(f.crew[0])+' · '+D.kinds[f.kind],c)+
   nums([['병력',D.size(f)],['군량',D.food(f)],['적군',q.def??'미확인'],['소요',q.eta*10+'일'],['공격 소모',q.cost],['판단',q.risk.split(' ')[0]]])+
   grid(select('dest92',links.map(l=>[l,l+' · '+(name(s.land[l].owner)||'무주')]),h)+b('aim:'+x,'목표 갱신'))+note(q.risk+' · '+(c.deals[s.land[h].owner]?.war?'전쟁 중':'공격 불가'))+
   selectN('order92',N.orders,7)+grid(selectN('style92',['공격','균형','방어','생존'],1)+select('loss92',[25,40,60].map(l=>[l,'손실 한도 '+l+'%']),40))+
   select('wing92',[[0,'단독 출정'],...q.support.map(w=>[w.id,w.name+' 협공 · 10일 추가'])]),b('army','군단')+b('order:'+x+'::'+h,'명령 검토',1))
 }
 if(op==='aim')return go('march:'+x+':'+v('dest92'));
 if(op==='order'){
  const j=y?+y:val('order92'),plan={style:['공격','균형','방어','생존'][val('style92')],limit:val('loss92'),wing:val('wing92')};
  if(!y&&z!==v('dest92'))return go('march:'+x+':'+v('dest92'));
  return ask(N.orders[j],(z||'현재 전선')+' · '+(j===6?'거점 타격만 진행합니다.':j===7?'승리 시 점령하고 병력을 남깁니다.':'해당 명령을 집행합니다.'),()=>commit(o=>N.command(o,+x,j,z,plan),'army'),'n92:army')
 }
 if(op==='reply')return ask('교섭 결정',E(c.urgent)+' · '+(+x?'수락':'거절'),()=>commit(o=>N.respond(o,!!+x),'council'),'n92:council');
 if(op==='clear')return commit(o=>{delete o.crown92.urgent;delete o.crown92.invite;return true},'council');
 if(op==='council'){
  const adv=dom.flatMap(n=>D.advice(s,n).map(([,msg])=>row(n,msg,G.btn('p9:policy:'+n,'방침'))));
  return page('군주 회의',head+(c.offer?note(E(c.urgent))+grid(b('reply:1','수락 검토')+b('reply:0','거절')):'')+(c.invite?row('명장의 방문',human(c.invite),b('hire','만나기'))+b('clear','접견 보류'):'')+
   (c.tale?b('read:'+c.tale,E(c.urgent),1):'')+
   grid(G.btn('p9:council:'+cap,'도시 안건 · 방어')+G.btn('p9:reports:'+cap,'통합 보고'))+grid(b('hire','인재 추천')+b('story','국가 일화'))+
   (adv.join('')||note('현재 별도 조치가 필요한 도시는 없습니다.'))+c.history.slice(0,8).map(r=>row(r.date,E(r.msg))).join(''))
 }
};
})();
