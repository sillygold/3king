// World state lives in the save. Use a separate random stream so a map repaint
// or combat hint cannot advance a neighbouring lord's plan.
(()=>{
const G=SG,F=G.factions,P=G.people,C=G.cities,{towns,clamp,ticks}=G;
const dice=s=>((s.realm.seed=(Math.imul(s.realm.seed,1664525)+1013904223)>>>0)/4294967296);
const one=(s,list)=>list[Math.floor(dice(s)*list.length)];
const empire=(s,id)=>towns.filter(k=>s.land[k].owner===id);
const pair=(a,b)=>[a,b].sort().join('/');
function stance(s,a,b){
 if(!b||!a)return 0;
 if(a===b)return 5;
 if(s.crown92){const v=G.Crown.stance(s,a,b);if(v!=null)return v}
 if(a===s.fid&&s.diplomacy[b])return s.diplomacy[b];
 if(b===s.fid&&s.diplomacy[a])return s.diplomacy[a];
 return s.realm.pacts[pair(a,b)]??(['cao/lu','cao/shao','dong/han','shu/wei','wei/wu','shao/zan','liu/lu'].includes(pair(a,b))?-2:0);
}
const say=(s,msg)=>{s.realm.feed.unshift(G.date(s)+' · '+msg);s.realm.feed.length=Math.min(48,s.realm.feed.length)};
const policy=(s,f)=>{
 const name=G.ruler(s,f),p=P[name],trait=p?.personality||'';
 if(/야심|변덕/.test(trait))return '야심가';
 if(/과감|용맹|호전/.test(trait)||p?.str>83)return '공격';
 if(/신중|냉정/.test(trait))return '신중';
 if(/온화|관대|의리/.test(trait)||p?.cha>84)return '외교';
 if(p?.pol>70||f.finance>=7)return '내정';
 return '방어';
};
function seedCity(s,n){
 const a=s.land[n],t=C[n].terrain,f=F[a.owner],r=()=>dice(s);
 Object.assign(a,{pop:Math.round((t==='도성'?160:38+r()*80)*1000),levy:1800+Math.floor(r()*2800),
  rice:600+Math.floor(r()*800),money:300+Math.floor(r()*400),farm:25+Math.floor(r()*40),shop:20+(f?.finance||4)*4,
  order:70,heart:65,wall:t==='도성'?95:t==='관문'?90:58,governor:null,quiet:0});
}
function allocate(s,id){
 const ls=empire(s,id),t=s.nations[id];
 for(const k of ls)s.land[k].garrison=Math.floor(t.total*.69/ls.length);
}
function syncMap(s){
 const w=s.realm,ids=G.world(s).ids,stamp=[...ids].join('.');
 if(stamp===s.epoch)return;
 const prior=new Set(s.epoch.split('.'));s.epoch=stamp;
 for(const id of prior)if(!ids.has(id)&&F[id]){
  const heir=s.mode==='history'&&!s.lost.includes(id)&&!prior.has(F[id].heir)&&ids.has(F[id].heir)?F[id].heir:null;
  for(const n of empire(s,id)){
   const a=s.land[n];a.owner=heir;a.governor=null;if(!heir)a.garrison=0;
  }
  if(heir){
   const a=s.nations[id],b=s.nations[heir];
   b.total=a.total;b.cash=a.cash;b.grain=a.grain;
   w.stats.successions++;say(s,F[id].name+'의 군정과 병부를 '+F[heir].name+'에서 인수했다.');
  }
  for(const d of w.columns)if(d.fid===id&&d.story)G.closeStory?.(s,d.story,'공격군 해산');
  w.columns=w.columns.filter(d=>d.fid!==id);
 }
 for(const id of ids)if(!prior.has(id)){
  const bases=empire(s,id);
  if(!bases.length){
   const n=towns.find(k=>!s.land[k].owner&&C[k].claims.includes(id))||towns.find(k=>!s.land[k].owner&&C[k].region===F[id].region);
   if(n){s.land[n].owner=id;s.land[n].governor=null}
  }
  if(id!=="realm92")allocate(s,id);
 }
 for(const id of ids)if(!prior.has(id))trim(s,id);
 for(const a of [...w.columns])if(a.target&&!ids.has(a.target)){remove(s,a);dock(s,a);G.closeStory?.(s,a.story,'상대 해산')}
}
function initRealm(s,r=Math.random,legacy=false){
 if(s.realm)return;
 const w=s.realm={legacy,legacyRank:s.rank,seed:Math.floor(r()*4294967296)>>>0,serial:0,columns:[],posts:{},pacts:{},chiefs:{},exiles:{},npcPrison:{},
  feed:[],yearbook:[],history:{},lastMonth:s.turn,aliveSince:{},stats:{wars:0,captures:0,eliminated:0,successions:0,moves:0,defections:0,loss:0,levied:0,dispatch:0,peace:0},
  order:null,failures:0,ordersWon:0,lastIssue:-10,glory:0,titles:[],reports:[],auto:{style:'균형',speed:1,low:true,lord:true,wound:true,capture:true,story:true,duel:true,withdraw:true}};
 for(const k of towns)seedCity(s,k);
 if(!legacy&&s.mode==='history'&&G.year(s)>=196&&G.year(s)<=198&&G.exists(s,'lu')){
  s.land.하비.owner='lu';s.land.소패.owner='liu';if(!G.exists(s,'liu'))s.land.소패.owner='lu';
  allocate(s,'lu');if(G.exists(s,'liu'))allocate(s,'liu');
 }
 for(const f of G.active(s)){
  const a=s.nations[f.id];a.policy=policy(s,f);a.last=-10;a.actions=0;a.quiet=0;
  w.chiefs[f.id]=G.ruler(s,f);w.aliveSince[f.id]=s.turn;
 }
 for(const f of G.active(s))trim(s,f.id);
 if(legacy&&s.war)G.importFront?.(s);
 officers(s,true);
 G.initHistory?.(s,legacy);
 if(!legacy)G.checkHistory?.(s);
 if(!s.war)G.issueOrder?.(s,true);
}
function busy(s,n){
 if(s.front93?.allies.some(v=>v.leader===n))return '동맹 파병';
 if(s.gov91?.staff[n])return G.Prov.lock(s,n);
 if(s.kin8?.ties[n]?.job)return '가신 임무';
 const w=s.realm;if(!w)return '';
 if(w.npcPrison[n])return '투옥';
 if(w.columns.some(a=>a.leader===n)||s.war?.grid?.units.some(u=>u.leader===n&&u.size>0)||s.war&&(n===s.war.officer||n===s.war.general||n===s.unit.deputy))return '출정 중';
 if(w.posts[n]?.to)return '이동 중';
 return '';
}
// Historical lifespans follow the existing roster unless events save a life.
// In the mixed era all heroes start in their own active years.
function npcAge(s,n){
 const p=P[n],elapsed=G.year(s)-s.start;
 const entry=p.birth?Math.max(15,p.first-p.birth):n==="여포"?31:23;
 return s.mode==='fiction'?Math.min(55,entry)+elapsed:p.birth?G.year(s)-p.birth:entry+G.year(s)-p.first;
}
function birthdays(s){
 for(const n of G.names){
  if(!G.alive(s,n)||busy(s,n)||s.npcs[n]?.prisoner||s.battle?.name===n)continue;
  if(s.mode==='history'&&G.year(s)<=P[n].until)continue;
  const age=npcAge(s,n);
  if(age>=70&&dice(s)<Math.min(.6,.035+(age-70)*.019)){
   const id=G.house(s,n);G.patch(s,n).dead=true;
   if(id&&s.realm.chiefs[id]===n||s.bonds[n]>12)say(s,n+' 별세 · '+age+'세');
  }
 }
}
function officers(s,init=false){
 const w=s.realm,local={},main={},roster={};
 for(const f of G.active(s)){
  main[f.id]=G.home(s,f.id);roster[f.id]=empire(s,f.id);
  const old=w.chiefs[f.id];let lord=G.ruler(s,f);
  if(!lord&&f.ruler!=='-'&&!G.alive(s,f.ruler)&&(s.mode==="fiction"||!G.reigns[f.id]?.length)){
   const alt=G.names.find(n=>G.alive(s,n)&&!s.npcs[n]?.prisoner&&!w.npcPrison[n]&&P[n].faction===f.id&&!s.npcs[n]?.fid);
   if(alt){s.regents[f.id]=alt;lord=G.ruler(s,f)}
  }
  if(old&&lord&&old!==lord){w.stats.successions++;say(s,f.name+' · '+lord+' 취임')}
  w.chiefs[f.id]=lord;
 }
 for(const n of G.names){
  const a=w.posts[n];
  if(!G.alive(s,n)){if(a)delete w.posts[n];delete w.npcPrison[n];continue}
  const fid=G.house(s,n),pr=w.npcPrison[n];
  if(pr){if(pr.due>s.turn&&G.exists(s,pr.id))continue;delete w.npcPrison[n]}
  if(!a||a.fid!==fid){
   const base=main[fid]||towns.find(k=>C[k].region===F[P[n].faction]?.region)||one(s,towns);
   w.posts[n]={fid,city:base,job:fid?'정청 근무':'재야 활동'};
   if(a)w.stats.moves++;
  }
  // The monthly loop only needs readiness and political ability, not a full character panel.
  const p=w.posts[n],t=s.nations[fid],m=s.npcs[n],who={
    hurt:m?.hurtUntil>s.turn,prisoner:!!m?.prisoner,loyalty:m?.loyalty??P[n].loyalty,
    lord:fid&&G.ruler(s,F[fid])===n,pol:G.npcStats(s,n).pol
  };
  if(s.gov91?.staff[n])continue;
  if(!init&&!who.hurt&&!who.prisoner)G.workXP(s,n,busy(s,n)?'출정':p.job);
  if(busy(s,n)||who.prisoner)continue;
  const city=G.place(s,n,fid);
  if(!init&&s.turn%2===0){
   if(!fid&&dice(s)<(s.land[city].owner==='cao'?.046:.034)){
    const employer=s.land[city].owner;
    if(employer&&G.exists(s,employer)&&s.nations[employer].cash>=12&&!s.offers.some(v=>v.n===n)){
     G.patch(s,n).fid=employer;s.nations[employer].cash-=12;p.fid=employer;p.job='등용';w.stats.defections++;continue;
    }
   }
   if(fid&&!who.lord&&!s.staff.includes(n)&&who.loyalty<50&&dice(s)<.006){
    const b=C[city].links.map(k=>s.land[k].owner).find(x=>x&&x!==fid&&G.exists(s,x));
    if(b){G.patch(s,n).fid=b;p.fid=b;p.city=main[b];p.job='귀순';w.stats.defections++;w.stats.moves++;continue}
   }
   if(who.hurt)p.job='부상 치료';
   else if(who.lord)p.job='군정 총괄';
   else if(!s.staff.includes(n)&&!s.retainers.includes(n)&&!(s.positions[n]?.until>=s.turn)&&dice(s)<.18){
    const dest=one(s,C[city].links.filter(k=>!fid||s.land[k].owner===fid));
    if(dest){p.city=city;p.to=dest;p.eta=ticks(s)+1+Math.floor(dice(s)*2);p.job='부임길';continue}
    p.job='경계 근무';
   }else{
    p.job=one(s,fid?['병사 훈련','치안 순찰','군량 관리','장수 교류','무예 수련','휴식']:['재야 활동','유람','학문 수련','주막 교류']);
    if(t&&s.land[city].owner===fid){
     if(p.job==='치안 순찰')s.land[city].order=clamp(s.land[city].order+1);
     if(p.job==='군량 관리')t.grain=Math.min(30000,t.grain+2);
     if(p.job==='병사 훈련'&&n==='고순')G.npcTrain(s,n,'cmd',6);
    }
   }
  }
  if(fid&&s.land[city].owner===fid&&(!local[city]||G.npcStats(s,local[city]).pol<who.pol))local[city]=n;
 }
 for(const n of towns){
  const nomination=s.land[n].nomination91;
  if(nomination){
   const {fid,candidate:x}=nomination;
   if(s.land[n].owner===fid&&G.alive(s,x)&&!busy(s,x)&&G.place(s,x)===n&&G.house(s,x)===fid)local[n]=x;
   else delete s.land[n].nomination91
  }
  const held=G.Prov.domain(s).includes(n)&&(s.gov91.post.level===2||G.Prov.worker(s,n,15));
  s.land[n].governor=held?null:local[n]||null
 }
}
function leader(s,id,n){
 if(!id)return null;
 const possible=k=>k&&G.alive(s,k)&&G.house(s,k)===id&&!s.npcs[k]?.prisoner&&!busy(s,k)&&!(s.npcs[k]?.hurtUntil>s.turn);
 const who=s.land[n]?.governor;
 return possible(who)?who:possible(w(s,id))?w(s,id):G.names.find(k=>s.realm.posts[k]?.fid===id&&possible(k))||null;
}
function w(s,id){return s.realm.chiefs[id]}
function economy(s,f,ls,pay){
 const id=f.id,t=s.nations[id],a=s.realm;
 t.policy=policy(s,f);t.actions=(t.actions||0)+1;t.last??=-10;
 t.cash+=f.finance*7+5;t.grain=Math.min(30000,t.grain+f.finance*5);
 for(const n of ls){
  if(s.gov91?.post&&G.Prov.managed(s,n)){G.Prov.month(s,n);continue}
  const b=s.land[n],skill=G.npcStats(s,b.governor)?.pol||30;
  b.pop=Math.max(1000,b.pop+Math.round((b.heart-42)*b.pop*.000013));
  b.levy=Math.min(Math.floor(b.pop*.15),b.levy+Math.floor(b.pop/3200));
  b.money+=Math.floor((b.shop+skill*.18)*b.order/130);b.rice+=Math.floor((b.farm+skill*.2)*b.heart/85);
  const tax=Math.floor(b.money*.08),crop=Math.floor(b.rice*.09);
  t.cash+=tax;t.grain=Math.min(30000,t.grain+crop);b.money-=tax;b.rice-=crop;
  if(b.money>=12){
   const k=t.policy==='방어'?'wall':one(s,['farm','shop','order','heart','wall']);
   if(b[k]<100){b[k]=clamp(b[k]+(t.policy==='내정'?3:1));b.money-=12}
  }
  const recruit=Math.min(Math.floor(b.levy/12),Math.floor(b.money/2),Math.floor(b.rice/2),Math.max(0,Math.floor(b.pop*.085-b.garrison)));
  if(recruit){b.money-=Math.ceil(recruit/3);b.rice-=Math.ceil(recruit/2);b.levy-=recruit;b.pop-=recruit;b.garrison+=recruit;t.total+=recruit;a.stats.levied+=recruit}
 }
 const upkeep=Math.ceil(t.total/620)+pay,food=Math.ceil(t.total/480);
 if(t.cash<upkeep||t.grain<food){
  const loss=Math.min(reserve(s,id),Math.ceil(t.total*.006));t.total-=loss;a.stats.loss+=loss;
 }
 t.cash=Math.max(0,t.cash-upkeep);t.grain=Math.max(0,t.grain-food);
 if(ls.length&&dice(s)<.33){
  const k=one(s,ls),m=s.land[one(s,C[k].links)].owner;
  if(m&&m!==id){
   const v=pair(id,m),rel=stance(s,id,m);
   a.pacts[v]=clamp(rel+(t.policy==='외교'||dice(s)<.38?1:-1),-4,4);
  }
 }
}
// Commitments move between a garrison and one field ledger. A commander's
// personal detachment is already in the national total.
function ledger(s,id){
 const cities=empire(s,id).reduce((x,k)=>x+s.land[k].garrison,0);
 const road=s.realm.columns.reduce((x,a)=>x+(a.fid===id?a.size:0),0);
 const field=(s.war?.contingents||[]).reduce((x,a)=>x+(a.fid===id?a.size:0),0);
 const own=s.fid===id?s.unit.size:0;
 const corps=G.Prov.committed(s,id)+(s.front93?.allies.reduce((u,v)=>u+(v.id===id?v.size:0),0)||0);
 const total=s.nations[id]?.total||0;
 return {total,cities,road,field,own,...(corps?{corps}:{}),reserve:total-cities-road-field-own-corps};
}
function reserve(s,id){return Math.max(0,ledger(s,id).reserve)}
function trim(s,id){
 let debt=-ledger(s,id).reserve;
 if(debt<=0)return;
 for(const n of empire(s,id)){const a=s.land[n],v=Math.min(debt,a.garrison);a.garrison-=v;debt-=v;if(!debt)return}
}
function debit(s,id,n){
 const t=s.nations[id];if(!t)return;
 t.total=Math.max(0,t.total-n);s.realm.stats.loss+=n;
}
function dock(s,col){
 const keys=empire(s,col.fid),n=keys.includes(col.from)?col.from:keys[0];
 if(n)s.land[n].garrison+=col.size;
}
function send(s,id,from,to,amount,opts={}){
 const a=s.land[from],b=s.land[to],q=s.realm,t=s.nations[id];if(!a||!b||!t||!G.exists(s,id)||from===to||!opts.story&&!C[from].links.includes(to))return null;
 if(!opts.relief&&G.Crown?.blocked(s,id,b.owner))return null;
 const source=a.owner===id?a.garrison:reserve(s,id);
 const size=Math.floor(Math.min(source,amount)),food=Math.ceil(size/55),cost=Math.ceil(size/90);
 if(size<120||t.grain<food||t.cash<cost)return null;
 const officer=leader(s,id,from),span=opts.story?4:C[to].terrain==='산지'?3:2;
 if(a.owner===id)a.garrison-=size;
 t.grain-=food;t.cash-=cost;
 const col={uid:++q.serial,fid:id,from,to,target:b.owner,leader:officer,size,initial:size,food,eta:ticks(s)+span,mode:'진군',...opts};
 q.columns.push(col);q.stats.dispatch++;t.last=s.turn;
 if(!opts.relief){q.stats.wars++;G.trace54?.(s,col);say(s,F[id].name+' '+size.toLocaleString()+'명 · '+from+' → '+to+' 진군');G.alertArmy?.(s,col)}
 if(officer)q.stats.moves++;
 return col;
}
function aid(s,col){
 const a=s.land[col.to],def=a.owner;if(!def)return;
 for(const n of C[col.to].links){
  const b=s.land[n],id=b.owner;
  if(!id||s.crown92&&id!==def&&[id,def,col.fid].includes(G.Crown.id)||id!==def&&stance(s,def,id)<3||b.garrison<900||n===col.from)continue;
  const support=send(s,id,n,col.to,b.garrison*.19,{relief:col.uid,eta:ticks(s)+1,mode:'원군'});
  if(support){say(s,n+'에서 '+col.to+' 구원군 출발');return}
 }
}
function plan(s,f,ls){
 if(G.Crown?.is(s)&&f.id===s.fid)return;
 const id=f.id,q=s.realm,t=s.nations[id],pol=t.policy;
 if(s.mode==='history'&&['lu','cao'].includes(id)&&G.year(s)===198&&G.month(s)>=7&&!q.history.h_lu)return;
 if(q.exiles[id]&&s.turn+2>=q.exiles[id].due||t.total<850||t.grain<60||t.cash<35||s.turn-t.last<5||q.columns.some(a=>a.fid===id)||s.war?.enemy===id||s.fid===id&&s.war)return;
 const freq={공격:.24,야심가:.29,신중:.102,내정:.07,외교:.082,방어:.054}[pol];
 if(dice(s)>freq*(G.histMode54(s)==='heroic'?1.42:1)/Math.max(1,ls.length/5))return;
 let best=null;
 for(const n of ls.length?ls:[G.home(s,id)]){
  const city=s.land[n],avail=ls.length?city.garrison:reserve(s,id);
  if(avail<750)continue;
  for(const k of C[n].links){
   const dst=s.land[k],other=dst.owner;
   if(G.truce54(s,id,other)||k===s.war?.site||k===s.war?.origin||q.columns.some(d=>d.to===k)||dst.quiet>s.turn||other===id||stance(s,id,other)>0)continue;
   if(s.mode==='history'&&G.year(s)<=198&&k==='하비'&&other==='lu')continue;
   const count=avail*(pol==='야심가'?.68:.54),def=dst.garrison;
   const score=count*(.8+(G.npcStats(s,G.ruler(s,f))?.cmd||50)*.005)/(500+def*(.9+dst.wall/180)+dst.wall*3);
   const value=score-stance(s,id,other)*.065-(C[k].terrain==='산지'?.22:0)-Math.hypot(C[n].x-C[k].x,C[n].y-C[k].y)/950+dice(s)*.16;
   if(value>({방어:1.45,신중:1.35,야심가:.78}[pol]||1.01)&&(!best||best.value<value))best={n,k,value,count};
  }
 }
 if(best)send(s,id,best.n,best.k,best.count);
}

function endHouse(s,id,winner){
 if(!id||s.lost.includes(id))return;
 const q=s.realm;delete q.exiles[id];q.stats.eliminated++;
 for(const n of G.names){
  if(!G.alive(s,n)||G.house(s,n)!==id||s.npcs[n]?.prisoner)continue;
  const a=G.patch(s,n),r=dice(s);
  a.fid=winner&&r<.45?winner:null;
  if(a.fid)q.stats.defections++;
  else if(winner&&r>.82)q.npcPrison[n]={id:winner,city:G.home(s,winner),due:s.turn+5};
 }
 if(s.fid===id)s.former92={id,year:G.year(s)};
 s.lost.push(id);say(s,F[id].name+' 멸망 · 잔여 장수들이 뿔뿔이 흩어졌다.');
 if(s.fid===id){q.victor=winner;q.order=null;s.trip=null;s.roadEvent=null}
}
function conquer(s,n,id,size,decisive=false){
 const a=s.land[n],old=a.owner,q=s.realm;
 if(G.Crown?.is(s)&&id===s.fid&&old!==id&&old)G.Final.record(s,"capture",n+" 점령",1);
 if(old===id){a.garrison+=size;return}
 if(s.gov91?.post&&old===s.gov91.post.fid)G.Prov.evacuate(s,n);
 if(id==="realm92"&&old&&s.gov91?.cities[n]){const city=s.gov91.cities[n];city.levels[8]=Math.max(0,city.levels[8]-1);city.works=null}
 // The invaders' survivors have already left the road or the tactical ledger.
 if(old){
  const alt=empire(s,old).find(k=>k!==n);
  if(alt)s.land[alt].garrison+=a.garrison;
  for(const [name,p] of Object.entries(q.posts)){
   if(p.fid!==old||p.city!==n||!G.alive(s,name)||s.npcs[name]?.prisoner)continue;
   delete p.to;delete p.eta;
   if(!alt||dice(s)<.21){
    if(name!==G.ruler(s,F[old])&&!s.staff.includes(name)&&!s.retainers.includes(name)){
     if(dice(s)<.5){G.patch(s,name).fid=id;p.fid=id;p.job='항복';q.stats.defections++}
     else q.npcPrison[name]={id,city:n,due:s.turn+4};
     continue;
    }
   }
   if(alt){p.city=alt;p.job='퇴각';q.stats.moves++}
  }
  q.pacts[pair(old,id)]=-4;
 }
 const take=Math.floor(a.money*.28),rice=Math.floor(a.rice*.34);
 s.nations[id].cash+=take;s.nations[id].grain+=rice;a.money-=take;a.rice-=rice;
 Object.assign(a,{owner:id,governor:null,garrison:size,order:clamp(a.order-21),heart:clamp(a.heart-22),wall:Math.max(15,Math.floor(a.wall*.55)),quiet:s.turn+5});
 delete q.exiles[id];q.stats.captures++;say(s,F[id].name+' · '+n+' 함락'+(old?' ('+F[old].name+' 상실)':''));
 for(const k of C[n].links){
  const near=s.land[k].owner;if(near&&near!==id){const key=pair(near,id);q.pacts[key]=clamp((q.pacts[key]||0)-1,-4,4)}
 }
 if(old&&!empire(s,old).length){
  // A field contingent can still recover its base. Resolve the last city after
  // tactical settlement, when fall can actually replace the quiet battle card.
  const inField=s.fid===old&&s.war?.contingents?.length;
  if(!inField&&(decisive||!q.columns.some(x=>x.fid===old)&&s.nations[old].total<4000&&s.war?.defense!==old))endHouse(s,old,id);
  else q.exiles[old]={due:s.turn+4,winner:id};
 }
 if(s.trip?.path.includes(n)||s.trip&&s.city===n){s.trip=null;s.roadEvent=null;say(s,'점령으로 길이 바뀌어 여정을 멈췄다. 경로를 다시 선택하자.')}
 if(!s.war?.ordered&&s.contract?.city===n&&old===s.fid){s.lastJob=s.contract.i;s.contract=null;say(s,'현지 의뢰 중단 · '+n+' 상실')}
 if(s.gov91?.post)G.Prov.reconcile(s);
 if(G.Crown?.is(s)&&(id===s.fid||old===s.fid)){G.Crown.log(s,n+(id===s.fid?" 점령 · 전쟁 복구":" 상실"),1);if(id===s.fid)G.Prov.city(s,n).policy=7}
 if(q.order?.city===n&&old===s.fid&&!s.war){q.order=null;say(s,'명령 취소 · '+n+' 상실')}
}
function remove(s,a){s.realm.columns=s.realm.columns.filter(d=>d!==a)}
function march(s){
 const q=s.realm;
 for(const [name,p] of Object.entries(q.posts))if(p.to&&ticks(s)>=p.eta){
  p.city=p.to;delete p.to;delete p.eta;p.job='도착';q.stats.moves++;
 }
 for(const col of [...q.columns]){
  if(!q.columns.includes(col)||col.eta>ticks(s))continue;
  const a=s.land[col.to],id=col.fid,def=a.owner;
  if(col.leader&&(!G.alive(s,col.leader)||G.house(s,col.leader)!==id))col.leader=leader(s,id,col.from);
  if(!G.exists(s,id)){remove(s,col);if(col.force91)G.Prov.cancel(s,col);G.closeStory?.(s,col.story,'공격군 해산');continue}
  if(col.relief){
   const main=q.columns.find(x=>x.uid===col.relief);
   if(main&&def===id){remove(s,col);a.garrison+=col.size;a.rice+=col.food}
   else if(!main){remove(s,col);dock(s,col)}
   else col.mode='원군 대기';
   continue;
  }
  if(G.Crown?.blocked(s,id,def)||def===id||col.target!==def||s.war?.site===col.to){
   remove(s,col);dock(s,col);if(col.force91)G.Prov.cancel(s,col);G.closeStory?.(s,col.story,'전황 변경');continue;
  }
  if(col.mode==='진군'){
   col.mode='포위';if(q.history[col.story])q.history[col.story].status='포위';col.eta=ticks(s)+(col.story==='h_jing'?1:col.story==='h_lu'||col.story==='h_shu'?4:col.story?5:3);aid(s,col);if(!col.force91&&!col.delegate91)G.alertArmy?.(s,col);continue;
  }
  const supports=q.columns.filter(x=>x.relief===col.uid&&x.eta<=ticks(s));
  if(col.leader&&G.alive(s,col.leader)){
   const p=G.patch(s,col.leader);p.merit=(p.merit||0)+3;
  }
  const power=(col.quality91||1)*col.size*(col.story==='h_lu'?.84:1)*(.78+(G.npcStats(s,col.leader)?.cmd||46)*.005)*(.65+dice(s)*.67);
  // In the civil war the garrison contests the outer camps. Only troops
  // holding the pass enjoy full cover. Supplies and relief sustain the screen.
  const northern=col.story==='you54';
  const officer=northern?G.npcStats(s,leader(s,def,col.to))?.cmd||50:0;
  const cover=northern?.68+a.wall*.0018+a.heart*.001+officer*.00085+
   G.clamp((a.rice-col.food*3)/6000,-.07,.06):.77+a.wall*.005+a.heart*.0024;
  const shield=G.Prov.defense(s,col.to)+(a.garrison+supports.reduce((v,b)=>v+b.size,0))*cover+180;
  if(col.story==='you54')G.trace55?.(s,{site:col.to,leader:col.leader,cmd:G.npcStats(s,col.leader)?.cmd||46,def:leader(s,def,col.to),atk:col.size,g:a.garrison,help:supports.reduce((v,b)=>v+b.size,0),food:col.food,rice:a.rice,wall:a.wall,heart:a.heart,power,shield});
  const resolve=s.gov91?.post&&G.Crown?.resolve(s,col,power,shield);
  const won=(resolve?resolve.power>resolve.shield:power>shield)||a.heart<11;
  if(won&&col.leader&&G.alive(s,col.leader))G.patch(s,col.leader).merit+=12;
  const lost=Math.floor(col.size*(resolve?.withdraw?.075:won?.13:Math.min(col.limit?col.limit/100:.67,.35+dice(s)*.32)*(col.style==="생존"?.68:1))),dl=Math.floor(a.garrison*(won?.51:.18));
  col.size-=lost;debit(s,id,lost);a.garrison-=dl;debit(s,def,dl);remove(s,col);
  for(const x of supports){remove(s,x);const cost=Math.floor(x.size*.16);x.size-=cost;debit(s,x.fid,cost);dock(s,x)}
  G.Prov.result(s,col,won,lost,dl);
  G.report54?.(s,col,won);
  if(won&&!col.raid)conquer(s,col.to,id,col.size);
  else{dock(s,col);a.wall=Math.max(10,a.wall-9);say(s,col.to+' 방어 성공 · '+F[id].name+' 퇴각')}
  if(q.order?.column===col.uid){q.order=null;s.favor=clamp(s.favor-3);s.stats.loy=clamp(s.stats.loy-3);say(s,'소집 종료 · 참전하지 못했다.')}
  if(col.story)G.worldResult?.(s,col,won);
 }
}
function tickRealm(s,c){
 const q=s.realm;if(!q)return;
 G.refreshWorld(s);
 if(s.gov91)G.Prov.tick(s);
 if(q.lastMonth!==s.turn){
  q.lastMonth=s.turn;
  if(G.month(s)===1)birthdays(s);
  const pay={};for(const p of Object.values(q.posts))if(p.fid)pay[p.fid]=(pay[p.fid]||0)+2;
  for(const f of G.active(s))economy(s,f,empire(s,f.id),pay[f.id]||0);
  officers(s);
  for(const f of G.active(s))plan(s,f,empire(s,f.id));
  for(const [id,x] of Object.entries(q.exiles))if(!G.exists(s,id)||empire(s,id).length)delete q.exiles[id];else if(s.turn>=x.due&&!q.columns.some(a=>a.fid===id)&&!(s.war&&s.fid===id))endHouse(s,id,x.winner);
  if(G.month(s)===1){
   const top=G.active(s).map(f=>[f.id,empire(s,f.id).length,s.nations[f.id].total]).sort((a,b)=>b[1]-a[1]);
   q.yearbook.unshift({year:G.year(s),powers:top});if(q.yearbook.length>12)q.yearbook.pop();
   if(top.length)say(s,'연초 정세 · '+F[top[0][0]].name+' '+top[0][1]+'개 거점');
  }
 }
 march(s);
 if(!s.crown92?.united){G.checkHistory?.(s);G.regionTick54(s);G.orderTick?.(s,c)}
 if(s.quest&&ticks(s)>s.quest.due)G.crisis(s,c,'시한 경과');
 if(s.contract&&ticks(s)>s.contract.due){s.lastJob=s.contract.i;s.contract=null;c.notes.push('지역 의뢰 기한 만료')}
 G.refreshWorld(s);
 if(s.gov91?.post)G.Prov.reconcile(s);
 if(s.crown92)G.Crown.tick(s,c);
 G.Final?.tick(s,c);
 if(s.news.length>48)s.news.length=48;
}
Object.assign(G,{npcAge,dice,one,empire,stance,say,policy,initRealm,syncMap,busy,leader,ledger,reserve,trim,debit,dock,send,endHouse,conquer,removeColumn:remove,tickRealm});
})();
SG.validRealm=s=>{
 const q=s.realm,nat=n=>Number.isSafeInteger(n)&&n>=0,has=(a,n)=>Object.hasOwn(a,n),city=k=>has(SG.cities,k),person=n=>has(SG.people,n),nation=k=>has(s.nations,k);
 if(!q||!nat(q.seed)||!nat(q.serial)||!Array.isArray(q.columns)||!q.auto||!['공격','균형','생존','방어'].includes(q.auto.style)||![1,2,4].includes(q.auto.speed))return false;
 const safe=t=>typeof t==='string'&&!/[<>]/.test(t);
 const clean=o=>o===null||typeof o==='boolean'||typeof o==='number'&&Number.isFinite(o)||safe(o)||typeof o==='object'&&Object.entries(o).every(([k,v])=>safe(k)&&!['constructor','prototype','__proto__'].includes(k)&&clean(v));
 if(!clean(q)||!clean(s.war)||!['posts','pacts','chiefs','exiles','npcPrison','history','stats'].every(k=>q[k]&&typeof q[k]==='object'&&!Array.isArray(q[k]))||!['reports','yearbook','titles','feed'].every(k=>Array.isArray(q[k])))return false;
 if(!['ordersWon','failures','glory','lastMonth'].every(k=>nat(q[k]))||!q.feed.every(safe)||!q.titles.every(safe)||!q.yearbook.every(x=>x.powers.every(([id,n])=>nation(id)&&nat(n))))return false;
 const o=q.order;if(o&&(!nat(o.type)||!SG.duties[o.type]||!city(o.city)||!nation(o.fid)||!safe(o.text)||!safe(o.issuer)||!nat(o.due)||!nat(o.startDue)))return false;
 if(!SG.towns.every(k=>['pop','levy','rice','money','farm','shop','order','heart','wall'].every(n=>nat(s.land[k][n]))&&(!s.land[k].governor||person(s.land[k].governor))))return false;
 if(!Object.entries(q.posts).every(([n,a])=>person(n)&&city(a.city)&&(!a.to||city(a.to)&&nat(a.eta))&&(!a.fid||nation(a.fid))&&safe(a.job)))return false;
 if(!q.columns.every(a=>nat(a.uid)&&nation(a.fid)&&city(a.from)&&city(a.to)&&nat(a.size)&&nat(a.eta)&&(!a.leader||person(a.leader))&&(!a.target||nation(a.target))&&(!a.story||Object.hasOwn(SG.battleNames54,a.story)||SG.byId[a.story]?.parties)))return false;
 return new Set(q.columns.map(a=>a.uid)).size===q.columns.length&&SG.validFront(s);
};
