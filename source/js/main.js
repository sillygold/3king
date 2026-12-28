(()=>{
const G=SG, {icon,btn,escape:esc,circle,portrait,factions:F}=G,$=id=>document.getElementById(id);
const root=$('root'),modal=$('modal');
let storage;
try{storage=localStorage}catch{}
const vault=G.vault(storage,t=>$('warning').innerHTML=t?'기기 저장 실패 · 새로고침하면 진행을 잃을 수 있습니다. '+btn('retry','재시도')+btn('emergency','즉시 내보내기'):''),settings=vault.settings;
let reroll, s=null,slot=0,locked=0,drag=null,timer,mode='history',confirmFn,importSlot;
const sound=(key,delay)=>G.sound(settings,key,delay);
const pair=(l,v)=>`<div>${l}<b>${v}</b></div>`;
const select=(id,opts,selected)=>`<select id="${id}">${opts.map(([v,t])=>`<option value="${v}" ${String(v)===String(selected)?'selected':''}>${t}</option>`).join('')}</select>`;
const field=(title,content)=>`<label class="field">${title}${content}</label>`;
const paceMenu=(value,legacy=false)=>{
 const items=Object.entries(G.paces).filter(([k])=>k!=='normal'||legacy);
 items[0]=['hero','영웅 성장 · 추천'];
 return field('성장 방식',select('pace53',items,value||G.defaultPace))
};
const back=btn('close','닫기','dark');
function toast(html,ms=2150){
 clearTimeout(timer);$('toast').innerHTML=timeWords(html);
 timer=setTimeout(()=>$('toast').textContent='',ms);
}
function timeWords(html){
 return html.replace(/(\d+)순/g,(m,n)=>+n===0?'즉시':+n%3===0?'약 '+n/3+'개월':'약 '+10*n+'일')
}
function dialog(title,html,foot=back,action='close'){
 cancelDrag();toast('',0);
 G.unmountMap();modal.innerHTML=timeWords(`<div class="dialog-head"><h2 id="dialog-title">${title}</h2>${circleClose(action)}</div>
 <div class="dialog-body">${html}</div>${foot?`<div class="dialog-foot">${foot}</div>`:''}`);
 modal.classList.toggle('book54',!!modal.querySelector('.study54'));
 modal.classList.toggle('boardDialog',!!modal.querySelector('.battlefield'));
 modal.classList.toggle('mapDialog',!!modal.querySelector('.atlas41'));
 modal.classList.toggle('fieldDialog',!!modal.querySelector('.warbuttons'));
 if(!modal.open)modal.showModal();
 modal.querySelector('.dialog-body').scrollTop=0;
}
function circleClose(act){return act?`<button aria-label="닫기" data-act="${act}">${icon('close')}</button>`:''}
function ask(title,msg,fn,cancel='close',yes='확인'){
 confirmFn=fn;
 dialog(title,`<p>${msg}</p>`,btn(cancel,'취소')+btn('confirm',yes,'primary grow'),cancel);
}
let battleTimer;
function schedule(){
 clearTimeout(battleTimer);
 const b=s?.battle;if(!b?.auto)return;
 const round=b.round;
 battleTimer=setTimeout(()=>{
  if(s?.battle!==b||b.round!==round||!b.auto||modal.open)return;
  const pause=G.stopReason(s);
  if(pause){b.auto=false;b.pause=pause;vault.save(slot,s);render();return}
  fight(G.autoChoice(s),true);
 },Math.max(locked-performance.now()+20,1260/G.controlsFor(s).speed));
}
let shown52;
function render(){
 G.view=s;G.low=settings.low;G.noFx53=settings.noFX;document.body.classList.toggle("reduced51",!!settings.low);
 clearTimeout(battleTimer);
 G.unmountMap();modal.close();modal.replaceChildren();toast('',0);drag=null;
 document.body.classList.toggle('simple',settings.simple);
 if(s?.battle){root.className='battling';root.innerHTML=G.arena(s);schedule();return}
 const story=s?.showCard&&!s.end;
 shown52=story?G.token52(s,G.current(s)):null;
 root.className=s?story?'playing':'journey':'home';
 root.innerHTML=timeWords(s?story?G.playScreen(s):G.hub(s):G.titleScreen(settings.sound));
 if(s?.end)showEnd();
 else if(s)fit();
}
function fit(){
 const card=$('card');if(!card)return;
 const story=card.querySelector('.story');
 card.classList.remove('trim52','tight52');
 for(const cl of ['trim52','tight52']){
  if(story.scrollHeight>story.clientHeight+1||card.scrollHeight>card.clientHeight+1)card.classList.add(cl);
 }
}
G.fit=fit;window.addEventListener('resize',()=>requestAnimationFrame(fit));

function setup(){
 mode='history';
 const empty=[1,2,3].find(i=>!vault.load(i));
 dialog('새 인생 시작',`
 <div class="row"><div class="field">이름<div class="row"><input type="text" id="name" aria-label="이름" placeholder="무작위 이름" maxlength="12">${`<button class="btn" data-act="dice" aria-label="이름 무작위 생성">${icon('dice')}</button>`}</div></div>
 ${field('저장 위치',select('slot',[1,2,3].map(i=>[i,`슬롯 ${i} · ${vault.load(i)?'사용 중':'비어 있음'}`]),empty||1))}</div>
 <div class="tabs">${btn('history','역사 모드','active')+btn('fiction','가상 모드')}</div>
 <div id="modeHelp" class="note"></div>
 <div class="grid2">${field('시작 시대','<div id="eraWrap"></div>')}
 ${field('세력 선택',select('kind',[['full','완전 랜덤'],['all','시대별 랜덤'],['chaos','가상 난세 랜덤'],['main','주요 세력 랜덤'],['minor','소규모 세력 랜덤'],['direct','직접 세력 선택'],['free','무소속 시작']]))}</div>
 <div id="fWrap"></div>
 ${paceMenu(settings.pace)}<div class="grid2">${field('출신',select('origin',[['','무작위 출신'],...Object.keys(G.origins).map(o=>[o,o])]))}
 ${field('성장 경로',select('path',[['army','무관'],['civil','문관'],['strategist','책사']]))}</div>
 <p id="originInfo"></p>${btn("xiapi","특별 시나리오 · 198년 여포군, 하비 전야")}`,btn('start','난세로 들어가기','primary'));
 setMode(mode);originInfo();
}
function setMode(m){
 mode=m;
 if(m==='history'&&$('kind').value==='chaos')$('kind').value='full';
 for(const a of ['history','fiction'])modal.querySelector('[data-act="'+a+'"]').classList.toggle('active',m===a);
 $('modeHelp').textContent=m==='history'?'시대에 맞는 세력과 장수가 등장합니다. 선택으로 역사를 바꿀 수 있습니다.':'모든 시대의 영웅이 한자리에 모입니다. 동맹과 대립이 무작위로 바뀝니다.';
 const opts=Object.entries(G.eras).map(([y,t])=>[y,y+'년 · '+t]);
 if(m==='fiction')opts.unshift(['chaos','난세 · 시대 없음']);
 opts.push(['random','무작위 시대']);
 $('eraWrap').innerHTML=select('era',opts);
 factionOpts();
}
function factionOpts(){
 const kind=$('kind').value,y=$('era').value;
 $('era').disabled=['full','chaos'].includes(kind);
 if(kind==='full')$('era').value='random';
 if(kind==='chaos')$('era').value='chaos';
 if(kind==='chaos'&&mode!=='fiction'){setMode('fiction');return}
 if(kind==='full'&&mode==='fiction')$('kind').value='chaos';
 const free=kind==='free',direct=kind==='direct';
 const randomEra=y==='random'&&mode==='history'&&!['full','direct','free','chaos'].includes(kind);
 const pool=randomEra?G.list.filter(f=>Object.keys(G.eras).some(yr=>G.available(mode,+yr,kind).includes(f))):['full','chaos'].includes(kind)||y==='random'?G.available('fiction',184,kind):G.available(mode,Number(y),kind);
 const probability=f=>randomEra?Object.keys(G.eras).reduce((p,y)=>{
  const a=G.available(mode,+y,kind);return p+(a.includes(f)?100/a.length:0);
 },0)/Object.keys(G.eras).length:100/pool.length;
 const list=pool.map(f=>[f.id,f.name+' · '+f.region]);
 if(free)list.unshift(['','무작위 생업']);
 $('fWrap').innerHTML=free||direct?field(free?'생업':'소속 세력',select('fid',list))+'<p class="note" id="detail"></p>':`<p>${kind==='full'?'세력을 먼저 뽑고 그 세력이 활동하는 시기에 시작합니다. ':''}${pool.length}개 세력 · ${pool.length?randomEra?'시대 우선 추첨':'각 '+(100/pool.length).toFixed(3)+'%':'후보 없음'} <details><summary>추첨 후보 보기</summary>${pool.map(f=>f.name+' '+probability(f).toFixed(3)+'%').join(' · ')}</details></p>`;
 factionInfo();
}
function factionInfo(){
 if(!$('fid'))return;
 const f=F[$('fid').value];
 $('detail').textContent=f?f.type+' · '+f.trait+' · 생존 난도 '+f.survival+'/5'+($('era').value==='random'&&mode==='history'&&!f.free?' · 등장 가능한 시대 중 추첨':''):'아홉 생업 중 하나로 홀로 시작합니다.';
}
function originInfo(){
 const o=G.origins[$('origin').value];
 $('originInfo').textContent=(o?o[1]:'여덟 출신 중 하나로 시작')+' · 첫 나이 15~22세';
}
function start(xiapi=false){
 const opts={mode,name:$('name').value,era:$('era').value,kind:$('kind').value,id:$('fid')?.value,origin:$('origin').value,path:$('path').value};
 if(xiapi)Object.assign(opts,{mode:'history',kind:'direct',id:'lu',era:198,xiapi:true});
 if(opts.kind==='chaos')opts.era='chaos';
 const i=+$('slot').value,pace=$('pace53')?.value||settings.pace;
 const preview=()=>{
  let next;try{next=G.create({...opts,pace})}catch(err){return dialog('세력 선택',esc(err.message),btn('new','다시 선택'))}
  const launch=()=>{slot=i;s=next;settings.pace=pace;vault.save(i,s);render();sound('join');if(!s.war&&!s.battle)act('x93:guide')};
  G.view=next;const rare=next.talent.includes('천재');if(rare)sound('rare');
  confirmFn=()=>vault.load(i)?ask('저장 교체',`슬롯 ${i}에 저장된 인생을 새 인생으로 바꿉니다. 엔딩 도감은 유지됩니다.`,launch,'new','교체하고 시작'):launch();
  reroll=preview;
  dialog('운명의 두루마리',`${G.identity(next)}<details id="custom51"><summary>외형 꾸미기</summary><div id="look51"></div></details><div class="box"><b>${F[next.fid].name} · ${next.city||next.location}</b><p>${G.date(next)} · ${next.home}</p><h3 class="${rare?'genius':''}">${next.talent}</h3>${next.traits.join(' · ')}<p>${next.tale}</p></div>
   <div class="row"><b>초기 능력치</b>수치 / 잠재력</div>${G.K.map(k=>`<div class="row">${G.labels[k]}<progress value="${next.stats[k]}" max="100"></progress><b>${next.stats[k]} / ${next.cap[k]}</b></div>`).join('')}
   <p>개인 재산 ${next.stats.gold}냥 · 장비 ${Object.values(next.equip).join(' · ')}<br>소지품 ${Object.keys(next.pack).filter(n=>!G.items[n]).join(' · ')}</p>`,btn('new','조건 변경')+btn('reroll','다시 추첨')+btn('confirm','인생 시작','primary grow'),'new');
  const designer=()=>{
   $('look51').innerHTML=`<div class="model51">${G.sd('검객','hero51',next)}<button type="button" id="spin51" class="btn">외형 무작위</button></div><div class="grid2">${['얼굴','머리','눈','수염','피부','의복','색상'].map((k,j)=>field(k,select('part51'+j,Array.from({length:G.parts51[j]},(_,i)=>[i,j===6?['주홍','녹옥','감청','자주','황토','비취','연지','은빛','먹색','연두','청색','밤색','상아','적갈'][i]:j===3&&!i?'없음':k+' '+(i+1)]),next.look[j]))).join('')}</div>`;
   $('spin51').onclick=()=>{next.look=G.look51(String(Math.random()));designer()};
   $('look51').onchange=e=>{if(e.target.id.startsWith('part51')){next.look[+e.target.id.slice(6)]=+e.target.value;designer()}};
   modal.querySelector('.identity .portrait').outerHTML=G.sd('검객','avatar',next)
  };designer()
 };preview();
}
function slots(){
 dialog('저장 관리',[1,2,3].map(i=>{
  const d=vault.load(i),a=d?.state;
  return `<section class="box">
  <div class="row"><h3>슬롯 ${i} ${s&&i===slot?'· 현재':''}</h3><small>${d?.time?esc(new Date(d.time).toLocaleString('ko-KR')):''}</small></div>
  ${a?`${d.recovered?'<p class="note">저장 손상 · 직전 정상본을 불러옵니다.</p>':d.migrated?'<p class="note">이전 원본 보존 · 이어서 플레이하면 V1.0.1 버전으로 저장됩니다.</p>':''}<b>${esc(a.name)} · ${G.date(a)} · ${F[a.fid].name}</b><p>${a.end?'완결 · '+G.endings[a.end][0]:G.rankName(a)+' · '+G.age(a)+'세'}</p>`:`<p>${d?.error?'저장 데이터 손상 · 백업으로 복구하세요.':'비어 있는 슬롯입니다.'}</p>`}
  <div class="row">${a?btn('load:'+i,a.end?'결말 보기':'이어하기','dark grow')+btn('export:'+i,'내보내기')+(d.recovered?btn('raw:'+i,'원본 보관'):''):d?.error?btn('raw:'+i,'손상 원본 보관'):''}${btn('import:'+i,'가져오기')+btn('x93:backup:'+i,'날짜별 백업')}</div></section>`;
 }).join('')+'<p>선택할 때마다 현재 슬롯에 자동 저장합니다. 파일에는 이 슬롯과 엔딩 도감, 소리 설정이 포함됩니다.</p>',back+btn('new','새 인생 시작','primary grow'));
}
function download(filename,text){
 const a=document.createElement('a');
 a.download=filename;
 a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
$('import').onchange=async()=>{
 const f=$('import').files[0],i=importSlot;
 if(!f)return;
 try{
  if(f.size>8000000)throw Error();
  const raw=await f.text();
  const restore=()=>{
   try{vault.restore(i,raw);if(s&&slot===i){s=vault.load(i).state;render();resume55()}else{if(!s)render();slots()}}
   catch{dialog('가져오기 실패','<p>손상된 파일이거나 지원하지 않는 저장 버전입니다. 기존 슬롯을 유지했습니다.</p>',btn('slots','돌아가기'))}
  };
  if(vault.load(i))ask('백업 복원',`슬롯 ${i}과 소리 설정을 파일로 교체하고 도감을 합칩니다.`,restore,'slots','복원');
  else restore();
 }catch{dialog('가져오기 실패','<p>파일을 읽을 수 없습니다.</p>',btn('slots','돌아가기'))}
};
function book(){
 dialog(`엔딩 도감 · ${vault.ids.size} / ${Object.keys(G.endings).length}`,
 Object.entries(G.endings).map(([id,[title,desc,hint]])=>vault.ids.has(id)?`<div class="bookrow"><b>${title}</b>${icon('check')}<small>${desc}</small></div>`:`<div class="bookrow locked">${icon('lock')}<span class="grow">${hint}</span></div>`).join(''));
}
function settingsPanel(){
 dialog('설정',`${paceMenu(s?s.pace||'fast':settings.pace,s?.pace==='normal'||s?.normal101===true)}${s?field('수명',select('life54',[['long','주인공 장수'],['historic','역사적 수명'],['never','자연사 없음']],s.life54||'long'))+field('사건·전투 위험',select('death54',[['hero','영웅'],['standard','일반'],['hard','현실']],s.death54||'hero')):''}${s?field('역사 진행',select('history54',s.mode==='history'?[['classic','역사 중심'],['open','자유 난세'],['heroic','영웅 난세']]:[['open','자유 난세'],['heroic','영웅 난세 · 가상']],G.histMode54(s))):''}<small>영웅 성장은 80부터 더 많은 경험치가 필요합니다. 초고속은 V1.0 쾌속과 같습니다. 변경해도 현재 능력치와 경험치 진행률을 유지합니다.</small><div class="row"><b>배경음</b>${btn('music',settings.music?'켜짐':'꺼짐','dark')}</div><div class="row"><b>효과음</b>${btn('toggle',settings.sound?'켜짐':'꺼짐','dark')}</div>
 <label class="field">효과음 음량 <output id="volumeLabel">${settings.volume}%</output><input type="range" id="volume" value="${settings.volume}" min="0" max="100"></label>
 <div class="row"><b>저사양 그래픽</b>${btn("low51",settings.low?"켜짐":"꺼짐","dark")}</div><div class="row"><b>전장 효과</b>${btn("fx53",settings.noFX?"꺼짐":"켜짐","dark")}</div><div class="row"><b>연출 간소화</b>${btn('simple',settings.simple?'켜짐':'꺼짐','dark')}</div>
 ${s?G.autoPrefs(s):''}${btn('slots','저장 관리')+btn('book','엔딩 도감')+btn('help','게임 방법')}
 ${s&&!s.end?btn('retire','은퇴하고 결말 보기')+(G.goal(s)?btn('found','개국공신 엔딩 보기','primary'):''):''}
 ${location.hash==='#debug'?btn('debug','개발용 카드 JSON'):''}`,back+(s?btn('home','제목 화면으로','grow'):'')); 
}
function help(){
 dialog('게임 방법',`${btn('gallery51','주요 장수 41인 · 인물 도감','primary')}<h3>장수의 하루</h3><p>정청에서 군령과 의뢰를 확인하세요. 군령을 수락한 뒤 다시 정청에서 집행합니다. 군영에서는 직속 부대와 출정, 전후 기록을 관리합니다. 하비 전야에서는 198년 10월의 소집에 응해 3턴까지 성문이나 중앙 교량을 지키세요. 전술 명령을 고르고 금빛 칸을 눌러 실행합니다. 전황은 천하 지도와 정청의 천하 동향에서 확인할 수 있습니다.</p><h3>한 달은 상순·중순·하순</h3><p>두 갈래 사건은 카드를 좌우로 밀거나 방향키를 누르세요. 모든 선택은 버튼과 숫자 키로도 가능합니다. 일반 행동은 한 순입니다. 임무와 출정에서 여러 단계의 도전을 이어 가세요. 장비 변경, 구매와 소식 확인은 시간이 들지 않습니다.</p>
 <h3>직접 행동과 인맥</h3><p>카드 대신 직접 행동에서 수련하거나 휴식할 수 있습니다. 중요한 사건은 먼저 해결하세요. 인맥에서 장수를 찾아 방문하고 대결하거나 등용을 제안하세요. 설전과 일기토는 12합 안에 마치며 승부가 끝날 때 한 순이 흐릅니다.</p>
 <h3>천하 지도와 여비</h3><p>본진의 도시 이름을 누르고 목표 도시를 고르세요. 한 번에 거점 하나씩 이동합니다. 여정 계속을 누르면 다시 길을 나섭니다. 명마가 험로를 단축하며 부대를 동반하면 군량이 듭니다. 멀리 있는 인물에게는 편지나 사신을 보내세요.</p>
 <h3>지휘와 봉록</h3><p>상순에 봉록과 부대 지원을 정산합니다. 충원은 세력의 예비대에서, 훈련과 정비 비용은 배정 군비에서 나갑니다. 사병은 내 돈으로 고용하고 매달 유지비를 냅니다.</p>
 <h3>승부의 흐름</h3><p>예고는 바뀔 수 있습니다. ↑는 유리한 기술, ↓는 불리한 기술입니다. 성향 버튼을 누르면 속도와 자동 멈춤 기준을 설정할 수 있습니다. 즉시 결과는 중단 없이 결말까지 진행합니다.</p>
 <h3>위험과 보상</h3><p>표시된 확률은 성공과 대성공을 합한 값입니다. 부분 성공은 소폭 성장과 피로를 남깁니다. ‘안전’은 판정 없이 적용되며 비용이 들 수 있습니다.</p>
 <h3>생존과 성장</h3><p>건강 0은 죽음을, 충성 0은 군율 재판을 부릅니다. 스트레스가 100이면 쉬어야 합니다. 인물에서 승진 요건을 확인하세요. 무소속은 세력 메뉴에서 새 주군을 찾을 수 있습니다.</p>
 <h3>인생의 결말</h3><p>선택할 때마다 자동 저장됩니다. 설정에서 은퇴할 수 있습니다. 특별한 업적이 있다면 은퇴할 때 그에 맞는 결말을 봅니다. 최고 관직과 공적 400, 명성 80을 달성하면 설정에서 개국공신 결말을 선택할 수 있습니다.</p>`);
}
const pages=G.pages({get:()=>s,dialog,save:()=>vault.save(slot,s),perform,select,pair,back});
const boardPage=G.boardUI({settings,sync:vault.sync,get:()=>s,dialog,back,save:()=>vault.save(slot,s),outcome,select,ready:()=>performance.now()>=locked});
const cityPage=G.cityUI({get:()=>s,dialog,back});
const mapPage=G.atlasPanel({get:()=>s,dialog,select,back});
const hubPages=G.hubPages({dialog,save:()=>vault.save(slot,s),get:()=>s,render,outcome,select,back,ready:()=>performance.now()>=locked,toast,sound});
function faction(){
 const f=F[s.fid],world=G.active(s),t=s.treaty;
 dialog('세력',G.faction(s)+`<div class="pairs">
 ${[['재정',f.finance],['인재',f.talent],['안정도',f.stability],['생존 난도',f.survival],['승진 난도',f.promotion]].map(([k,v],i)=>pair(k,v+' / '+(i<3?9:5))).join('')}
 </div><p>${s.mode==='history'?'역사':'가상'} 모드 · ${s.era===198&&s.offset===7?'198년 하비 전야':G.eras[s.era]||(s.era==='chaos'?'난세':s.start+'년')}에서 시작</p>
 ${t?`<p class="note">${F[t.a].name} · ${F[t.b].name} 사이에 ${t.ally?'동맹이 맺어졌습니다.':'충돌이 벌어졌습니다.'}</p>`:''}
 <h3>병력과 군비</h3><p>세력 전체 ${s.nations[s.fid]?.total.toLocaleString()||0}명 · ${s.city} 주둔 ${s.land[s.city].garrison.toLocaleString()}명<br>직속 ${s.unit.size} / ${G.cap(s)}명 · 개인 사병 ${s.guards}명<br>세력 재정 ${s.nations[s.fid]?.cash||0}냥 · 군비 ${s.budget}냥 · 월 봉록 ${G.salary(s)}냥</p>${btn('map','천하 지도')}
 <h3>소속 인물</h3>
 <div class="tags">${G.names.filter(n=>G.house(s,n)===s.fid).map(n=>btn('npc:'+n,n)).join('')||'기록 없음'}</div>
 <h3>경쟁 세력</h3><p>${world.filter(x=>!G.ally(s,x.id)).sort((a,b)=>b.troops-a.troops).slice(0,5).map(f=>f.name).join(' · ')||'없음'}</p>
 <h3>등용 기록</h3>${summary(s.hires)}<h3>최근 역사 변화</h3>${summary(s.changes.slice(-3))}
 <h3>현재 세력 · ${world.length}</h3><p>${world.map(x=>x.name).join(' · ')}</p>
 ${f.free&&world.length&&!G.required(s)?btn('enlist','새 주군 찾기','dark'):''}`);
}
const summary=a=>a.length?`<div class="summary">${a.map(v=>`<p>${esc(v)}</p>`).join('')}</div>`:'<p>기록 없음</p>';
function record(){
 return `<h3>이어지는 이야기</h3>${summary(Object.values(s.stories).map(a=>G.byId[a.next].tag+' · '+(a.name||'')+' · '+Math.max(0,a.due-s.turn)+'개월 뒤'))}<h3>등용 기록</h3>${summary(s.hires)}<h3>주요 인생 사건</h3>${summary(s.milestones)}<h3>귀순과 소속 변경</h3>${summary(s.moves)}<h3>역사 변경</h3>${summary(s.changes)}`;
}
function showEnd(){
 const [name,desc]=G.endings[s.end],best=G.K.slice().sort((a,b)=>s.stats[b]-s.stats[a])[0];
 dialog('인생의 결말',`<div class="endtitle"><span>◆　${G.date(s)}　◆</span><b>${name}</b></div><p>${desc}</p>
 ${s.also.length?'<h3>함께 달성한 업적</h3>'+summary(s.also.map(k=>G.endings[k][0])):''}
 ${G.identity(s)}
 <div class="pairs">${pair('최종 소속',F[s.fid].name)+pair('최고 능력치',G.labels[best]+' '+s.stats[best])+pair('누적 공적',s.earned)+pair('획득 명성',s.renown)}</div>
 ${s.log[0]?`<div class="box">${G.feedback(s.log[0])}</div>`:''}${record()}`,(G.Kin.heirs(s).length?btn('k8:heirs','가문 계승'):'')+btn('home','처음')+btn('book','엔딩 도감')+btn('new','다시 태어나기','primary grow'),'home');
}
function targetPanel(i,enlist=false){
 const c=enlist?G.byId.refuge.choices[0]:G.current(s).choices[i];
 const list=G.targets(s,c);
 if(!list.length){dialog('세력 선택','<p>지금은 새로 합류할 세력이 없습니다.</p>');return}
 dialog(c.label,`<p>나이와 재산, 능력치, 인생 기록은 유지됩니다. 직책과 공적은 새 소속에서 다시 평가합니다.</p>
 ${field('새 소속',select('target',list.map(f=>[f.id,f.name+' · '+f.region+' · '+f.trait])))}`,btn('close','취소')+btn(enlist?'enlisted':'target:'+i,'결정','primary grow'));
}
function accept(i,target){
 if(!s||s.end||s.battle||performance.now()<locked)return;
 const e=G.current(s),c=e.choices[i];
 if(!c||G.choiceIssue(s,c))return;
 if(['exile','work','offer','desert52'].includes(c.action)&&!target)return targetPanel(i);
 cancelDrag();
 outcome(G.apply(s,i,target,Math.random,s.showCard?shown52:null),e.tag);
}
let running55=false,next55=0;
function batchEnd55(failed=false){
 running55=false;clearTimeout(next55);
 const b=s.run55;if(!b)return;
 render();if(s.end)return;
 const v=G.result55(s,b);
 if(failed){
  dialog('자동 진행 중지',`<p class="note">기기에 저장하지 못했습니다. 새로고침 전에 내보내거나 다시 저장하세요.</p><p>${G.date(s)} · 현재 진행 ${v.days}일</p>`,btn('emergency','즉시 내보내기')+btn('retry55','저장 재시도','primary'),'discard55');
 }else G.summary54(s,v,dialog)
}
function resume55(){
 const b=s?.run55;if(!b||s.end)return;
 if(b.finished)return batchEnd55();
 const remain=(b.plan.limit+b.start-G.ticks(s))*10;
 dialog('자동 진행이 중단됐습니다',`<p>${G.date(s)} · 마지막 정상 저장까지 ${b.plan.limit*10-remain}일 진행</p><p>${esc(s.name)} · 건강 ${s.stats.hp} · 재산 ${s.stats.gold}냥</p><p>남은 ${remain}일을 이어갈 수 있습니다.</p>`,btn('stop55','여기까지 결산')+btn('resume55','이어서 진행','primary'),'stop55')
}
function batch54(plan){
 if(!s||s.end||running55||performance.now()<locked)return;
 if(plan){
  if(!plan.only)s.auto54={...s.auto54,task:plan.task,focus:plan.focus};
  s.run55=G.begin55(s,plan);
 }
 const b=s.run55;if(!b||b.finished)return;
 if(vault.failed()||!vault.save(slot,s))return batchEnd55(true);
 running55=true;
 const step=()=>{
  if(!running55||s?.run55!==b)return;
  G.step55(s,b);
  if(!vault.save(slot,s))return batchEnd55(true);
  if(b.finished)return batchEnd55();
  paint();next55=setTimeout(step,180)
 };
 const paint=()=>{
  const done=G.ticks(s)-b.start;
  if(!$('progress55'))dialog('시간 진행 중',`<h3 id="stamp55"></h3><progress id="progress55" style="width:100%" max="${b.plan.limit}"></progress><p id="status55"></p><small>완료한 10일마다 저장합니다.</small>`,btn('stop55','진행 중단','primary grow'),'stop55');
  $('stamp55').textContent=G.date(s)+' · '+done*10+' / '+b.plan.limit*10+'일';
  $('progress55').value=done;
  $('status55').textContent=(b.actions[done-1]||'시작 상태 저장')+' · 건강 '+s.stats.hp;
 };
 if(b.plan.limit===1)step();else{paint();next55=setTimeout(step,180)}
}
function perform(action){
 if($('duration54')&&+$('duration54').value>1)return batch54({task:action.key,focus:!!action.focus,limit:+$('duration54').value,only:true});
 if(performance.now()<locked)return;
 outcome(G.direct(s,action));
}
function fight(i,auto=false){
 if(!s?.battle||performance.now()<locked)return;
 const talk=s.battle.talk;if(!auto)s.battle.auto=false;
 const log=G.fight(s,i);
 if(log)sound((talk?['','counter','','','','guard']:['hit','hit','guard','counter','hit','ult'])[i]||'flip');
 outcome(log,talk?'설전':'전투',true);
}
function outcome(log,tag,round=false){
 if(!log)return;
 if(log.error)return dialog('행동 불가',esc(log.error));
 locked=performance.now()+(log.battle&&round?180:360);
 const unlock=s.end&&!vault.ids.has(s.end);
 vault.save(slot,s);
 if(log.battle){
  if(!round)sound('duel');render();
  if(!round&&!s.tutorial[s.battle.talk?'talk':'duel'])root.querySelector('.replay').classList.add('trainingCue');
  return
 }
 if(!round)sound('flip');
 const msg=log.notes.join(' ');
 const key=s.end?'death':msg.includes('전설 장비')?'unlock':msg.includes('희귀 장비')?'rare':msg.includes('임무 완료')?'quest':log.result==='전쟁 승리'?'war':msg.includes('기술 습득')?'art':tag==='부대'?'unit':msg.includes('승진')?'promote':msg.includes('등용 성공')?'hire':msg.includes('회유 거절')||msg.includes('회유 발각')?'reject':
 msg.includes('배신')?'betray':msg.includes('역사 변경')?'change':msg.includes('희귀 특성')?'trait':msg.includes('귀순')?'join':
 /중상|부상/.test(msg)?'hurt':round||tag==='전투'?(['실패','패배','퇴각'].includes(log.result)?'loss':tag==='설전'?'debate':'win'):log.deltas.some(d=>d.key==='hp'&&d.n<0)?'down':'up';
 sound(key,.08);
 if(unlock)sound('unlock',1);
 if(!s.end&&['특수','돌발'].includes(G.current(s).group))sound(G.current(s).group==='특수'?'rare':'surprise',.42);
 render();
 if(!s.end){
  if(!settings.simple&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('card')?.animate?.([{opacity:.4,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:180});
  for(const d of log.deltas)for(const stat of root.querySelectorAll('[data-stat="'+d.key+'"]')){
   const label=document.createElement('small');
   label.className='delta52 '+((d.n>0)!==(d.key==='stress')?'gain':'loss');
   label.textContent=(d.n>0?'▲ +':'▼ ')+d.n;
   stat.querySelector('label').append(label);setTimeout(()=>label.remove(),2680);
  }
  toast(G.reward(s,log),2750);
  if(log.choice==='전공 보고 및 정산'&&s.realm.reports.length){
   const z=s.realm.reports[0],item=z.reward[0]?.split(' · ')[1];
   dialog('전후 보고서',G.reportBlock(z)+(item?btn('compare:'+item,item+' 비교'):''),btn('close','계속','primary'));return;
  }
  if(log.detail52){
   const training=log.choice.startsWith('혼자')||log.choice.startsWith('수련장');
   dialog('수련 결과',G.reward(s,log),btn('close','계속','primary')+(training&&!G.required(s)?btn('study','다시 수련'):''));return;
  }
  if(s.showCard&&!msg.includes(' 장비 · '))return;
  if(log.title==='인재 탐색'&&s.lastFound){
   const n=s.lastFound,p=G.person(s,n);
   dialog('새로운 만남',`<div class="identity">${portrait(n)}<div><b>${n}</b> · ${F[p.fid]?.name||'재야'}<small>${p.place} · ${p.trait}</small></div></div>${G.reward(s,log)}`,back+btn('npc:'+n,'인물 방문 · 회유','primary'));
  }else if(log.rounds||/장비 ·|임무 완료|승진 ·|기술 습득|역사 변경|등용 성공/.test(msg)||log.result==='전쟁 승리'){
   const treasure=log.notes.find(v=>v.includes(' 장비 · '));
   const grade=treasure&&G.items[treasure.split(' · ')[1]]?.grade;
   const links=(treasure?btn('compare:'+treasure.split(' · ')[1],'장비 비교'): '')+(msg.includes('기술 습득')?btn('skills','기술 확인'):'');
   const contact=s.favorites.find(n=>G.alive(s,n))||G.ruler(s);
   const invite=log.result==='임무 완료'&&contact?btn('npc:'+contact,contact+' 만나기 · 대련과 설전','dark'):'';
   dialog(log.result==='확정'?esc(log.title):esc(log.result),`<div class="prize">${log.rounds?`<div class="final51">${G.sd('검객','',s,/승리|대승/.test(log.result)?4:log.result==='패배'?2:0)}${G.sd(log.choice,'',s,/승리|대승/.test(log.result)?2:log.result==='패배'?4:0)}</div>`:''}${treasure?'<b class="trophy g'+grade+'">'+icon('check')+esc(treasure)+'</b>':icon('check')}${G.reward(s,treasure?{...log,notes:log.notes.filter(n=>n!==treasure)}:log)}</div>`+(log.rounds?.length?summary(log.rounds):'')+(links?'<div class="grid2">'+links+'</div>':'')+invite,btn('close','계속','primary'));
  }
 }
}
function toggle(){
 settings.sound=!settings.sound;vault.sync();sound('up');
 if(!s)render();
}
function act(raw,approved=false){
 if(running55&&raw!=='stop55')return;
 if(raw==='stop55'&&s?.run55){
  s.run55.finished=true;s.run55.stop='직접 중단';return batchEnd55(!vault.save(slot,s))
 }
 if(raw==='resume55')return batch54();
 if(raw==='retry55'){if(vault.retry()&&vault.save(slot,s))resume55();else batchEnd55(true);return}
 if(s?.run55&&raw!=='emergency'&&!running55){
  delete s.run55;if(!vault.failed())vault.save(slot,s)
 }
 if(raw==='discard55'){render();return}

 if(!approved&&s?.realm.order&&!s.war&&!s.captive&&!s.end&&!G.required(s)){
  const d=G.plan53(s),job=s.realm.order;
  let span=/^(k8:(interact|lesson|answer):|h60:(use|plan|answer):|do:|run:(unit:|letter:|envoy:|contract:progress|quest:|profession|explore|guards:))/.test(raw)?1:0;
  if(raw==='run:unit:지원')span=0;
  if(raw.endsWith(':favor')||raw.startsWith('run:envoy:')||raw.startsWith('do:rest:')&&s.streak>=3)span=2;
  if(raw.startsWith('do:treat:'))span=s.conditions.중상||s.conditions.만성질환?3:s.conditions.전염병?2:1;
  if(raw.startsWith('run:walk:')){
   const [city,how,alt]=raw.slice(9).split('|');
   const route=G.cities[city]&&G.route(s,city,how==='army',alt==='alt');
   if(route)span=route.time+(G.route({...s,city},job.city)?.time||0)-d.travel;
  }
  if(span>0&&span>d.slack)return ask('군령 기한 주의',G.agenda53(s)+'<p>이 행동을 하면 응답이나 완료 기한을 놓칠 수 있습니다. 계속할까요?</p>',()=>{if(job===s.realm.order)act(raw,true)},'hall','계속 진행');
 }

 if(raw==='xiapi')return start(true);
 if(settings.music)G.music(settings);
 const [action,arg]=raw.split(':'),i=Number(arg);
 if(s&&action==='k8'&&!s.war&&!s.battle)return G.Kin.ui(s,raw,{dialog,save:()=>vault.save(slot,s),ask,act,render,outcome,select,toast,sound,$});
 if(action==='x93')return G.Final.ui(s,raw,{dialog,vault,slot,download,save:next=>vault.transaction(slot,next),ask,act,render,select,toast,$});
 if(s&&action==='n92'&&!s.war&&!s.battle)return G.Crown.ui(s,raw,{dialog,save:next=>vault.transaction(slot,next),ask,act,render,outcome,select,toast,sound,$});
 if(s&&action==='p9'&&!s.war&&!s.battle)return G.Prov.ui(s,raw,{dialog,save:()=>vault.save(slot,s),ask,act,render,outcome,select,toast,sound,$});
 if(s&&action==='v7'&&!s.end&&!s.war&&!s.battle)return G.L.ui(s,raw,{dialog,save:()=>vault.save(slot,s),ask,act,render,outcome,select,toast,sound,$});
 root.querySelectorAll('.bottom button').forEach(b=>b.classList.toggle('chosen',b.dataset.act===action));
 if(s&&raw.startsWith('h60:held:')){
  if(G.openHeld61(s,raw.slice(9)))vault.save(slot,s);
  return render()
 }
 if(s&&(action==='h60'||action==='skills'))return G.H.ui(s,action==='skills'?'h60:book:0':raw,dialog,refresh=>{const ok=vault.save(slot,s);if(refresh&&!s.war)render();return ok},outcome);
 if(boardPage(raw)||cityPage(raw)||mapPage(raw)||hubPages(raw)||pages.handle(raw))return;
 switch(action){

 case 'ranks54':G.ranksPanel54(s,dialog);vault.save(slot,s);break;
 case 'time54':G.timePanel54(s,dialog);break;
 case 'run54':batch54({task:$('task54').value,limit:i||18,next93:i===0,focus:$('yard54').checked});break;
 case 'learn54':G.learn54(s,dialog);break;
 case 'donate41':ask('군비 기부','개인 재산 10냥을 군비로 옮기겠습니까?',()=>outcome(G.command(s,'guards','donate'),'부대'),'unit','기부');break;
 case 'reroll':reroll();break;
 case 'retry':if(s)vault.save(slot,s);if(vault.retry())toast('기기 저장 확인');break;
 case 'emergency':if(s)download('Emergency.json',vault.backup(slot));else slots();break;
 case 'autorun':s.battle.auto=!s.battle.auto;delete s.battle.pause;vault.save(slot,s);render();break;
 case 'autoprefs':{
  const x=G.controlsFor(s);s.battle.auto=false;vault.save(slot,s);clearTimeout(battleTimer);
  dialog('자동 '+(s.battle.talk?'설전':'일기토'),field('성향',select('strategy',['공격','균형','생존'].map(v=>[v,v]),x.style))+field('속도',select('speed',[1,2,4].map(v=>[v,v+'배속']),x.speed))+'<h3>수동으로 전환할 때</h3>'+Object.entries({low:'전투 체력 또는 논리 25 이하',capture:'실전 생포 위험',death:'실전 사망 위험',important:'중요 승부 마지막 합'}).map(([k,v])=>`<label class="box stopopt"><input id="${k}" type="checkbox" ${x[k]?'checked':''}> ${v}</label>`).join(''),btn('autokeep','설정 저장','primary'));break}
 case 'autokeep':{
  const x=G.controlsFor(s);x.style=$('strategy').value;x.speed=+$('speed').value;
  for(const k of ['low','death','capture','important'])x[k]=$(k).checked;
  vault.save(slot,s);render();break}
 case 'instant':{
  const b=s.battle;clearTimeout(battleTimer);b.auto=false;vault.save(slot,s);
  ask('즉시 결과',(b.type==='battle'?'실전에서는 부상, 생포, 사망할 수 있습니다. ':'')+'자동 멈춤 없이 '+G.controlsFor(s).style+' 성향으로 남은 합을 진행합니다.',()=>{
   if(b!==s.battle)return;let log;
   for(let j=0;j<12&&s.battle;j++){log=G.fight(s,G.autoChoice(s));if(!log||log.error)break}
   outcome(log,b.talk?'설전':'전투',true);
  },'close','승부 결정');break}
 case 'fight':fight(i);break;
 case 'rules':{const b=s.battle;
 dialog(b.talk?'설전 · 논리와 평정':'일기토 · 전투 체력과 기력',`<p>${b.talk?'논리가 0이 되면 패합니다. 평정은 논법에 쓰며 침착한 방어로 회복합니다.':'전투 체력이 0이 되면 패합니다. 기력은 방어로 회복합니다.'} 12합이 끝나면 남은 수치로 판정합니다. 예고는 바뀔 수 있습니다. 효과가 유리하면 ×1.19, 불리하면 ×0.86입니다. 같은 수를 반복하면 위력이 떨어집니다. 예상 피해는 장비와 기술을 포함한 예고 기준 중간값입니다. 예고가 바뀌거나 교란되면 실제 피해가 달라집니다.</p>`+G.moves(b).map(([n,c,h],i)=>{
 const [a,d]=G.hint(b,i);
 return `<div class="box"><b>${n} · ${c>0?c+' 소모':c<0?-c+' 회복':'무료'}</b><p>${h} · 유리 ${a||'없음'} / 불리 ${d||'없음'}</p></div>`
 }).join('')+summary(b.history));break}
 case 'fx53':settings.noFX=!settings.noFX;vault.sync();settingsPanel();break;
 case 'low51':settings.low=!settings.low;vault.sync();render();settingsPanel();break;
 case 'simple':settings.simple=!settings.simple;document.body.classList.toggle('simple',settings.simple);vault.sync();settingsPanel();break;
 case 'raw':download('Samgukji-damaged-'+i+'.json',vault.raw(i));break;
 case 'new':setup();break;
 case 'close':if(s?.end)showEnd();else if(!s?.battle)render();else {modal.close();render()}break;
 case 'home':s=null;render();break;
 case 'help':help();break;
 case 'gallery51':
  dialog('장수 도감 · 전성기의 모습',`<div class="gallery51">${Object.keys(G.specs).map(n=>`<div>${G.sd(n,'',null)}<b>${n}</b><small>${G.rates[n].signature||G.people[n].trait}</small></div>`).join('')}</div>`,btn('help','게임 방법'));break;
 case 'book':book();break;
 case 'sound':toggle();break;
 case 'settings':settingsPanel();break;
 case 'music':settings.music=!settings.music;vault.sync();G.music(settings);settingsPanel();break;
 case 'toggle':toggle();settingsPanel();break;
 case 'slots':slots();break;
 case 'load':{const d=vault.load(i);if(d?.state){slot=i;s=d.state;render();resume55()}else slots();break}
 case 'export':download('Samgukji-slot'+i+'.json',vault.backup(i));break;
 case 'import':importSlot=i;$('import').value='';$('import').click();break;
 case 'dice':$('name').value=G.randomName();break;
 case 'history':case 'fiction':setMode(action);break;
 case 'start':start();break;
 case 'confirm':{const fn=confirmFn;confirmFn=null;fn?.();break}
 case 'person':pages.character();break;
 case 'social':pages.social();break;
 case 'faction':faction();break;
 case 'log':dialog('인생 기록',record()+'<h3>최근 선택 · 최대 300건</h3>'+G.journal(s));break;
 case 'enlist':targetPanel(0,true);break;
 case 'enlisted':if(performance.now()>=locked){s.card='refuge';accept(0,$('target').value)}break;
 case 'choose':if(!drag&&!modal.open)accept(i);break;
 case 'target':accept(i,$('target').value);break;
 case 'retire':case 'found':ask('결말 확인','이 인생을 마무리하고 현재 슬롯에 결말을 기록합니다. 계속하시겠습니까?',()=>{
  G.retire(s,action==='found');if(!vault.ids.has(s.end))sound('unlock');vault.save(slot,s);showEnd();
 },'settings','결말 보기');break;
 case 'debug':if(location.hash==='#debug')dialog('개발용 카드 JSON','<pre>'+esc(JSON.stringify(G.events,null,2))+'</pre>',btn('debugCopy','복사')+btn('debugSave','내려받기'));break;
 case 'debugCopy':navigator.clipboard?.writeText(modal.querySelector('pre').textContent).then(()=>modal.querySelector('button.btn').textContent='복사 완료').catch(()=>modal.querySelector('pre').focus());break;
 case 'debugSave':download('events.json',JSON.stringify(G.events,null,2));break;
 }
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-act],g[data-act]');
 if(b&&b.isConnected&&(!modal.open||modal.contains(b)))act(b.dataset.act);
});
modal.addEventListener('cancel',ev=>{ev.preventDefault();act(modal.querySelector('.dialog-head [data-act]').dataset.act)});
modal.addEventListener('change',e=>{
 if(s&&e.target.dataset.opt54){(s.auto54??={})[e.target.dataset.opt54]=e.target.checked;vault.save(slot,s);return}
 switch(e.target.id){
 case 'office61':if(s){G.H.init(s).alert=e.target.value;G.H.review(s);vault.save(slot,s)}break;
 case 'travel56':case 'stop55':case 'life54':case 'death54':if(s){s[e.target.id]=e.target.value;vault.save(slot,s)}break;
 case 'league54':case 'with54':case 'all54':G.ranksPanel54(s,dialog,$('league54').value,$('with54').checked,$('all54').checked);vault.save(slot,s);break;
 case 'history54':if(s){s.history54=e.target.value;if(!G.historical54(s)&&s.realm.north54&&s.card!==s.realm.north54.wait)s.realm.north54.wait='';vault.save(slot,s)}break;
 case 'pace53':{
  if($('origin'))break;
  const pace=e.target.value;
  if(!s){settings.pace=pace;vault.sync();break}
  const before=s.pace||'fast';
  if(before===pace)break;
  const ok=G.Crown.atomic(s,b=>{
   if(before==='normal')b.normal101=true;
   G.switch54(b,pace);
   return b.pace===pace
  },b=>vault.transaction(slot,b));
  if(!ok){e.target.value=before;toast('저장할 수 없어 기존 성장 방식을 유지했습니다.')}
  else toast(G.paces[pace]+' 적용 · 현재 성장 진척률 유지');
  break
 }
 case 'origin':originInfo();break;
 case 'kind':case 'era':factionOpts();break;
 case 'fid':factionInfo();break;
 case 'volume':vault.sync();sound('up');break;
 }
});
modal.addEventListener('input',e=>{
 if(e.target.id==='volume'){$('volumeLabel').textContent=e.target.value+'%';settings.volume=Number(e.target.value);vault.sync()}
});
function cancelDrag(){
 if(!drag)return;
 const {card}=drag;drag=null;
 card.style.transform='';card.classList.remove('drag');
 $('stamp').textContent='';
 root.querySelectorAll('.hint').forEach(el=>el.classList.remove('hint','big'));
}
root.addEventListener('pointerdown',ev=>{
 const card=ev.target.closest('#card');
 if(!card||ev.target.closest('button')||!ev.isPrimary||ev.button!==0||drag||!s||s.end||performance.now()<locked||G.current(s).choices.length!==2)return;
 drag={card,id:ev.pointerId,x:ev.clientX,y:ev.clientY};
 card.setPointerCapture(ev.pointerId);card.classList.add('drag');
});
root.addEventListener('pointermove',ev=>{
 if(drag?.id!==ev.pointerId)return;
 const dx=ev.clientX-drag.x,c=G.current(s).choices[+(dx>0)];
 drag.card.style.transform=`translateX(${dx*.65}px) rotate(${dx*.045}deg)`;
 $('stamp').textContent=Math.abs(dx)>13?c.label:'';
 root.querySelectorAll('[data-stat]').forEach(el=>{
  const v=Math.abs(c.fx[el.dataset.stat]||0);
  el.classList.toggle('hint',Math.abs(dx)>13&&v>0);
  el.classList.toggle('big',v>=10);
 });
});
root.addEventListener('pointerup',ev=>{
 if(drag?.id!==ev.pointerId)return;
 const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
 cancelDrag();
 if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy))accept(+(dx>0));
});
for(const key of ['pointercancel','lostpointercapture'])root.addEventListener(key,ev=>{if(ev.pointerId===drag?.id)cancelDrag()});
window.addEventListener('blur',cancelDrag);
window.addEventListener('keydown',e=>{
 if(!$('card')||!s||s.end||s.battle||drag||modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(/^[1-5]$/.test(e.key))accept(Number(e.key)-1);
 else if(G.current(s).choices.length===2&&['ArrowLeft','ArrowRight'].includes(e.key))accept(+(e.key==='ArrowRight'));
});
render();
})();
