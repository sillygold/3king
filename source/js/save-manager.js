(()=>{
const VERSION=60,key='samgukji.life.v60',v56='samgukji.life.v56',v55='samgukji.life.v55',v54='samgukji.life.v54',v53='samgukji.life.v53',v52='samgukji.life.v52',v51='samgukji.life.v51',v5='samgukji.life.v5',v41='samgukji.life.v41',v4='samgukji.life.v4',prevKey='samgukji.life.v3',old='samgukji.life.v2',legacy='samgukji_survival_endings_v1';
const validId=(obj,id)=>typeof id==='string'&&Object.hasOwn(obj,id);
const integer=(v,max=1e9,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const str=v=>typeof v==='string'&&v.length<=512;
const array=(v,fn)=>Array.isArray(v)&&v.every(fn);
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
function checkAdventure(s){
 const G=SG,person=n=>validId(G.people,n),faction=id=>validId(G.factions,id);
 const object=(o,f)=>record(o)&&Object.entries(o).every(([k,v])=>f(k,v));
 const unique=(a,f)=>array(a,f)&&new Set(a).size===a.length;
 if(!object(s.pack,(k,v)=>(validId(G.items,k)||validId(G.goods,k))&&integer(v,1000000,1)))return false;
 if(!object(s.equip,(t,n)=>validId(G.items,n)&&String(G.items[n].t)===t&&s.pack[n]))return false;
 if(!object(s.owners,(k,n)=>validId(G.heirlooms,k)&&(n==='나'?s.pack[k]===1:person(n)&&!s.pack[k]))||Object.keys(s.owners).length!==Object.keys(G.heirlooms).length)return false;
 if(!object(s.skills,(k,v)=>validId(G.skills,k)&&integer(v,50,1))||!object(s.activeSkills,(f,k)=>validId(G.skills,k)&&String(G.skills[k].f)===f&&s.skills[k]))return false;
 if(!object(s.training,(k,v)=>G.K.includes(k)&&integer(v))||!object(s.market,(k,v)=>integer(v.turn,s.turn)&&integer(v.sold,16)))return false;
 if(s.porters!=null&&!integer(s.porters,5))return false;
 if(!unique(s.retainers,person)||!unique(s.claims,k=>validId(G.goals,k))||!object(s.done,(id,x)=>integer(+id,G.quests.length-1)&&x===true))return false;
 if(!['streak','wars','wonWars','explored','discoveries','foundGear'].every(k=>integer(s[k]))||!str(s.home)||!str(s.tale)||!record(s.heard)||!record(s.tutorial))return false;
 if(s.fractions54&&(!record(s.fractions54)||!Object.entries(s.fractions54).every(([k,a])=>G.K.includes(k)&&array(a,x=>integer(x,2500))&&a.length===4&&a[1]<a[2])))return false;
 if(s.realm?.saga54?.later55&&!array(s.realm.saga54.later55,id=>validId(G.catalog54,id)&&(G.optional55(G.catalog54[id])||s.realm.saga54.hold61?.[id]?.inbox93&&!G.catalog54[id].north)))return false;
 if(s.realm?.ops55&&(!array(s.realm.ops55,x=>integer(x.id,11)&&integer(x.at)&&G.regions.includes(x.region)&&faction(x.enemy)&&typeof x.won==='boolean')||s.realm.ops55.length>24))return false;
 if(s.rescue55!=null&&!integer(s.rescue55))return false;
 if(s.auto54&&(!record(s.auto54)||!Object.entries(s.auto54).every(([k,v])=>k==='task'?str(v):typeof v==='boolean')))return false;
 if(s.history54&&!['classic','open','heroic'].includes(s.history54)||s.life54&&!['long','historic','never'].includes(s.life54)||s.death54&&!['hero','standard','hard'].includes(s.death54))return false;
 if(s.normal101!=null&&typeof s.normal101!=='boolean'||s.pace!=null&&!Object.hasOwn(G.paces,s.pace))return false;
 if(s.log.some(x=>x.detail52!=null&&(!record(x.detail52)||!G.K.includes(x.detail52.k)||!'level after base method age speed b efficiency rate repeat n'.split(' ').every(k=>Number.isFinite(x.detail52[k])))))return false;
 if(s.news.some(x=>!['간접','소식'].includes(x.how))||s.log.some(x=>x.rounds!=null&&!array(x.rounds,str)||x.growth!=null&&!array(x.growth,a=>G.K.includes(a.k)&&integer(a.xp,3000)&&integer(a.need,3000))))return false;
 const p=s.quest,u=s.unit,w=s.war,b=s.battle;
 if(p&&(!integer(p.id,G.quests.length-1)||s.done[p.id]||!integer(p.step,4)||p.step===4&&!G.quests[p.id].epilogue||p.final!=null&&!integer(p.final,1)||!integer(p.hits,4)||!integer(p.due)||!faction(p.fid)||!G.regions.includes(p.place)||
    !(person(p.patron)||p.patron==='마을 어른')||p.enemy!==null&&!person(p.enemy)||!array(p.route,i=>integer(i,1))))return false;
 if(!record(u)||!G.types(s).includes(u.type)||!integer(u.size,10000)||!integer(u.xp)||!['morale','fatigue','arms','drill','food'].every(k=>integer(u[k],100))||u.deputy&&!person(u.deputy))return false;
 if(w&&(![...Object.keys(G.campaigns),'border','raid'].includes(w.id)||![...Object.values(G.campaigns).map(a=>a[0]),'변경의 불길','산성 탈환',...Object.values(G.battleNames54)].includes(w.name)||
    !['맑음','폭우','안개','강풍'].includes(w.weather)||!['야전','기습전','매복전','공성전','수성전','수전','추격전','후퇴전'].includes(w.terrain)||
    !integer(w.wave,1)||!integer(w.stage,6)||!integer(w.round,14)||!integer(w.foes)||!integer(w.scout)||!integer(w.aux,10)||!G.troops.includes(w.enemyType)||
    w.enemy&&!faction(w.enemy)||w.officer&&!person(w.officer)||!array(w.log,str)))return false;
 if(b?.from?.war&&w?.stage!==4||b?.from?.quest&&p?.step!==2)return false;
 return true;
}
function validate(s){
 try{
  if(SG.Final&&!SG.Final.valid(s)||SG.Crown&&!SG.Crown.valid(s)||!SG.Prov.valid(s)||!SG.Kin.valid(s)||!SG.Kin.checkItems(s)||!SG.L.checkArc(s)||!SG.L.checkCup(s)||!SG.L.checkGear(s)||!SG.L.valid(s)||!SG.valid51(s)||!SG.validBatch55(s))return false;
  if(!record(s)||!str(s.name)||!s.name.trim()||s.name.length>12||!validId(SG.factions,s.fid)||!validId(SG.origins,s.origin)||
    !['army','civil','strategist'].includes(s.path)||!['history','fiction'].includes(s.mode)||!integer(s.start)||!SG.valid4(s)||!SG.valid41(s)||!SG.validRealm(s)||
    !(s.era===s.start||s.era==='chaos'&&s.mode==='fiction'&&s.start===184)||!integer(s.turn)||!integer(s.age,22,15)||!integer(s.rank,SG.ranks(s).length-1)||
    !integer(s.favor,100)||typeof s.vacancy!=='boolean'||!integer(s.earned)||!integer(s.renown)||s.end!==null&&!validId(SG.endings,s.end))return false;
  if(!record(s.stats)||!Object.keys(SG.labels).every(k=>integer(s.stats[k],['merit','gold'].includes(k)?999999999:k==='hp'?110:100)))return false;
  for(const k of ['moves','milestones','changes','choices','recent'])if(!array(s[k],str))return false;
  for(const k of ['preserved','lost'])if(!array(s[k],id=>validId(SG.factions,id)))return false;
  if(!record(s.bonds)||!Object.entries(s.bonds).every(([id,n])=>validId(SG.people,id)&&integer(n,100,-100)))return false;
  if(!record(s.flags)||!Object.values(s.flags).every(v=>typeof v==='boolean')||!record(s.seen)||!Object.values(s.seen).every(n=>integer(n,s.turn)))return false;
  if(!array(s.log,x=>[x.date,x.title,x.choice,x.result].every(str)&&array(x.notes,str)&&array(x.deltas,d=>validId(SG.labels,d.key)&&integer(d.n,1e9,-1e9))))return false;
  if(s.treaty!==null&&!(validId(SG.factions,s.treaty.a)&&validId(SG.factions,s.treaty.b)&&typeof s.treaty.ally==='boolean'))return false;
  if(!str(s.card)||!extra(s)||s.mode==='history'&&s.treaty)return false;
  // draw() defers the fall event until the deployed force has settled.
  // validRealm already checked the deployed front and both contingents.
  if(!s.end&&SG.expired(s)&&s.card!=='fall'&&!s.captive){
   const w=s.war;
   if(s.card!=='quiet'||!w||w.contingents[0].fid!==s.fid||w.started>SG.ticks(s))return false;
  }
  if(!s.end&&SG.byId[s.card]?.dynamic&&(!SG.alive(s,s.actor)||s.npcs[s.actor]?.prisoner))return false;
  const e=SG.current(s);if(!e?.choices?.length)return false;
  if(!s.end){
   if(e.group!=='상황'&&!SG.matches(s,e))return false;
   if(!SG.factions[s.fid].free&&!SG.expired(s)&&!SG.active(s).some(f=>f.id===s.fid))return false;
   if(e.id==='treaty'&&s.mode!=='fiction'||s.mode==='history'&&s.treaty)return false;
   if(e.id==='promote'&&!SG.eligible(s)||e.id==='fall'&&!SG.expired(s)||!s.stats.hp)return false;
   if(e.id==='courtMartial'&&s.stats.loy||e.id==='ill'&&s.stats.stress<100||e.id==='poor'&&s.stats.gold)return false;
  }
  return true;
 }catch{return false}
}
function extra(s){
 const G=SG,person=k=>validId(G.people,k),faction=k=>validId(G.factions,k);
 const nums=o=>record(o)&&Object.values(o).every(v=>integer(v,1e9,-1e9));
 if(!G.talents.some(t=>t[0]===s.talent)||!array(s.traits,n=>validId(G.traits,n))||!G.K.every(k=>integer(s.cap[k],100)&&integer(s.xp[k],3000)))return false;
 if(![s.staff,s.favorites].every(a=>array(a,person))||!array(s.hires,str)||!array(s.also,k=>validId(G.endings,k))||s.goal&&!validId(G.goals,s.goal))return false;
 if(![s.npcs,s.regents,s.stories,s.practice].every(record)||![s.count,s.flagTime,s.labor,s.diplomacy,s.conditions].every(nums))return false;
 if(!Object.keys(s.conditions).every(n=>['가벼운부상','중상','만성질환','전염병','과로','노환'].includes(n)))return false;
 if(s.lastFound&&!person(s.lastFound)||s.practice.key&&(!G.K.includes(s.practice.key)||!integer(s.practice.n)))return false;
 if(!['training','started','completed','visits','oaths','moves','pupils','losses','promotions','patients','recruits','enemies','duels','debates','field','giant','lessons','betrayals','captives','interrupted'].every(k=>integer(s.count[k])))return false;
 if(!['exhaustions','since','injuries','habits','medicine','commendation'].every(k=>integer(s[k])))return false;
 if(s.actor&&!person(s.actor)||s.foe&&!faction(s.foe)||s.duelDue&&(!person(s.duelDue.n)||!integer(s.duelDue.due)))return false;
 if(!Object.entries(s.regents).every(([fid,n])=>faction(fid)&&person(n)))return false;
 for(const [n,a] of Object.entries(s.npcs)){
  if(!person(n)||!record(a)||a.fid!=null&&!faction(a.fid))return false;
  for(const [k,v] of Object.entries(a)){
   if(!['fid','post','teacher','pupil','oath','lessons','prisoner','health','dead','loyalty','rival','sat','merit','trust','lastHire','failures','hurtUntil',...G.K].includes(k))return false;
   if(k==='post'?!str(v):k!=='fid'&&typeof v!=='boolean'&&!integer(v,1e9,-100))return false;
  }
 }
 for(const [arc,h] of Object.entries(s.stories))if(!integer(h.due)||!G.byId[h.next]?.stage||G.byId[h.next].arc!==arc||h.name&&!person(h.name)||!faction(h.fid))return false;
 if(['duel','debate'].includes(s.pending?.method)||!array(s.offers,o=>!['duel','debate'].includes(o.method)&&person(o.n)&&faction(o.fid)&&integer(o.due)&&(!o.target||faction(o.target))))return false;
 if(s.pending){
  const {id,n,target}=s.pending;
  if(id!==s.card||!['reply','scout','rescue','rematch'].includes(id)||id!=='rescue'&&!(person(n)||n==='밀사')||target&&!G.exists(s,target))return false;
 }
 if(s.battle){
  const b=s.battle;
  if(s.end||!person(b.name)||!G.alive(s,b.name)||b.from?.invite||!['battle','duel','debate'].includes(b.type)||b.talk!==(b.type==='debate')||!integer(b.round,12,1)||b.feint!=null&&!integer(b.feint,100)||!array(b.history,n=>str(n)&&!/(NaN|Infinity|undefined)/.test(n))||!G.legal(b,b.enemy,b.intent))return false;
  if(b.from&&!b.from.war&&!b.from.invite&&!b.from.quest&&(b.from.id!==s.card||!integer(b.from.index,G.current(s).choices.length-1)))return false;
  if(!str(b.enemy.personality)||![b.enemy,b.me].every(a=>integer(a.life,100,1)&&integer(a.energy,100)&&integer(a.hp,110)&&integer(a.status,2)&&integer(a.repeat,12)&&integer(a.last,6,-1)&&G.K.every(k=>integer(a[k],a===b.me?200:100))))return false;
 }
 return s.log.every(x=>x.exp===undefined||nums(x.exp));
}
function migrate(s){
 // Repeatable conversion. Existing stats, age and timestamps remain untouched.
 let seed=(s.turn||0)+701;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 SG.defaults(s,random);s.traits=s.traits.filter(k=>k!=='허약');
 if(!s.traits.length)s.traits.push('자립심');
 for(const k in s.flags)s.flagTime[k]=s.turn;
 if(s.flags.lubu)SG.patch(s,'여포').oath=true;
 if(s.flags.gaoping&&!s.preserved.includes('caoshuang'))s.preserved.push('caoshuang');
 if(!s.end){
  if(SG.expired(s)&&SG.factions[s.fid].heir)SG.transfer(s,SG.factions[s.fid].heir,[],'계승');
  if(SG.expired(s)||s.card==='promote'&&!SG.eligible(s)||s.card==='fall'||SG.byId[s.card]&&!SG.matches(s,SG.byId[s.card]))s.card=SG.draw(s,random);
 }
 return s;
}
function vault(storage,warning=()=>{}){
 const memory=new Map();
 function read(k){
  if(memory.has(k))return memory.get(k);
  try{return storage.getItem(k)}catch{warning('이 브라우저에서는 저장소를 사용할 수 없습니다. 백업을 내려받으세요.');return null}
 }
 function write(k,obj){
  const raw=JSON.stringify(obj);
  memory.set(k,raw);
  try{storage.setItem(k,raw);memory.delete(k)}catch{warning('기기 저장 실패 · 잃지 않도록 저장 파일을 내보내세요.')}
 }
 const decode=raw=>{
  try{
   const data=JSON.parse(raw);
   if(data.dataVersion!=null&&data.dataVersion!=='1.0.1'&&data.dataVersion!=='0.9.3'&&data.dataVersion!=='0.9.2')throw Error('알 수 없는 데이터 버전');
   if([2,3].includes(data.version)){
    const s=data.state;
    if(data.version===2)migrate(s);
    SG.init4(s,()=>.45,false);
    if(SG.cap(s))s.unit.size=Math.min(SG.cap(s),10);
    if(s.battle&&s.battle.from&&SG.byId[s.card]?.parties&&!SG.matches(s,SG.byId[s.card]))s.battle=null;
    if(!s.battle&&!s.end&&(SG.byId[s.card]&&!SG.matches(s,SG.byId[s.card])||s.card==='promote'&&!SG.eligible(s)))s.card=SG.draw(s,()=>.4);
    data.migrated=data.version;data.version=4
   }
   if(data.version===4){SG.upgrade41(data.state);data.migrated=data.migrated||4;data.version=41}
   if(data.version===41){SG.initRealm(data.state,()=>.51,true);data.migrated=data.migrated||41;data.version=5}
   if(data.version===5){SG.upgrade51(data.state);data.migrated=data.migrated||5;data.version=51}
   if(data.version===51){
    const s=data.state;
    if(!s.battle&&!s.end&&SG.byId[s.card]&&!SG.matches(s,SG.byId[s.card]))s.card=SG.draw(s,()=>.52);
    data.migrated=data.migrated||51;data.version=52;
   }
   if(data.version===52){
    const s=data.state,b=s.battle,old=o=>['duel','debate'].includes(o?.method);
    if(b&&(b.type==='hire'||b.from?.invite)){b.type=b.talk?'debate':'duel';b.from=null}
    s.offers=s.offers.filter(o=>!old(o));
    if(old(s.pending)){s.pending=null;s.card='quiet';s.showCard=false}
    if(s.captive&&!b&&!s.end&&!s.war){s.card='rescue';s.pending={id:'rescue'};s.showCard=true}
    data.migrated=data.migrated||52;data.version=53;
   }
   if(data.version===53){
    const s=data.state;delete s.fractions54;
    SG.switch54(s,s.pace||'fast',true);
    data.migrated=data.migrated||53;data.version=54;
   }
   if(data.version===54){
    data.version=55;data.migrated=data.migrated||54;
   }
   if(data.version===55){data.version=56;data.migrated=data.migrated||55}
   if(data.version===56&&validate(data.state)){SG.H.init(data.state);data.version=60;data.migrated=data.migrated||56}
   if(data.version===VERSION&&SG.H.valid(data.state)&&integer(data.time,1e14)&&validate(data.state)){SG.H.init(data.state);SG.Kin.migrate(data.state);return data;}
  }catch{}
  throw Error('저장 파일이 손상되었거나 지원하지 않는 버전입니다.');
 };
 const load=i=>{
  let damaged=false;
  for(const prefix of [key,v56,v55,v54,v53,v52,v51,v5,v41,v4,prevKey,old]){
   for(const suffix of ['','.bak']){
    const blob=read(prefix+'.'+i+suffix);
    if(blob==null)continue;
    try{
     const d=decode(blob);
     if(damaged||suffix)d.recovered=true;
     return d;
    }catch{damaged=true}
   }
  }
  return damaged?{error:true}:null;
 };
 const ids=new Set();
 for(const id of [legacy,old+'.book',prevKey+'.book',v4+'.book',v41+'.book',v5+'.book',v51+'.book',v52+'.book',v53+'.book',v54+'.book',v55+'.book',v56+'.book',key+'.book']){
  try{const a=JSON.parse(read(id));if(Array.isArray(a))a.filter(k=>validId(SG.endings,k)).forEach(k=>ids.add(k))}catch{}
 }
 const settings={pace:SG.defaultPace,grid53:false,noFX:false,sound:true,volume:45,simple:false,music:false};
 const setSettings=o=>{if(typeof o?.sound==='boolean'&&integer(o.volume,100))Object.assign(settings,{pace:['hero','fast','real'].includes(o.pace)?o.pace:SG.defaultPace,grid53:o.grid53===true,noFX:o.noFX===true,sound:o.sound,volume:o.volume,low:o.low===true,simple:o.simple===true,music:o.music===true})};
 try{setSettings(JSON.parse(read(key+'.settings')??read(v56+'.settings')??read(v55+'.settings')??read(v54+'.settings')??read(v53+'.settings')??read(v52+'.settings')??read(v51+'.settings')??read(v5+'.settings')??read(v41+'.settings')??read(v4+'.settings')??read(prevKey+'.settings')??read(old+'.settings')))}catch{}
 function sync(){write(key+'.settings',settings);write(key+'.book',[...ids]);if(!memory.size)warning('')}
 // Never replace a good slot if its previous revision cannot be backed up.
 const names=['pre','post','d0','d1','d2','d3','d4'];
 const archive=(k,n)=>k+'.v93.'+n;
 function snapshots(i){
  const list=[];
  for(const n of names)try{const raw=storage.getItem(archive(key+'.'+i,n));if(raw)list.push({n,raw,...decode(raw)})}catch{}
  return list.sort((a,b)=>b.time-a.time)
 }
 function safePut(k,v){
  try{storage.setItem(k,v)}catch(err){
   if(!storage.removeItem||!['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes(err.name))throw err;
   const pool=[1,2,3].flatMap(i=>snapshots(i).filter(a=>a.n[0]==='d').map(a=>({k:archive(key+'.'+i,a.n),time:a.time}))).sort((a,b)=>a.time-b.time);
   for(const a of pool){storage.removeItem(a.k);try{storage.setItem(k,v);return}catch{}}
   throw err
  }
 }
 function moment(i,n,s){
  if(!['pre','post'].includes(n)||!validate(s)||!SG.H.valid(s))return false;
  try{const raw=JSON.stringify({version:VERSION,dataVersion:'1.0.1',time:Date.now(),state:s}),k=archive(key+'.'+i,n);decode(raw);safePut(k,raw);return storage.getItem(k)===raw}catch{return false}
 }
 function storeSlot(k,raw){
  const prev=storage.getItem(k);
  if(prev && prev!==raw){
   let ok=false;try{decode(prev);ok=true}catch{}
   if(ok)safePut(k+'.bak',prev);
  }
  safePut(k,raw);
  try{
   const a=JSON.parse(raw).state;
   if(SG.ticks(a)>0&&SG.ticks(a)%9===0){
    const dest=archive(k,'d'+Math.floor(SG.ticks(a)/9)%5);
    if(SG.ticks(JSON.parse(storage.getItem(dest))?.state||{turn:-1,phase:0})!==SG.ticks(a))storage.setItem(dest,raw)
   }
  }catch{}
  if(storage.getItem(k)!==raw)throw Error('저장 확인 실패');
 }
 function save(i,s){
  if(s&&s.pack&&s.retainers&&s.npcs&&!s.armory8&&validate(s)){try{SG.Kin.migrate(s)}catch(e){delete s.armory8;warning(e.message);return false}}
  const k=key+'.'+i,data={version:VERSION,dataVersion:'1.0.1',time:Date.now(),state:s};
  const raw=JSON.stringify(data);memory.set(k,raw);
  if(!validate(s)||!SG.H.valid(s)){warning('저장 검증 실패');return false}
  if(s.end)for(const a of [s.end,...s.also])ids.add(a);
  sync();
  try{
   if(memory.has(key+'.settings')||memory.has(key+'.book'))throw Error('설정 저장 실패');
   storeSlot(k,raw);memory.delete(k);
  }catch{warning('기기 저장 실패');return false}
  if(!memory.size)warning('');
  return !memory.size;
 }
 function backup(i){
  const d=load(i);
  if(memory.has(key+'.'+i))return JSON.stringify({...JSON.parse(memory.get(key+'.'+i)),book:[...ids],settings});
  if(!d?.state)throw Error('내보낼 저장이 없습니다.');
  return JSON.stringify({...d,book:[...ids],settings});
 }
 function restore(i,raw){
  const d=decode(raw);
  if(d.book===undefined&&d.settings===undefined){d.book=[];d.settings={...settings}}
  if(!array(d.book,id=>validId(SG.endings,id))||!integer(d.settings?.volume,100)||typeof d.settings.sound!=='boolean')throw Error('도감 또는 설정 정보가 올바르지 않습니다.');
  d.book.forEach(k=>ids.add(k));
  setSettings(d.settings);
  save(i,d.state);
  return d.state;
 }
 const raw=i=>read(key+'.'+i)??read(v56+'.'+i)??read(v55+'.'+i)??read(v54+'.'+i)??read(v53+'.'+i)??read(v52+'.'+i)??read(v51+'.'+i)??read(v5+'.'+i)??read(v41+'.'+i)??read(v4+'.'+i)??read(prevKey+'.'+i)??read(old+'.'+i);
 function retry(){
  for(const [k,v] of memory)try{if(/\.\d$/.test(k)){decode(v);storeSlot(k,v)}else storage.setItem(k,v);memory.delete(k)}catch{}
  if(!memory.size)warning('');
  return !memory.size;
 }
 function transaction(i,s){
  if(memory.size||!validate(s)||!SG.H.valid(s))return false;
  const k=key+'.'+i;
  try{storeSlot(k,JSON.stringify({version:VERSION,dataVersion:'1.0.1',time:Date.now(),state:s}));return true}
  catch{warning('정청 저장 실패 · 변경 취소');return false}
 }
 return {moment,snapshots,transaction,retry,failed:()=>!!memory.size,ids,settings,sync,save,load,backup,restore,raw};
}
Object.assign(SG,{vault,validate,migrate,VERSION,checkAdventure});
})();
