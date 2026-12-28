(()=>{
const G=SG,N=G.Crown,D=G.Prov,K=G.Kin,T=G.ticks,id=N.id;
const deal=(s,a,b)=>s.crown92?.deals[a===id?b:b===id?a:''];
N.stance=(s,a,b)=>{const v=deal(s,a,b);return v?v.war?-4:v.ally?4:v.defense?3:Math.min(2,Math.trunc(v.score/25)):null};
N.blocked=(s,a,b)=>{if(!s.crown92||!a||!b||a===b||a!==id&&b!==id)return false;const v=deal(s,a,b);return !v?.war||v.ally||v.until>T(s)};
N.status=v=>v.war?'전쟁':v.score>=70?'매우 우호':v.score>=30?'우호':v.score>=-10?'중립':v.score>=-40?'경계':'적대';
N.distance=(a,b)=>{
 const seen=new Set([a]),q=[[a,0]];
 for(const [n,d] of q){if(n===b)return Math.max(1,d);for(const x of G.cities[n].links)if(!seen.has(x)){seen.add(x);q.push([x,d+1])}}
 return 99
};
const prisoner=(s,a,b)=>Object.keys(s.realm.npcPrison).find(n=>s.realm.npcPrison[n].id===a&&G.house(s,n)===b);
N.terms=(s,x,i)=>{
 const c=s.crown92,v=c?.deals[x],a=s.nations[id],b=s.nations[x],cash=i===1?40:[8,12].includes(i)?0:6;
 if(!N.is(s)||!v||!G.exists(s,x)||!G.empire(s,x).length||!N.diplomacy[i]||c.envoy||c.offer?.x===x||a.cash<cash)return null;
 const active=v.until>T(s),cross=s.realm.columns.some(y=>[id,x].includes(y.fid)&&[id,x].includes(y.target));
 if(![!v.war,!v.war,!v.war,!v.war&&!v.trade,!v.war&&a.grain>=100,v.ally&&b.grain>=100,!v.war&&!v.defense,!v.ally&&!v.war,v.ally,!v.war&&!active,v.war,prisoner(s,id,x)&&prisoner(s,x,id),!active&&!v.ally&&!v.war,v.war&&a.total>b.total*1.25&&!cross,!v.war&&v.score>=55&&a.total>b.total&&!cross][i])return null;
 const n=c.posts[8]||'',p=G.people[G.ruler(s,G.factions[x])],size=Math.log2((a.total+500)/(b.total+500));
 const score=25+(s.stats.pol+s.stats.cha-110)*.47+N.rating(s,8)*.22+v.score*.32+size*9+Math.min(10,v.honored*2)+(c.active?.includes(10)?10:0)+(/야심|과감/.test(p?.personality)?-6:2);
 const odds=[8,12].includes(i)?100:Math.round(G.clamp(score+[25,42,10,6,35,-5,-9,-15,0,-3,10,26,0,-20,-42][i],5,97));
 const target=G.home(s,x),from=s.gov91.staff[n]?.city||c.capital;
 return {id:x,n,act:i,from,target,cash,odds,span:Math.min(12,N.distance(from,target))}
};
N.dip=(s,x,i,duration=9)=>{
 const a=N.terms(s,x,i);if(!a||![9,18,36].includes(duration))return false;
 s.nations[id].cash-=a.cash;
 if(a.odds===100)return N.apply(s,a,duration,true);
 s.crown92.envoy={...a,duration,eta:T(s)+a.span,phase:'이동'};N.log(s,(a.n?K.name(s,a.n):'전령')+' · '+a.target+' '+N.diplomacy[i]+' 출발',2);return true
};
N.apply=(s,a,duration,ok)=>{
 const c=s.crown92,x=a.id,i=a.act,v=c.deals[x],b=s.nations[x],t=s.nations[id];
 if(!G.exists(s,x)||!G.empire(s,x).length)return false;
 if(i===1)b.cash+=a.cash;
 if(i===11&&(!prisoner(s,id,x)||!prisoner(s,x,id))||i>=13&&(s.front93?.allies.some(y=>y.id===x)||s.realm.columns.some(r=>r.fid===x||r.target===x))||i===4&&t.grain<100||i===5&&b.grain<100)ok=false;
 if(ok){
  v.score=G.clamp(v.score+[15,22,12,8,20,3,10,18,-34,10,18,10,-55,0,0][i],-100,100);
  if(i===2){c.prestige+=4;v.exchange=T(s)+duration}
  if(i===3)v.trade=true;
  if(i===4){t.grain-=100;b.grain+=100}
  if(i===5){b.grain-=100;t.grain+=100}
  if(i===6)v.defense=true;
  if(i===7)v.ally=true;
  if(i===8){v.ally=v.defense=false;v.score=Math.min(v.score,49)}
  if(i===9||i===10){v.until=T(s)+duration;v.warn=false;v.war=false}
  if(i===11)for(const n of [prisoner(s,id,x),prisoner(s,x,id)])if(n){delete s.realm.npcPrison[n];if(s.realm.posts[n])s.realm.posts[n].city=G.home(s,G.house(s,n))}
  if(i===12){v.war=true;v.trade=v.defense=false;v.score=Math.min(v.score,-60)}
  if(i>=13){
   G.Final?.record(s,"merger",G.factions[x].name+" 귀순",G.empire(s,x).length);
   for(const n of G.empire(s,x)){s.land[n].owner=id;s.land[n].governor=null}
   for(const key of ['total','cash','grain']){t[key]+=b[key];b[key]=0}
   G.endHouse(s,x,id);G.refreshWorld(s);N.sync(s)
  }
 }else v.score=Math.max(-100,v.score-2);
 N.log(s,G.factions[x].name+' · '+N.diplomacy[i]+(ok?' 성립':' 결렬'),2);return true
};
N.foreign=s=>{
 const c=s.crown92,a=c.envoy;
 if(c.offer&&!G.exists(s,c.offer.x)){delete c.offer;delete c.urgent}
 if(a&&T(s)>=a.eta){
  if(a.phase==='이동'){
   if((!a.n||s.gov91.staff[a.n])&&s.land[a.target].owner===a.id)N.apply(s,a,a.duration,D.rand(s)*100<a.odds);
   else N.log(s,'전황 변경 · 사절 회항',2);
   a.eta=T(s)+a.span;a.phase='귀환'
  }else{if(c.auto[8])N.log(s,'사절 귀환 · '+a.from,2);delete c.envoy}
 }
 for(const [x,v] of Object.entries(c.deals)){
  if(!G.exists(s,x))continue;
  if(v.until&&!v.warn&&T(s)>=v.until-1){N.log(s,G.factions[x].name+' 협정 만료 임박',2);v.warn=true}
  if(v.until&&T(s)>=v.until){v.until=0;v.honored++}
  if(c.last===s.turn)continue;
  if(!c.urgent&&!c.offer&&!a&&s.turn%6===0&&v.cooldown!==true&&G.empire(s,x).length&&T(s)>c.at+12){
   const ratio=s.nations[id].total/(s.nations[x].total+1);
   const act=v.war&&ratio>4?13:v.war&&ratio>1.6?10:!v.war&&!v.ally&&v.score>=55?7:-1;
   if(act>=0){c.offer={x,act};c.urgent=G.factions[x].name+' · '+N.diplomacy[act]+' 교섭 요청';v.cooldown=true}
  }
  if(v.trade&&!v.war){s.nations[id].cash+=6;s.nations[x].cash+=6}
  if(v.ally)v.score=Math.min(100,v.score+1);
  if(!v.war&&!v.ally&&!v.until&&v.score<-35&&s.nations[x].total>s.nations[id].total*1.25&&G.empire(s,x).some(n=>G.cities[n].links.some(k=>s.land[k].owner===id))){
   v.war=true;v.defense=v.trade=false;N.log(s,G.factions[x].name+' 선전포고',0)
  }
 }
};
N.respond=(s,yes)=>{
 const c=s.crown92,a=c?.offer;
 if(!N.is(s)||!a||!G.exists(s,a.x))return false;
 if(yes&&!N.apply(s,{id:a.x,act:a.act,cash:0},18,true))return false;
 if(!yes)N.log(s,G.factions[a.x].name+' 교섭 보류',2);
 delete c.offer;delete c.urgent;return true
};
N.recruits=s=>{
 const k=s.kin8,c=s.crown92;
 return [...new Set([...G.names,...K.list(s),...Object.keys(k.kids),...Object.keys(k.opened)])].filter(n=>{
  if(n===k.id||n===c.priorLord&&c.method===4||s.gov91.staff[n]||c.cool[n]>T(s))return false;
  const jail=s.realm.npcPrison[n]?.id===id;
  if(jail)return G.alive(s,n)&&G.npcAge(s,n)>=18&&!s.npcs[n]?.prisoner;
  if(G.people[n]&&(!G.alive(s,n)||G.house(s,n)===id||G.busy(s,n)))return false;
  const p=K.profile(s,n);return p?.alive&&p.age>=18&&!p.lord&&!D.conflict(s,n)&&(!p.fid||p.loyalty<65)&&s.land[p.place]?.owner===id
 })
};
N.chance=(s,n)=>{
 const p=K.profile(s,n),c=s.crown92,t=s.kin8.ties[n],g=p.fid?s.nations[p.fid]:null;
 return Math.round(G.clamp(12+(s.stats.fame+s.stats.cha)*.24+Math.min(15,c.prestige*.1)+((p.bond||0)+(p.trust||0))*.14+(t?.swornIn?24:0)+(s.kin8.oaths[s.kin8.id]?.includes(n)?10:0)+N.rating(s,9)*.15+(c.active?.includes(3)?10:0)+(Object.values(c.deals).some(v=>v.exchange>T(s))?7:0)-(g?(p.loyalty||50)*.55:0)+Math.min(6,c.battles.filter(v=>v.win).length),4,97))
};
N.hire=(s,n,release=false)=>{
 if(!N.is(s)||!N.recruits(s).includes(n))return false;
 const c=s.crown92,r=s.realm.npcPrison[n];
 if(release&&!r)return false;
 const ok=!release&&D.rand(s)*100<N.chance(s,n);
 if(ok){N.enlist(s,n,r?c.capital:K.profile(s,n).place);c.prestige+=2}
 else if(release)delete s.realm.npcPrison[n];
 c.cool[n]=T(s)+9;N.log(s,K.name(s,n)+(ok?' 등용':release?' 석방':' 고사 · 90일 뒤 재교섭'),6);
 if(c.invite===n){delete c.invite;delete c.urgent}return true
};
})();
