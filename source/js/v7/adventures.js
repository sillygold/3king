(()=>{
const G=SG,L=G.L,T=G.ticks,C=G.clamp;
L.jobs=[
 ['친위대 교대 작전',10,'str','주요 인물의 이동을 엄호하라'],
 ['정예 선봉 선발',3,'cmd','병사들과 실전 대형을 연습하라'],
 ['전선 기만 작전',5,'int','고지를 살피고 적의 이동을 예측하라'],
 ['병참 공방 확보',9,'pol','장인을 지원해 군수품을 확보하라'],
 ['명장 합동 강습',11,'cmd','장수들과 합동 작전을 논의하라'],
 ['출정 군의 준비',11,'int','지휘부를 모아 작전안을 논의하고 선발대의 정보망을 구축하라']
];
L.mission=(s,p)=>p?.id===0?0:p?.k===1?(G.H.council(s)?5:2):p?.k===3||s.path==='civil'?3:s.unit.size&&s.realm.ordersWon%2===0?1:s.path==='strategist'?2:4;
L.jobEffect=(s,i,c)=>{
 const u=L.sync(s).units.find(x=>x.size);
 if(i===0)s.favor=C(s.favor+5);
 if(u)L.earn(s,u,i===1?30:18,i===1?'선봉 발탁':'군령 지원',c);
 if(i===2)s.realm.intel=T(s)+30;
 if(i===3){const f=L.work(s);f.craft=Math.min(5,f.craft+1)}
 if(i===5){
  const h=G.H.init(s);
  h.recon=true;
  if(!h.plan){h.invite=s.fid;h.meetNow=true;h.inviteUntil=T(s)+15}
  c.notes.push('선발대 배치 · 다음 전투 정찰 +8'+(h.plan?'':' · 군사 회의에서 작전 제안 가능'))
 }
 if(i===4){
  const mate=L.contacts(s).filter(n=>G.person(s,n).cmd>=75&&n!==s.arc7?.lastInstructor).sort((a,b)=>G.person(s,b).cmd-G.person(s,a).cmd)[0];
  if(mate){G.bond(s,mate,8,6);L.chronicle(s).lastInstructor=mate;c.notes.push(mate+'의 현지 지도 · 전술 교류')}
  G.gain(s,'cmd',30,c);if(u)u.trust=C(u.trust+6)
 }
 c.fx.fame=(c.fx.fame||0)+4;c.notes.push(L.jobs[i][0]+' · 특별 군령 달성')
};
L.checkArc=s=>{
 const b=s.arc7;if(!b)return true;
 const q=b.pending;
 return Number.isInteger(b.serial)&&b.serial>=0&&Number.isInteger(b.last)&&!!b.encounters&&
 Object.entries(b.seen).every(([i,x])=>L.scenes[i]&&[0,1].includes(x.choice))&&
 Object.entries(b.arcs).every(([i,x])=>L.arcs[i]&&[0,1].includes(x.branch)&&[1,2,3].includes(x.phase)&&!!x.done===(x.phase===3))&&
 (!q||typeof q.arc==='boolean'&&q.uid===b.serial&&Number.isInteger(q.id)&&!!(q.arc?L.arcs:L.scenes)[q.id]&&(!q.who||Object.hasOwn(G.people,q.who))&&Object.hasOwn(G.cities,q.city)&&Object.hasOwn(G.factions,q.fid))
};
const lead=s=>s.legion?.units.find(x=>x.size);
L.allowed=(s,arc,id)=>{
 const row=(arc?L.arcs:L.scenes)[id];if(!row)return false;
 const u=lead(s),g=row.gate,h=s.stats;
 if(!arc){
  if([0,1].includes(row.group)&&!u||row.group===5&&!u?.wars)return false;
  if(row.group===6&&s.fid!==g)return false;
  if(g==='lord'&&(!G.ruler(s)||G.factions[s.fid].free))return false;
  if(row.x.startsWith('g')&&s.pack[L.gearList[+row.x.split(' ')[0].slice(1)]])return false;
  return true
 }
 return !!({unit:u,horse:u&&h.cmd>=65,def:u?.marks[3],lord:u&&s.favor>=20&&G.ruler(s),forge:h.merit>=20,star:h.str>=75,open:true,cup:s.cup7?.past.length,war:u?.wars,
 veteran:u?.wars>=3,sage:h.int>=75,wins:u?.wins>=2&&u.wars===u.wins,elite:u?.xp>=300,custom:s.equip[0]===L.signature&&s.forge7?.fame>=1}[g])
};
L.cast=(s,arc,id)=>{
 const e=(arc?L.arcs:L.scenes)[id];
 if(e.group!==4&&!['star','horse','sage'].includes(e.gate))return [];
 const key=e.gate==='sage'?'int':e.gate==='horse'?'cmd':'str';
 return L.contacts(s).filter(n=>e.gate==='horse'?['마초','마등','조운','여포','공손찬','장료','조순','관우'].includes(n):!e.gate||G.person(s,n)[key]>=75)
};
L.chronicle=s=>s.arc7??={seen:{},arcs:{},last:0,serial:0,city:'',encounters:{}};
L.makeScene=(s,arc,id,who)=>{
 const book=L.chronicle(s),e=(arc?L.arcs:L.scenes)[id],progress=arc&&book.arcs[id];
 const phase=progress?.phase||0,branch=progress?.branch;
 const urgent=!!arc||e.group===0||e.gate==='star'||[e.x,e.y].some(str=>str.split(' ').some(x=>x[0]==='g'&&G.items[L.gearList[+x.slice(1)]].grade>=4));
 const base={arc,id,phase,who,city:s.city,fid:s.fid,uid:book.serial+1,urgent,unit:lead(s)?.id};
 if(!arc)return {...base,...e};
 const title=e.title+' · '+(phase+1)+'/3';
 if(!phase)return {...base,title,text:e.intro,a:e.a,b:e.b,x:'a2',y:'e12'};
 if(phase===1)return {...base,title,text:(branch?e.routeB:e.routeA)+' · '+(branch?e.actB:e.actA),a:'계획을 실행한다',x:branch?e.y:e.x,b:'다른 길로 선회한다',y:branch?e.x:e.y};
 return {...base,title,text:(branch?e.routeB:e.routeA)+' 이후 · '+e.final,a:e.left,x:e.m,b:e.right,y:e.n}
};
L.pending=s=>{
 const b=s.arc7,q=b?.pending;
 if(!q||q.fid!==s.fid||q.city!==s.city||!L.allowed(s,q.arc,q.id)||q.who&&!L.cast(s,q.arc,q.id).includes(q.who))return;
 if(q.arc?b.arcs[q.id]?.done:b.seen[q.id])return;
 if(q.unit&&[0,1,5].includes(L.scenes[q.id]?.group)&&!q.arc&&q.unit!==lead(s)?.id)return;
 const e=L.makeScene(s,q.arc,q.id,q.who);e.uid=q.uid;return e
};
L.queue=(s,c)=>{
 if(!G.H.safe(s)||L.cupActive(s)||T(s)<7)return;
 const b=L.chronicle(s);
 if(b.pending&&L.pending(s))return;
 delete b.pending;
 if(T(s)-b.last< (b.serial?5:7))return;
 const arc=b.serial%3===1||Object.values(b.arcs).some(x=>!x.done);
 for(const story of [arc,!arc]){
  const rows=story?L.arcs:L.scenes;
  const pick=rows.filter(row=>!(story?b.arcs[row.id]?.done:b.seen[row.id])&&L.allowed(s,story,row.id));
  const seed=(s.turn*13+s.city.length+b.serial*19)%rows.length;
  const score=x=>(story&&b.arcs[x.id]?400:0)+(x.group===6?220:0)+(x.group===4&&s.stats.fame>25?25:0)+(x.id+seed)%rows.length;
  for(const e of pick.sort((a,b)=>score(b)-score(a))){
   const cast=L.cast(s,story,e.id),need=e.group===4||['star','sage','horse'].includes(e.gate);
   const who=cast.sort((a,d)=>(b.encounters[a]||0)-(b.encounters[d]||0))[0];
   if(need&&!who)continue;
   const next=L.makeScene(s,story,e.id,who);
   b.pending={id:e.id,arc:story,uid:++b.serial,fid:s.fid,city:s.city,who,unit:next.unit};b.last=T(s);
   c.notes.push('군단 이야기 · '+next.title);return
  }
 }
};
L.grant=(s,e,spec,c)=>{
 const u=lead(s),p=s.stats,m=L.init(s),city=s.land[s.city];
 for(const key of spec.split(' ')){
  const n=+key.slice(1);
  switch(key[0]){
   case 't':if(!m.known.includes(n))m.known.push(n);c.notes.push('전수 · '+L.types[n].name);break;
   case 'x':if(u){if(!u.traits.includes(n)&&u.traits.length<3){u.traits.push(n);c.notes.push(L.traits[n])}else L.earn(s,u,25,'특성 연마',c)}break;
   case 'u':if(u)L.earn(s,u,n,'특별 전공',c);break;
   case 'r':if(u)u.trust=C(u.trust+n);else c.fx.fame=(c.fx.fame||0)+2;break;
   case 'j':s.unit.fatigue=C(s.unit.fatigue-n);break;
   case 'f':s.unit.food=C(s.unit.food+n);break;
   case 'd':s.unit.drill=C(s.unit.drill+n);break;
   case 'h':city.heart=C(city.heart+n);break;
   case 'w':city.wall=C(city.wall+n);break;
   case 'a':c.fx.fame=(c.fx.fame||0)+n;break;
   case 'm':c.fx.merit=(c.fx.merit||0)+n;break;
   case 'p':s.favor=C(s.favor+n);break;
   case 's':case 'i':case 'e':G.gain(s,({s:'str',i:'int',e:'cmd'})[key[0]],n,c);break;
   case 'b':{const f=L.work(s);f.craft=Math.min(5,f.craft+n);c.notes.push('장인 숙련 '+f.craft);break}
   case 'v':L.work(s).fame+=n;break;
   case 'z':if(u)u.title=['백전불패','천하의 선봉','군주의 방패'][n];break;
   case 'g':if(!L.give(s,L.gearList[n],c))c.fx.merit=(c.fx.merit||0)+18;break;
   case 'l':if(e.who)G.bond(s,e.who,n,Math.floor(n/2));break
  }
 }
};
L.answer=(s,uid,k,r=Math.random)=>{
 const e=L.pending(s);
 if(!G.H.safe(s)||!e||uid!==e.uid||![0,1].includes(k))return {error:'이미 처리했거나 조건이 바뀐 사건입니다.'};
 const b=s.arc7,c=G.context(s,e.title,k?e.b:e.a);c.ticks=1;
 if(e.who){b.encounters[e.who]=(b.encounters[e.who]||0)+1;G.bond(s,e.who,2,2)}
 if(e.arc){
  const x=b.arcs[e.id]??={phase:0};
  if(!x.phase)x.branch=k;
  else if(x.phase===1)x.branch^=k;
  else x.done=c.choice;
  x.phase++
 }else b.seen[e.id]={at:T(s),choice:k};
 b.last=T(s);delete b.pending;
 L.grant(s,e,k?e.y:e.x,c);return G.complete(s,c,r)
};
})();