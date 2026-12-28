(()=>{
const paths={
 sound:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M18.5 5Q25 12 18.5 19',
 mute:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M22 9L16 15',
 settings:'M10 2H14L14.7 4.6L16 5.3L18.7 4.5L21 8L19 10V14L21 16L18.7 19.5L16 18.7L14.7 19.4L14 22H10L9.3 19.4L8 18.7L5.3 19.5L3 16L5 14V10L3 8L5.3 4.5L8 5.3L9.3 4.6Z M15.4 12A3.4 3.4 0 1 1 8.6 12A3.4 3.4 0 1 1 15.4 12',
 new:'M3 3L7 4 18.5 15.5 15.5 18.5 4 7Z M14 20L20 14 M17 17L22 22 M17 11L20 8 21 3 17 4 13 8 M9 13L5 17 M4 14L10 20 M7 17L2 22',
 save:'M5 20A2 2 0 0 0 7 22H19Q21 22 21 20V17H9V20Q9 22 7 22 M18 17V4Q18 2 16 2H5Q3 2 3 4V7H6 M5 2Q7 2 7 5V20 M10 7H15 M10 11H14',
 book:'M2 4Q7 3 12 6Q17 3 22 4V19Q17 18 12 21Q7 18 2 19Z M12 6V21 M5 8L9 9 M5 12L9 13 M19 8L15 9 M19 12L15 13',
 person:'M5 21V19Q5 14 12 14Q19 14 19 19V21Z M8 7A4 4 0 1 0 16 7A4 4 0 1 0 8 7',
 social:'M2 20V18Q2 14 9 14Q16 14 16 18V20Z M5.5 7A3.5 3.5 0 1 0 12.5 7A3.5 3.5 0 1 0 5.5 7 M16 4Q22 7 16 10 M18 14Q22 15 22 20H19',
 faction:'M5 22V2 M5 4C11 0 14 8 21 4L18 9L21 14C14 18 10 10 5 14 M2 22H8',
 close:'M5 5L19 19M19 5L5 19',help:'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12 M9 9A3 3 0 1 1 14 11L12 13V14 M12 17V17.5',
 dice:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3 M8 8V8.5 M16 16V16.5 M8 16V16.5 M16 8V8.5 M12 12V12.5',
 calendar:'M3 5H21V21H3Z M7 3V7 M17 3V7 M3 10H21 M8 15H16',
 check:'M4 13L9 18L21 5',back:'M20 12H4L11 5 M4 12L11 19',
 lock:'M5 10H19V21H5Z M8 10V7A4 4 0 1 1 16 7V10'
};
function icon(id){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`}
function escape(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function circle(action,type,label){return `<button data-act="${action}" class="circle" title="${label}" aria-label="${label}">${icon(type)}</button>`}
function btn(action,label,kind=''){
 return `<button class="btn ${kind}" data-act="${action}">${label}</button>`;
}
const seal=`<span class="seal" aria-hidden="true">亂<br>世</span>`;
function titleScreen(sound){
 return `${SG.vista()}<div class="heroes51">${['관우','조운','여포','유비','제갈량'].map(n=>SG.sd(n,'',null)).join('')}</div>
  <div class="quick">${circle('sound',sound?'sound':'mute',sound?'효과음 끄기':'효과음 켜기')}${circle('settings','settings','설정')}</div>
  <section class="intro">
  <h1><span>삼국지 생존기</span>${seal}</h1>
  <div class="sub"><i></i>난세의 인생<i></i></div>
  <nav class="menu">
   ${[['new','new','새 인생 시작'],['slots','save','이어하기'],['book','book','엔딩 도감']].map(([a,i,l])=>`<button class="brush" data-act="${a}">${icon(i)}<span>${l}</span><b></b></button>`).join('')}
  </nav></section>
  <button class="how" data-act="help">${icon('help')}게임 방법</button>
  <small class="version">V0.9.2 · 독립과 건국</small>`;
}
function portrait(name,group=''){return SG.sd(name,group)}
function effect52(c){
 if(c.tip54)return c.tip54;
 const items=Object.entries(c.fx).filter(([k,n])=>n).map(([k,n])=>SG.labels[k]+(SG.K.includes(k)?n>0?' EXP':' 부담':n>0?'↑':'↓'));
 return (items.slice(0,3).join(' · ')||'상황에 따라 결정')+(items.length&&c.test?' 가능':'');
}
const dtext=d=>`<span class="${(d.n>0)!==(d.key==='stress')?'gain':'loss'}">${SG.labels[d.key]} ${d.n>0?'▲ +':'▼ '}${d.n}${d.key==='stress'&&d.n>0?' 주의':''}</span>`;
function detail52(log){
 const v=log.detail52;if(!v)return '';
 const g=log.growth.find(x=>x.k===v.k);if(!g)return '';
 const plus=v.after-v.level,fmt=n=>+n.toFixed(2);
 return `<div class="learning52"><strong>${SG.labels[v.k]} ${v.level}${plus?' → '+v.after+'　▲ +'+plus:' · 수련 중'}</strong>
 <details><summary>경험치 계산</summary><p>기본 ${fmt(v.base)} EXP · 구간 ×${v.rate} · 나이 ×${v.age}<br>재능 ×${v.speed} · ${v.method>1.5?'스승':'방식'} ×${fmt(v.method)} · 기타 ${v.b>=0?'+':''}${v.b}%<br>반복 ×${fmt(v.repeat)} · 잠재력 ×${v.efficiency}</p></details>
 <b>+${v.n} EXP</b> · ${g.need?g.xp+' / '+g.need+'　남은 경험 '+(g.need-g.xp):'최고 단계'}</div>`;
}
function feedback(log){
 return `<b>${log.result==='확정'?'':escape(log.result)+' · '}${escape(log.choice)}</b> ${detail52(log)}${log.notes.filter(t=>!log.detail52||!t.includes(' 성장 · ')).map(escape).join(' · ')}<div class="deltas">${log.deltas.map(dtext).join('')+Object.entries(log.exp||{}).map(([k,n])=>'<span class="gain">'+SG.labels[k]+' EXP +'+n+'</span>').join('')||'능력치 변동 없음'}</div>`;
}
function stats(s){
 return `<div class="stats">${Object.entries(SG.labels).map(([k,l],i)=>`<div class="stat ${k}" data-stat="${k}"><label>${l}</label><b>${s.stats[k]}${SG.K.includes(k)&&SG.gearBonus(s,k)?'<em>+'+SG.gearBonus(s,k)+'</em>':''}</b>${i===8||i===9?'':`<div class="track"><i style="width:${k==='hp'?s.stats.hp*100/SG.maxHP(s):s.stats[k]}%"></i></div>`}</div>`).join('')}</div>`;
}
const identity=s=>`<div class="identity">${portrait('검객','avatar')}<div><b>${escape(s.name)}</b> · ${SG.age(s)}세<small>${s.origin} · ${SG.rankName(s)}</small></div></div>`;
function faction(s){
 const f=SG.Crown.meta(s,s.fid);
 return `<div class="clan"><span class="flag" style="background:${f.color}">${icon('faction')}</span><div><b>${f.name}</b><small>${f.type} · ${f.region}</small></div></div>
 <div class="pairs"><div>군주 <b>${s.fid==='realm92'?SG.escape(SG.Kin.name(s,s.crown92.ruler)):SG.ruler(s)||'없음'}</b></div><div>병력 <b>${(s.nations?.[s.fid]?.total||0).toLocaleString()} 명</b></div></div>
 <div class="trait">${f.trait} · ${SG.labels[SG.stat(f.boost)]} 특화</div>`;
}
function journal(s,short=false){
 return `<div class="journal">${s.log.length?s.log.slice(0,short?4:300).map(l=>`<article><small>${escape(l.date)} · ${escape(l.title)}</small>${feedback(l)}${l.rounds?.length?'<details><summary>대결 기록</summary>'+l.rounds.map(x=>'<p>'+escape(x)+'</p>').join('')+'</details>':''}</article>`).join(''):`<article><small>${SG.date(s)}</small>${SG.Crown.meta(s,s.fid).name}에서 첫걸음을 내디뎠다.</article>`}</div>`;
}
function playScreen(s){
 const e=SG.current(s),f=SG.Crown.meta(s,s.fid),count=e.choices.length;
 const warn=Object.keys(s.conditions).join(' · ')||(s.stats.hp<24?'건강 위험':s.stats.stress>82?'과로 위험':'');
 const nav=[['backHub','back','본진'],['person','person','인물'],['social','social','인맥'],['faction','faction','세력'],['log','save','인생 기록'],['settings','settings','설정']];
 return `<header><div class="brand">${seal} 삼국지 생존기</div><div class="calendar">${icon('calendar')}${SG.date(s)}<span>·</span> ${SG.age(s)}세</div>
 <div class="tools"><button data-act="slots">${icon('save')} 저장 관리</button>${circle('help','help','게임 방법')}</div></header>
 <div class="compact"><div><strong style="border-color:${f.color}">${f.free?'무소속':f.name}</strong> · ${SG.rankName(s)} · ${s.city} <em class="warn">${warn}</em></div>${stats(s)}</div>
 <div class="board">
 <aside class="left"><h3>${icon('person')} 인물</h3>${identity(s)}${warn?'<span class="warn">'+warn+'</span>':''}${stats(s)}${btn('person','성장 상세')}</aside>
 <section class="stage" data-count="${count}">
 <div class="card ${['역사','돌발','연속'].includes(e.group)?'arrival':''}" id="card"><div class="tag">${e.kind54||SG.category(e)}${e.site&&SG.depart52(s,e.site)?btn('map:'+e.site,e.site+' 경로 ›','routeTag52'):''}${SG.campaigns[e.id]&&!s.war&&SG.upcoming(s).includes(e.id)?btn('run:startwar:'+e.id,'전역 참전'):''}</div>
 ${portrait(e.speaker,'large')}<div class="speaker">${SG.people[e.speaker]?btn('npc:'+e.speaker,e.speaker+' <small>›</small>','speakerbtn'):e.speaker}</div>
 ${e.kind54||['역사','세력','특수','돌발','연속'].includes(e.group)?`<h2>${e.tag}</h2>`:''}
 <div class="story">${e.text}</div>
 <small class="guide">${SG.required(s)?'먼저 해결해야 할 사건입니다':count===2?'‹　카드를 밀거나 아래에서 선택하세요　›':'아래에서 행동을 선택하세요'}</small>
 <div id="stamp"></div></div>
 <div class="actions">${e.choices.map((c,i)=>`<button data-act="choose:${i}" ${SG.choiceIssue(s,c)?'disabled':''}><b>${c.label}</b><small class="effects52">${effect52(c)}</small><small class="risk r${Math.floor(SG.chance(s,c)/25)}">${c.period?c.period+' · ':c.months>1?c.months+'개월 · ':SG.duration(e,c)+'순 · '}${SG.choiceIssue(s,c)||({fight:'실전 · 높은 위험',argue:'설전',sparring:'친선 대련'})[c.action]||SG.risk(s,c)}${c.cost?' · '+c.cost+'냥':''}${c.test?' · '+SG.labels[c.test]+' '+SG.chance(s,c)+'%':''}</small></button>`).join('')}</div></section>
 <aside class="right"><h3>${icon('faction')} 소속 세력</h3>${faction(s)}${s.favorites.length||s.staff.length?'<div class="quickpeople">'+[...new Set([...s.staff,...s.favorites])].slice(0,3).map(n=>btn('npc:'+n,n)).join('')+'</div>':''}<h3>${icon('save')} 인생 기록</h3>${journal(s,true)}</aside>
 </div><nav class="bottom">${nav.map(([a,i,l])=>`<button data-act="${a}">${icon(i)}${l}</button>`).join('')}</nav>`;
}
Object.assign(SG,{icon,escape,circle,btn,titleScreen,portrait,feedback,stats,identity,faction,journal,playScreen});
})();
SG.reward=(s,log)=>SG.feedback(log)+(log.growth||[]).map(({k,xp,need})=>`<div class="xpstrip"><span>${SG.labels[k]} ${s.stats[k]} · ${need?'다음까지 '+Math.max(0,need-xp):'완성'}</span><i><b style="width:${need?SG.clamp(100*xp/need):100}%"></b></i></div>`).join('');
SG.arena=s=>{
 const G=SG,b=s.battle,p=G.person(s,b.name),m=G.moves(b),t=b.talk;
 const ctrl=G.controlsFor(s),z=b.lastResult;
 const icons=t?'理駁令情破靜和退':'斬迅守返策極退';
 const short=v=>v.split('·').map(w=>w.slice(0,2)).join('/');
 function fighter(a,own){
  const bar=(v,label,cls)=>`<div class="force ${cls}"><span>${label}</span><div><i style="width:${v}%"></i></div><b>${v}</b></div>`;
  return `<div class="duelist ${own?'me':'foe'}">
   <div class="effigy wfx${own?G.paint.weaponId(s.equip[0]):G.specs[p.name]?.[2]||1} act${z?(own?z.i:z.j):"idle"} ${z&&(own?z.take:z.give)?"hit51":""} ${z&&!t?({2:'isGuard',3:'isCounter',5:'isUlt'}[own?z.i:z.j]||''):''}">${G.sd(own?'검객':p.name,'fighter',s,z?(own?z.take:z.give)>(own?z.give:z.take)?7:t?5:2:-1)}${z?`<strong class="impact">${(own?z.take:z.give)?'−'+(own?z.take:z.give):'방어'}</strong>`:''}</div>
   <div class="vitals"><h2>${own?G.escape(s.name):p.name} <em>${G.factions[own?s.fid:p.fid]?.name||'재야'}</em></h2>
   <p>${t?'지력 '+a.int+' · 정치 '+a.pol+' · 매력 '+a.cha:'무력 '+a.str+' · 지력 '+a.int+' · 건강 '+a.hp}</p>
   ${bar(a.life,t?'논리':'전투','life')+bar(a.energy,t?'평정':'기력','energy')}
   <small>${a.status?'교란 · ':''}${own?(Object.keys(s.conditions).join(' · ')||'정상')+' · '+s.traits.slice(0,2).join(' · '):p.personality+' · '+(p.signature||p.trait)}</small></div></div>`;
 }
 return `<header><div class="brand"><span class="seal">亂<br>世</span> 삼국지 생존기</div>
 <div class="calendar">${G.date(s)} · ${G.age(s)}세</div><div class="tools">${G.btn('rules','규칙 · 기록')}${G.btn('home','제목')}</div></header>
 <div class="arena ${t?'debating':'clashing'}">
 <section class="match">
 <div class="arena-title"><i></i>${t?'설전':b.type==='battle'?'실전 일기토':'친선 대련'}　${b.round} / 12합<i></i></div>
 <div class="duelists">${fighter(b.me,true)}<span class="versus">${t?'辯':'戰'}</span>${fighter(b.enemy,false)}</div>
 <div class="intent">${t?'“'+G.speeches[b.intent]+'”':b.name+'의 예고'}　<b>${m[b.intent][0]}</b> · 변동 가능</div>
 <div class="replay">${b.pause?G.escape(b.pause):z?`${t?'“'+G.speeches[z.j]+'” '+G.answers[z.i]:m[z.i][0]+' 대 '+m[z.j][0]+' · '+G.escape(z.why)} · 나 −${z.take} / 상대 −${z.give}`:t?'논리 0이면 패배합니다. 평정은 방어로 회복합니다.':'전투 체력 0이면 패배합니다. 방어하면 기력을 회복합니다.'}</div>
 <div class="autos">${G.btn('autorun',b.auto?'수동 전환':'자동 전투')+G.btn('autoprefs',ctrl.style+' · '+ctrl.speed+'배속')+G.btn('instant','즉시 결과')}</div>
 </section><div class="moves">${!t&&b.enemy.life<=24&&b.me.life>b.enemy.life?G.btn("fight:7","항복 권유","primary"):""}${m.map(([name,cost,hint],i)=>`<button data-act="fight:${i}" ${!G.legal(b,b.me,i,true)?'disabled':''} title="${hint}"><strong><i>${icons[i]}</i> ${name} <em>${cost?(cost>0?'−':'+')+Math.abs(cost):''}</em></strong><small>${cost>b.me.energy?'자원 부족':!cost?hint:cost<0?'피해 감소':'약 '+G.estimate(b,i,s)+' 피해'}${cost?' '+(G.hint(b,i).map((v,j)=>v?(j?'↓':'↑')+short(v):'').join('')||hint):''}</small></button>`).join('')}</div></div>`;
};
