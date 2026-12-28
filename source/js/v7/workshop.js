(()=>{
const G=SG,L=G.L;
L.workUI=(s,{op,arg,value,num,detail,e,b,b2,grid,sel,select,foot,book,back,row,page,head,v,ok,issue,ask,act,sound,save})=>{
 const f=L.work(s),owned=Object.keys(s.pack).filter(n=>G.items[n]&&G.Kin.available(s,n));
 const name=n=>{const a=L.item(s,n);return G.itemIcon(n)+'<span class="g'+a.grade+'">'+e(a.display)+' +'+a.level+'</span>'};
 const info=a=>G.rarity[a.grade]+' · '+G.labels[a.key]+' +'+a.value+(a.sub?'　'+G.labels[a.sub]+' +'+a.extra:'')+'<br>'+(L.powers[a.power]||G.slots[a.t]+' 기본 효과');
 if(op==='shop'){
  for(const n of owned)L.record(s,n);
  for(const n of G.shelf(s))if(G.items[n])f.seen[n]=true;
  const cards=owned.sort((a,b)=>Number(!!f.fav[b])-Number(!!f.fav[a])||G.items[b].grade-G.items[a].grade).map(n=>{
   const a=L.item(s,n);return row((f.fav[n]?'★ ':'')+name(n),info(a),b('item:'+n,s.equip[a.t]===n?'착용 중':'상세'))
  }).join('');
  return page('명품 공방',head(s.city+' 장인 거리',s.stats.gold+'냥 · 장인 숙련 '+f.craft+' / 5')+
   grid(b2('craft','전용 병기 제작')+b('codex:0','장비 도감'))+row('추천 장착', '능력치별 추천 후 확인',G.btn('gear','장비함'))+(cards||'<p>장시와 전리품, 군단 이야기에서 장비를 얻으세요.</p>'),foot+b('bulk','일반·고급 판매')+G.btn('shop','시장'))
 }
 if(op==='codex'){
  const t=Number(arg);
  return page('신규 장비 도감',head('발견 '+L.gearList.filter(n=>f.seen[n]).length+' / 80','누적 획득 '+L.gearList.filter(n=>f.owned[n]).length+'종')+grid(G.slots.map((x,i)=>b('codex:'+i,x,t===i?'primary':'')).join(''))+
   L.gearList.filter(n=>G.items[n].t===t).map(n=>{const x=L.item(s,n);return row(name(n),info(x)+'<br>'+x.source+' · '+(s.pack[n]?'보유':f.owned[n]?'과거 보유':f.seen[n]?'발견':'미발견')+' · '+['시장','시장','시장·전공','전리품','승전·대회','천하 대회'][x.grade],s.pack[n]?b('item:'+n,'보기'):'')}).join(''),book+foot)
 }
 if(op==='item'&&owned.includes(arg)){
  const a=L.item(s,arg),x=a.custom&&f.special;
  return page('장비 강화',head(e(a.display)+' +'+a.level,G.rarity[a.grade]+' · '+G.slots[a.t]+' · '+s.stats.gold+'냥',G.itemIcon(arg))+
   (x?'<b style="color:'+L.color[x.color]+'">'+e(x.model)+' · '+e(x.desc)+'</b><p>병기 전공 '+f.fame+'</p>':'')+
   row('현재 효과',info(a))+
   row('획득 기록',e(s.sources[arg]||'이전 여정'))+
   '<p>수치 보정　5 · 10 · 16 · 23 · 30%<br>실전에서는 합산 후 반올림합니다. 강화 후 자동 잠금됩니다.</p>'+
   (a.level<5?b2('up:'+arg+':'+a.level,'확정 강화 +'+(a.level+1)+' · '+L.price(s,arg)+'냥'):'<b>최고 강화</b>')+
   grid(b('fav:'+arg,f.fav[arg]?'★ 관심 해제':'☆ 즐겨찾기')+(x?'':b('protect:'+arg,s.locks[arg]?'잠금 해제':'잠금'))),book+G.btn((s.equip[a.t]===arg?'wear:':'compare:')+arg,s.equip[a.t]===arg?'해제':'비교 · 장착','primary'))
 }
 if(op==='craft'){
  if(f.special)return act('v7:item:'+L.signature);
  return page('전용 병기 제작',head('무기에 이름을 새기다','능력 85 한 분야 · 명성 15 · 공적 30 · 65냥')+
   '<label>병기 이름<input maxlength="14" id="artname" value="천룡파군"></label>'+grid(
   '<label>유형'+sel('blade',L.models,2)+'</label><label>능력치 +12'+select('stat7',G.K.map(k=>[k,G.labels[k]]),'str')+'</label>')+
   '<label>고유 특성'+select('power7',Object.entries(L.powers).map(([k,d])=>[k,k+' · '+d]),'격파')+'</label><label>외형 색상'+sel('color7',['청록','주홍','남빛','보라','황토','송록'],0)+'</label><label>명문<input id="desc7" maxlength="60" value="새벽을 여는 창끝"></label><small>캐릭터당 한 자루 · 판매 불가 · 출전 전공으로 칭호 성장</small>',book+(L.craftable(s)?b2('make','제작 · 65냥'):'조건 미충족'))
 }
 if(op==='make'){
  const c={name:v('artname').trim(),desc:v('desc7').trim(),model:L.models[+v('blade')],key:v('stat7'),color:+v('color7'),power:v('power7')};
  if(!L.clean(c.name,14)||!L.clean(c.desc,60))return issue('특수 문자를 제외한 이름과 명문을 입력하세요.');
  return ask('병기 주조',e(c.name)+' · '+c.model+' · '+G.labels[c.key]+' +12 · '+c.power+' · 65냥',()=>L.make(s,c)?ok('item:'+L.signature,'제작 완료'):issue(),'v7:craft')
 }
 if(op==='best'){s.equip=G.recommend(s,arg);save();return act('gear')}
 if(op==='bulk'){
  const list=owned.filter(n=>G.items[n].grade<2&&!s.locks[n]&&!f.fav[n]&&!Object.values(s.equip).includes(n));
  return ask('일괄 판매','잠금·즐겨찾기·착용·희귀 이상 제외 · '+list.length+'종 각 1점',()=>{for(const n of list)G.trade(s,'sell',n);ok('shop','판매 완료')},'v7:shop')
 }
 if(owned.includes(arg)){
  if(op==='fav')f.fav[arg]=!f.fav[arg];
  else if(op==='protect'&&arg!==L.signature)s.locks[arg]=!s.locks[arg];
  else if(op==='up'&&L.temper(s,arg,num))sound('up');else return issue('재산과 강화 단계를 확인하세요.');
  G.Kin.capture(s,arg);return ok('item:'+arg,'장비 변경 저장')
 }
};
})();