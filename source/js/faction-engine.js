(()=>{
const G=SG,{list,factions:F,people,reigns,year,month,pick}=G;
const jobs=list.filter(f=>f.free);
// Extra months let historical crises occur before evaluating a collapse.
const last={liuyu:[193,12],zhang:[214,9],luZ:[215,12],yuanG:[238,10],dong:[192,6],zan:[199,5],shu:[263,12],wu:[280,4],he:[189,9],ten:[189,9],hanfu:[191,10],zhangji:[196,9],caoshuang:[249,3],songjian:[214,10]};
for(const f of list){
 f.startKey=f.from*12+(f.fromMonth||1);
 const [y,m]=last[f.id]||[f.end-1,12];f.endKey=y*12+m;
}
F.xiu.startKey=196*12+10;
const time=s=>year(s)*12+month(s);
function available(mode,y,kind='all'){
 const key=y*12+1;
 return list.filter(f=>kind==='free'?f.free:!f.free&&(mode==='fiction'||f.startKey<=key&&key<=f.endKey)&&
 (kind==='main'?f.major:kind==='minor'?!f.major:true));
}
function resolve(opts,r=Math.random){
 if(['full','chaos'].includes(opts.kind)||opts.kind==='direct'&&opts.era==='random'){
  const f=opts.kind==='direct'?F[opts.id]:pick(list.filter(v=>!v.free),r);
  if(!f||f.free)throw Error('소속을 선택하세요.');
  if(opts.mode==='fiction'||opts.kind==='chaos')return {start:184,fid:f.id};
  const possible=Object.keys(G.eras).filter(y=>available('history',+y).includes(f));
  const key=possible.length?+pick(possible,r)*12+1:f.startKey;
  return {fid:f.id,start:Math.floor((key-1)/12),offset:(key-1)%12};
 }
 const start=opts.era==='random'?+pick(Object.keys(G.eras),r):opts.era==='chaos'?184:+opts.era;
 const pool=available(opts.mode,start,opts.kind);
 const chosen=opts.kind==='direct'||(opts.kind==='free'&&opts.id)?pool.find(f=>f.id===opts.id):pick(pool,r);
 if(!chosen)throw Error('선택한 조건에 맞는 세력이 없습니다. 시대나 소속을 바꿔 주세요.');
 return {start,fid:chosen.id};
}
const cache=new WeakMap();
function world(s){
 const t=time(s),prev=cache.get(s),front=s.war?.contingents?s.war:null;
 if(prev&&prev.peace===!!s.crown92?.united&&prev.country===s.crown92?.faction&&prev.front===front&&prev.t===t&&prev.n===s.preserved.length&&prev.l===s.lost.length&&prev.mode===s.mode)return prev;
 const blocked=new Set();
 if(s.mode==='history')for(const id of s.preserved){
  let next=F[id].heir;
  while(next&&!blocked.has(next)){blocked.add(next);next=F[next].heir}
 }
 const all=list.filter(f=>!f.free&&!blocked.has(f.id)&&!s.lost.includes(f.id)&&(s.mode==='fiction'||front&&[s.fid,front.enemy,front.sideId].includes(f.id)||s.preserved.includes(f.id)||f.startKey<=t&&t<=f.endKey));
 if(s.crown92&&!s.lost.includes("realm92"))all.push(s.crown92.faction);
 for(const a of s.final93?.archives||[])if(!a.dead&&!s.lost.includes(a.id))all.push(a.faction);
 if(s.crown92?.united&&!s.lost.includes('realm92'))all.splice(0,all.length,s.crown92.faction);
 const w={peace:!!s.crown92?.united,country:s.crown92?.faction,t,front,n:s.preserved.length,l:s.lost.length,mode:s.mode,all,ids:new Set(all.map(f=>f.id)),blocked};
 cache.set(s,w);return w;
}
function active(s){return world(s).all}
function exists(s,id){return !!F[id]&&(F[id].free||world(s).ids.has(id))}
function expired(s){return !exists(s,s.fid)}
const rescue={유우:'you54',조조:'fleet',장각:'yellow',동탁:'dong',공손찬:'zan',여포:'lu',원소:'shao',관우:'jing',전위:'dian',하진:'eunuch',공손연:'fort',손견:'jianSaved',조상:'gaoping',제갈량:'stars',유비:'yiling',진궁:'lu',고순:'lu'};
function alive(s,id){
 const p=people[id];if(!p||s.npcs?.[id]?.dead)return false;
 if(s.mode==='fiction')return true;
 // Keep the active cast until the ongoing battle is resolved, even on New Year.
 const w=s.war;
 if(w?.contingents&&(w.general===id||w.officer===id||w.id==='h_lu'&&id==='여포'||w.grid?.units?.some(u=>u.leader===id)))return true;
 if(p.first>year(s)||p.birth&&p.birth>year(s))return false;
 return !!(s.flags[rescue[id]]||s.flags.north&&id==='제갈량')||year(s)<=p.until;
}
function nominal(s,f){
 if(s.regents?.[f.id])return s.regents[f.id];
 return s.mode==='fiction'?({shu:'유선',wu:'손량'}[f.id]||f.ruler):reigns[f.id]?.filter(([y])=>y<=year(s)).slice(-1)[0]?.[1]||f.ruler;
}
function ruler(s,f=F[s.fid]){
 if(!f||f.free||!exists(s,f.id))return null;
 if(f.id==="realm92")return s.crown92.ruler;
 const id=nominal(s,f);
 if(!alive(s,id)||s.realm?.npcPrison[id]||s.npcs?.[id]?.prisoner)return null;
 const fixed=s.npcs?.[id]?.fid;
 return fixed&&fixed!==f.id&&exists(s,fixed)?null:id;
}
function transfer(s,id,notes,reason='귀순'){
 if(G.Crown?.is(s)||!exists(s,id)||id===s.fid)return false;
 if(s.gov91?.post)G.Prov.remove(s,"소속 변경");
 const next=F[id],old=F[s.fid],p=s.stats;
 if(s.hero60){for(const k of ['office','invite','plan','delegate','review','pending','meetNow','invited','recommend','visit','vanguard','cover'])delete s.hero60[k]}
 if(reason!=='계승'){
  p.merit=Math.floor(p.merit*(next.free?.5:.35+next.talent/24));p.loy=next.free?50:48+Math.floor(p.cha/5);
  s.rank=next.free?0:Math.min(s.rank,Math.floor(p.merit/60),2);
  s.favor=0;s.vacancy=true;s.since=s.turn;
  if(s.retainers)s.retainers=s.retainers.filter(n=>{
   if(s.kin8?.ties[n]?.swornIn)return !G.house(s,n)||G.house(s,n)===id;
   if(!alive(s,n)||s.npcs[n]?.prisoner||(s.npcs[n]?.trust||0)<40)return false;
   G.patch(s,n).fid=next.free?null:id;notes.push(n+' 동행');return true;
  });
  s.staff=[];if(!next.free&&!old.free)s.count.moves++;
 }else for(const name of s.staff)G.patch(s,name).fid=id;
 s.fid=id;s.rank=Math.min(s.rank,G.ranks(s).length-1);
 const label=next.free?(old.free?'전업':'하야'):reason;
 const msg=`${label} · ${old.name} → ${next.name} (${G.rankName(s)})`;
 notes.push(msg);s.moves.push(G.date(s)+' · '+msg);
 return true;
}
function relation(s,r=Math.random){
 const pool=active(s).filter(f=>f.id!==s.fid);if(!pool.length)return;
 const other=pick(pool,r),own=F[s.fid].free?pick(pool.filter(f=>f!==other),r):F[s.fid];
 if(own)s.treaty={a:own.id,b:other.id,ally:r()<.5};
}
Object.assign(G,{world,available,resolve,jobs,alive,ruler,active,exists,expired,transfer,relation,time});
})();
