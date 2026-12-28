(()=>{
const G=SG,K=G.Kin,T=G.ticks,C=G.clamp;
K.locals=s=>{
 const k=s.kin8;
 return [...new Set([...Object.keys(K.people),...Object.keys(k.ties),...Object.keys(s.bonds),...Object.keys(k.kids),...s.staff,...s.favorites])].filter(n=>K.local(s,n)&&!k.elders[n])
};
K.findGuest=s=>{
 const k=s.kin8;
 const good=n=>!k.ties[n]?.swornIn&&!k.pairs[n]&&!(k.ties[n]?.decline>T(s))&&!(k.visited[n]>T(s));
 const hist=Object.keys(G.people).filter(n=>good(n)&&G.alive(s,n)&&!G.house(s,n)&&G.place(s,n)===s.city&&K.local(s,n)).sort((a,b)=>(s.bonds[b]||0)-(s.bonds[a]||0));
 if(hist.length&&(s.stats.fame>50||!k.frequency||K.rand(s)<.35))return hist[0];
 if(k.frequency){
  const candidates=Object.keys(K.people).filter(n=>{
   const a=K.people[n];return good(n)&&G.year(s)>=a.first&&G.year(s)-a.birth<=94&&(a.city===s.city||s.stats.fame+K.grade(s)*5+K.assist(s,7,4)>18+a.tier*4)
  });
  const n=candidates[Math.floor(K.rand(s)*candidates.length)];
  if(n){K.mark(s,n);K.tie(s,n).travel=T(s)+18;return n}
 }
 return hist[0]
};
K.eligible=(s,n,g)=>{
 const k=s.kin8,p=K.profile(s,n),t=k.ties[n];
 if(!p?.alive||p.place!==s.city||K.suspended(s,n)||p.hurt||t?.away||p.hist&&G.busy(s,n))return false;
 if(g===6)return p.age>=6&&p.age<18&&K.young(s).includes(n);
 if(!K.local(s,n)||k.elders[n])return false;
 switch(g){
  case 0:return !p.fid&&!t?.swornIn&&!k.pairs[n]&&!k.kids[n]&&!(t?.decline>T(s));
  case 1:case 2:return K.ready(s,n);
  case 3:return p.bond>=60;
  case 4:return G.age(s)>=18&&!k.pairs[n]&&!k.kids[n]&&!p.hist&&!K.spouse(s)&&!k.oaths[k.id]?.includes(n)&&p.bond>=15;
  case 5:return K.spouse(s)===n;
  case 7:return !!k.clan;
  case 8:return !!(G.ruler(s)&&s.rank&&K.ready(s,n)&&G.exists(s,s.fid))
 }
 return false
};
K.canArc=(s,n,i)=>{
 const k=s.kin8,t=k.ties[n],p=K.profile(s,n);
 if(!p?.alive||p.place!==s.city||K.suspended(s,n)||p.hurt||k.elders[n]||p.hist&&G.busy(s,n))return false;
 const ally=K.ready(s,n),spouse=K.spouse(s)===n,child=K.childIDs(s).includes(n);
 return !![ally&&K.list(s)[0]===n,K.people[n]?.tier>=3&&p.age>=18,ally&&t.rescued,ally&&t.role===0,
  ally&&K.list(s).length>=3,k.oaths[k.id]?.includes(n),p.fid&&p.fid!==s.fid&&p.bond>=60&&p.age>=18,
  ally&&G.ruler(s),ally&&(s.stats.hp<60||s.stats.stress>=50||k.arcs[8]),ally&&t.loyal<40,
  K.eligible(s,n,4),spouse&&(T(s)-k.married<36||k.arcs[11]),spouse&&(k.returned>=T(s)||k.arcs[12]),spouse,child&&p.age<6,
  child&&p.age>=6&&p.age<18&&k.kids[n].talent.includes('천재'),p.hist&&Math.max(...G.K.map(x=>p[x]))>=85&&p.age>=18&&p.bond>=60,
  K.grade(s)>=2&&p.bond>35&&p.age>=18,child&&p.age>=18,ally&&k.clan&&s.stats.fame>=60&&t.loyal>=65&&G.ruler(s)][i]
};
K.queue=(s,kind,n,id)=>{
 const k=s.kin8;
 K.mark(s,n);k.event={kind,n,id,token:++k.serial,fid:s.fid,city:s.city};return k.event
};
K.pending=s=>{
 const k=s.kin8;if(!k||!K.open(s))return null;
 if(k.baby&&k.birth&&K.profile(s,K.spouse(s))?.alive)return {title:'아이를 맞이하는 날',urgent:true,kind:'baby'};
 const q=k.event;if(!q||q.city!==s.city||q.fid!==s.fid)return null;
 const {kind,n,id}=q;
 if(kind==='visit'&&K.eligible(s,n,0))return {...q,title:K.name(s,n)+'의 방문',urgent:!!G.people[n]||!K.refusal(s,n)&&(!K.list(s).length||K.people[n]?.tier>=3)};
 if(kind==='warning'&&K.ready(s,n)&&k.ties[n].loyal<20)return {...q,title:'떠날 채비를 하는 '+K.name(s,n),urgent:true};
 if(kind==='episode'&&!k.seen[id]&&K.scenes[id]&&K.eligible(s,n,K.scenes[id].group))return {...q,title:K.scenes[id].title,urgent:false};
 if(kind==='arc'&&!k.arcs[id]?.done&&K.arcs[id]&&K.canArc(s,n,id)){
  // A quiet invitation may wait unread. Always pause for a crisis, a time-sensitive
  // meeting or the next decision once the player has committed to a story.
  const urgent=!!k.arcs[id]||!!G.people[n]||[2,6,7,8,9,12,16,18,19].includes(id);
  return {...q,title:K.arcs[id].title,urgent}
 }
 return null
};
K.after=(s,c,ticks)=>{
 if(!ticks||!K.open(s))return;
 if(!s.kin8){
  if(!s.retainers.length&&(!s.rank||s.stats.fame<30||T(s)<9))return;
  K.init(s)
 }
 const k=s.kin8,now=T(s);
 if(k.promise&&!K.profile(s,k.promise)?.alive)k.promise=null;
 if(K.pending(s))return;
 delete k.event;
 const upset=K.list(s).find(n=>K.ready(s,n)&&k.ties[n].loyal<20);
 if(upset)return K.queue(s,'warning',upset);
 if(k.next>now)return;
 if(k.held&&now>=k.held.until){k.event=k.held;delete k.held;if(K.pending(s))return;delete k.event}
 k.next=now+6+Math.floor(K.rand(s)*7);
 const active=Object.entries(k.arcs).find(([i,a])=>!a.done&&a.due<=now&&K.canArc(s,a.n,+i));
 if(active)return K.queue(s,'arc',active[1].n,+active[0]);
 if(K.list(s).length<K.cap(s)&&s.stats.fame>=12&&(k.guest||0)<=now&&K.rand(s)<.55){
  const n=K.findGuest(s);
  if(n){k.guest=now+30;k.visited[n]=now+54;K.bond(s,n,12,10);return K.queue(s,'visit',n)}
 }
 const pool=[...K.locals(s),...K.young(s)];
 if(K.rand(s)<.46){
  const arcs=K.arcs.map(({id})=>[id,!k.arcs[id]&&pool.find(n=>K.canArc(s,n,id))]).filter(a=>a[1]);
  const a=arcs[Math.floor(K.rand(s)*arcs.length)];if(a)return K.queue(s,'arc',a[1],a[0])
 }
 const options=K.groups.map((_,g)=>pool.filter(n=>K.eligible(s,n,g)));
 const scenes=K.scenes.filter(e=>options[e.group].length&&!k.seen[e.id]);
 const e=scenes[Math.floor(K.rand(s)*scenes.length)];
 if(e){const a=options[e.group];K.queue(s,'episode',a[Math.floor(K.rand(s)*a.length)],e.id)}
};
K.routes=(s,q)=>{
 if(q.kind==='visit')return ['가신으로 받아들인다','함께 실력을 가늠한다','군주에게 추천서를 올린다','다른 기회를 약속한다','정중히 거절한다'];
 if(q.kind==='warning')return ['불만을 듣고 화해한다','작별을 허락한다'];
 if(q.kind==='episode')return K.scenes[q.id].routes.map(a=>a[0]);
 const e=K.arcs[q.id],a=s.kin8.arcs[q.id];
 if(!a)return [e.l,e.r];
 return a.step===1?[e.a,e.b]:e.ends.map(v=>v[0])
};
const effects=(s,n,code,c)=>{
 const k=s.kin8,t=K.tie(s,n),m=s.stats;
 for(const z of code){
  const i='무지통정교'.indexOf(z),j='용책장행덕'.indexOf(z),a='검학진셈화창'.indexOf(z);
  if(i>=0)G.gain(s,G.K[i],35,c);
  if(j>=0)K.train(s,n,j,70);
  if(a>=0&&k.kids[n]){const x=a===5?Math.floor(K.rand(s)*5):a;const child=k.kids[n];child.values[x]=Math.min(child.cap,child.values[x]+2)}
  switch(z){
   case '심':m.stress=C(m.stress-7);break;
   case '친':K.bond(s,n,13,3);break;
   case '신':K.bond(s,n,4,12);break;
   case '충':K.bond(s,n,2,6,14);break;
   case '섭':K.bond(s,n,-5,-12,-23);t.grievance=c.choice;break;
   case '공':m.merit=C(m.merit+9,0,999999999);break;
   case '돈':m.gold=C(m.gold+6,0,999999999);break;
   case '명':m.fame=C(m.fame+3);break;
   case '민':s.land[s.city].heart=C(s.land[s.city].heart+4);break;
   case '기':s.unit.morale=C(s.unit.morale+7);break;
   case '약':s.pack.약재=(s.pack.약재||0)+1;break;
   case '임':s.favor=C(s.favor+5);break;
   case '가':if(k.clan)k.glory+=6;else K.bond(s,n,5,6);break;
   case '금':k.wealth+=7;break;
   case '별':K.leave(s,n);break;
   case '뜻':k.future={plan:true,fid:s.fid,date:T(s)};t.attitude='동행 의향';break
  }
 }
};
K.answer=(s,token,choice)=>{
 const k=s.kin8,q=K.pending(s);
 if(G.required(s)||!q||q.kind==='baby'||q.token!==token||!K.routes(s,q)[choice])return false;
 const {n,id,kind}=q,t=K.tie(s,n),c=G.context(s,q.title,K.routes(s,q)[choice]);c.ticks=1;
 let code='';
 if(kind==='visit'){
  if(!choice&&!K.join(s,n))return false;
  if(choice===1){K.bond(s,n,28,24);code='지'}
  if(choice===2){if(!G.ruler(s))return false;k.recommended=n;code='임신'}
  if(choice>=3){t.decline=T(s)+(choice===4?90:24);code=choice===3?'친':'심'}
 }else if(kind==='warning'){
  if(choice)K.leave(s,n);else {t.loyal=45;t.grievance='';code='신'}
 }else if(kind==='episode'){
  if(k.seen[id])return false;k.seen[id]=choice+1;code=K.scenes[id].routes[choice][1]
 }else{
  const a=k.arcs[id]??={n,step:0,route:[]};
  if(a.done||a.n!==n)return false;
  a.route.push(choice);a.step++;a.due=T(s)+4;
  if(a.step===3){
   a.done=K.arcs[id].ends[choice][0];code=K.arcs[id].ends[choice][1]+(a.route[1]?'신':'명');
   if(id===19&&choice){k.future={plan:false,fid:s.fid,date:T(s)};t.attitude='현 세력 잔류'}
  }else code=a.step===1?(choice?'신':'친'):(choice?'교':'통')
 }
 effects(s,n,code,c);K.note(s,q.title+' · '+c.choice,k.arcs[id]?.done&&kind==='arc'?8:1);
 c.notes.push(K.name(s,n)+' · '+c.choice);
 k.event=null;k.next=T(s)+(kind==='arc'?5:8);return c
};
})();
