(()=>{
const G=SG;
G.prep=s=>'<div class="grid2">'+G.strategies[1].map((x,i)=>{
 const n=s.nations[s.fid],why=i===0?s.unit.food===100?'군량 최대':!n?.cash||!n.grain?'비축 부족':'':i===1&&s.unit.morale===100?'사기 최대':'';
 return why?'<button class="btn" disabled>'+x+' · '+why+'</button>':G.btn('run:war:'+i,x+' · 1순',i>=2?'primary':'')
}).join('')+'</div>';
})();
(()=>{
const G=SG,{btn,escape:esc,factions:F}=G;
const b=(a,t)=>btn(a,t,'grow');
G.cityUI=({get,dialog,back})=>raw=>{
 const s=get();if(!s||s.end)return false;
 const q=s.realm,o=q.order,t=G.ticks(s),a=s.land[s.city],n=s.nations[s.fid];
 const entries=q.feed.map(v=>'<p class="item55">'+(/함락|멸망|진군|긴급|전투/.test(v)?'<b>전황</b> ':'')+esc(v)+'</p>').join('');
 const card=(action,label,style='')=>btn('run:court:'+action,label,style);
 switch(raw){
 case 'hall':{
  const history=o?.story&&G.byId[o.story],col=q.columns.find(v=>v.uid===o?.column);
  const page=o?`<div class="box" id="royal">${G.agenda53(s)}<h3>${esc(o.issuer)}의 군령 · ${G.orderName61(o)}</h3>
  <p>${esc(o.city)} · ${esc(o.text)}<br>${o.stage?'완수까지 '+(o.due-t):'응답까지 '+(o.startDue-t)}순 · 공적 ${o.reward}${o.column?' 이상 가능 · 부상 위험':' · 실패 시 스트레스 +4'}</p>
  ${col?'<p>'+F[col.fid].name+' '+esc(col.from)+' → '+esc(col.to)+' · '+col.size+'명 '+esc(col.mode)+' · '+Math.max(0,col.eta-t)+'순 뒤 '+(col.mode==='진군'?'도착':'결전')+'</p>':''}
  ${history?'<b>'+history.tag+'</b>':''}
  <div class="grid2">${o.stage?(o.column?card('work','병력 집결 · 1순','primary'):s.city!==o.city||s.trip?btn('map:'+o.city,s.trip?'이동 계속':'임무 지역으로 이동','primary'):card('work','임무 집행 · 1순','primary')):card('yes','명령 수락 · 즉시','primary')}
  ${!o.supply&&s.grant51!==s.turn&&n?.cash>=12?card('aid','군비 지원 +12 · 즉시'):''}${!o.alt?card('alt','대안 건의 · 즉시'):''}
  ${!o.delay?card('delay','기한 연장 요청 · 2순 연기'):''}${card('no','거부 · 신임 하락 / 1순')}</div><small>불이행 ${q.failures}/3 · 세 번 누적되면 강등 또는 파면</small></div>`:'<p>'+(s.war?'전역에 합류했습니다.':n?((q.rest53>t?'자유 활동 '+(q.rest53-t)*10+'일 남음 · 긴급 소집 제외':'새 군령 대기 중')+card('request','새 군령 자원 신청 · 즉시')):'세력에서 주군을 선택하면 군령을 받습니다.')+'</p>';
  dialog(s.city+' 정청',b('x93:in','안건함 · 인생 기록')+b('n92:home',G.Crown.is(s)?'군주 정청':'독립 준비 · 건국')+b('p9:office','지방 관직 · 태수와 도독')+page+'<div class="grid2">'+b('quests','진행 임무 · 의뢰')+b('person','관직과 승진')+b('chron','천하 동향')+b('army','출정 보고')+'</div><p>공적 '+s.stats.merit+' · 주군 신임 '+s.favor+' · 명령 완수 '+q.ordersWon+'건</p>');break}
 case 'chron':
  dialog('천하 소식',`<div class="grid2">${btn('map','천하 지도')+btn('bulletin','역사 소식')}</div><h3>이동과 전쟁</h3>${q.columns.map(c=>btn('map:'+c.to,F[c.fid].name+' · '+c.to+' '+esc(c.mode))).join('')||'주변 봉화가 잠잠하다.'}
  <h3>최근 전황</h3>${entries||'아직 전해진 소식이 없습니다.'}<h3>역사 기록</h3>${Object.entries(q.history).filter(([,h])=>h.status!=='시작 이전').map(([k,h])=>'<p>'+Math.floor((h.at-1)/12)+'년 · '+(G.byId[k]?.tag||G.battleNames54[k]||'여포 열전')+' · '+esc(h.status)+'</p>').join('')||'기록 없음'}
  <h3>연초 영토 순위</h3>${q.yearbook.map(j=>'<p>'+j.year+'년 · '+j.powers.slice(0,3).map(([id,x])=>F[id].name+' '+x+'성').join(' / ')+'</p>').join('')}`);break;
 case 'inn':
  dialog(s.city+' 주막','<p>'+esc(q.feed[0]||'아직 새 소문이 없습니다.')+'</p>'+btn('search','인재 탐색 · 1순','primary')+btn('social','장수와 교류')+btn('chron','전란과 소식')+'<h3>재야의 손님</h3>'+G.names.filter(k=>G.alive(s,k)&&G.place(s,k)===s.city&&!G.house(s,k)&&!G.busy(s,k)).map(k=>btn('npc:'+k,k)).join(''));break;
 case 'tent5':
  dialog(s.city+' 군영',`<p>${G.rankName(s)} · ${s.rank<2?'상관의 명령을 수행합니다':s.rank<5?'직속 부대 독립 지휘':'연합 부대 지휘'}<br>주둔 ${a.garrison}명 · 군량 ${a.rice}석 · 군비 ${s.budget}냥</p><div class="grid2">${btn('v7:camp','정예 군단','primary')+btn('v7:cup','천하 대회')+btn('army',s.war?'작전 계속':G.sortie61(s)?'자원 작전 · 참전':'전쟁 참전','primary')+btn('unit','부대 편성·훈련')+btn('hall','군주 명령')+btn('reports','전공 기록')}</div>`);break;
 case 'home5':
  dialog(s.city+' 자택','<div class="grid2">'+btn('health','휴식·치료')+btn('gear','장비와 소지품')+btn('skills','기술 수첩')+btn('goals','인생 목표')+'</div><p>획득 칭호 · '+(q.titles.map(esc).join(' / ')||'아직 없음')+'</p>');break;
 case 'reports':dialog('전공 기록',q.reports.map(z=>G.reportBlock(z)).join('')||'참전 뒤 보고서가 남습니다.');break;
 default:return false;
 }
 return true;
};
})();
