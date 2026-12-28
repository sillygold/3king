(()=>{
const G=SG,D=G.Prov,T=G.ticks,C=G.cities,E=x=>G.escape(String(x??'')),fmt=v=>v.toLocaleString('ko-KR');
const skyline='<svg viewBox="0 0 240 125" aria-hidden="true"><circle cx="171" cy="44" r="33" fill="#f6bd63"/><path fill="#8eb4a6" d="M0 102L80 46l18 18 31-33 57 56 32-39 22 15v62H0"/><path fill="#123331" d="M0 124v-18l86-19V70L64 62q38 1 68-21V32l-19-6q31 1 49-21 20 21 49 21l-18 6v9q12 15 47 21l-22 8v16l22 9v30H0"/><path fill="#f8cb7c" d="M141 33h10v9h-10zm16 0h10v9h-10zm16 0h10v9h-10zm-68 36h9v10h-9zm17 0h9v10h-9zm17 0h9v10h-9zm17 0h9v10h-9zm17 0h9v10h-9zm17 0h9v10h-9zM142 125v-10a16 16 0 0 1 32 0v10z"/><path stroke="#ecd399" fill="none" d="M0 111l85-19h134l21 9M89 86h130M68 62h172"/></svg>';
D.ribbon=s=>{
 if(s.war||s.battle||s.captive||s.end)return '';
 const l=D.offer(s),p=s.gov91?.post;
 if(!p&&!l)return '';
 const alert=D.tickStop(s);
 return G.btn('p9:'+(l&&!p?'office':alert&&!l?'council':'home'),(p?p.base+' '+D.titles[p.level]+' · ':'')+E(alert||(l?D.titles[l]+' 제안':D.awaiting(s)?'결재 대기':'도시 운영'))+'　›','ribbon91')
};
D.ui=(s,raw,{dialog,save,ask,act,render,select,toast,$})=>{
 const [,op,c='',x='',y='',z='']=raw.split(':'),d=D.init(s),p=d.post,dom=D.domain(s),l=D.offer(s),q=D.awaiting(s);
 const n=dom.includes(c)?c:dom[0],a=d.cities[n],b=s.land[n],m=s.stats;
 const button=(r,v,hi=false)=>G.btn('p9:'+r,v,hi?'primary':''),go=r=>act('p9:'+r),back=G.btn('close','닫기'),val=k=>$(k)?.value||'',num=k=>Number(val(k));
 const page=(title,html,foot='')=>dialog(title,'<section class="v7 kin8 reg91">'+html+'</section>',foot||(p&&op!=='home'?button('home:'+n,'도시 운영'):'')+back);
 const done=(ok,r,msg='변경 사항을 기록했습니다.')=>{
  if(!ok)return toast('대상과 권한, 비용 또는 업무 상태를 다시 확인하세요.');
  if(!save())return dialog('저장 실패','이 창에만 변경 내용이 남아 있습니다. 저장 공간을 확인하세요.',G.btn('slots','저장 관리')+back);
  render();go(r);toast(msg)
 };
 const ask9=(title,txt,fn,r)=>ask(title,txt,fn,'p9:'+r);
 const mast=(tag,title,line)=>`<div class="gate91">${skyline}<div><small>${tag}</small><strong>${title}</strong>${line}</div></div>`;
 const row=(title,msg,btn='')=>`<div class="row91"><div><strong>${title}</strong><small>${msg}</small></div>${btn}</div>`;
 const note=str=>'<div class="brief8">'+str+'</div>',grid=h=>'<div class="grid91">'+h+'</div>';
 const numbers=pairs=>'<div class="numbers91">'+pairs.map(([t,v])=>'<div>'+t+'<strong>'+v+'</strong></div>').join('')+'</div>';
 const sel=(id,opts,v)=>select(id,opts.map((o,i)=>[i,E(o)]),v);
 const people=(key,opts,blank='')=>select(key,[...(blank?[['',blank]]:[]),...opts.map(h=>[h,E(D.name(s,h))])],'');
 const field=(txt,id,v)=>`<label>${txt}<input id="${id}" type="number" min="0" step="1" value="${v}"></label>`;
 const human=h=>E(D.name(s,h)),describe=h=>s.kin8?.kids[h]?'성인 자녀':s.kin8?.elders[h]?'가문 원로':s.kin8?.ties[h]?.swornIn?'가신':'소속 장수';
 const gov=t=>E(D.governor(s,t)||'공석'),risk=t=>D.danger(s,t).length?'교전':D.neighbors(s,t).length?'접경':'안정';
 const info=t=>{const h=s.land[t];return `태수 ${gov(t)} · ${risk(t)}<br>인구 ${fmt(h.pop)} · 주둔 ${fmt(h.garrison)} · 군량 ${fmt(h.rice)} · ${fmt(h.money)}냥`};
 const cityName=()=>n+' · '+D.titles[p.level];
 const reports=rows=>rows.map(r=>row(D.categories[r.group]+' · '+E(r.date),E(r.msg))).join('');
 const nav=()=>['policy','staff','army','works','council'].map((k,i)=>button(k+':'+n,['내정','장수','군단','시설','회의'][i],i===4&&!!q)).join('');
 if(op==='office'||!p&&!['seat','take','keep','nom','reports'].includes(op)){
  const rules=['','정치·통솔 60 / 공적 60 / 명성 20 / 신임 45','정치·통솔 75 / 공적 150 / 명성 40 / 신임 65','지력·통솔 85 / 공적 250 / 신임 80 / 2개 도시 / 운영 6개월 또는 2승','지력·통솔 92 / 공적 480 / 신임 92 / 3개 도시 / 운영 18개월 또는 5승'];
  return page('지방 관직',mast(E(G.ruler(s)||'재야')+' · 신임 '+s.favor,p?cityName():'지방관 발탁','공적 '+m.merit+' · 명성 '+m.fame+' · 운영 '+d.months+'개월')+
    (l?note('군주가 '+D.titles[l]+' 임명을 제안했습니다. 현직 유지를 택하면 같은 군주의 같은 제안은 다시 알리지 않습니다.')+grid(button('seat:'+l,'도시 선택',1)+button('keep:'+l,'현직 유지')):'')+
    (p?grid(button('home:'+n,'관할 도시')+button('quit','관직 사임')):'')+
    note('성인 소속 장수 대상입니다. 능력치는 둘 중 하나만 충족하면 됩니다. 정치·통솔 95 이상 또는 3승이면 태수 공적 기준은 105입니다.')+
    rules.slice(1).map((r,i)=>row(D.titles[i+1],r,i+1>(p?.level||0)&&D.seats(s,i+1).length?button('seat:'+(i+1),'신청'):'' )).join('')+
    (d.reports.length?button('reports','인사 기록과 보고'):'' ))
 }
 if(op==='seat'){
  const level=+c;
  return page(D.titles[level]+' 임명',mast(E(G.ruler(s))+'의 인사안',D.titles[level]+' 관할 선택','군사 계급과 특별 보직은 유지됩니다.')+D.seats(s,level).map(t=>{
   const h=s.land[t],team=D.candidates(s,t),alt=team.find(w=>D.score(s,w,14)>=65);
   return row(t+' · '+D.specialty(t),info(t))+`<small>농업 ${h.farm} · 상업 ${h.shop} · 치안 ${h.order} · 민심 ${h.heart} · 성벽 ${h.wall}<br>대기 장수 ${team.slice(0,4).join('·')||'없음'} · 접경 ${D.neighbors(s,t).join('·')||'없음'}</small>`+
    grid(button('take:'+t+':'+c,D.scope(s,t,level).join(' · ')+' 수락',1)+(alt&&l===level?button('nom:'+t+':'+c+':'+alt,alt+' 대신 추천'):''))
  }).join(''),button('office','관직으로')+(l===level?button('keep:'+l,'현직 유지'):'')+back)
 }
 if(op==='keep')return done(D.appoint(s,+c,D.seats(s,+c)[0],'keep'),'office','직책을 유지합니다.');
 if(op==='nom')return done(D.appoint(s,+x,c,'recommend',y),'office');
 if(op==='take')return ask9(D.titles[x]+' 수락',D.scope(s,c,+x).join(' · ')+' 관할을 맡습니다. 해당 관직의 전임자는 교체됩니다.',()=>done(D.appoint(s,+x,c),'home:'+c),'seat:'+x);
 if(op==='quit')return ask9('지방 관직 사임','도시와 군단의 지휘권을 반납합니다. 개인 자산과 군사 계급은 유지됩니다.',()=>done(D.remove(s),'office'),'office');
 if(op==='home'){
  const w=a.works,alert=D.tickStop(s);
  return page(n+' 도시 운영',mast(C[n].region+'　/　'+D.specialty(n)+' · '+D.levels[D.grade(s,n)],n+'　'+D.policy[a.policy],'태수 '+gov(n)+' · '+risk(n))+
    (alert||q?button(l&&alert?.includes('임명')?'office':'council:'+n,E(alert||'결재 대기 · '+D.choices(s,q).title)+'　›',1):'')+
    numbers([['인구',fmt(b.pop)],['주둔군',fmt(b.garrison)],['민심',b.heart],['재정',fmt(b.money)+'냥'],['군량',fmt(b.rice)],['치안',b.order]])+
    grid(button('ledger:'+n,'도시 재정')+(p.level>=3?button('region:'+n,'관할 지도 · '+dom.length,1):button('office','지방 관직')))+
    row('장수 '+Object.values(d.staff).filter(e=>e.city===n).length+'명 · 군단 '+d.forces.filter(f=>f.city===n).length+'개',w?D.facilities[w.i].name+' 준공까지 '+w.left*10+'일':'농업 '+b.farm+' · 상업 '+b.shop+' · 성벽 '+b.wall,button('reports:'+n,'보고'))+
    (p.level===1?note('현령은 관내 치안을 관리합니다. 도시 재정과 군단 권한은 태수부터 부여됩니다.'):p.level>=3?grid(button('ship:'+n,'도시 간 지원')+button('office','지방 관직')):''),
    '<div class="nav91">'+nav()+'</div>')
 }
 if(op==='reports')return page('중요 보고',grid(button('reports:'+n,'전체 '+d.reports.length)+D.categories.map((title,i)=>{
  const count=d.reports.filter(r=>r.group===i).length;
  return count?button('reports:'+n+':'+i,title+' '+count,x===String(i)):''
 }).join(''))+(reports(d.reports.filter(r=>x===''||r.group===+x))||'도착한 보고가 없습니다.'));
 if(p.level===1&&['works','army','policy','ledger','council'].includes(op))return page('현령 업무',note('현령은 관내 치안과 농상 담당자를 관리합니다. 본격적인 도시 예산과 군단은 태수 이상에게 위임됩니다.')+button('staff:'+n,'담당 장수 배치')+button('office','승진 조건'));
 if(op==='policy')return page(n+' 자동 내정',mast('매월 정산 · 다음 달부터 반영',D.policy[a.policy],'도시 재정 '+b.money+'냥 · 신임 '+s.favor)+sel('policy9',D.policy,a.policy)+
    grid(field('최소 비축액','keep9',a.keep)+field('월간 자동 지출 한도','limit9',a.limit))+
    '<div class="grid91 toggle91">'+D.flags.map((v,i)=>`<label><input type="checkbox" id="auto9${i}" ${a.auto[i]?'checked':''}>${v}</label>`).join('')+'</div>'+
    note('비축액은 자동 업무와 건설에 적용됩니다. 상납과 병력 유지는 별도입니다.')+grid(button('rec:'+n,'추천안 적용')+button('config:'+n,'방침 저장',1)));
 if(op==='rec')return done(D.recommend(s,n,num('policy9')),'policy:'+n);
 if(op==='config')return done(D.configure(s,n,num('policy9'),num('keep9'),num('limit9'),D.flags.map((_,i)=>$('auto9'+i).checked)),'home:'+n);
 if(op==='ledger'){
  const r=a.balance;
  return page(n+' 도시 재정',mast('관청 회계 · '+a.terms+'개월',fmt(b.money)+'냥','누적 생산 '+a.earned+'냥 · 군량 '+a.crops)+
    (r?numbers([['수입',r.rev],['유지비',r.paid],['상납',r.tax],['업무비',r.used],['생산',r.food],['소비',r.ate],['군량 상납',r.crop],['손실',r.loss],['신병',r.recruit],['군량 매입',r.bought||0],['모병 군량',Math.ceil(r.recruit/2)]]):note('첫 월말에 수입과 지출이 기록됩니다.'))+
    row('국고 지원 요청','국고에서 60냥과 군량 100 · 180일 간격',button('aid:'+n,'요청'))+note('내 재산 '+m.gold+'냥 · 개인 군비 '+s.budget+'냥은 도시 예산과 별도입니다.'))
 }
 if(op==='aid')return done(D.support(s,n),'ledger:'+n);
 if(op==='works')return page(n+' 도시 시설',note(a.works?D.facilities[a.works.i].name+' 건설 중 · '+a.works.left*10+'일 남음':'재정 '+b.money+'냥 · 비축 '+a.keep+'냥 · 한 곳씩 건설합니다.')+D.facilities.map((v,i)=>{
   const locked=i===14&&!D.river(n),lv=a.levels[i];
   return row(v.name+'　'+lv+' / 5',locked?'수로가 필요합니다':v.effect+(lv<5?' · '+(3+lv)*10+'일':''),locked||lv>=5||a.works?'':button('build:'+n+':'+i+':'+(lv+1),D.cost(s,n,i)+'냥'))
  }).join(''));
 if(op==='build')return ask9(D.facilities[x].name+' 증설',D.cost(s,n,+x)+'냥을 지불해 '+y+'단계 공사를 시작합니다.',()=>done(D.build(s,n,+x,+y),'works:'+n),'works:'+n);
 if(op==='staff'){
  const list=D.pool(s,n),guests=s.city===n?D.guests(s):[],staff=Object.entries(d.staff).filter(([,r])=>r.city===n);
  const roles=D.jobs.map(([v,stats],i)=>v+' · '+stats.split(' ').map(k=>G.labels[k]).join('/')+(D.worker(s,n,i)?' (교체)':''));
  if(p.level===1)roles.length=3;
  if(p.powers.govern)roles.push('태수 추천 · 통솔과 정치 평균 65');
  return page(n+' 장수 배치',mast('인사부 · 신임 '+s.favor,'배속 '+staff.length+'명','태수 '+gov(n)+' · 대기 '+D.ready(s,n).length+'명')+
   grid(button('preview:'+n,'자동 배치 검토',1)+button('invite:'+n,'공식 등용 '+guests.length+'명'))+
   (list.length?'<div class="grid91">'+people('who9',list)+sel('role9',roles,0)+'</div>'+button('assign:'+n,'업무 배정 검토'):'')+
   staff.map(([h,r])=>row(human(h)+' · '+D.lock(s,h),describe(h)+' · 공적 '+(r.merit||0)+(r.job>=0?' · 적성 '+D.score(s,h,r.job):''),r.trip||r.force?'':button('free:'+n+':'+h,'해제'))).join('')+
   '<details><summary>업무별 효과</summary>'+D.jobs.map(([j,,t])=>row(j,t)).join('')+'</details>')
 }
 if(op==='invite'){
  return page(n+' 공식 등용',note('같은 도시의 성인 가신·자녀·원로 및 가까운 인재만 추천할 수 있습니다. 신임 65 이상, 최고 능력 40 이상이 필요합니다.')+
   (s.city===n?D.guests(s).map(h=>row(human(h)+' · '+describe(h),G.Kin.profile(s,h).age+'세 · 통솔 '+D.score(s,h,8)+' · 정치 '+D.score(s,h,0),button('hire:'+n+':'+h,'추천'))).join(''):'직접 방문이 필요합니다.'),button('staff:'+n,'장수 목록')+back)
 }
 if(op==='hire')return ask9('공식 장수 등용',human(x)+'에게 '+n+' 근무를 맡깁니다. 가신 위임과 중복할 수 없습니다.',()=>done(D.register(s,n,x),'staff:'+n),'invite:'+n);
 if(op==='assign'){
  const h=val('who9'),i=num('role9'),old=D.worker(s,n,i);
  return ask9('업무 배정',human(h)+' · '+(D.jobs[i]?.[0]||'태수')+' · 적성 '+D.score(s,h,i)+(old?' · '+human(old)+' 교체':''),()=>done(D.assign(s,n,h,i),'staff:'+n),'staff:'+n)
 }
 if(op==='free')return done(D.unpost(s,x),'staff:'+n);
 if(op==='preview'){
  const plan=D.suggest(s,n);
  return page(n+' 자동 배치',note(D.policy[a.policy]+'에 맞춰 빈자리를 채웁니다. 군단 지휘관은 미리 지정하세요.')+(plan.map(([h,i])=>row(human(h)+'　→　'+D.jobs[i][0],'적성 '+D.score(s,h,i)+' · '+D.jobs[i][2])).join('')||'대기 장수 또는 공석이 없습니다.'),button('staff:'+n,'취소')+(plan.length?button('apply:'+n,'일괄 적용',1):''))
 }
 if(op==='apply')return done(D.apply(s,n,D.suggest(s,n)),'staff:'+n);
 const forces=d.forces.filter(f=>f.city===n);
 const status=f=>f.trip?'이동 중':f.column?f.target+' 진군':f.due?D.actions[f.task]:'주둔 중';
 const force=f=>row(f.name+' · '+status(f),f.crew.map(human).join(' · ')+'<br>'+fmt(D.size(f))+'명 · 군량 '+D.food(f)+' · 부상 '+D.wounds(f),button('force:'+n+':'+f.id,'상세'));
 if(op==='army'){
  const crew=D.ready(s,n);
  return page(n+' 군단 편성',mast('세력 소유 · 도시 지휘','주둔군 '+fmt(b.garrison)+'명','군량 '+fmt(b.rice)+' · 훈련도 '+a.drill)+forces.map(force).join('')+
   (!p.powers.corps?note('태수 이상, 신임 55부터 편성 가능합니다.'):crew.length?
   '<h3>신규 편성</h3>'+grid('<label>군단 구분'+sel('kind9',D.kinds,0)+'</label>'+field('병력 120~5,000명','count9',500))+
   '<label>총지휘관'+people('chief9',crew)+'</label>'+grid(people('vice9',crew,'부지휘관 선택')+people('aide9',crew,'참모 선택'))+
   note('8명당 군량 1이 배정됩니다. 주둔군 100명은 남겨야 합니다. 수군은 수로에서만 편성합니다.')+button('form:'+n,'군단 편성 검토',1):note('장수 배치에서 대기 장수를 확보하세요.'))+
   grid(button('staff:'+n,'장수 배치')+(p.level>=3?button('ship:'+n,'지원·이동'):'')))
 }
 if(op==='form'){
  const crew=['chief9','vice9','aide9'].map(val).filter(Boolean),count=num('count9'),kind=num('kind9');
  return ask9(D.kinds[kind]+' 창설',crew.map(human).join(' · ')+'<br>주둔군 '+count+'명과 군량 '+Math.ceil(count/8)+'을 군단으로 옮깁니다.',()=>done(D.form(s,n,kind,count,crew),'army:'+n),'army:'+n)
 }
 if(op==='force'){
  const f=forces.find(g=>g.id===+x);if(!f)return go('army:'+n);
  return page(f.name,mast(status(f)+' · '+n,human(f.crew[0])+' 지휘',describe(f.crew[0])+' · '+D.size(f)+'명 · 군량 '+D.food(f))+
   f.units.map((u,i)=>row((i+1)+'대 · '+human(u.lead)+' · '+u.size+'명','숙련 등급 '+G.L.grade(u)+' · 전공 '+u.merit+' · 부상 '+u.hurt+'<br>훈련 '+u.drill+' · 사기 '+u.morale+' · 군량 '+u.rice)).join('')+
   (!f.trip&&!f.column&&!f.due?note('작전마다 군량 '+Math.ceil(D.size(f)/55)+' 소모 · 수비 전력은 주둔 중 자동 반영')+select('front9',C[n].links.map(t=>[t,t+' · '+risk(t)]))+
   grid([1,2,3,0].map(i=>i===3&&!p.powers.attack?'':button('order:'+n+':'+x+':'+i,i?D.actions[i]:'편성 해제')).join('')):''),button('army:'+n,'군단 목록')+back)
 }
 if(op==='order'){
  const to=val('front9');
  return ask9(+y?D.actions[y]:'편성 해제',+y===0?'병력과 군량을 도시로 돌려보냅니다.':+y===2?n+'의 방어선을 구축합니다.':to+(+y===3?' 공격은 승인된 인접 적대 세력만 가능합니다.':' 방면을 정찰합니다.'),()=>done(D.order(s,+x,+y,to),'army:'+n),'force:'+n+':'+x)
 }
 if(op==='ship'){
  const to=C[n].links.filter(t=>dom.includes(t));
  return page('도시 간 지원',mast('관할 도로 · 20~30일',n+' 출발','병력 '+b.garrison+' · 군량 '+b.rice+' · '+b.money+'냥')+
   (to.length&&p.powers.ship?select('to9',to.map(t=>[t,t+' 도착 · '+risk(t)]))+grid(field('병력','men9',0)+field('군량','food9',0)+field('재정','cash9',0)+people('send9',D.ready(s,n),'파견 장수 선택'))+
    select('corps9',[[0,'일반 수송'],...forces.filter(f=>!f.trip&&!f.column&&!f.due).map(f=>[f.id,f.name])])+
    note('군단 이동 시 일반 물자와 파견 장수는 비워 두세요. 우회 시 10일 더 걸립니다.')+button('send:'+n,'출발 검토',1):note('도독의 지원 권한과 연결된 관할 도시가 필요합니다.'))+
   d.transit.map(t=>row(t.from+' → '+t.to,(t.force?'군단 '+t.force:t.size+'명 · 군량 '+t.rice+' · '+t.money+'냥')+' · '+(t.eta-T(s))*10+'일 남음')).join(''))
 }
 if(op==='send'){
  const dest=val('to9'),values=[num('men9'),num('food9'),num('cash9'),val('send9'),num('corps9')];
  return ask9('지원 명령',n+' → '+dest+'<br>'+(values[4]?'군단 '+values[4]:values[0]+'명 · 군량 '+values[1]+' · '+values[2]+'냥 · '+human(values[3])),()=>done(D.ship(s,n,dest,...values),'ship:'+n),'ship:'+n)
 }
 if(op==='region'){
  const known=[...new Set(dom.flatMap(t=>[t,...C[t].links]))],range=axis=>{const vals=known.map(t=>C[t][axis]);return [Math.min(...vals),Math.max(...vals)]};
  const xy=(t,key,k)=>{const [min,max]=range(key);return 27+(C[t][key]-min)*k/Math.max(1,max-min)};
  const X=t=>xy(t,'x',266),Y=t=>xy(t,'y',147);
  const plot='<svg class="plot91" viewBox="0 0 320 202" role="img" aria-label="관할 도로 지도">'+dom.map(t=>C[t].links.map(v=>`<path d="M${X(t)} ${Y(t)}L${X(v)} ${Y(v)}" stroke="#d3ad79" stroke-width="2"/>`).join('')).join('')+
   known.map(t=>`<g transform="translate(${X(t)} ${Y(t)})"><circle r="${dom.includes(t)?7:4}" fill="${D.danger(s,t).length?'#ff674e':dom.includes(t)?'#ffd582':s.land[t].owner===s.fid?'#b3dfcd':'#da9a81'}"/><text text-anchor="middle" y="-10" fill="#fff6d9" stroke="#173d39" paint-order="stroke" stroke-width="3" font-size="11">${t}</text></g>`).join('')+'</svg>';
  const total=k=>dom.reduce((v,t)=>v+s.land[t][k],0);
  return page('도독 관할 지도','<div class="split91"><div>'+plot+note('금색 관할 · 옥색 우군 · 갈색 외부 · 붉은색 교전')+numbers([['관할',dom.length],['병력',fmt(total('garrison')+d.forces.reduce((v,f)=>v+D.size(f),0))],['군량',fmt(total('rice')+d.forces.reduce((v,f)=>v+D.food(f),0))]])+'</div><div>'+
   dom.map(t=>row(t+'　'+D.policy[d.cities[t].policy],info(t),button('home:'+t,'운영'))).join('')+
   known.filter(t=>s.land[t].owner===s.fid&&!dom.includes(t)).map(t=>row(t,'인접 아군 도시',button('expand:'+t,'관할 요청'))).join('')+
   d.transit.map(t=>row(t.from+' → '+t.to,'이동 중 · '+(t.eta-T(s))*10+'일')).join('')+'</div></div>',button('ship:'+n,'도시 간 지원')+G.btn('map:'+n,'천하 지도')+back)
 }
 if(op==='expand')return done(D.expand(s,c),'region');
 if(op==='council'){
  const advise=dom.map(t=>{const officer=D.worker(s,t,12)||D.worker(s,t,14);
   return row(t+' · '+(human(officer)||'관청')+' 건의',D.advice(s,t).map(v=>v[1]).join('<br>')||'현재 긴급 조정 사항 없음',button('policy:'+t,'방침'))}).join('');
  const emergency=dom.map(t=>D.danger(s,t).filter(v=>!v.delegate91).map(v=>row(t+' 피습 · '+v.size+'명',v.from+' 출발 · '+v.mode)+grid((s.realm.order?.column===v.uid?G.btn('hall','직접 방어 · 군령'):'')+button('def:'+t+':'+v.uid,'방어 위임')+button('aid:'+t,'군주 지원')+(p.level>=3?button('region:'+t,'인접 지원'):''))).join('')).join('');
  return page('군사 회의',mast(n+' · '+D.policy[a.policy],'관할 '+dom.length+'곳의 안건','군주 신임 '+s.favor+' · 군단 '+d.forces.length+'개')+emergency+
   (d.crisis?button('help:'+d.crisis,d.crisis+' 위기 · 모병 중지 및 지출 조정',1):'')+(q&&D.available(s,q)?button('story:'+q.n,q.n+' · '+E(D.choices(s,q).title),1):'')+
   advise+note('도시별 첫 일반 건의만 승인합니다. 지출 한도와 인사는 유지됩니다.')+grid(button('approve:'+n,'방침 일괄 승인')+button('reports:'+n,'중요 보고'))+reports(d.reports.slice(0,2)))
 }
 if(op==='def')return done(D.delegate(s,n,+x),'council:'+n);
 if(op==='help')return done(D.help(s,n),'council:'+n);
 if(op==='approve')return done(D.approve(s),'council:'+n);
 if(op==='story'&&q&&D.available(s,q)){
  const e=D.choices(s,q);
  const who=D.activeOfficer(s,q.n,q.scene!=null&&D.scenes[q.scene].group===6);
  return page(e.title,mast(q.n+' 관청 · '+G.date(s),q.arc!=null?'연속 이야기 '+((d.stories[q.arc]?.path.length||0)+1)+' / 3':'지방관 결재','재정 '+s.land[q.n].money+'냥 · 군량 '+s.land[q.n].rice)+note(E(e.body)+(q.scene!=null&&[2,6].includes(D.scenes[q.scene].group)&&who?'<br>담당 장수 · '+human(who):''))+e.routes.map((r,i)=>button('choose:'+q.n+':'+q.token+':'+i,E(D.offerText(r)),i===0)).join(''))
 }
 if(op==='choose')return done(D.decide(s,+x,+y),'council:'+n);
 go('home')
};
})();
