(()=>{
const G=SG,X=G.Final,N=G.Crown,T=G.ticks;
// Historical names are save-local. These non-enumerable keys reserve slots for prior dynasties.
for(let i=0;i<12;i++){
 const id='court93_'+i;
 Object.defineProperty(G.factions,id,{value:Object.freeze({...N.base,id,name:'전 왕조 '+(i+1)})})
}
X.release=s=>{
 const c=s.crown92,q=s.realm,d=s.gov91;
 if(!c||N.is(s)||s.end||s.trip||s.captive||s.war||s.battle||s.run55||G.required(s)&&s.card!=='fall'||q.columns.length&&q.columns.some(v=>[v.target,v.fid].includes(N.id))||s.front93?.allies.length||d?.transit.length||d?.forces.length||c.envoy||s.final93?.serial>=12)return false;
 const h=X.book(s),id='court93_'+h.serial++,dead=s.lost.includes(N.id);
 const old=N.id,t=s.nations[old];
 if(s.fid===old){
  if(!dead&&!G.transfer(s,'ronin',[]))return false;
  if(dead){if(d?.post)G.Prov.remove(s,'나라 상실');if(!G.transfer(s,'ronin',[]))return false;s.card='quiet';s.showCard=false}
  if(!dead)t.cash+=s.budget;
  s.budget=0;s.unit.size=0;
  for(const u of s.legion?.units||[])u.size=0;
  G.L.sync(s)
 }
 if(d?.post?.fid===old)G.Prov.remove(s,'지휘권 반환');
 const faction={...c.faction,id},record={id,faction,dead,year:c.year,at:G.date(s),capital:c.capital,history:c.history,king:c.king||null,united:c.united||null,founders:c.founders,max:Math.max(h.max,G.empire(s,old).length)};
 h.archives.push(record);h.capture=h.merger=h.max=0;delete h.retired;
 for(const f of c.garrison||[])if(s.land[f.city]?.owner===old){s.land[f.city].garrison+=G.Prov.size(f)+G.Prov.wounds(f);s.land[f.city].rice+=G.Prov.food(f)}
 s.nations[id]=t;delete s.nations[old];
 for(const a of Object.values(s.land))if(a.owner===old)a.owner=id;
 for(const obj of [q.chiefs,q.exiles,q.aliveSince,s.regents,s.diplomacy])if(obj&&Object.hasOwn(obj,old)){obj[id]=obj[old];delete obj[old]}
 for(const key of Object.keys(q.pacts))if(key.split('/').includes(old)){q.pacts[key.split('/').map(x=>x===old?id:x).sort().join('/')]=q.pacts[key];delete q.pacts[key]}
 for(const map of [q.posts,q.npcPrison,s.positions,s.npcs,s.kin8.ties,s.kin8.kids,q.exiles]){
  for(const rec of Object.values(map||{}))for(const k of ['fid','id','winner'])if(rec[k]===old)rec[k]=id
 }
 for(const entry of q.yearbook)for(const a of entry.powers)if(a[0]===old)a[0]=id;
 if(s.former92?.id===old)s.former92.id=id;
 if(dead)s.lost=s.lost.map(x=>x===old?id:x);
 s.epoch=s.epoch.split('.').map(v=>v===old?id:v).join('.');
 delete h.stories;delete s.crown92;delete s.front93;delete s.prep92;delete s.tales92;
 G.refreshWorld(s);X.record(s,'archive',faction.name+(dead?' 멸망 기록':' 왕조를 떠나다'));
 return true
};
})();
