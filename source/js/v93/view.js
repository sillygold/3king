(()=>{
const G=SG,X=G.Final,N=G.Crown,D=G.Prov,K=G.Kin,T=G.ticks,B=(...a)=>G.btn(...a),E=x=>G.escape(String(x??'')),C=G.cities;
const b=(key,t,hi=false)=>B('x93:'+key,t,hi?'primary':''),grid=h=>'<div class="grid91">'+h+'</div>',row=(t,m,a='')=>'<div class="row91"><div><strong>'+t+'</strong><small>'+m+'</small></div>'+a+'</div>',note=h=>'<p class="strip92">'+h+'</p>';
const seal=(l,t,m)=>'<div class="imperial"><i>'+l+'</i><div><small>'+m+'</small><strong>'+t+'</strong></div></div>';
const nav=()=>grid(b('life','인생 연대기')+b('guide','목표 · 길잡이')+B('h60:go','영웅 소식'));
X.ribbon=s=>{
 if(s.war||s.battle||s.end)return G.H.ribbon(s);
 const n=X.agenda(s).length;
 return B('x93:in',(n?'중요 안건 '+n+'건':'안건함')+'　·　'+(N.is(s)?X.title(s):'인생 연대기')+'　›','ribbon60')
};
const routeMap=(s,r)=>{
 const pts=G.towns.map(n=>C[n]),xs=pts.map(q=>q.x),ys=pts.map(q=>q.y);
 const low=Math.min(...xs),top=Math.min(...ys),dx=Math.max(...xs)-low,dy=Math.max(...ys)-top;
 const line=(p,q,cl)=>`<path d="M${p.x} ${p.y} L${q.x} ${q.y}" class="${cl}"/>`;
 return `<svg viewBox="${low-35} ${top-30} ${dx+70} ${dy+60}" class="atlas93" aria-label="천하 전선도">`+
 pts.map(p=>p.links.filter(n=>n<p.name).map(n=>line(p,C[n],'road')).join('')).join('')+
 pts.map(p=>{const x=s.land[p.name].owner,v=s.crown92.deals[x],col=x===N.id?'#f9d887':v?.ally?'#62ddc6':v?.war?'#ff796e':'#688791';
 return `<circle cx="${p.x}" cy="${p.y}" r="${p.name===s.crown92.capital?14:8}" fill="${col}"/>`}).join('')+
 r.map((o,i)=>{const f=s.gov91.forces.find(a=>a.id===o.id);if(!f)return '';
 const seq=[f.city,...o.route.slice(o.index)];
 return seq.map((n,j)=>{const p=C[n];return (j?line(C[seq[j-1]],p,'front'+i%2):'')+`<text x="${p.x}" y="${p.y-15}" text-anchor="middle">${n}</text>`}).join('')}).join('')+'</svg>'
};
X.ui=(s,raw,{dialog,vault,slot,save,download,ask,act,render,select,toast,$})=>{
 const [,op,x,y]=raw.split(':'),go=k=>act('x93:'+k),val=id=>$(id)?.value||'';
 const page=(t,h,back='in')=>dialog(t,'<section class="v7 kin8 reg91 royal92 final93">'+h+'</section>',(back?b(back,'돌아가기'):'')+B('close','닫기'));
 if(op==='backup'||op==='pull'||op==='copy'){
  const list=vault.snapshots(+x),a=list.find(q=>q.n===y),dest=[1,2,3].find(i=>i!==+x&&!vault.load(i));
  if(a&&op==='pull')return download('S'+x+'-'+y+'.json',a.raw);
  if(a&&dest&&op==='copy')return ask('빈 슬롯에 복원','슬롯 '+dest+'에 복사합니다. 슬롯 '+x+'은 그대로 유지합니다.',()=>vault.transaction(dest,a.state)?act('load:'+dest):toast('저장 공간을 확인하세요.'),'x93:backup:'+x);
  return page('슬롯 '+x+' · 보관함',note('90일 간격으로 최대 5개를 보관합니다. 브라우저 저장소를 지우면 복구가 어려우니 파일도 내보내세요.')+(list.map(v=>row(({pre:'통일 직전',post:'황제 즉위'}[v.n]||'정기본')+' · '+G.date(v.state),E(v.state.name)+' · '+G.age(v.state)+'세',b('pull:'+x+':'+v.n,'파일')+(dest?b('copy:'+x+':'+v.n,'복원'):''))).join('')||note('보관 중인 기록이 없습니다.'))+B('slots','저장 관리'),'')
 }
 if(!s)return;
 const c=s.crown92,d=s.gov91,h=s.final93,king=N.is(s),q=s.front93,stories=X.stories?.(s)||[];
 const change=(fn,dest)=>{if(!N.atomic(s,fn,save))return toast('요건이나 저장 공간이 부족합니다. 변경을 취소했습니다.');render();go(dest)};
 const headline=()=>king?grid(b('front','전선 지도')+b('land','통일 진행')+B('n92:home','군주 정청')+b('works','도시 특화')):B('n92:home','독립 준비 · 건국');
 if(op==='in'){
  const rows=X.agenda(s),e=G.H.init(s),news=(d?.reports||[]).filter(v=>v.id>(h?.read||0));
  return page('중요 안건함',seal('奏',rows.length+'건 대기 · 보고 '+(news.length+e.inbox.length)+'건',G.date(s)+'　/　'+(X.mode(s)==='urgent'?'긴급만 정지':'기존 정지 설정'))+
  (c&&!king?b('release','옛 나라 기록 보존 · 재야 전환'):'')+
  grid(B('time54','시간 진행')+(king?b('story','천하 이야기 '+stories.length):b('guide','목표 안내')))+
  (rows.map(a=>row(a.rank+'　'+a.kind,E(a.title)+(a.at!=null?'<br>발생 '+(T(s)-a.at)*10+'일 전 · '+E(a.city):'')+(a.until!=null?' · 기한 '+Math.max(0,a.until-T(s))*10+'일':'')+(a.actor?' · '+E(a.actor):''),B(a.link,'확인',a.rank==='S'?'primary':'')+(a.actor&&G.people[a.actor]?B('npc:'+a.actor,'인물'):'')+(a.key.startsWith('held:')?b('reject:'+a.key.slice(5),'거절'):''))).join('')||note('기한이 임박한 선택은 자동 진행 중에도 알려드립니다.'))+
  headline()+nav()+row('일반 보고 · 성장 기록','확인해도 선택 안건은 남습니다.',b('mark','일괄 확인'))+e.inbox.map(t=>row('C　영웅 소식',E(t))).join('')+news.map(r=>row('B　'+r.date,E(r.msg))).join(''),'')
 }
 if(op==='mark')return change(a=>{X.book(a).read=a.gov91?.seq||0;G.H.init(a).inbox=[];return true},'in');
 if(op==='reject')return change(a=>X.reject(a,x),'in');
 if(op==='guide'){
  const aim=king?'전선을 정하고 미확보 도시를 살펴보세요.':d?.post?'군주와 협상하고 독립에 동참할 동료를 모으세요.':s.rank?'인맥에서 가신을 맞고 정청에서 태수 요건을 확인하세요.':'수련으로 주력 능력을 키우고 첫 군령에 도전하세요.';
  return page('난세의 길잡이',seal('志',aim,'오늘의 추천')+row('열흘이 한 순입니다','수련장과 본진에서 직접 성장합니다. 시간 진행에서는 수련과 회복을 맡기고 긴급 사건 정지를 선택할 수 있습니다.')+row('군령과 전장','기한 내에 임지로 이동하세요. 전투는 직접 조작하거나 자동 지휘로 맡길 수 있습니다. 군영에서 병사를 훈련하고 시장에서 장비를 마련하세요.')+row('사람과 나라','인맥에서 가신과 가족을 만나세요. 공적과 신임을 쌓으면 정청에서 지방 관직과 독립을 준비할 수 있습니다.')+row('기록을 지키려면','매 10일 자동 저장합니다. 설정에서 중요한 저장 파일은 따로 내려받으세요.')+headline())
 }
 if(op==='release')return ask('재야로','이전 국사를 남기고 공적 지휘권을 반납합니다. 이동과 정산이 모두 끝나야 합니다.',()=>change(X.release,'life'),'x93:in');
 if(op==='life'){
  const v=X.evaluate(s);
  return page('인생 연대기',seal('傳',E(s.name)+' · '+G.age(s)+'세',s.start+'년 '+s.age+'세 출발　/　'+X.title(s))+
   (h?.start?row(h.start.date+' · 첫 소속',E(G.factions[h.start.fid]?.name)):'')+(c?.united?b('end','황제의 기록',true):'')+(h?.retired?b('memo','인생 평가'):grid(v.life.map(t=>b('retire:'+X.paths.indexOf(t),t)).join('')))+note('달성한 인생 결말을 하나 선택할 수 있습니다. 기록 후에도 계속 플레이할 수 있습니다.')+
   (h?.entries||[]).map(a=>row(a.date+' · '+a.age+'세',E(a.msg))).join('')+(h?.archives||[]).map(a=>row(E(a.faction.name)+' · 최대 '+a.max+'곳',a.history.map(r=>E(r.date+' '+r.msg)).join('<br>'))).join('')+s.milestones.map(t=>row('행적',E(t))).join(''))
 }
 if(op==='retire')return ask('인생 기록 확정',X.paths[x]+' 결말을 남깁니다.',()=>change(a=>X.retire(a,+x),'memo'),'x93:life');
 if(op==='memo'||op==='end'){
  const v=op==='memo'?h?.retired:c?.united;if(!v)return go('life');
  return page('난세의 인생',seal(op==='memo'?'傳':'帝',E(v.main),E(v.country)+'　'+E(v.method||'인생 평가'))+
   '<div class="face93">'+G.portrait('검객')+'<div>'+E(v.person)+' · '+E(v.title)+' '+E(v.badge)+'<br>'+v.date+' · '+v.age+'세</div></div>'+
   note(v.honors.map(E).join('　·　'))+v.merits.map(t=>'<p>'+E(t)+'</p>').join('')+
   [['공신',v.kin],['가족',v.fam],['군단',v.army],['장비',v.art]].filter(a=>a[1].length).map(([l,a])=>row(l,a.map(E).join(' · '))).join('')+
   grid(B('close','자유 생활 계속','primary')+(king?B('n92:heir','양위 · 계승')+b('works','평화의 내정'):'')+b('life','인생 연대기')+b('backup:'+slot,'이전 기록 복원')+B('slots','다른 인생 열기')),'')
 }
 if(!king)return go('in');
 if(op==='land'){
  const p=X.progress(s),k=c.king,percent=(p.own/p.total*100).toFixed(1);
  return page('천하 통일',seal('統',p.own+' / '+p.total+'성　'+percent+'%',E(c.name)+' · '+X.title(s))+'<progress value="'+p.own+'" max="'+p.total+'"></progress>'+
  row('독립 세력 '+p.others.length+' · 남은 도시 '+p.remaining.length,'국가 병력 '+s.nations[N.id].total+' · 전선 '+(q?.orders.length||0),b('front','지도'))+
  (c.united?b('end','황제 즉위 · 결말',true):p.why.length?note(p.why.join(' · ')):b('unify','천하 통일 · 황제 즉위',true))+
  (k?row(k.title+' 즉위',k.date+' · '+k.capital+' · '+N.aims[k.aim]+'<br>공신 '+k.court.map(n=>E(K.name(s,n))).join(' · ')):c.united?'':row('왕위 추대',X.royal(s).map(([ok,t])=>(ok?'✓ ':'○ ')+t).join('　'),c.petition?'<input id="title93" maxlength="8" value="중원왕">'+b('king','즉위'):b('petition','추대 회의')))+
  (p.others.length===1?note('최후의 군사 회의 · 마지막 상대에게 합병을 권하거나 정식 선전포고 후 출정할 수 있습니다.'):'')+
  p.others.map(f=>{const own=G.empire(s,f.id);return row(E(N.meta(s,f.id).name)+' · '+own.length+'곳',own.join(' · ')||'잔여군의 2배 병력과 정치·매력·위신 합 120 필요',own.length?B('n92:foreign:'+f.id,'교섭'):b('amnesty:'+f.id,'귀순 60냥'))}).join('')+
  p.neutral.map(n=>row(n,'접경한 무주지 · 주둔군이 없는 곳',X.border(s,n)?b('settle:'+n,'편입 40냥'):'')).join(''))
 }
 if(op==='petition')return change(X.petition,'land');
 if(op==='king')return change(t=>X.king(t,val('title93')),'land');
 if(op==='settle'||op==='amnesty')return change(t=>X[op](t,x),'land');
 if(op==='unify')return ask('황제 즉위','통일 직전과 즉위 직후를 별도 보관하고 평화 정책으로 전환합니다.',()=>{
  if(!vault.moment(slot,'pre',s))return toast('통일 직전 기록을 저장할 공간이 필요합니다.');
  if(!N.atomic(s,X.unify,save))return toast('통일 요건과 저장 공간을 확인하세요.');
  const ok=vault.moment(slot,'post',s);render();go('end');if(!ok)toast('본편은 저장했지만 별도 즉위 기록의 공간이 부족합니다.')
 },'x93:land');
 const towns=G.empire(s,N.id),forces=d.forces,orders=q?.orders||[],allies=q?.allies||[];
 if(op==='works'){
  const n=towns.includes(x)?x:c.capital,a=d.cities[n];
  return page('도시 특화',seal('治',n+' · '+X.special[X.spec(s,n)],'시설 위임 '+(q?.works?'사용 중':'중지')+' · 시설 예산 '+c.budget[2]+'%')+
  grid(select('city93',towns.map(l=>[l,l]),n)+b('switch','도시 조회'))+grid(select('spec93',X.special.map((l,i)=>[i,l]).filter(([i])=>i===8?n===c.capital:i!==4||D.river(n)),X.spec(s,n))+b('set:'+n,'특화 지정'))+
  row('재상과 태수에게 건설 위임','예산과 도시 보유액에 맞춰 매달 필요한 시설을 1단계씩 확장합니다. 위협이 있으면 성벽, 식량이 부족하면 창고를 우선합니다.',b('build:'+n,q?.works?'중지':'시작'))+
  row('재정 '+s.land[n].money+'냥 · 군량 '+s.land[n].rice,'민심 '+s.land[n].heart+' · 치안 '+s.land[n].order,B('p9:home:'+n,'내정'))+
  grid(a.levels.map((v,i)=>row(D.facilities[i].name,v+' / 5 단계')).join('')))
 }
 if(op==='switch')return go('works:'+val('city93'));
 if(op==='build')return change(X.buildAuto,'works:'+x);
 if(op==='set')return change(a=>X.designate(a,x,+val('spec93')),'works:'+x);
 if(op==='front'||op==='allies'){
  // Keep the report tied to the actual world calculation.
  const results=c.battles.map(z=>row(z.site+' · '+z.result+(z.capture?' · 점령':''),'공격 '+z.power+' / 방어 '+z.shield+' · 손실 '+z.loss+' · 군량 '+z.food+'<br>전력 보정　'+z.skills.map(E).join(' · '))).join('');
  const opts=s.realm.columns.flatMap(col=>Object.keys(c.deals).map(id=>X.aidPlan(s,col.uid,id)).filter(Boolean));
  const aid=()=>row('동맹군 '+allies.length+'개 부대','공동의 적과 인접한 동맹 도시에서만 적시에 파견합니다.')+allies.map(v=>row(E(N.meta(s,v.id).name)+' · '+v.state,E(v.leader)+'　'+v.home+' ⇄ '+v.site+' · '+v.size+'명 · 군량 '+v.food+' · '+Math.max(0,v.eta-T(s))*10+'일')).join('')+
  opts.map(v=>row(E(N.meta(s,v.id).name)+' · '+v.site,v.home+' 출발 · '+v.size+'명 · '+(v.eta-T(s))*10+'일',b('call:'+v.uid+':'+v.id,'지원 요청'))).join('');
  const journal=(q?.log||[]).map(text=>row('전황',E(text))).join('');
  if(op==='allies')return page('연합 전황',aid()+results+journal,'front');
  return page('다중 전선',seal('軍',orders.length+'개 전선 · 군단 '+forces.length,G.date(s)+'　/　'+towns.length+'성')+
  '<div class="columns93"><div>'+routeMap(s,orders)+note('금색은 아군, 옥색은 동맹, 붉은색은 적국입니다.')+
  grid(B('map:'+c.capital,'세계 지도')+b('allies','연합군 '+allies.length)+B('n92:army','개별 명령')+b('land','통일 진행'))+'</div><div>'+
  (forces.map(f=>{const o=orders.find(z=>z.id===f.id);return row(E(o?.name||f.name)+' · '+(o?E(o.phase):f.column?'교전 중':'배속 가능'),f.city+' · '+E(K.name(s,f.crew[0]))+' · '+D.size(f)+'명 · 군량 '+D.food(f)+(o?'<br>'+o.route.join(' → '):''),b('plan:'+f.id,'상세'))}).join('')||B('n92:army','군단 편성'))+
  aid()+'</div></div><details><summary>전황과 정산 기록</summary>'+results+journal+'</details>')
 }
 if(op==='plan'){
  const f=forces.find(r=>r.id===+x),o=orders.find(r=>r.id===+x);if(!f)return go('front');
  const keys=C[f.city].links,first=keys.find(n=>s.land[n].owner&&!N.blocked(s,N.id,s.land[n].owner));
  return page('전선 지휘',row(E(f.name)+' · '+f.city+' 주둔',f.crew.map(n=>E(K.name(s,n))).join(' / ')+'　'+D.size(f)+'명 · 군량 '+D.food(f),B('n92:march:'+x,'위험 예측'))+
  f.units.map(u=>row(D.kinds[f.kind]+' · '+u.size+'명','사기 '+u.morale+' · 훈련 '+u.drill+' · 부상 '+u.hurt)).join('')+
  (o?row(E(o.name)+' · '+E(o.phase),o.route.join(' → ')+'<br>'+E(o.style)+' · '+(o.chief?'도독 '+E(K.name(s,o.chief)):'군단장 위임'),b('stop:'+x,'후속 해제')):
  '<label>전선 이름<input id="line93" maxlength="14" value="북방 전선"></label>'+
  '첫 목적지'+select('dest93',keys.map(n=>[n,n+' · '+(!s.land[n].owner?'무주지':s.land[n].owner===N.id?'아군':N.blocked(s,N.id,s.land[n].owner)?'교전 불가':'적지')]),first)+
  '<label>다음 경유지 · 최대 11곳<input id="route93" placeholder="도시 이름을 공백으로 구분"></label>'+
  grid(select('style93',['공격','균형','방어','생존'].map(n=>[n,n]),'균형')+select('chief93',[[0,'군단장 위임'],[1,'관할 도독 위임']],0))+
  '<label><input id="supply93" type="checkbox" checked> 군량과 병력 보충 · 현지 군량 150, 주둔병 500 이상 유지</label>'+
  note('도로가 이어진 아군 도시와 선전포고한 적국만 지정할 수 있습니다. 다음 순부터 이동하고, 목표를 잃거나 보급이 부족하면 중단합니다.')+b('approve:'+x,'경로 승인',true)),'front')
 }
 if(op==='approve'){
  const a=[+x,val('line93'),[val('dest93'),...val('route93').split(/[ ,]+/).filter(Boolean)],val('style93'),$('supply93').checked,!!+val('chief93')];
  return ask('작전 위임',E(a[1])+'　'+E(a[2].join(' → ')),()=>change(t=>X.planFront(t,...a),'front'),'x93:plan:'+x)
 }
 if(op==='stop')return change(t=>X.stopFront(t,+x),'front');
 if(op==='call')return change(t=>X.call(t,+x,y),'allies');
 if(op==='story'||op==='read'){
  const e=stories.find(v=>v.id===x);
  return page('천하 이야기',e?seal('記',e.title,e.stage?e.stage+'막 · '+e.group:e.group)+note(e.text)+e.options.map(([title,fx],i)=>b('choose:'+x+':'+i,title+' · '+fx)).join(''):
  (stories.map(v=>row(v.title,v.group+(v.stage?' · '+v.stage+'막':''),b('read:'+v.id,'읽기'))).join('')||note('전황과 국사에 따라 새 이야기가 열립니다.'))+(h?.stories?.log||[]).map(a=>row(a.date,E(a.msg))).join(''),e?'story':'in')
 }
 if(op==='choose')return change(t=>X.choose(t,x,+y),'story');
 go('in')
};
})();
