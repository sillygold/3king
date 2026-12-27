(()=>{
const G=SG,{K,age,ticks:T}=G;
G.distinguish54=(s,c,why)=>{
 const q=s.realm;
 if(c.promoted||G.factions[s.fid].free||!G.ranks(s)[s.rank+1]||s.favor<30||T(s)-(q.lastAward54??-36)<18)return;
 const proof=s.stats.merit+(c.fx.merit||0)+s.stats.fame;
 if(proof<15+s.rank*28||s.rank>2&&(!s.vacancy||s.favor<55||s.rank>4&&!s.wonWars))return;
 s.rank++;s.count.promotions++;s.since=s.turn;c.promoted=true;q.lastAward54=T(s);
 c.notes.push('특별 승진 · '+G.rankName(s)+' ('+why+')',G.rankPerk(s))
};
function rival(s){
 const field=K.reduce((a,b)=>s.stats[a]>=s.stats[b]?a:b);
 let candidates=[];
 for(const n of Object.keys(s.bonds)){
  if(!G.people[n]||!G.alive(s,n)||!(s.bonds[n]||s.npcs[n]?.rival))continue;
  const p=G.person(s,n),value=p[field],gap=value-s.stats[field];
  if(gap<0||gap>18)continue;
  const score=20-gap+Math.min(p.rival,25)+(p.fid===s.fid?3:0)+(/야심|오만|호방/.test(p.personality)?5:0)+(p.lord&&s.stats.fame>=40?3:0);
  candidates.push({n,field,score});
 }
 return candidates.sort((a,b)=>b.score-a.score)[0]||null
}
G.honors54=(s,c)=>{
 if(s.end||c.ticks===0)return;
 const q=s.realm,p=s.stats,l=s.count;
 const tests={'북방의 신예':p.fame>=22&&q.north54&&Object.keys(q.saga54?.past||{}).some(k=>/^north/.test(k)),
 '백전의 용장':s.wonWars>=4&&p.str>=80,'천재 책사':p.int>=85&&q.plans54>=2,'철벽의 지휘관':p.cmd>=80&&q.guard54,
 '난세의 구원자':q.rescue54&&s.favor>=40,'인재들의 벗':l.recruits>=2&&p.cha>=75,'천하무쌍':p.str>=95&&l.duels>=5,'신산귀모':p.int>=95&&l.debates>=3&&q.plans54};
 for(const [n,ok] of Object.entries(tests))if(ok&&!q.titles.includes(n)){q.titles.push(n);c.notes.push('별칭 · '+n);p.fame=G.clamp(p.fame+4)}
 const a=q.rival54;
 if(a&&!G.alive(s,a.n))q.rival54=null;
 else if(a&&p[a.field]>G.npcStats(s,a.n)[a.field]){
  c.notes.push(a.n+' 추월 · '+G.labels[a.field]);q.passed54=a.n;q.rival54=null
 }
 if(!q.rival54&&(!q.passed54||q.saga54?.past?.over54))q.rival54=rival(s)
};
G.list54=(s,key,gear)=>{
 const names=G.names.filter(n=>G.alive(s,n));
 const score=n=>{
  const other=n!==null,p=other?G.npcStats(s,n):s.stats;
  const merit=other?s.npcs[n]?.merit||0:s.realm.glory;
  if(key==='glory')return merit;
  if(key==='fame')return other?Math.min(100,Math.floor((p.cha+p.cmd+Math.max(...K.map(k=>p[k])))/4+merit/6)):p.fame;
  const keys=key==='all'?K:[key];
  let v=keys.reduce((a,k)=>a+p[k]+(!other&&gear?G.gearBonus(s,k):0),0);
  if(gear&&other)for(const [item,holder] of Object.entries(s.owners)){
   if(holder===n&&keys.includes(G.items[item]?.key))v+=G.items[item].value
  }
  return v
 };
 return [...names,null].map(n=>({n,v:score(n)})).sort((a,b)=>b.v-a.v).map((row,i,all)=>{row.index=i&&all[i-1].v===row.v?all[i-1].index:i+1;return row})
};
G.risk54=(s,c,r)=>{
 if(s.death54==='standard'||c.safe||c.ageDeath||c.cause==='natural')return;
 const danger=c.card||c.rounds||c.kind==='전투'||s.war||s.captive;
 if(!danger)return;
 if(s.death54==='hard'){
  if(!c.cause&&s.stats.hp<10&&c.before.hp>s.stats.hp&&r()<.2)c.cause='dead_hp'
 }else if(c.cause&&r()<.62){
  c.cause=null;s.stats.hp=Math.max(s.stats.hp,7);G.afflict(s,'중상',c);c.notes.push('구사일생 · 중상을 입고 살아남았다')
 }
};
})();
