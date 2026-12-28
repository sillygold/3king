(()=>{
const G=SG,L=G.L;
L.recommend7=(s,focus,dialog)=>{
 const picks=Object.values(G.recommend(s,focus));
 dialog('추천 장비 확인',picks.map(n=>G.itemIcon(n)+L.item(s,n).display).join('<br>')||'보유 장비가 없습니다.',G.btn('gear','취소')+G.btn('v7:best:'+focus,'추천 장착','primary'));
 return true
};
L.ui=(s,raw,{dialog,save,ask,act,render,outcome,select,toast,sound,$})=>{
 const [,op,arg,value,detail]=raw.split(':'),id=Number(arg),num=Number(value);
 const e=G.escape,b=(k,t,cl='')=>G.btn('v7:'+k,t,cl),grid=x=>'<div class="vgrid">'+x+'</div>',b2=(k,t)=>b(k,t,'primary'),v=i=>$(i)?.value;
 const sel=(k,list,x)=>select(k,list.map((n,i)=>[i,n]),x);
 const foot=G.btn('close','닫기','dark'),go=k=>act('v7:'+k);
 const page=(title,body,nav=foot)=>dialog(title,'<section class="v7">'+body+'</section>',nav);
 const head=(title,p,n='')=>'<header class="banner7">'+n+'<div><small>천하무쌍　/　軍</small><strong>'+title+'</strong><span>'+p+'</span></div></header>';
 const row=(title,desc,action='')=>'<div class="line7"><div><strong>'+title+'</strong><small>'+desc+'</small></div>'+action+'</div>';
 const ok=(next,text)=>{const good=save();render();go(next);if(text&&good)toast(text)};
 const issue=x=>toast(e(x||'조건을 확인하세요.'));
 const m=L.sync(s),a=m.units,u=a.find(x=>x.id===id)||a[0],z=s.unit;
 const squad=x=>L.types[x.spec]?.name||x.base;
 
 const back=b('camp','군단'),book=b('shop','공방'),unit=x=>'detail:'+x.id;
 if(op==='camp'){
  const ready=G.cap(s),invite=L.pending(s);
  return page('나의 군단',head(e(s.name)+'의 직속대',G.rankName(s)+' · '+z.size+' / '+ready+'명　군비 '+s.budget+'냥',u?L.flag(u,true):'')+
    (invite?b2('story','군단 이야기 · '+e(invite.title)):'')+
    '<div class="rail7"><span>사기 '+z.morale+'</span><span>훈련 '+z.drill+'</span><span>군량 '+z.food+'</span><span>무장 '+z.arms+'</span></div>'+
    (a.map(x=>row(e(x.name)+'　'+x.size+'명',squad(x)+' · '+L.roles[x.role]+' · '+L.grades[L.grade(x)]+'<br>'+x.xp+' EXP · 신뢰 '+x.trust,b2(unit(x),'상세'))).join('')||
    (ready?'<p>먼저 군영에서 예비대를 배속받으세요.</p>'+G.btn('run:unit:모집','병력 충원 요청 · 10일','primary'):'<p>십장 승진 후 직속 병력을 편성할 수 있습니다.</p>'))+
    grid((u?b('form:'+u.id,'부대 편성'):'')+b('types:'+(u?.id||0),'특수 병종 24종')+b('auto','자동 관리')+b('cup','대회')+G.btn('unit','훈련 · 보급')+G.btn('army','작전 신청'))+
    '<details><summary>군단 이야기 기록</summary>'+L.arcs.map(x=>{const state=s.arc7?.arcs[x.id];return row(x.title,state?.done?e(state.done):state?state.phase+'/3 진행 중':'아직 시작하지 않음')}).join('')+'</details>'+
    '<p>부상 '+L.sum(m.wounds,'n')+'명 · 30일 뒤 복귀 심사</p>'+m.log.map(e).join('<br>'),foot+book)
 }
 if(op==='auto'){
  const box=(k,t)=>'<label class="opt7"><input id="'+k+'" type="checkbox" '+(m.auto[k]?'checked':'')+'>'+t+'</label>';
  return page('군단 자동 관리',head('출정 준비','한 번에 한 행동 · 개인 재산 지출 없음')+
   box('food','군량 50 미만 시 보급')+box('fill','예비대 충원')+box('train','훈련도 85 미만 시 훈련')+box('form','현재 추천 편성 유지')+
   '<label>한 번의 자동 진행 중 추가 관리 예산<input id="limit7" type="number" min="0" max="9999" value="'+m.auto.max+'"></label><p>배정 군비와 국고를 합산한 상한입니다. 직접 지정한 부대 행동은 기존 비용이 적용됩니다. 부상병 치료 후 복귀는 무료로 진행됩니다.</p><label>기술 연출'+select('fx7',[['full','전체'],['lite','간단히'],['off','끄기']],m.effects||'full')+'</label>',back+b2('prefs','저장'))
 }
 if(op==='prefs'){
  m.auto.max=Math.max(0,Math.min(9999,Math.round(+v('limit7')||0)));m.effects=v('fx7');
  for(const k of ['food','fill','train','form'])m.auto[k]=$(k).checked;
  return ok('camp','자동 관리 설정 저장')
 }
 if(op==='types'){
  const group=Number(detail||0);
  return page('특수 병종',head(u?e(u.name):'병종 도감','군비 '+s.budget+'냥 · 전환 10일 · 현재 병력 유지')+
    grid(['보병','기병','궁병','지원'].map((n,i)=>b('types:'+id+':0:'+i,n,i===group?'primary':'')).join(''))+
    L.types.slice(group*6,group*6+6).map(t=>row(t.name+' · '+(L.open(s,t)?'해금':'통솔 '+L.require(s,t)),t.text+'<br>공 '+t.atk+'　방 '+t.def+'　사거리 '+t.range,b('type:'+id+':'+t.id,'보기'))).join(''),back+foot)
 }
 if(op==='type'){
  const t=L.types[num],req=L.require(s,t);
  return page(t.name,head(t.name,t.source)+row(t.text,G.troops[t.base]+' 계열 · '+L.terrain[t.terrain]+' 특화')+
   grid(['공격 '+t.atk,'방어 '+t.def,'기동 '+t.mob,'사거리 '+t.range,'돌격 '+t.charge,'사기 유지 '+t.cohesion,'군량 '+t.food+'%','훈련 난도 '+t.req].map(x=>'<b>'+x+'</b>').join(''))+
   '<p>현재 조건 · 통솔 '+req+' 또는 무력 '+(req+5)+' 또는 지력 '+(req+([12,14,16,19,20,21,22].includes(num)?0:18))+' 이상. 전수로도 해금됩니다. '+L.regions[num]+' 방문 시 감면.</p><p>기존 예비대에서 충원하고 군비 '+t.cost+'냥으로 부대 전체를 전환합니다.</p>',
   b('types:'+id+':0:'+Math.floor(num/6),'목록')+(u&&u.spec!==num&&L.open(s,t)?b2('do:'+id+':convert:'+num,'전환 · 10일'):''))
 }
 if(op==='detail'&&u){
  const t=L.types[u.spec],g=L.grade(u),aide=G.Kin.list(s).find(n=>s.kin8.ties[n].unit===u.id&&G.Kin.ready(s,n));
  return page('정예 부대 상세',head(e(u.name),squad(u)+' · '+L.roles[u.role]+' · '+e(u.lead)+' 지휘',L.flag(u,true))+
   row(L.grades[g]+' · '+u.xp+' EXP',g===5?'최고 등급':'다음 등급까지 '+(L.gates[g+1]-u.xp)+' EXP')+
   '<progress max="'+(L.gates[g+1]||800)+'" value="'+u.xp+'"></progress>'+
   grid(['병력 '+u.size+' / '+(G.cap(s)-z.size+u.size),'신뢰 '+u.trust,'훈련 '+G.clamp(z.drill+(u.exercise||0)),'사기 '+G.clamp(z.morale+(u.spirit||0)),'숙련 '+u.skill,'무장 '+z.arms].map(n=>'<span>'+n+'</span>').join(''))+
   row('부상병 '+L.sum(m.wounds.filter(v=>v.id===u.id),'n')+'명 · 공용 보급 '+z.food,'배속 가신 · '+(aide?e(G.Kin.name(s,aide)):'없음'))+row(u.title?e(u.title):'부대 기록',u.wars+'전 '+u.wins+'승 · 전공 '+u.merit+'<br>'+u.traits.map(i=>L.traits[i]).join(' · '))+
   row(t?.text||'기본 병종',t?.source||'특수 병종으로 전환 가능',b('types:'+u.id,'병종 변경'))+
   grid(b('do:'+u.id+':recruit:0',u.size?'신병 충원':'부대 재건')+b('do:'+u.id+':recruit:1','숙련병 · 군비 6'))+
   '<p>충원 10일 · 세력 예비대와 국고 사용</p>'+u.history.slice().reverse().map(e).join('<br>'),back+b2('form:'+u.id,'편성 · 깃발'))
 }
 if(op==='form'&&u){
  const other=a.filter(x=>x!==u),leads=['간부',...s.staff.filter(n=>L.canLead(s,n))];
  return page('부대 편성',head(e(u.name)+' · '+u.size+'명',a.length+' / '+L.max(s)+'개 부대 · '+L.roles[u.role],L.flag(u,true))+
   grid(a.map(x=>b('form:'+x.id,e(x.name),x===u?'primary':'')).join(''))+
   '<div class="edit7"><input id="name7" maxlength="14" value="'+e(u.name)+'">'+b('do:'+u.id+':name','개명')+'</div>'+
   '<div class="flags7">'+L.color.map((c,i)=>b('do:'+u.id+':flag:'+i,L.flag({...u,flag:i},true),u.flag===i?'marked7':'')).join('')+'</div>'+
   [['role',sel('role',L.roles,u.role),'역할 지정'],['preset',sel('preset',L.presets,m.preset),'일괄 추천'],['basic',select('basic',G.types(s).map(n=>[n,n]),u.base),'기본 복귀'],...(u.lead==='직접'?[]:[['lead',select('lead',leads.map(n=>[n,n]),u.lead),'지휘 임명']])].map(([k,input,n])=>'<div class="edit7">'+input+b('do:'+u.id+':'+k,n)+'</div>').join('')+
   (u.lead==='직접'?'':b('do:'+u.id+':main','직접 지휘로 전환'))+
   '<div class="edit7"><input type="number" id="qty7" min="1" max="'+(u.size-1)+'" value="'+Math.floor(u.size/2)+'">'+b('do:'+u.id+':split','분할')+'</div>'+
   (other.length?select('dest7',other.map(x=>[x.id,e(x.name)]),0)+grid(b('do:'+u.id+':move','위 인원 이동')+b('do:'+u.id+':merge','전원 통합')):'')+
   '<small>같은 군단 내 이동은 대상 병종과 역할에 편입됩니다. 합칠 때 특성은 대상 우선으로 세 가지까지 남습니다.</small>',back+b('do:'+u.id+':disband','해산')+b2(unit(u),'상세'))
 }
 if(op==='do'){
  const run=()=>{
   const k=value,x=['basic','lead','name'].includes(k)?v(k==='name'?'name7':k):+(['role','preset'].includes(k)?v(k):['move','merge'].includes(k)?v('dest7'):detail);
   const log=L.manage(s,k,id,x,v('qty7'));
   if(log?.error)return issue(log.error);
   if(log?.ticks)return outcome(log,'군영');
   return ok(['merge','disband'].includes(k)?'camp':'form:'+id,'편성 반영')
  };
  if(value==='disband')return ask('부대 해산','병력은 예비대로 돌아가고 전공 요약만 남습니다.',run,'v7:form:'+id);
  return run()
 }
 if(op==='story'){
  const q=L.pending(s);if(!q)return go('camp');
  return page(q.arc?'군단 연대기':'군단 이야기',head(e(q.title),q.arc?'선택에 따라 달라지는 이야기':L.groups[q.group])+
   (q.who?G.portrait(q.who)+' '+e(q.who):'')+'<p class="prose7">'+e(q.text)+'</p>'+[q.a,q.b].map((n,i)=>b('answer:'+q.uid+':'+i,e(n)+'　›',i?'':'dark')).join('')+'<small>결정에 10일이 흐릅니다. 이동하면 기회가 사라질 수 있습니다.</small>')
 }
 if(op==='answer')return outcome(L.answer(s,id,num),'군단');
 if(op==='cup'){
  const q=s.cup7;
  if(L.cupActive(s))return page('대회장',head(L.cups[q.i],q.city+' · '+['8강','준결승','결승'][q.round])+
   row('나　대　'+e(q.entries[0]?.n||'불참'),G.labels[q.key]+' 중심 · 다음 경기 10일')+
   grid(q.entries.map(x=>'<div>'+e(x.n)+'<small>'+(x.real?'역사 인물':'지역 대표 · 창작')+' · '+x.p+'</small></div>').join(''))+
   '<p>'+q.results.map(e).join(' / ')+'</p>'+grid(['정공','기습','반격','기권'].map((n,i)=>b('match:'+i,n,i?'':'primary')).join(''))+'<small>전술 선택 후 현지 무장·책사와의 대결은 직접 진행합니다.</small>');
  return page('경쟁 · 대회',head('천하의 무대',s.city+' · 8인 토너먼트 · 다음 대회 240일 후')+
   (q?.past?.length?'<p>'+e(q.title||'')+'<br>'+q.past.map(e).join('<br>')+'</p>':'')+
   L.cups.map((n,i)=>row(n,L.qualify(s,i)||'참가 가능 · 우승 시 명품과 명성',L.qualify(s,i)?'':b('enter:'+i,'참가'))).join(''),back+foot)
 }
 if(op==='enter')return L.startCup(s,id)?ok('cup','대진 확정'):issue();
 if(op==='match')return outcome(L.cupRound(s,id),'대회');
 return L.workUI(s,{op,arg,value,num,detail,e,b,b2,grid,sel,select,foot,book,back,row,page,head,v,ok,issue,ask,act,sound,save})
};
})();