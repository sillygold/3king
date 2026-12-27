(()=>{
const G=SG,{escape:esc,btn,factions:F}=G;
function infantry(a,ram){
 const {oval:o,at,path:p,horse,weapon,iv,ink,gold}=G.paint;
 const k=G.specials.find(r=>r[0]===a.type)?.[2]??G.troops.indexOf(a.type);
 const c=a.side?'#cf4733':'#127a78',armor=k===4||k===5,mount=k===3||k===5;
 const unit=o(0,4,12,c,12,2)+o(0,-6,13,'#ffdaa3',11,2)+p('M-15 -6Q-14 -25 0 -22Q13 -24 16 -6L0 -9Z',armor?ink:c)+p('M-13 -9L0 -13L13 -9','none','stroke="'+gold+'" stroke-width="3"')+o(-5,-4,2,ink,3)+o(5,-4,2,ink,3)+
 (mount?at(0,7,horse(armor?'#b9ccd1':'#c18b55',armor),.68):k===6?at(0,0,p('M-24 5L21 7L12 19H-13Z','#9e5838')):k===0||k===4?o(-10,9,10,gold,11,2)+o(-10,9,6,c):'')+at(14,4,weapon(k===2?7:k===4?1:2),k===1?.78:.55,15);
 const cart=ram?at(18,32,p('M-13 -5H13V4H-13ZM-9 -5L-3 -17H3L10 -5','#b36a38')+o(-8,6,4,gold,4,2)+o(8,6,4,gold,4,2)+p('M-16 -12H12L18 -9L12 -6H-16Z','#b8865e')):'';
 return `<g stroke="${ink}" stroke-width="2.6" stroke-linejoin="round">${at(36,30,unit,.89)}${cart}</g>`;
}
function drawBoard(s,i,target,settings,fresh,targets){
 const art=G.field53(s,infantry,settings.grid53);
 const w=s.war,g=w.grid,ok=targets|| (i==null?[]:G.choice51(s,i)),u=g.units[g.control];
 const animate=fresh&&s.legion?.effects!=='off'&&s.realm.auto.speed!==4&&!settings.noFX&&!G.low&&!document.body.classList.contains('simple')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const coord=k=>[k%g.n*80+40,Math.floor(k/g.n)*80+32];
 const fx=animate?(g.fx||[]).map(([a,b,op,type])=>{
  const [x,y]=coord(a),[tx,ty]=coord(b);
  if(![1,2,3,4,5,7,9].includes(op))return '';
  const m=op===3?'守':op===7?'✦':op===9?'↑':type===2?'➶':op===2?'⚡':'╳';
  return `<text font-size="32" font-weight="900" stroke="#fff7df" stroke-width="1.4" fill="${op===9?'#07815b':op===7?'#6645ad':'#c64a15'}" opacity="0">${m}<animateMotion path="M${x} ${y}L${tx} ${ty}" dur=".28s"/><animate attributeName="opacity" values="1;1;0" dur=".28s"/></text>`
 }).join('')+((w.round===3&&g.effect==='화공')?g.units.filter(a=>a.hit51===3).map(a=>{const [x,y]=coord(a.pos);return `<g transform="translate(${x} ${y})" opacity="0"><path d="M0 18Q-26 11 -12 -8L-5 1Q3 -15 -3 -24Q25 -7 14 10Z" fill="#f05c27" stroke="#ffc537" stroke-width="4"/><animate attributeName="opacity" values="0;1;0" dur=".37s"/></g>`}).join(''):'')+g.units.filter(a=>a.hit51===w.round).map(a=>{
  const [x,y]=coord(a.pos);return `<text x="${x}" y="${y}" opacity="0" font-size="22" stroke="white" stroke-width="1" font-weight="900" fill="${a.side?'#bb311a':'#0a4a78'}">${a.size?'−'+a.loss51:'격파'}<animate attributeName="y" from="${y+8}" to="${y-13}" dur=".49s"/><animate attributeName="opacity" values="0;1;1;0" dur=".49s"/></text>`
 }).join(''):'';
 const parts=g.tiles.map((v,k)=>{
  const a=g.units.find(x=>x.size&&x.pos===k),chosen=k===target,on=ok.includes(k);
  const mov=animate&&a&&g.fx?.find(row=>row[1]===k&&!row[2]);
  const label=G.terrain[v],x=k%g.n*80,y=Math.floor(k/g.n)*80;
  return `<g data-act="tile:${k}" ${targets&&on?'data-target61="yes"':''} transform="translate(${x},${y})" role="button" aria-label="${label} ${a?esc(a.call)+' '+a.type+' '+a.size+'명':''}" tabindex="0">
   ${art.tile(v,k)}
   ${g.point56===k||w.op55&&(w.op55.point===k||a&&a.id===w.op55.actor)?'<path d="M4 27V4H27M53 76H76V53" stroke="#ffed88" stroke-width="6" fill="none"/>':''}
   ${a?`<g class="army51 ${animate?(a.confused?'confused51':a.guard?'shield51':'fx'+G.acts.indexOf(a.order)):''}">${mov?`<animateTransform attributeName="transform" type="translate" from="${coord(mov[0])[0]-x-40} ${coord(mov[0])[1]-y-32}" to="0 0" dur=".24s"/>`:''}${art.unit(a)}${a.det7?G.L.flag(a.det7):''}</g>`:''}
   ${on||u.pos===k?`<rect x="4" y="4" width="72" height="72" rx="8" fill="${on?'#ffe32648':'none'}" stroke="${chosen?'#fff':on?'#ffa300':'#713e1a'}" stroke-width="${chosen?7:on?6:3}" stroke-dasharray="${on||chosen?'none':'4 3'}"/>`:''}</g>`
 }).join('');
 return `<svg class="board5" viewBox="0 0 ${g.n*80} ${g.n*80}" role="group" aria-label="전술 지도">${art.base}${parts}<g pointer-events="none">${fx}${animate?G.L.vfx(s,settings,coord):''}</g></svg>`;
}

function totals(s){
 const w=s.war,u=w.grid.units[w.grid.control];
 return `<div class="battle-count"><b>${F[w.sideId].name} ${w.friendly}/${w.first}</b><b>${F[w.enemy].name} ${w.hostile}/${w.second}</b></div><p>${G.forms53[u.form||0]} · ${w.grid.detail?'직속 '+s.unit.size+'명 ⊂ '+esc(u.call)+' 본대':u.player?'직속':esc(u.call)} ${u.det7?esc(u.det7.name)+' · '+G.L.grades[u.det7.grade]+' '+(G.L.type(u)?.name||u.type):u.type} ${u.size} · 사기 ${u.morale} · 군량 ${u.food} · 피로 ${u.fatigue} · ${w.id==='h_fleet'?'수상 진영':'성벽 '+w.grid.wall}</p>`
}
function reportBlock(z){
 const list=a=>a?.map(esc).join(' · ')||'없음';
 return `<div class="box"><h3>${esc(z.name)} · ${z.grade55==='무승부'?'무승부':z.won?'승전':'패전'} · ${esc(z.grade55||'')} / ${esc(z.reason)}</h3>
 ${z.hero60?.log?.length?`<details><summary>영웅 활약 · 공적 +${z.hero60.merit} / 명성 +${Math.floor(z.hero60.merit/4)}</summary>${z.hero60.log.map(x=>'<p>'+esc(x)+'</p>').join('')}</details>`:''}
 ${z.service?`<p>개인 · ${esc(z.service)}<br>작전 · ${esc(z.goal55)}<br>${list(z.commanders)}<br>명성 ${z.fame55} · 신임 ${z.favor55} · ${esc(z.special55||'특별 승진 없음')}<br>${esc(z.history55||'')}</p>`:''}
 <p>${esc(z.site)} · ${esc(z.city)} · ${z.time}순 / ${z.round}턴<br>
 아군 ${z.first} → ${z.rem} (손실 ${z.first-z.rem})<br>적군 ${z.second} → ${z.foe} (손실 ${z.second-z.foe})<br>
 직속 ${z.player} → ${z.left} · 피해를 준 적군 ${z.damage}명<br>
 임무 ${esc(z.task)} · 공적 +${z.merit} · 일기토 ${esc(z.duel)}<br>
 전사 ${list(z.dead)} · 부상 ${list(z.injured)} · 생포 ${list(z.captured)} · 구원 ${list(z.rescue)}<br>
 ${(z.delta||[]).map(d=>G.labels[d.key]+' '+(d.n>=0?'+':'')+d.n).join(' · ')}<br>
 ${Object.entries(z.exp||{}).map(([k,n])=>G.labels[k]+' 경험 +'+n).join(' · ')}<br>
 전리품 ${list(z.reward)} · ${z.promote?'승진 요건 충족':'승진 요건 확인 필요'}</p></div>`;
}
G.reportBlock=reportBlock;
G.afterFight=s=>{
 const w=s.war;
 return `<h3 class="${w.reason==='자진 퇴각'&&!G.low&&!G.noFx53?'retreat53':''}">${esc(w.grade55||'')} · ${esc(w.reason)} · 적 피해 ${w.damage}명</h3><p>${w.win?'승리한 장수들을 치하할 때다.':'남은 병사를 추스르자. 정산 후 부상·생포·소속 변경 위험이 있다.'}</p><div class="grid2">${btn('run:war:0','노획물 정리')+btn('run:war:1','부상병 구호')}</div>
 ${w.id==='h_lu'&&!w.win&&s.fid==='lu'&&!s.captive?btn('run:war:2','여포와 탈출 · 건강 −7','primary'):''}`
};
G.boardUI=({settings,sync,dialog,get,save,outcome,back,select,ready})=>{
 let seen,seenTurn;
 let aim=null,i=null,pos=null,note='',timer=0,stamp=0,cam,pan,group=0,epoch=0;
 const halt=()=>{epoch++;clearTimeout(timer)};
 window.addEventListener('pagehide',halt);
 window.addEventListener('beforeunload',halt);
 window.navigation?.addEventListener('navigate',halt);
 function resumeBoard(){
  const s=get();if(!document.hidden&&s?.war?.auto&&s.war.stage===4&&document.querySelector('dialog[open] .board5'))board();
 }
 window.addEventListener('pageshow',resumeBoard);
 document.addEventListener('visibilitychange',()=>document.hidden?halt():resumeBoard());
 const pause={low:'직속대 급감',lord:'아군 지휘관 위기',wound:'플레이어 부상',capture:'적장 생포',story:'역사 분기',duel:'일기토 요청',withdraw:'철수 권고'};
 const $=k=>document.getElementById(k);
 function board(){
  halt();
  const s=get(),w=s.war,g=w.grid,pref=s.realm.auto;
  const fresh=seen!==g||seenTurn!==w.round;seen=g;seenTurn=stamp=w.round;
  const log=esc(note||w.pause||w.log[0]||(g.detail?esc(g.detail.chief)+' 휘하 · '+(w.defending?'성문 지원 또는 상관 호위':'정찰 또는 적 분대 격퇴')+' 권고':'행동을 고른 뒤 금빛 칸을 누르세요.'));
  const groups=g.detail?[['전투 임무',1,2,3],['지원 임무',5,9,8,7],['특수 행동',0,6,4,10]]:[['이동',0],['공격',1,2,4],['전술',3,5,6,7],['지원',8,9],['특수',10]];
  const actions=G.fieldActions(w);
  const tabs=groups.map(([t],j)=>btn('group52:'+j,t,j===group?'selected52':'')).join('');
  const move=j=>{
   const valid=G.choice51(s,j).length;
   const why=w.auto?'자동 지휘 중':valid?'':g.detail&&j<3?'두 칸 안에 적 없음':G.disabled[j];
   return `<button class="order5 ${i===j?'marked':''}" data-act="move5:${j}" ${why?'disabled':''} title="${why||actions[j]}">${actions[j]}${why&&!w.auto?'<small>'+why+'</small>':''}</button>`
  };
  const moves=groups[group].slice(1).map(move).join('')+(group===groups.length-1&&!w.auto&&G.H.options(s).length?btn('h60:field','영웅 기술','primary'):'');
  const choices=aim==null?null:G.L.options(s,aim);
  const targets=choices?.map(x=>G.L.pos(g,x)),selected=choices?.find(x=>G.L.pos(g,x)===pos);
  const skill=G.H.skills[aim];
  const hint=choices?esc(skill.name+' · '+(selected?selected.name+' '+selected.rate+'% · '+skill.desc:'금색 칸을 누르세요')):i===6&&!g.detail?select('form53',G.forms53.map((n,j)=>[j,n+' · '+G.formTips[j]]),g.units[g.control].form??0):i==null?log:pos==null?G.fieldActions(w)[i]+' · 금빛 칸을 선택하세요.':G.preview(s,i,pos);
  const buttons=choices?btn('cancel5','취소')+(selected?btn('heroCast:'+aim+':'+(selected.code??selected.v)+':'+stamp,selected.rate+'% 실행','primary grow'):''):i==null?btn('pref5',pref.style+' ×'+pref.speed)+btn('auto5',w.auto?'일시정지':'자동 지휘','primary')+btn('skip5','즉시 결과'):btn('cancel5','취소')+(pos!=null?btn('ok5',G.fieldActions(w)[i]+' 실행','primary grow'):'');
  const overall=totals(s),br=overall.indexOf('<p>');
  dialog((w.op55?.label||w.name)+' · '+(w.wave?'결전':'교전')+' '+(w.round+1)+'/'+g.limit+'턴',`<div class="battlefield">
   <section class="tactical52">${overall.slice(0,br)}<div class="fieldmap">${drawBoard(s,i,pos,settings,fresh,targets)}</div>
   <div class="lens52">${btn('scale52:fit','전체')+btn('scale52:out','−')}<span id="percent52"></span>${btn('scale52:in','＋')+btn('scale52:me','내 부대')+btn('grid53',settings.grid53?'격자 끄기':'격자')}</div></section>
   <section class="control5">
   ${overall.slice(br)}<div class="aim5">${w.weather} · ${w.id==='h_yiling'&&!w.defending&&w.round<3?'3턴 산불 · 산개진 또는 고지 방어':w.round<3&&g.effect?esc(g.effect)+' · 3턴까지 중앙 다리나 남쪽 길 사수':esc(w.objective)}</div>
   ${choices?'<div class="target61">'+choices.filter(x=>x.point==null).map(x=>btn('tile:'+G.L.pos(g,x),esc(x.name),x===selected?'primary':'')).join('')+'</div>':'<div class="groups52">'+tabs+move(11)+'</div><div class="orders5">'+moves+'</div>'}
   <div class="hint5${choices?' preview61':''}">${hint}</div><div class="row">${(choices?'':btn('brief5','상세'))+buttons}</div></section></div>`,null);
  pan=G.camera(document.querySelector('.fieldmap'),cam,1);
  if(w.auto&&!document.hidden){
   const id=epoch,round=w.round;
   timer=setTimeout(()=>{
    if(epoch!==id||s!==get()||s.war!==w||!w.auto||document.hidden||!document.querySelector('dialog[open] .board5')||w.round!==round)return;
    if(!ready()){board();return}
    execute('auto');
   },Math.max(410,1450/pref.speed));
  }
 }
 function reset(){aim=null;i=null;pos=null;note=''}
 G.openBoard=()=>{cam={x:.5,y:.5,z:1};group=0;reset();board()};
 function execute(arg){
  const s=get(),w=s.war;
  if(!ready()||!w||w.stage!==4||stamp!==w.round)return;
  reset();
  const log=G.command(s,'tactic',arg);outcome(log,'전투');
  if(!log.error&&!s.battle&&!s.end&&s.war===w){
   if(w.stage===4)board();
   else{G.sound(settings,w.win?'win':'loss');dialog(w.name+' · 전투 종료',totals(s)+G.afterFight(s))}
  }
 }
 return raw=>{
  const [op,n]=raw.split(':'),s=get(),w=s?.war,g=w?.grid;if(!w||w.stage!==4||!g)return false;
  const pref=s.realm.auto;
  if(op==='heroAim'){
   if(!w.auto&&+raw.split(':')[2]===w.round&&G.H.manual(+n)&&G.H.options(s,true).some(x=>x.i===+n)){
    reset();aim=+n;board()
   }
   return true
  }
  if(op==='tile'&&aim!=null){
   if(stamp===w.round&&G.L.options(s,aim).some(x=>G.L.pos(g,x)===+n)){pos=+n;board()}
   else if(pos!=null){pos=null;board()}
   return true
  }
  if(op==='heroCast'){
   const [,a,t,stamp60]=raw.split(':');
   if(!w.auto&&+stamp60===w.round&&(!G.H.manual(+a)||aim===+a&&G.L.options(s,+a).some(x=>(x.code??x.v)===+t&&G.L.pos(g,x)===pos)))execute([60,a,stamp60,t].join('|'));return true
  }
  if(op==='grid53'){settings.grid53=!settings.grid53;sync();board();return true}
  if(op==='scale52'){
   const steps=[1,1.25,1.5,2],p=g.units[0].pos;
   if(n==='me')pan(Math.max(cam.z,1.5),(p%g.n+.5)/g.n,(Math.floor(p/g.n)+.5)/g.n);
   else if(n==='fit')pan(1,.5,.5);
   else pan(n==='in'?steps.find(k=>k>cam.z+.001)||2:steps.reverse().find(k=>k<cam.z-.001)||1);
   return true;
  }
  if(op==='group52'){reset();group=+n;board();return true}
  if(op==='close'&&w.auto){w.auto=false;halt();save();return false}
  if(!['move5','tile','cancel5','ok5','brief5','auto5','pref5','set5','skip5','instant5','command5'].includes(op))return false;
  if(op==='ok5'){if(i!=null&&pos!=null)execute([i,pos,stamp].join('|')+($('form53')?'|'+$('form53').value:''));return true}
  if(op==='instant5'){execute('instant');return true}
  halt();const wasAuto=w.auto;w.auto=op==='auto5'&&!w.auto;
  if(wasAuto&&!w.auto)save();
  if(op!=='tile')reset();
  if(op==='auto5'){w.pause='';save()}
  if(op==='move5'){
   const cells=G.choice51(s,+n);if(cells.length){i=+n;if(cells.length===1)pos=cells[0]}
  }
  if(op==='tile'){
   const a=g.units.find(u=>u.size&&u.pos===+n);
   if(i==null&&a){
    const self=a.player&&!g.detail,p=a.leader&&G.alive(s,a.leader)?G.person(s,a.leader):null;
    const stats=self?s.stats:p;
    dialog(esc(a.call)+' · '+esc(a.role53||a.type),`<div class="unit53">${G.sd(self?'검객':p?.name||'병사','',s)}<div>${F[a.fid]?.name||'의용군'} · ${self?G.rankName(s):p?esc(p.post):'부대장'}<br>
    ${stats?['str','int','cmd','pol','cha'].map(x=>G.labels[x]+' '+(stats[x]??'—')).join(' · '):'별동대'}<br>${esc(self?s.traits.join(' · '):p?.signature||p?.trait||a.type)}</div></div>
    <h3>${a.type} · ${a.size} / ${a.max}명</h3><p>사기 ${a.morale} · 군량 ${a.food} · 훈련 ${a.drill} · 피로 ${a.fatigue}<br>명령 ${esc(a.order)} · ${a.confused?'혼란':a.guard?'방어 중':'정상'}<br>${G.terrain[g.tiles[n]]} · ${G.arm53[G.branch53(a)]}${a.ram53?' · 공성구로 성벽 피해 증가':''}</p>
    <p>${G.forms53[a.form||0]} · ${G.formTips[a.form||0]}</p>`,btn('cancel5','전장 복귀'),'cancel5');return true
   }
   if(i==null)note=a?esc(a.call)+' '+a.type+' · '+a.order+' · 사기 '+a.morale+' / 군량 '+a.food:G.terrain[g.tiles[n]];
   else if(G.choice51(s,i).includes(+n))pos=+n;
  }
  if(op==='command5'&&s.rank>=5&&g.units[+n]?.size&&!g.units[+n].side){g.control=+n;save()}
  if(op==='set5'){
   pref.style=$('style5').value;pref.speed=+$('speed5').value;
   for(const k in pause)pref[k]=$('pause5'+k).checked;save();
  }
  if(op==='pref5'){
   save();
   dialog('자동 지휘 설정',select('style5',['공격','균형','방어','생존'].map(t=>[t,t+' 우선']),pref.style)+select('speed5',[1,2,4].map(v=>[v,v+'배속']),pref.speed)+'<h3>일시정지 조건</h3>'+Object.entries(pause).map(([k,t])=>`<label class="box stopopt"><input id="pause5${k}" type="checkbox" ${pref[k]?'checked':''}> ${t}</label>`).join(''),btn('set5','저장하고 복귀','primary'),'cancel5');return true
  }
  if(op==='skip5'){save();dialog('즉시 결과','현재 지휘 성향으로 마지막 턴까지 진행합니다. 병력 손실과 부상, 생포, 도시 함락 위험이 있습니다.',btn('cancel5','취소')+btn('instant5','끝까지 진행','primary'),'cancel5');return true}
  if(op==='brief5'){
   save();
   dialog(w.site+' · '+w.terrain,`<p>${w.defending?'수비':'공격'} · ${F[w.attack].name} → ${F[w.defense].name}<br>아군 총대장 ${w.general||'지휘관'} · 적장 ${w.officer||'지휘관'}<br>${w.vanguard?'선봉':'엄호'} · ${esc(w.objective)}<br>초록은 아군, 붉은색은 적군입니다. 4턴마다 1순, 결전 종료 시 1순이 흐릅니다. 중앙 교량과 남쪽 성문을 지키거나 정찰에 성공하면 특수 지형에 대응합니다.</p>
    ${g.detail?`<p>본대 ${g.units[0].size}명 ⊃ 백인대 ${g.company.size}명 ⊃ 직속 ${s.unit.size}명 · 임무 성공 ${g.detail.wins}회</p>`:''}${g.units.map(u=>`<div class="box">${u.side?'적군':'아군'} · ${esc(u.call)} · ${u.type} ${u.size}/${u.max}<br>사기 ${u.morale} · 군량 ${u.food} · 훈련 ${u.drill} · 피로 ${u.fatigue} · ${u.confused?'혼란':u.guard?'방어':u.order}${s.rank>=5&&!u.side&&u.size?btn('command5:'+u.id,'직접 지휘'):''}</div>`).join('')}
    <h3>제한된 행동</h3>${G.fieldActions(w).map((t,k)=>G.choice51(s,k).length?'':'<p>'+t+' · '+G.disabled[k]+'</p>').join('')}<h3>전투 기록</h3>${w.log.map(x=>'<p>'+esc(x)+'</p>').join('')}`,btn('cancel5','전장 복귀'),'cancel5');return true
  }
  board();return true;
 };
};
})();
