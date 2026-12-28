(()=>{
const G=SG,F=G.factions;
const cities={},edges=[];
const hazards=['산적의 매복','적군 검문','떠돌이 무사','상단의 부탁','옛 역참의 보물','폭우와 산사태','패잔병의 포위'];
const locations=`낙양 510 339 낙양 도성 han he ten wei west
장안 375 350 관중 도성 dong jue guo wei
허창 601 375 중원 도성 cao wei sima
진류 626 312 중원 평야 mo cao wei
하내 530 279 하내 나루 guang yang wei
업 585 222 하북 평야 hanfu shao shang cao wei
북평 764 104 하북 관문 zan wei
계 674 90 하북 도성 liuyu zan shao wei
진양 479 175 하동 산지 white wei
남피 692 171 하북 평야 shao tan cao wei
평원 678 228 하북 나루 liu shao wei
북해 812 235 청주 항구 kong tan cao wei
소패 759 321 서주 평야 liu lu cao wei
하비 841 372 서주 나루 lu tao cao wei
수춘 751 438 회남 도성 shuY ben wei
여남 661 422 중원 평야 yellow shuY cao wei
완 524 410 형주 관문 xiu biao cao wei
양양 500 505 형주 도성 biao cong wei
신야 571 461 형주 평야 liu biao cao wei
강릉 482 571 형주 나루 qi biao liu quan wu
강하 605 544 형주 항구 qi biao quan wu
장사 566 646 형주 평야 xuan jian quan wu
계양 537 757 형주 산지 fan liu quan wu
영릉 458 719 형주 산지 du liu quan wu
무릉 391 644 형주 평야 jin liu quan wu
건업 839 498 강동 도성 yao quan wu
오 926 529 강동 항구 gong hu ce quan wu
회계 949 616 강동 항구 lang ce quan wu
시상 681 568 강동 항구 jian ce quan wu
여강 718 500 강동 나루 shuY ce quan wu
성도 186 562 익주 도성 yanL zhang shu
재동 205 465 익주 산지 zhang shu
한중 293 397 한중 관문 luZ shu
영안 373 539 익주 관문 liu shu
강주 277 601 익주 나루 zhang shu
건녕 207 738 남중 산지 yong meng shu
운남 109 791 남중 산지 meng shu
천수 224 315 서량 산지 teng ma wei
안정 292 245 관중 관문 niu jue guo wei
무위 136 182 서량 사막 teng ma wei
서평 68 279 서량 산지 qiang sui
양평 962 89 요동 도성 duG kang gongG yuanG wei
교지 427 875 교주 항구 shi hui wu
흑산 541 143 하북 산지 yan black
광종 608 162 하북 평야 yellow shao wei
백마 617 265 중원 나루 qiao cao wei
복양 702 289 중원 평야 dai lu cao wei
태산 772 271 중원 산지 zangba bao cao wei
광릉 862 430 서주 항구 chaoZ tao cao wei
장안성동 442 382 관중 관문 jue niu dong
하동 441 266 하동 평야 white wei
금성 146 258 서량 나루 sui songjian wei
농서 126 366 서량 산지 songjian zhangji
유성 861 78 북방 초원 huan
대군 551 60 북방 초원 xian
미직 375 144 북방 초원 south
단양 823 571 강동 산지 shan ce quan wu
건안 813 696 강동 산지 shan wu
남해 686 825 교주 항구 shi wu
월수 132 678 남중 산지 gao shu
장가 316 751 남중 산지 zhou shu
관도 567 323 중원 평야 cao wei caoshuang
합비 796 395 회남 관문 cao wei
허도북영 675 362 중원 군영 caoshuang sima wei
건창 689 672 강동 평야 jian quan wu
역경 742 157 하북 관문 zan shao wei
진창 293 327 관중 관문 guo dong wei
관중서영 373 266 관중 군영 niu guo
남안 200 390 서량 산지 ma teng
서성 373 453 한중 산지 luZ shu
안평 884 163 요동 항구 duG kang gongG yuanG
노룡 807 150 북방 관문 huan zan`;
for(const row of locations.split('\n')){
 const [id,x,y,region,terrain,...claims]=row.split(' ');
 cities[id]={id,name:id,x:+x,y:+y,region,terrain,claims,links:[]};
}
for(const line of `서평 무위 미직 대군 계 북평 유성 양평 안평 노룡 역경 남피 계
서평 금성 무위
서평 농서 금성 천수 남안 농서
남안 한중 진창 천수 안정 관중서영 미직
안정 금성
안정 진창 관중서영 장안 진창
장안 한중 재동 남안
장안 장안성동 낙양 하동 관중서영
하동 진양 미직
진양 흑산 대군
진양 하내 흑산 광종 계
광종 업 하내 낙양 관도 허창 완 장안성동 서성 한중
하동 하내 백마 업 평원 남피 광종
평원 복양 백마 관도 진류 허창 허도북영 여남 허창
진류 복양 태산 북해 평원
노룡 북평 역경
노룡 유성
복양 소패 태산
진류 소패 하비 광릉 건업 오 회계 단양 오
하비 합비 광릉
합비 수춘 여남 신야 완
소패 허도북영 합비 여강 수춘
여강 건업 단양 시상 여강
단양 건안 회계
건안 남해 건창 단양
시상 건창 장사 계양 남해 교지 장가 월수 운남 건녕 월수 성도 재동 서성 영안 강주 성도
강주 건녕 장가 무릉 영안 강릉 양양 서성
강릉 무릉 영릉 장가
영릉 계양 교지
영릉 장사 무릉
장사 강릉 강하 시상 장사
강하 여남 수춘
강하 신야 양양 완
양양 강하`.split('\n')){
 const ids=line.split(' ');
 for(let i=1;i<ids.length;i++){
  const a=cities[ids[i-1]],b=cities[ids[i]];
  if(!a.links.includes(b.id)){a.links.push(b.id);b.links.push(a.id);edges.push([a.id,b.id])}
 }
}
const towns=Object.keys(cities),home=(s,id)=>id==="realm92"&&s.land[s.crown92?.capital]?.owner===id?s.crown92.capital:towns.find(n=>s.land[n].owner===id)||towns.find(n=>cities[n].claims.includes(id))||towns.find(n=>cities[n].region===F[id]?.region)||'낙양';
const post=(s,name)=>{s.city=name;s.location=cities[name].region};
function refreshWorld(s){
 if(s.realm)return G.syncMap(s);
 const ids=G.world(s).ids,signature=[...ids].join('.');
 if(signature===s.epoch)return;
 s.epoch=signature;
 const bases={};
 for(const n of towns){
  const c=cities[n],owner=c.claims.find(id=>ids.has(id))||G.active(s).find(f=>f.region===c.region)?.id||null;
  s.land[n]={owner,garrison:0};
  if(owner)(bases[owner]??=[]).push(n);
 }
 for(const [id,ls] of Object.entries(bases))for(const n of ls)s.land[n].garrison=Math.floor(s.nations[id].total*.72/ls.length);
}
function initWorld(s){
 s.land={};s.nations={};s.positions={};
 for(const f of G.list.filter(x=>!x.free)){
  const total=Math.floor(f.troops*(.86+f.finance*.015+Math.min(80,Math.max(0,G.year(s)-f.from))*.001));
  s.nations[f.id]={total,cash:1400+f.finance*750,grain:400+f.finance*180};
 }
 s.budget=G.cap(s)?20:0;s.guards=0;s.paid=s.turn;s.trip=null;s.roadEvent=null;
 refreshWorld(s);
 post(s,F[s.fid].free||s.location!==F[s.fid].region?towns.find(n=>cities[n].region===s.location):home(s,s.fid));
 if(s.war)deploy(s);
}
function deploy(s){
 const w=s.war;if(!w)return;
 w.site=({h_yellow:'광종',h_gate:'낙양',h_lu:'하비',h_zan:'역경',h_shao:'관도',h_fleet:'강하',h_yiling:'영안',h_stars:'진창'})[w.id]||s.city;
 post(s,w.site);
 w.friendly=Math.min(s.nations[s.fid]?.total||10,Math.max(s.unit.size+w.aux,Math.floor((s.nations[s.fid]?.total||500)*.32)));
 w.hostile=Math.min(s.nations[w.enemy]?.total??12000,Math.max(w.foes,Math.floor((s.nations[w.enemy]?.total||w.friendly*3)*.35)));
}
function place(s,n,fid=G.house(s,n)){
 if(s.gov91?.staff[n])return s.gov91.staff[n].city;
 if(s.kin8?.ties[n]?.job)return s.kin8.ties[n].job.city;
 if(s.npcs[n]?.prisoner||s.war?.officer===n&&fid===s.war.enemy||s.unit.deputy===n&&s.war||s.battle?.name===n||s.retainers.includes(n))return s.city;
 const w=s.realm;
 if(w?.npcPrison[n])return w.npcPrison[n].city;
 const away=w?.columns.find(a=>a.leader===n);
 if(away)return away.mode==='진군'?away.from:away.to;
 if(s.war?.grid?.units.some(u=>u.leader===n&&u.size))return s.war.site;
 const p=s.positions[n];
 if(p&&p.id===fid&&p.until>=s.turn)return p.city;
 if(w?.posts[n]?.fid===fid&&w?.posts[n])return w.posts[n].city;
 if(fid){
  const capital=home(s,fid);
  if(G.ruler(s,F[fid])===n||s.staff.includes(n))return capital;
  const rank=G.names.indexOf(n),phase=Math.floor(s.turn/4);
  if((rank+phase)%4===0){
   const outposts=towns.filter(k=>s.land[k].owner===fid&&k!==capital);
   if(outposts.length)return outposts[(phase+rank)%outposts.length];
  }
  return capital;
 }
 const base=towns.filter(c=>cities[c].region===F[G.people[n]?.faction]?.region);
 const pool=base.length?base:towns;
 return pool[(G.names.indexOf(n)+Math.floor(s.turn/6))%pool.length];
}
const atWar=(s,n)=>!!s.realm?.columns.some(a=>a.to===n&&!a.relief)||!!(s.war&&(n===s.war.site||s.war.enemy&&s.land[n].owner===s.war.enemy));
function relation(s,n){
 const id=s.land[n]?.owner;
 if(!id||F[s.fid].free)return '중립';
 return G.ally(s,id)?'아군':id===s.war?.enemy||s.diplomacy[id]<0||s.realm&&G.stance(s,s.fid,id)<0?'적군':'중립';
}
const risk=(s,n)=>Math.min(80,6+(relation(s,n)==='적군'?26:0)+(atWar(s,n)?28:0)+(/산지|사막|관문/.test(cities[n].terrain)?10:0)-Math.min(5,s.guards));
function leg(s,a,b,army=false){
 const c=cities[b],bad=/산지|사막|관문/.test(c.terrain),danger=risk(s,b),horse=G.gear(s,2);
 const far=Math.hypot(c.x-cities[a].x,c.y-cities[a].y)>96;
 return {time:1+Math.max(0,+bad+ +far+ +(danger>=30)+ +army-Math.ceil(horse/2)),danger,
  gold:1+Math.floor(['소금','비단','차'].reduce((v,n)=>v+(s.pack[n]||0),0)/(4+(s.porters||0))),food:army?5+bad*3:0};
}
function routes(s,army=false,omit='',safe=false){
 const out={[s.city]:{cost:0,time:0,danger:0,food:0,gold:0,path:[s.city]}},open=new Set([s.city]);
 while(open.size){
  let n;for(const k of open)if(!n||out[k].cost<out[n].cost)n=k;
  open.delete(n);const v=out[n];
  for(const b of cities[n].links){
   if(omit===n+'-'+b)continue;
   const z=leg(s,n,b,army),cost=v.cost+z.time+(safe?z.danger/5:0);
   if(out[b]&&out[b].cost<=cost)continue;
   out[b]={cost,time:v.time+z.time,danger:Math.max(v.danger,z.danger),gold:v.gold+z.gold,food:v.food+z.food,path:[...v.path,b]};open.add(b);
  }
 }
 return out;
}
function route(s,end,army=false,alt=false){
 if(!Object.hasOwn(cities,end))return null;
 const q=routes(s,army)[end];if(!q||!alt||!q.time)return q;
 const other=routes(s,army,'',true)[end];if(other.path.join()!==q.path.join())return other;
 return routes(s,army,s.city+'-'+q.path[1],true)[end];
}
function walk(s,arg,r=Math.random,step=false){
 if(s.war||s.captive||s.battle||s.end||G.required(s)&&!G.depart52(s,arg))return {error:'먼저 전역이나 긴급 사건을 마치세요.'};
 const [dest,how,option]=arg.split('|'),c=G.context(s,'길 위에서',dest);
 if(dest==='cancel'&&!s.roadEvent){s.trip=null;s.roadEvent=null;c.ticks=0;c.choice='이동 중단';return G.complete(s,c,r)}
 if(s.roadEvent){
  if(!['risk','wait'].includes(dest))return {error:'길 위의 상황을 선택하세요'};
  c.title=s.roadEvent;
  const mid=s.trip.detour56;
  if(mid&&dest!=='wait')return {error:'이미 우회로에 들어섰습니다.'};
  if(step&&dest==='wait'&&!mid){
   s.trip.detour56=true;c.ticks=1;c.choice=c.title+' · 우회 시작 10일';
   return G.complete(s,c,r)
  }
  c.choice=c.title+' · '+(dest==='wait'?(mid?'우회 마침 10일':'우회 20일'):c.title==='상단의 부탁'?'부탁 수락':'길을 살핀다');
  c.ticks=dest==='wait'&&!mid?2:1;
  delete s.trip.detour56;
  if(dest==='risk'){
   if(c.title==='떠돌이 무사'){const n=G.names.find(n=>G.alive(s,n)&&!G.house(s,n)&&!s.npcs[n]?.prisoner);if(n){s.positions[n]={id:null,city:s.city,until:s.turn+1};G.bond(s,n,8,6);c.notes.push(n+' 만남')}}
   else if(c.title==='옛 역참의 보물')G.loot(s,c,r,2);
   else if(c.title==='상단의 부탁'){c.fx.gold=9;G.gain(s,'cha',11,c)}
   else if(r()*100<G.effective(s,'int')+s.guards){c.notes.push('위기를 모면했다');G.gain(s,'int',12,c)}
   else{c.fx.hp=-9;c.fx.stress=8;G.afflict(s,'가벼운부상',c)}
  }
  s.roadEvent=null;if(!s.trip.path.length)s.trip=null;
 }else{
  let t=s.trip;
  if(!t){
   const army=how==='army'&&!!s.unit.size,q=route(s,dest,army,option==='alt');
   if(!q?.time||q.food>s.unit.food||q.gold>s.stats.gold)return {error:'이동 경로 또는 여비와 군량을 확인하세요.'};
   t={path:q.path.slice(1),army};
  }else if(dest!=='next')return {error:'진행 중인 이동을 먼저 마치세요.'};
  const b=t.path[0];if(!cities[s.city].links.includes(b))return {error:'갈 수 없는 길입니다.'};
  const z=leg(s,s.city,b,t.army);if(z.gold>s.stats.gold||z.food>s.unit.food)return {error:'군량 또는 여비 부족 · 이동을 중단할 수 있습니다.'};
  // A long road is traversed in ten-day legs. Pay and arrive only on the last one.
  const span=t.left55||z.time;
  if(step&&span>1){
   s.trip=t;t.left55=span-1;c.choice=b+' 방면 행군';c.fx.stress=1;
   return G.complete(s,c,r)
  }
  delete t.left55;
  s.trip=t;t.path.shift();post(s,b);if((s.contract||s.quest)?.city===b)(s.contract||s.quest).returning=true;s.unit.food-=z.food;c.fx.gold=-z.gold;c.fx.stress=span;c.ticks=span;c.choice=b+' 도착';
  G.gain(s,'cmd',t.army?12:4,c);
  if(r()*100<z.danger){s.roadEvent=G.pick(hazards,r);c.notes.push('길 위의 사건 · '+s.roadEvent)}
  else if(!t.path.length)s.trip=null;
 }
 return G.complete(s,c,r);
}
function worldOK(s){
 const nat=v=>Number.isSafeInteger(v)&&v>=0;
 return Object.keys(s.nations).every(k=>Object.hasOwn(F,k)&&!F[k].free)&&Object.hasOwn(cities,s.city)&&cities[s.city].region===s.location&&[s.guards,s.budget,s.paid].every(nat)&&s.guards<=20&&s.paid<=s.turn&&
 towns.every(n=>{const a=s.land[n];return nat(a.garrison)&&(a.owner===null||Object.hasOwn(s.nations,a.owner))})&&G.list.filter(f=>!f.free).every(f=>['total','cash','grain'].every(k=>nat(s.nations[f.id][k])))&&
 Object.entries(s.positions).every(([n,p])=>Object.hasOwn(G.people,n)&&Object.hasOwn(cities,p.city)&&(p.id===null||Object.hasOwn(s.nations,p.id))&&nat(p.until))&&(!s.trip||(s.trip.path.length>0||!!s.roadEvent)&&typeof s.trip.army==='boolean'&&s.trip.path.every((n,i)=>cities[i?s.trip.path[i-1]:s.city].links.includes(n)))&&(!s.roadEvent||!!s.trip&&hazards.includes(s.roadEvent));
}
Object.assign(G,{leg54:leg,cities,towns,edges,post,home,initWorld,refreshWorld,deploy,place,routes,route,walk,atWar,roadRisk:risk,side:relation,worldOK});
})();
