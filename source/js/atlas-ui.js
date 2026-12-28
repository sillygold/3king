(()=>{
const G=SG,{btn,cities:C,towns,edges}=G;
G.atlasPanel=({get,dialog,select,back})=>{
 const person=n=>n&&G.people[n]?btn('npc53:'+n,n):'공석';
 const scouted=(s,n)=>G.side(s,n)==='아군'||n===s.city||s.realm.recon53===n&&s.realm.intel>G.ticks(s);
 const modes=['영토','군주','장수','군사','임무'];
 let mode='영토';
 let zoom=1,army=false,alt=false,dest,cam,pan;
 const $=k=>document.getElementById(k);
 function draw(s,n,center=true,details=false){
  dest=n;const q=s.trip?{path:[s.city,...s.trip.path]}:G.route(s,n,army,alt),land=s.land[n],f=G.Crown.meta(s,land.owner);
  const members=G.names.filter(a=>G.alive(s,a)&&G.place(s,a)===n);
  if(!cam)cam={x:.5,y:.5,z:Math.max(1,Math.min(2.25,880/innerWidth))};
  const path=names=>names.map(x=>C[x].x+','+C[x].y).join(' ');
  const marks={};
  const mark=(k,v)=>{if(C[k]&&v)marks[k]=marks[k]?marks[k]+' 외':v};
  if(mode==='장수')s.favorites.filter(a=>G.alive(s,a)).forEach(a=>mark(G.place(s,a),'★ '+a));
  if(mode==='군주')for(const id of new Set(towns.map(x=>s.land[x].owner)))if(id)mark(G.home(s,id),G.ruler(s,G.factions[id])||'권한 대행');
  if(mode==='임무')[s.contract,s.quest,s.realm.order].forEach(o=>{if(o)mark(o.city,'목표')});
  if(mode==='군사')for(const a of s.realm.columns)mark(a.to,a.mode);
  if(G.Crown.is(s)&&mode==='영토')for(const k of towns){
   const c=s.crown92,h=s.land[k].owner,v=c.deals[h];
   if(k===c.capital)mark(k,'★ 수도');
   else if(v?.ally||v?.war)mark(k,v.ally?'동맹':'적대')
  }
  if(s.gov91?.post){
   for(const a of s.gov91.transit)mark(a.to,a.force?'군단 이동':'지원 중');
   for(const t of G.Prov.domain(s)){
    if(G.Prov.danger(s,t).length)mark(t,'방어 요청');
    else if(mode==='영토'&&t!==s.crown92?.capital)mark(t,s.crown92?.region?.includes(t)?'도독':s.gov91.post.level<3?'담당':'관할');
    else if(mode==='군사'&&s.gov91.forces.some(a=>a.city===t&&!a.trip&&!a.column))mark(t,'군단 주둔')
   }
  }
  const relief=towns.map((k,i)=>{const c=C[k];return /산지|관문/.test(c.terrain)?`<path transform="translate(${c.x-37},${c.y-29})" d="M-20 22L-9 7L-5 13L4 -4L16 15L25 6L35 21M-3 11L3 5L7 10" stroke="#534b32" fill="#6d7646" opacity=".36"/>`:''}).join('');
  const svg=`<svg viewBox="0 0 1040 930" width="${1040*zoom}" height="${930*zoom}" xmlns="http://www.w3.org/2000/svg">
  <path d="M0 0H1040V130L982 161L831 201L920 242L841 287L884 400L990 530L1010 648L949 740L765 865L508 870L438 930H0Z" fill="#e1e8b5"/>
  <g fill="none" stroke="#55b6ce" stroke-width="8" opacity=".6" stroke-linecap="round"><path d="M24 306Q138 315 184 202T412 166Q407 322 485 321T674 276L798 215"/><path d="M112 655Q243 610 293 608T418 560Q435 589 511 588L638 561Q695 592 761 531T959 506"/><path d="M264 401Q433 462 540 531L614 560" stroke-width="4"/></g>
  ${towns.map(k=>`<circle cx="${C[k].x}" cy="${C[k].y}" r="37" opacity=".2" fill="${G.Crown.meta(s,s.land[k].owner)?.color||'#988'}"/>`).join('')}
  ${relief}<g fill="none" stroke="#84644099" stroke-width="1.7" stroke-dasharray="6 3">${edges.map(a=>`<polyline points="${path(a)}"/>`).join('')}</g>
  <polyline points="${path(q?.path||[s.city])}" fill="none" stroke="#a32518" stroke-width="6" stroke-linejoin="round"/>
  ${towns.map(k=>{const c=C[k],h=s.land[k],you=k===s.city,war=G.atWar(s,k);return `<g data-city="${k}" transform="translate(${c.x} ${c.y})">
  ${you||n===k?`<circle r="20" stroke="${you?'#bc2615':'#3c3525'}" stroke-width="4" fill="#fff6ad"/>`:''}
  <text class="garrison52" y="5" x="32" style="font-size:11px">${scouted(s,k)?h.garrison:'?'}</text>
  ${G.mapHouse(G.Crown.meta(s,h.owner)?.color||'#8c7f62',h.pop)}
  <text y="${['장안성동','합비','태산','허도북영','역경'].includes(k)?32:-15}" fill="${war?'#991f0d':'#301c10'}">${war?'戰 ':you?'◆ ':''}${k}</text></g>`}).join('')}
  ${Object.entries(marks).map(([k,v])=>`<g data-city="${k}" transform="translate(${C[k].x} ${C[k].y+15})"><rect x="-34" y="-5" width="68" height="20" rx="8" fill="#086657"/><text y="10" style="fill:white;stroke:none;font-size:14px">${v}</text></g>`).join('')}
  ${s.realm.columns.map(a=>{
    const start=C[a.from],end=C[a.to],color=G.ally(s,a.fid)?'#196747':'#b73f28',p=a.mode==='포위'?.72:.48;
    return `<g data-column="${a.uid}"><path d="M${start.x} ${start.y}L${end.x} ${end.y}" stroke="${color}" stroke-dasharray="5 3" stroke-width="4"/><g transform="translate(${start.x*(1-p)+end.x*p} ${start.y*(1-p)+end.y*p})"><circle r="15" fill="${color}" stroke="#fff5cd" stroke-width="2"/><text y="5" style="font-size:14px;fill:white;stroke:none">${a.mode==='포위'?'圍':'軍'}</text></g></g>`
  }).join('')}
  <text x="910" y="775" fill="#3e6771" style="font-size:32px">東 海</text><text x="114" y="70" fill="#9b4436" style="font-size:28px">天 下 圖</text></svg>`;
  const button=(x,y)=>btn('run:walk:'+x,y,'primary');
  const task=(s.contract||s.quest)?.city===n?s.contract||s.quest:s.realm.order?.city===n?s.realm.order:null;
  const event=G.byId[s.card];
  const limit=G.site52(s.card)===n?3*(event.date*12+event.at+event.window-G.time(s))-s.phase:null;
  const deadline=G.depart52(s,n)?'<p class="note">현장까지 '+(q?.time||0)+'순 · 사건 마감까지 '+limit+'순'+(q?.time>=limit?' · 도착 전 마감':'')+'</p>':task?'<p class="note">임무 기한 · '+(task.due-G.ticks(s))+'순 남음'+(q?.time>=task.due-G.ticks(s)?' · 기한 부족':'')+'</p>':'';
  const destination=towns.slice().sort((a,b)=>a.localeCompare(b,'ko'));
  const known=scouted(s,n);const info=`<div class="info52"><p>${f?btn('atlasClan:'+land.owner,f.name):'자치 마을'} · 군주 ${f?f.id===G.Crown.id?G.escape(G.Kin.name(s,s.crown92.ruler)):person(G.ruler(s,f)):'없음'} · 태수 ${G.Prov.domain(s).includes(n)?G.escape(G.Prov.governor(s,n)||"공석")+btn("p9:home:"+n,"도시 운영"):person(land.governor)}<br>${G.atWar(s,n)?'교전 중':'평시'} · ${C[n].region} · ${C[n].terrain} · 주둔 ${known?land.garrison.toLocaleString()+'명':'미확인'}<br>위험 ${G.roadRisk(s,n)}% · 비단 ${G.price({...s,city:n,location:C[n].region},'비단')}냥</p>
   <p>인구 ${land.pop.toLocaleString()} · ${known?`예비 ${land.levy}<br>자금 ${land.money} · 군량 ${land.rice} · 성벽 ${land.wall}`:'군사·금고 정보 미확인'}<br>농업 ${land.farm} · 상업 ${land.shop} · 치안 ${land.order} · 민심 ${land.heart}</p>
   ${s.realm.columns.filter(a=>a.from===n||a.to===n).map(a=>btn('column:'+a.uid,G.factions[a.fid].name+' → '+a.to+' · '+a.mode)).join('')}
   <p>상세 경로 · ${q?.path?.join(' → ')||'없음'}</p><p>연결 거점 · ${C[n].links.map(x=>btn('map:'+x,x)).join('')}</p><h3>이곳의 인물 ${members.length}명</h3>${members.map(person).join('')||'현재 활동 인물 없음'}</div>`;
  const road=s.trip?`<b>${G.escape(s.roadEvent||'여행 중')} · ${s.trip.path[0]||s.city} 방면</b><div>${s.roadEvent?s.trip.detour56?button('wait','우회 마무리 · 10일'):button('risk',s.roadEvent==='상단의 부탁'?'부탁 수락 · 10일':'살핀다 · 부상 가능')+button('wait','우회 · 2순'):button('next','이동 계속')+btn('run:walk:cancel','여정 중단')}</div>`:n===s.city?'<div>'+btn('run:explore','거점 탐험 · 1순','primary')+btn('shop','시장')+'</div>':`${q?`<b>${q.time}순 · 여비 ${q.gold}냥 · 군량 ${q.food} · 위험 ${q.danger}%</b>`:'경로 없음'}<div>
  ${s.unit.size?btn('army41',army?'부대 동행 중':'개인 이동'):''}${btn('alt41',alt?'최단 경로':'우회 경로')+(!q?'':s.war?'전역 중 이동 제한':G.required(s)&&!G.depart52(s,n)?'긴급 사건 해결 필요':button(n+'|'+(army?'army':'solo')+'|'+(alt?'alt':'fast'),'이동 시작 · '+q.path[1]))}</div>`;
  dialog('천하 지도 · '+s.city,`<div class="atlas41"><section>
  <div class="route52"><input id="search52" aria-label="목적지 검색" placeholder="검색" list="cities52"><datalist id="cities52">${destination.map(t=>'<option>'+t+'</option>').join('')}</datalist>
   ${select('destination',destination.map(x=>[x,x]),n)}${btn('zoom:here','내 위치')+btn('zoom:fit','전체')+btn('zoom:out','−')+btn('zoom:in','＋')}</div>
  <div id="roads">${svg}</div></section>
  <div class="city41"><div class="town52"><h3><i class="owner" style="background:${f?.color||'#8c7f62'}"></i>${n} · ${G.side(s,n)} ${G.atWar(s,n)?'交戰':''}</h3>${select('mode53',modes.map(v=>[v,v]),mode)}${btn('info52',details?'접기':'도시 상세')}</div>
  <div class="extra52" ${details?'':'hidden'}>${info}</div>
  <div class="journey52">${deadline}${road}</div></div></div>`,null);
  $('mode53').onchange=e=>{mode=e.target.value;draw(s,n,false)};const roads=$('roads');$('destination').onchange=e=>{alt=false;draw(s,e.target.value)};
  $('search52').oninput=e=>{
   const k=e.target.value.trim(),sel=$('destination');
   sel.innerHTML=destination.filter(t=>t.includes(k)).map(t=>'<option>'+t+'</option>').join('');
  };
  $('search52').onchange=e=>{if(destination.includes(e.target.value.trim())){alt=false;draw(s,e.target.value.trim())}};
  $('search52').onkeydown=e=>{if(e.key==='Enter'&&$('destination').value){alt=false;draw(s,$('destination').value)}};
  pan=G.camera(roads,cam,1040/930,5);
  if(center)pan(cam.z,C[n].x/1040,C[n].y/930);
  roads.onclick=e=>{
   const k=e.target.closest('[data-city]')?.dataset.city,id=e.target.closest('[data-column]')?.dataset.column;
   if(id)return armyInfo(s,id);if(k){alt=false;draw(s,k,false)}
  };
 }
 function armyInfo(s,id){
  const a=s.realm.columns.find(x=>x.uid===+id);if(!a)return;
  dialog(G.factions[a.fid].name+' · '+G.escape(a.mode),`<h3>${a.from} → ${a.to}</h3><p>지휘관 ${a.leader||'별동대장'} · ${G.ally(s,a.fid)||scouted(s,a.from)?`병력 ${a.size}명 · 군량 ${a.food}석`:'병력과 군량 미확인'}<br>${Math.max(0,a.eta-G.ticks(s))}순 뒤 ${a.mode==='포위'?'결전':'도착'}</p>`,btn('map:'+a.to,'전선 보기')+btn('backAtlas','지도'),'backAtlas');
 }
 return raw=>{
  const [a,k]=raw.split(':'),s=get();if(a==='backAtlas'&&s&&dest){
   draw(s,dest,false,true);
   document.querySelector('[data-act=info52]').textContent='접기';return true
  }
  if(a==='atlasClan'&&s&&G.factions[k]){
   const f=G.Crown.meta(s,k),ns=G.names.filter(x=>G.house(s,x)===k);
   dialog(f.name,`<p>군주 ${f.id===G.Crown.id?G.escape(G.Kin.name(s,s.crown92.ruler)):person(G.ruler(s,f))} · 본거지 ${G.home(s,k)}</p><h3>보유 도시</h3>${towns.filter(x=>s.land[x].owner===k).map(x=>btn('map:'+x,x)).join(' ')||'없음'}<h3>소속 장수 ${ns.length}명</h3>${ns.map(person).join(' ')}`,btn('backAtlas','지도'),'backAtlas');return true
  }
  if(a==='info52'){
   const box=document.querySelector('.extra52');box.hidden=!box.hidden;
   document.querySelector('[data-act=info52]').textContent=box.hidden?'도시 상세':'접기';return true;
  }
  if(a==='column'&&s){armyInfo(s,k);return true}if(!s||!['map','zoom','army41','alt41'].includes(a))return false;
  if(a==='map'){if(!$('roads')&&!G.Crown.is(s))cam=null;alt=false;army=false;dest=k||s.trip?.path.slice(-1)[0]||s.city}
  if(a==='army41')army=!army;
  if(a==='alt41')alt=!alt;
  if(a==='zoom'){
   if(k==='here')pan(Math.max(2,cam.z),C[s.city].x/1040,C[s.city].y/930);
   else if(k==='fit')pan(1,.5,.5);else pan(cam.z+(k==='in'?.4:-.4));
   return true;
  }
  draw(s,dest);return true;
 };
};
})();
