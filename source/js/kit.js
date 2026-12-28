(()=>{
const G=SG,{btn,items,gear,slots}=G;
const effect=(t,v)=>!v?'없음':['강공·반격·필살 피해 +'+3*v+'%','전투 피해 −'+3*v+'%','험로 시간 단축 · 후퇴 +'+v*6+'%p','지력 경험 +'+v*6+'%','회유 +'+v*2+'%p'][t];
function recommend(s,k){
 const options=Object.keys(s.pack).filter(n=>G.Kin.available(s,n)).map(n=>G.L.item(s,n)).filter(Boolean);
 const weight={str:[4,2,1,0,0],int:[0,0,0,5,1],cmd:[1,3,3,1,0],pol:[0,0,1,2,4],cha:[0,0,0,1,5]};
 const score=a=>a.value*((a.key===k?5:1)+(weight[k]?.[a.t]??2))+(a.extra||0)*(a.sub===k?5:1);
 const out={};
 for(const a of options.sort((a,b)=>score(b)-score(a)))if(!out[a.t])out[a.t]=a.name;
 return out;
}
G.recommend=recommend;
G.compareKit=(s,n)=>{
 const a=G.L.item(s,n);if(!a)return null;
 const trial={...s,equip:{...s.equip,[a.t]:n}},old=s.equip[a.t]||null;
 const stats=G.K.map(k=>{const was=G.effective(s,k),after=G.effective(trial,k);return {k,was,after,delta:after-was}});
 return {old,n,stats,remove:effect(a.t,gear(s,a.t)),add:effect(a.t,a.value)}
};
G.kitView=({dialog,get,save,back,select,sound,toast})=>{
 let type='all',sort='grade',focus='all';
 function show(s,shop=false){
  let rows=shop?G.shelf(s):Object.keys(s.pack).filter(n=>G.Kin.available(s,n)).reverse().filter(n=>type==='all'||(items[n]?String(items[n].t):'goods')===type);
  if(!shop)rows.sort((a,b)=>(s.acquired[b]||0)-(s.acquired[a]||0));
  if(sort==='grade')rows.sort((a,b)=>(items[b]?.grade??-1)-(items[a]?.grade??-1));
  const slot=t=>`<button class="socket" data-act="kitType:${t}">${G.itemIcon(s.equip[t],t)}<span>${slots[t]}<b class="g${items[s.equip[t]]?.grade}">${G.L.item(s,s.equip[t])?.display||'미착용'}</b></span></button>`;
  const gearScore=G.K.map(k=>`<tr><th>${G.labels[k]}</th><td>${s.stats[k]}</td><td>+${G.gearBonus(s,k)}</td><th>${G.effective(s,k)}</th></tr>`).join('');
  const selector=(id,list,val)=>select(id,Object.entries(list),val);
  dialog(shop?'시장 · '+s.city:'장비와 소지품',`${shop?'':btn('k8:gear','개별 장비 · 가신 지급','primary')}<div class="row"><b>개인 재산 ${s.stats.gold}냥</b>${btn(shop?'gear':'shop',shop?'보유품 판매':'시장으로')}</div>
   ${shop?'<p>지역 수요와 전황에 따라 시세가 바뀝니다. 월 '+G.loadLimit(s)+'개 한정입니다. 교역품 판매 경험은 다음 시간이 흐르는 행동에 한 번 반영됩니다.</p>':`<div class="loadout">${slot(0)+slot(1)+G.portrait('검객')+slot(2)+slot(3)+slot(4)}</div>
   <table class="boost"><tr><th>능력</th><th>기본</th><th>장비</th><th>현재</th></tr>${gearScore}</table>
   <p>현재 수치는 부상과 피로를 포함합니다.<br>${slots.map((_,t)=>gear(s,t)&&effect(t,gear(s,t))).filter(Boolean).join(' · ')||'장비 효과 없음'}</p>
   <div class="row">${selector('focus41',{all:'균형',...Object.fromEntries(G.K.map(k=>[k,G.labels[k]]))},focus)}${btn('best41','추천 장착','primary')}</div>
   <h3>보유 목록</h3><div class="row">${selector('filter41',{all:'전체',...slots,goods:'소지품'},type)}${selector('sort41',{grade:'등급순',recent:'최근 획득순'},sort)}</div>`}
   <div class="wares">${rows.map(n=>{
    const a=G.L.item(s,n),wear=a&&s.equip[a.t]===n,old=a&&gear(s,a.t);
    const trial=a&&{...s,equip:{...s.equip,[a.t]:n}};
    const changes=a?G.K.map(k=>{
     const diff=G.gearBonus(trial,k)-G.gearBonus(s,k);
     return diff?G.labels[k]+' '+(diff>0?'+':'')+diff+' → '+G.effective(trial,k):'';
    }).filter(Boolean):[];
    const compare=a&&!wear?`<br>교체 시 ${changes.join(' · ')||'수치 동일'}${old?' <br>해제 · '+effect(a.t,old):''}`:'';
    const info=a?`${G.rarity[a.grade]} · ${slots[a.t]} · ${a.source} · ${G.L.powers[a.power]||''}  ${G.labels[a.key]} +${a.value}${a.sub?` · ${G.labels[a.sub]} +${a.extra}`:''}<br>${effect(a.t,a.value)}${compare}`:({약재:'건강 회복 · 치료',군량:'군량 +45',예물:'같은 도시의 관심 인물에게 전달'}[n]||'교역품 · 타지 시세를 비교하세요');
    return `<section class="box"><b class="g${a?.grade}">${G.itemIcon(n)}${a?a.display+' +'+a.level:n} ${wear?'· 착용':''} ×${s.pack[n]||0}</b><p>${info}${s.pack[n]?'<br>획득 · '+G.escape(s.sources[n]||'이전 여정'):''}</p>
    <div class="row kitcmd">${shop?(a?btn('previewBuy:'+n,'비교 · 구매 '+G.price(s,n)+'냥','grow'):btn('buy:'+n,'구매 '+G.price(s,n)+'냥','grow')):(a?btn((wear?'wear:':'compare:')+n,wear?'해제':'비교 · 장착','dark')+btn('lock41:'+n,s.locks[n]?'잠금 해제':'잠금'):['약재','군량','예물'].includes(n)?btn('run:use:'+n,'사용 · 1순','dark'):'')+(!wear&&!a?.custom&&!s.forge7?.fav[n]&&!s.locks[n]&&!G.heirlooms[n]?btn('sell:'+n,'판매 '+G.price(s,n,true)+'냥'):'')}</div></section>`;
   }).join('')||'보유한 물건이 없습니다.'}</div>`,back+btn('v7:shop','공방 · 도감','dark')+btn('owners','명품 소유자','grow'));
  for(const id of ['filter41','sort41','focus41']){
   const el=document.getElementById(id);if(!el)continue;
   el.onchange=()=>{const pos=document.querySelector('.dialog-body').scrollTop;if(id==='focus41')focus=el.value;else if(id==='filter41')type=el.value;else sort=el.value;show(s);document.querySelector('.dialog-body').scrollTop=pos};
  }
 }
 return {show,act(a,b,s){
  const body=document.querySelector('.dialog-body'),pos=body?.scrollTop;
  if(['compare','previewBuy'].includes(a)){
   const p=G.compareKit(s,b),shop=a==='previewBuy';if(!p)return false;
   const item=(n,label)=>{const x=G.L.item(s,n);return '<div class="box"><small>'+label+'</small>'+(x?'<h3 class="g'+x.grade+'">'+G.itemIcon(n)+x.display+' +'+x.level+'</h3>'+(G.L.powers[x.power]||'')+' '+G.rarity[x.grade]+' · '+G.labels[x.key]+' +'+x.value+(x.sub?' · '+G.labels[x.sub]+' +'+x.extra:''):'<p>미착용</p>')+'</div>'};
   const line=({k,was,after,delta:d})=>`<tr><th>${G.labels[k]}</th><td>${s.stats[k]}</td><td>${was}</td><td>${after}</td><td style="color:${d>0?'#1f6940':d<0?'#a42513':'#766e61'}">${d>0?'▲ +'+d:d<0?'▼ '+d:'―'}</td></tr>`;
   dialog(slots[items[b].t]+' 비교',`<div class="grid2">${item(p.old,'착용 중')}${item(b,'교체 후보')}</div><table class="boost"><tr><th>능력</th><th>기본</th><th>현재</th><th>교체 후</th><th>차이</th></tr>${p.stats.map(line).join('')}</table><p>기존 효과 해제 · ${p.remove}</p><p>새 효과 · ${p.add}</p><small>부상과 상한을 반영했습니다. 구매 후 장착은 별도로 선택합니다.</small>`,btn(shop?'shop':'gear','취소')+btn((shop?'buy:':'wear:')+b,shop?'구매 '+G.price(s,b)+'냥':'이 장비 장착','primary grow'),shop?'shop':'gear');
   return true;
  }
  if(a==='lock41'){s.locks[b]=!s.locks[b];G.Kin.capture(s,b)}
  else if(a==='kitType')type=b;
  else if(a==='best41'){return G.L.recommend7(s,focus,dialog,save,show)}
  else return false;
  save();show(s);if(a==='kitType')document.querySelector('.wares').scrollIntoView({block:'nearest'});else document.querySelector('.dialog-body').scrollTop=pos;return true
 }};
};
})();
