(()=>{
const G=SG,N=G.Crown,D=G.Prov,K=G.Kin,T=G.ticks,C=G.clamp;
N.people=s=>[...new Set([...Object.keys(s.gov91.staff),...G.names.filter(n=>G.house(s,n)===N.id)])].filter(n=>K.profile(s,n)?.alive);
N.grade=s=>{
 const c=s.crown92,t=s.nations[N.id],cities=G.empire(s,N.id);
 const v=cities.reduce((sum,n)=>sum+6+D.grade(s,n),0)+Math.min(t.total/3500,22)+Math.min(10,t.cash/400)+Math.min(15,N.people(s).length)+Object.values(c.deals).filter(x=>x.ally).length*4+Math.min(35,c.prestige/5);
 return N.grades[[25,45,72,110,158].filter(x=>v>=x).length]
};
N.eff=(s,n,i)=>{
 if(!n)return 0;
 const p=K.profile(s,n),keys=N.skills[i].split(' '),t=s.kin8.ties[n];
 if(!p?.alive)return 0;
 return Math.round(keys.reduce((v,k)=>v+K.effective(s,n,G.K.indexOf(k)),0)/keys.length*.87+Math.min(7,(t?.merit||s.npcs[n]?.merit||0)/10)+(t?.swornIn?t.loyal:p.loyalty??60)*.09+(/용맹|과감/.test(p.personality)&&[1,2,10,13].includes(i)?4:0))
};
N.rating=(s,i)=>N.is(s)?N.eff(s,s.crown92.posts[i],i):0;
N.military=(s,f)=>(N.rating(s,2)+N.rating(s,3)+(s.crown92.region?.includes(f.city)?N.rating(s,12):0))/1900+(s.crown92.active?.includes(11)?.07:0);
N.pool=(s,i)=>N.people(s).filter(n=>{
 const p=K.profile(s,n),a=D.reserved(s,n);
 return D.suitable(s,n)&&!a?.force&&!a?.trip&&!(a?.job>=0)&&s.crown92.envoy?.n!==n&&s.land[p.place]?.owner===N.id&&!Object.values(s.crown92.posts).includes(n)&&
 (i!==14||(s.kin8.kids[n]||p.trust>=45||p.loyalty>=60||s.kin8.ties[n]?.loyal>=60))&&(i!==12||D.radius(s,p.place,3).length>=2)
}).sort((x,y)=>N.eff(s,y,i)-N.eff(s,x,i));
N.appoint=(s,i,n)=>{
 if(!N.is(s)||!N.offices[i]||!Number.isInteger(i)||!N.pool(s,i).includes(n))return false;
 const c=s.crown92,a=K.profile(s,n).place;
 if(i===11)return D.assign(s,a,n,15);
 if(i===13)return D.form(s,a,0,Math.min(1000,s.land[a].garrison-100),[n]);
 if(c.envoy&&c.envoy.n===c.posts[i])return false;
 if(i===12)c.region=D.radius(s,a,4);
 c.posts[i]=n;s.gov91.staff[n]??={fid:N.id,city:a,job:-1,official:true,since:T(s)};
 N.log(s,N.offices[i]+' 임명 · '+K.name(s,n));return true
};
N.dismiss=(s,i)=>{
 const c=s.crown92,n=c.posts[i];if(!N.is(s)||!n||n===c.envoy?.n)return false;
 delete c.posts[i];if(i===12)delete c.region;
 N.log(s,N.offices[i]+' 해임 · '+K.name(s,n));return true
};
N.capital=(s,n)=>{
 if(!N.is(s)||s.land[n]?.owner!==N.id||D.danger(s,n).length||n===s.crown92.capital)return false;
 s.crown92.capital=n;N.sync(s);N.log(s,'수도 이전 · '+n);return true
};
N.balance=(s,n,v)=>{
 if(!N.is(s)||!D.domain(s).includes(n)||!Number.isSafeInteger(v)||!v)return false;
 const t=s.nations[N.id],a=s.land[n];
 if(v>t.cash||-v>a.money)return false;
 t.cash-=v;a.money+=v;N.log(s,n+' 재정 '+(v>0?'+':'')+v+'냥 · 국고 '+t.cash,5);return true
};
N.plan=(s,aim,budget,policies,auto)=>{
 if(!N.is(s)||!N.aims[aim]||budget.length!==6||!budget.every(v=>Number.isInteger(v)&&v>=0)||budget.reduce((x,y)=>x+y)!==100||policies.length>3||!policies.every(i=>N.policies[i])||auto.length!==9)return false;
 const c=s.crown92;
 for(const n of D.domain(s)){const a=s.gov91.cities[n];if(!a.policy||a.policy===N.cityPlan[c.aim])a.policy=N.cityPlan[aim]}
 Object.assign(c,{aim,budget,policies,auto});N.log(s,N.aims[aim]+' · '+(policies.map(i=>N.policies[i][0]).join('·')||'일반 통치'),4);return true
};
N.month=s=>{
 const c=s.crown92,t=s.nations[N.id],towns=D.domain(s);
 if(c.last===s.turn||!towns.length)return;
 c.last=s.turn;c.active=[];
 const funds=c.budget.map(v=>Math.floor(v*t.cash/100));
 for(const i of c.policies){
  const [,amount,bucket]=N.policies[i],cost=Math.ceil(amount*towns.length*(1-N.rating(s,4)/500));
  if(cost>funds[bucket])continue;
  t.cash-=cost;funds[bucket]-=cost;c.active.push(i)
 }
 const has=i=>c.active.includes(i),power=i=>Math.floor(N.rating(s,i)/52);
 for(const n of towns){
  const b=s.land[n],a=s.gov91.cities[n],add=(k,v)=>b[k]=C(b[k]+v);
  if(c.auto[0]){
   add('shop',has(1)?2:0);add('farm',has(2)?2:0);
   add('heart',power(5)+power(0)+(n===c.capital?power(14):0)+(has(4)?2:0));
   add('order',has(9)?2:0);
   add('wall',power(6)+(has(5)&&D.neighbors(s,n).length?3:0)+(has(9)?2:0));
   if(has(6)&&a.works?.left>1)a.works.left--;
   if(has(8))b.rice+=35;
   if(has(7))for(const [x,r] of Object.entries(s.gov91.staff))if(r.city===n&&r.job>=0)D.credit(s,x,3,2);
   if(b.money<a.keep&&power(7)&&funds[1]>=20){N.balance(s,n,20);funds[1]-=20}
  }
  if(c.auto[7]){a.drill=C(a.drill+power(1)+(has(0)?2:0));for(const f of s.gov91.forces)if(f.city===n&&!f.column&&!f.trip)for(const u of f.units)u.drill=C(u.drill+power(1)+(has(0)?2:0))}
 }
 if(c.invite&&!N.recruits(s).includes(c.invite)){delete c.invite;delete c.urgent}
 if(c.auto[5]&&s.turn%3===0){
  c.scout=N.recruits(s).sort((a,b)=>N.chance(s,b)-N.chance(s,a))[0]||null;
  if(c.scout){N.log(s,'인재 탐색 · '+K.name(s,c.scout),6);
   if(T(s)-c.at>=9&&G.people[c.scout]&&N.chance(s,c.scout)>=60&&Math.max(...G.K.map(x=>G.npcStats(s,c.scout)[x]))>=90&&!c.seen[c.scout]&&!c.urgent){c.invite=c.scout;c.urgent='명장의 특별 방문';c.seen[c.scout]=1}}
 }
 if(s.turn%3===0)c.prestige+=towns.filter(n=>D.grade(s,n)>=2).length
};
N.tick=(s,ctx)=>{
 if(!N.is(s)){
  for(const f of s.crown92?.garrison||[])if(s.land[f.city].owner!==N.id)f.city=G.home(s,N.id);
  return
 }
 const c=s.crown92;if(c.tick===T(s))return;c.tick=T(s);
 for(const [i,n] of Object.entries(c.posts))if(!s.gov91.staff[n]||!D.suitable(s,n))delete c.posts[i];
 for(const f of G.active(s))if(f.id!==N.id)c.deals[f.id]??={score:0,war:false,until:0,honored:0};
 N.foreign(s);N.month(s);
 if(!D.domain(s).length)return;
 if(c.auto[6])for(const n of D.domain(s))if(n!==c.capital&&D.worker(s,n,8))for(const x of D.danger(s,n))if(!x.delegate91){x.delegate91=true;if(s.realm.order?.column===x.uid)s.realm.order=null}
 if(!c.united)N.storyTick?.(s)
};
N.abdicate=(s,play,save)=>N.atomic(s,b=>{
 const c=b.crown92,n=c?.posts[14];
 if(b.front93?.allies.length||!N.is(b)||!n||!D.suitable(b,n)||c.envoy||b.war||b.trip||b.realm.order?.column||b.gov91.transit.length||b.gov91.forces.some(f=>f.column||f.due))return false;
 if(play&&!K.heirs(b).includes(n))return false;
 const old=b.name;delete c.posts[14];D.unpost(b,n,true);
 N.log(b,old+' 양위 · '+K.name(b,n)+' 즉위',3);K.note(b,old+' 양위 · '+K.name(b,n)+' 즉위');
 c.ruler=c.faction.ruler=b.realm.chiefs[N.id]=n;
 if(play){if(!K.inherit(b,n))return false;N.sync(b)}
 else{
  // The public formations pass to the NPC court without adding a second garrison.
  if(b.front93)b.front93.orders=[];c.garrison=b.gov91.forces.splice(0);D.remove(b,'양위');b.favor=75;b.card='quiet';b.showCard=false}
 return true
},save);
})();
