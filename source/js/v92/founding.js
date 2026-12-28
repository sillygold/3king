(()=>{
const G=SG,N=G.Crown,D=G.Prov,K=G.Kin,T=G.ticks,id=N.id;
N.log=(s,msg,group=3)=>{const c=s.crown92;c.history.unshift({date:G.date(s),at:T(s),msg,group});c.history.length=Math.min(200,c.history.length);D.report(s,Math.min(7,group),msg,c.capital)};
N.atomic=(s,change,save)=>{
 const b=JSON.parse(JSON.stringify(s));
 if(!change(b)||!G.H.valid(b)||!G.validate(b)||save&&!save(b))return false;
 for(const x of Object.keys(s))if(!(x in b))delete s[x];
 Object.assign(s,b);return true
};
N.sync=s=>{
 const c=s.crown92,d=D.init(s),towns=G.empire(s,id),p=d.post;
 if(!towns.length){c.urgent='최후의 도시 상실';if(p){D.release(s,p.towns);d.post=null}return}
 if(!towns.includes(c.capital)){c.capital=towns[0];N.log(s,'수도 긴급 이전 · '+c.capital,0)}
 const scope=[c.capital,...towns.filter(x=>x!==c.capital)];
 if(p)D.release(s,p.towns.filter(x=>!towns.includes(x)));
 d.post={level:4,base:c.capital,issuer:c.ruler,at:c.at,fid:id,towns:scope,powers:{}};
 for(const n of towns)D.city(s,n);
 if(d.event&&!towns.includes(d.event.n))d.event=null;
 if(d.crisis&&!towns.includes(d.crisis))d.crisis=null;
 D.update(s);D.cleanStaff(s)
};
N.valid=s=>{
 const c=s.crown92,v=s.nations?.[id],nat=n=>Number.isSafeInteger(n)&&n>=0;
 if(!c)return !v&&s.fid!==id;
 const safe=o=>typeof o==='string'?o.length<=500&&!/[<>]/.test(o):typeof o==='number'?Number.isFinite(o):o&&typeof o==='object'?Object.entries(o).every(([k,x])=>!['__proto__','prototype','constructor'].includes(k)&&safe(x)):true;
 if(!safe(c)||![c.name,c.faction.name,c.mark,c.intro].every(a=>typeof a==='string'&&/^[가-힣一-鿿a-zA-Z0-9 ·.,!]{1,60}$/.test(a))||c.mark.length>2||c.faction.ruler!==c.ruler||!c.auto.every(x=>typeof x==='boolean')||c.auto.length!==9||!c.founders.every(x=>G.people[x]||K.people[x]||s.kin8?.kids[x]||s.kin8?.elders[x])||c.faction.id!==id||!N.shapes[c.shape]||!N.badges[c.badge]||!N.colors.includes(c.faction.color)||!N.aims[c.aim]||!N.methods[c.method]||!G.cities[c.capital]||!c.ruler||!v||![v.cash,v.total,v.grain].every(nat))return false;
 if(N.is(s)&&G.empire(s,id).length&&(s.land[c.capital].owner!==id||D.domain(s).length!==G.empire(s,id).length))return false;
 const members=new Set(c.founders);
 if(members.size!==c.founders.length||!c.origin||!Array.isArray(c.history)||!Array.isArray(c.battles)||!G.factions[c.old]||!s.kin8||!Object.entries(c.posts).every(([j,n])=>N.offices[j]&&(G.people[n]||K.people[n]||s.kin8.kids[n]||s.kin8.elders[n])))return false;
 return c.budget.length===6&&c.budget.every(nat)&&c.budget.reduce((x,y)=>x+y)===100&&c.policies.length<=3&&c.policies.every(i=>N.policies[i])&&new Set(c.policies).size===c.policies.length&&new Set(Object.values(c.posts)).size===Object.keys(c.posts).length&&Object.entries(c.deals).every(([x,a])=>s.nations[x]&&x!==id&&nat(a.until)&&Math.abs(a.score)<=100)&&(!c.envoy||s.nations[c.envoy.id]&&nat(c.envoy.eta)&&N.diplomacy[c.envoy.act])
};
N.consult=(s,i)=>{
 if(s.crown92||!N.choices[i]||s.prep92?.[i]||s.captive||s.war||s.trip)return false;
 (s.prep92??={})[i]=true;return true
};
N.candidates=(s,m)=>{
 const owns=G.empire(s,s.fid);
 if(m===1||m===5)return G.towns.filter(n=>!s.land[n].owner);
 if(m===4)return owns;
 return m===0?owns.filter(n=>n!==G.home(s,s.fid)||D.domain(s).includes(n)):D.domain(s)
};
N.preview=(s,m,n)=>{
 const d=s.gov91,k=s.kin8,o=s.fid,p=s.stats,level=d?.post?.level||0,free=G.factions[o].free,grant=m===0||m===4,prep=s.prep92||{},owns=G.empire(s,o);
 const why=[],need=(yes,msg)=>{if(!yes)why.push(msg)},cand=N.candidates(s,m);
 n=n||cand[0];const cost=(m===1||m===5?80:60)+(prep[6]?60:0)+(prep[7]?20:0);
 need(!s.crown92&&!G.expired(s)&&N.methods[m]&&Number.isInteger(m),'건국 기록 확인');need(G.age(s)>=18,'성인');need(p.fame>=50,'명성 50');need(Math.max(...G.K.map(x=>p[x]))>=80,'주력 80');need(p.gold>=cost,'개인 출자 '+cost+'냥');
 need(!(s.end||s.captive||s.war||s.battle||s.trip||s.run55||s.realm.order?.column||d?.transit.length||d?.forces.some(f=>f.column||f.trip||f.due)||s.legion?.wounds?.length||G.required(s)),'포로·긴급 사건·이동·부상병·출정 정리');
 need(cand.includes(n),'확보할 거점 필요');
 if(m===1)need(free,'재야 신분');
 if(m===5)need(free&&s.former92,'멸망한 세력과 재야 신분');
 if(m===1||m===5)need(s.city===n,'무주지로 이동');
 if(m===0)need(!free&&G.ruler(s)&&owns.length>1&&s.favor>=85&&p.merit>=180&&prep[4],'주군 협상 · 신임 85 · 공적 180 · 두 도시 이상');
 if(m===2||m===3)need(level>=(m===2?2:3),'관할권 필요');
 if(m===4)need(!free&&p.merit>=300&&s.favor>=85&&(!G.ruler(s)||s.favor>=95&&prep[4]&&p.merit>=480),'공석 또는 양위 승인(협상·신임 95·공적 480) · 기본 신임 85와 공적 300');
 const set=new Set([...Object.keys(k?.ties||{}),...Object.keys(k?.kids||{}),...Object.keys(d?.staff||{}),...s.staff,...G.names.filter(x=>!free&&G.house(s,x)===o&&cand.includes(G.place(s,x)))]);
 const people=[];
 for(const x of set){
  const a=K.profile(s,x),t=k?.ties[x]||{};
  if(!a?.alive||a.age<18||a.lord||a.fid&&a.fid!==o&&!t.swornIn)continue;
  const family=!!(k?.kids[x]||k?.pairs[x]===k?.id),role=t.swornIn?'가신':family?'가족':k?.oaths[k.id]?.includes(x)?'의형제':'장수';
  const loyal=a.loyalty||0,conflict=a.fid&&a.fid!==o||t.job||t.away||s.realm.posts[x]?.to||t.hurt>T(s)||s.realm.columns.some(b=>b.leader===x);
  let score=(a.bond||0)*.22+(a.trust||0)*.23+(t.loyal||0)*.52+(family?40:0)+(t.swornIn?10:0)+(p.cha+p.fame)*.09+Math.min(8,(t.merit||0)/5)+(prep[t.swornIn?0:family?2:k?.oaths[k.id]?.includes(x)?1:3]?10:0)-(grant?0:loyal*.32)+(/야심|과감/.test(a.personality)?5:0);
  if(m===4&&a.fid===o)score=Math.max(68,score);
  if(t.swornIn&&t.loyal>=95&&(!a.fid||loyal<85))score=Math.max(score,85);
  const attitude=conflict||!grant&&loyal>=90?0:score>=82?5:score>=60?4:score>=48?3:score>=30?2:1;
  people.push({x,role,attitude,city:a.place,name:a.name,join:attitude>=4&&(cand.includes(a.place)||a.place===s.city&&!a.fid)})
 }
 const support=b=>{const a=s.land[b];return !!a&&a.heart*.55+a.order*.15+p.cha*.2+Math.min(16,people.filter(v=>v.join&&v.city===b).length*8)+(prep[3]?6:0)>= (b===n?55:71)};
 const towns=m===4?owns:m===3?[n,...cand.filter(b=>b!==n&&support(b))].filter(Boolean):cand.includes(n)?[n]:[];
 if(m===2||m===3)need(support(n),'민심과 장수 지지 부족');
 for(const v of people)if(!towns.includes(v.city)&&v.city!==s.city)v.join=false;
 const join=people.filter(v=>v.join).map(v=>v.x);
 need(join.length,'합류 동의자 1명 이상');
 if(m===4)need(join.length>=2,'계승 지지자 2명 이상');
 need(!s.realm.columns.some(a=>towns.includes(a.to)||towns.includes(a.from)||m===4&&[a.fid,a.target].includes(o)),'관련 전선 종료 후 가능');
 const forces=(d?.forces||[]).filter(f=>towns.includes(f.city)&&f.crew.every(x=>join.includes(x))).map(f=>f.id);
 const units=(s.legion?.units||[]).filter(u=>towns.includes(s.city)&&(grant||u.trust>=60)&&(u.lead==='직접'||u.lead==='간부'||join.includes(u.lead))).map(u=>u.id);
 const personal=(s.legion?.units||[]).filter(u=>units.includes(u.id)).reduce((v,u)=>v+u.size,0);
 const local=towns.reduce((v,x)=>v+s.land[x].garrison,0)+(d?.forces||[]).filter(f=>towns.includes(f.city)).reduce((a,f)=>a+D.size(f)+D.wounds(f),0);
 need(!owns.length||m!==0||towns.length<owns.length,"원 세력의 수도 보존");
 const shift=m===4?s.nations[o]?.total||0:personal+local;
 const cash=cost-(prep[7]?20:0)+(m===4?(s.nations[o]?.cash||0)+s.budget:0),grain=(prep[7]?100:0)+(m===4?s.nations[o]?.grain||0:0);
 const borders=[...new Set(towns.flatMap(x=>G.cities[x].links).map(x=>s.land[x].owner).filter(x=>x&&x!==o))];
 return {m,n:n||'',people,join,towns,forces,units,personal,shift,cost,cash,grain,borders,why,relation:['우호','중립','전쟁','전쟁','계승','경계'][m]}
};
N.enlist=(s,x,n)=>{
 const k=s.kin8,d=s.gov91;
 if(G.people[x]){G.patch(s,x).fid=id;s.realm.posts[x]={city:n,fid:id,job:'개국 장수'};delete s.realm.npcPrison[x]}
 if(k.kids[x]){k.kids[x].career='공식 장수';k.kids[x].fid=id}
 K.mark(s,x);K.tie(s,x).fid=id;
 d.staff[x]={fid:id,city:n,job:-1,official:true,since:T(s)}
};
N.found=(s,m,n,opt={},save)=>N.atomic(s,b=>{
 const a=N.preview(b,m,n);if(a.why.length)return false;
 const {name='한울',title=name+'군',shape=0,badge=0,color=0,aim=0,mark=name[0],intro='백성과 함께 일어선 나라'}=opt;
 if(![shape,badge,color,aim].every(Number.isInteger)||![name,title,mark,intro].every(x=>typeof x==='string'&&/^[가-힣一-鿿a-zA-Z0-9 ·.,!]{1,60}$/.test(x)&&x.trim())||name.length>10||title.length>14||mark.length>2||!N.shapes[shape]||!N.colors[color]||!N.badges[badge]||!N.aims[aim])return false;
 const k=K.init(b),d=D.init(b),o=b.fid,t=b.nations[o],q=b.realm;
 const c=b.crown92={previous:{post:d.post,stories:d.stories,office:b.hero60?.office||null},priorLord:G.ruler(b)||null,method:m,old:o,name,mark,intro,shape,badge,capital:a.n,ruler:k.id,at:T(b),year:G.year(b),aim,prestige:0,
 faction:{...N.base,troops:a.shift,from:G.year(b),name:title,color:N.colors[color],region:G.cities[a.n].region,ruler:k.id},posts:{},deals:{},auto:N.autoLabels.map(()=>true),policies:[],budget:[...N.defaultBudget],history:[],seen:{},arcs:{},cool:{},prisoners:{},battles:[],next:T(b)+6,founders:a.join,report:[],decisions:a.people};
 for(const f of [...d.forces])if(!a.forces.includes(f.id))D.disband(b,f);else{f.fid=id;f.home=f.city}
 for(const x of Object.keys(d.staff))if(!a.join.includes(x))D.unpost(b,x,true);
 for(const u of b.legion?.units||[])if(!a.units.includes(u.id)){u.size=0;u.lead='간부'}
 b.unit.size=a.personal;if(!a.join.includes(b.unit.deputy))b.unit.deputy=null;
 if(t){t.total-=a.shift;t.cash+=b.budget;if(m===4){t.cash=t.grain=0;b.lost.push(o)}}
 if(t)b.budget=0;b.stats.gold-=a.cost;b.fid=id;b.diplomacy={};b.treaty=null;b.rank=Math.max(1,b.rank);b.since=b.turn;
 b.nations[id]={total:a.shift,cash:a.cash,grain:a.grain,policy:'내정',last:b.turn,actions:0,quiet:0};
 b.staff=b.staff.filter(x=>a.join.includes(x));b.quest=null;q.order=null;q.chiefs[id]=k.id;q.aliveSince[id]=b.turn;
 if(b.hero60){for(const x of ['office','pending','invite','delegate','review','recommend','plan'])delete b.hero60[x]}
 for(const x of a.towns){if(!D.city(b,x).policy)D.city(b,x).policy=N.cityPlan[aim];b.land[x].owner=id;b.land[x].governor=null;delete b.land[x].nomination91;D.city(b,x).last=b.turn}
 for(const [x,r] of Object.entries(q.posts))if(r.fid===o&&a.towns.includes(r.city)&&!a.join.includes(x)){
  if(m===4){G.patch(b,x).fid=null;r.fid=null}
  else r.city=G.home(b,o)
 }
 for(const v of a.people)if(v.join){
  const prev=d.staff[v.x];N.enlist(b,v.x,a.towns.includes(v.city)?v.city:a.n);
  if(prev&&a.towns.includes(prev.city))d.staff[v.x]={...prev,fid:id}
 }
 d.post=null;d.event=d.pending=d.crisis=null;d.stories={};b.card='quiet';b.showCard=false;b.actor=null;
 G.refreshWorld(b);N.sync(b);
 if(t&&m!==4&&!G.empire(b,o).length)q.exiles[o]={due:b.turn+4,winner:id};
 for(const f of G.active(b))if(f.id!==id)c.deals[f.id]={score:f.id===o?m===0?55:-80:b.prep92?.[5]?12:0,war:f.id===o&&m!==0,until:0,honored:0};
 if(t&&t.total<0||G.ledger(b,id).reserve<0||t&&G.ledger(b,o).reserve<0)return false;
 const story=N.methods[m]+' · '+a.n+'에서 '+name+' 건국 · '+b.name+' 외 '+a.join.length+'명 · '+a.towns.join('·')+' · '+a.shift+'명 · '+a.relation;
 G.Final.record(b,"founding",story);N.log(b,story);K.note(b,story,3);c.origin={...c.history[0],founder:b.name,merit:b.stats.merit};return true
},save);
})();
