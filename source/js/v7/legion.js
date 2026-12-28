(()=>{
const G=SG,L=G.L,{ticks:T,clamp}=G;
L.maintain=(s,p,r)=>{
 const a=s.legion?.auto,u=s.unit,q=s.nations[s.fid];
 if(!a||!G.cap(s)||!q||!G.H.safe(s))return;
 if(a.form&&s.legion.preset)L.preset(s,s.legion.preset);
 const left=a.max-(p.spent7||0);
 if(left<=0)return;
 const task=a.food&&u.food<50&&q.grain?'보급':a.fill&&u.size<G.cap(s)&&G.reserve(s,s.fid)>0?'모집':
 a.train&&left>=4&&s.budget>=4&&u.size&&u.drill<85&&u.food>=3&&u.fatigue<80?'훈련':null;
 if(!task)return;
 const before=q.cash+s.budget;
 s.limit7=left;
 let result;
 let charge;try{result=G.command(s,'unit',task,r);charge=s.charge7}finally{delete s.limit7;delete s.charge7}
 if(!result?.error&&result){p.spent7=(p.spent7||0)+(charge??Math.max(0,before-q.cash-s.budget));return result}
};
L.require=(s,t)=>{
 const h=G.H.post(s),m=L.init(s);
 const region=s.location===L.regions[t.id]||m.visits.includes(L.regions[t.id]);
 const discount=(t.early.includes(s.fid)?12:0)+(region?6:0)+(h&&[0,2].includes(h.k)?5:0)+Math.min(10,s.hero60?.corps?.wins||0);
 return Math.max(45,t.req-discount)
};
L.open=(s,t)=>L.init(s).known.includes(t.id)||Math.max(s.stats.cmd,s.stats.str-5,s.stats.int-([12,14,16,19,20,21,22].includes(t.id)?0:18))>=L.require(s,t);
L.canLead=(s,n)=>n==='간부'||s.rank>=3&&s.staff.includes(n)&&G.alive(s,n)&&G.local52(s,n)&&G.house(s,n)===s.fid&&!s.npcs[n]?.prisoner&&n!==G.ruler(s)&&!G.busy(s,n);
L.role=(u,preset,i)=>{
 const k=L.types[u.spec]?.base??G.troops.indexOf(u.base),bow=k===2,horse=[3,5].includes(k);
 return [u.role,bow?7:horse?2+i%2:i?1:0,bow?7:0,bow?4:i?6:1,horse?0:6,bow?7:1,u.spec===20?8:bow?7:0,bow?4:i?5:6][preset]
};
L.preset=(s,p)=>{
 const m=L.sync(s);
 for(const [i,u] of m.units.entries())u.role=L.role(u,p,i);
 m.preset=p
};
L.earn=(s,u,n,reason,c)=>{
 if(!n)return;
 const old=L.grade(u);
 u.xp+=n;u.skill=clamp(u.skill+Math.ceil(n/6));u.trust=clamp(u.trust+(n>=20?5:1));
 const grade=L.grade(u);
 if(grade>old){const line=u.name+' · '+L.grades[grade];G.H.notify(s,line);c.notes.push(line)}
 if(grade===5)u.title='전설의 군단';
 c.notes.push(u.name+' · '+reason+' +'+n+' EXP')
};
L.train=(s,c)=>{
 for(const u of L.sync(s).units)if(u.size){u.trained8=T(s);L.earn(s,u,clamp(14-Math.floor((L.types[u.spec]?.req||60)/10)+(s.stats.cmd>=75?4:0)+(L.art?.(s,'교련')?2:0),5,15),'합동 훈련',c)}
};
L.manage=(s,op,id,arg,value,r=Math.random)=>{
 const m=L.sync(s),a=m.units,u=a.find(x=>x.id===id),v=a.find(x=>x.id===arg);
 const c=G.context(s,'군영 · 정예 부대','부대 재편'),err=error=>({error});
 if(!G.H.safe(s)||!G.cap(s))return err('평시 직속 지휘권이 필요합니다.');
 if(!u)return err('부대를 선택하세요.');
 c.ticks=0;
 const stamp=t=>{u.history.push(t);u.history=u.history.slice(-8)};
 if(op==='name'){
  if(!L.clean(arg,14)||!arg.trim()||a.some(x=>x!==u&&x.name===arg.trim()))return err('중복과 특수 문자를 제외한 1~14자를 입력하세요.');
  u.name=arg.trim()
 }else if(op==='flag'&&Number.isInteger(arg)&&L.color[arg])u.flag=arg;
 else if(op==='role'&&Number.isInteger(arg)&&L.roles[arg]){u.role=arg;m.preset=0}
 else if(op==='preset'&&Number.isInteger(arg)&&L.presets[arg])L.preset(s,arg);
 else if(op==='lead'){
  if(u===a.find(x=>x.size)||!L.canLead(s,arg)||arg!=='간부'&&a.some(x=>x.lead===arg))return err('직속 부하 장수 또는 부대 간부를 선택하세요.');
  u.lead=arg
 }else if(op==='main'&&u.size){a.splice(a.indexOf(u),1);a.unshift(u);L.sync(s)}
 else if(op==='convert'){
  const t=L.types[arg];
  if(!u.size||!Number.isInteger(arg)||!t||!L.open(s,t)||u.spec===arg)return err('전환 조건과 현재 병종을 확인하세요.');
  if(s.budget<t.cost)return err('군비가 부족합니다. 군영에서 지원을 요청하세요.');
  s.budget-=t.cost;if(!m.known.includes(arg))m.known.push(arg);
  u.spec=arg;u.base=G.troops[t.base];stamp(t.name+' 전환');c.ticks=1;c.choice=t.name+' · 군비 −'+t.cost;
  if(m.preset)u.role=L.role(u,m.preset,a.indexOf(u))
 }else if(op==='basic'&&G.types(s).includes(arg)){u.base=arg;u.spec=null}
 else if(op==='recruit'){
  if(s.unit.size>=G.cap(s))return err('지휘 한도에 도달했습니다.');
  if(arg===1&&s.budget<6)return err('숙련병 재배치에는 군비 6이 필요합니다.');m.refill=u.id;const prev=u.size,skill=u.skill;
  const problem=G.logistics(s,'모집',c);
  if(problem){delete m.refill;return err(problem)}
  L.sync(s);
  if(arg===1){s.budget-=6;const n=u.size-prev;u.skill=Math.floor((skill*prev+Math.max(50,skill)*n)/u.size)}
  c.ticks=1;c.choice=prev?'직속대 충원':'부대 재건'
 }else if(op==='split'||op==='move'){
  const n=Number(value);
  if(!Number.isInteger(n)||n<1||n>=u.size)return err('이동 후 원 부대에 한 명 이상 남겨야 합니다.');
  if(op==='split'&&a.length>=L.max(s))return err('계급별 편성 한도입니다.');
  if(op==='move'&&(!v||v===u))return err('다른 부대를 선택하세요.');
  const part=L.newUnit(s,m.serial+1,n);
  for(const k of ['xp','merit']){part[k]=Math.floor(u[k]*n/u.size);u[k]-=part[k]}
  for(const k of ['base','spec','trust','skill'])part[k]=u[k];
  u.size-=n;
  if(op==='split'){m.serial++;a.push(part)}else L.join(v,part)
 }else if(op==='merge'&&v&&u!==v){
  L.join(v,u);a.splice(a.indexOf(u),1)
 }else if(op==='disband'){
  m.log.unshift(u.name+' · 해산 · '+u.wars+'전 '+u.wins+'승 · '+u.merit+'공');m.log.length=Math.min(20,m.log.length);
  s.unit.size-=u.size;a.splice(a.indexOf(u),1);c.choice='부대 해산 · 예비대로 전환'
 }else return err('유효하지 않은 편성입니다.');
 m.rev++;L.sync(s);return c.ticks?G.complete(s,c,r):G.free51(s,c)
};
L.finish=(s,w,c)=>{
 const m=s.legion;
 if(!m||!w.legion7||w.scored7)return;
 w.scored7=true;
 for(const u of m.units){
  const record=w.legion7.find(x=>x.id===u.id);if(!record)continue;
  const lost=Math.max(0,record.size-u.size);
  const injured=Math.floor(lost*(.2+L.grade(u)*.035+(w.withdraw55?.12:0)));
  if(injured)m.wounds.push({fid:w.fid7,id:u.id,n:injured,due:T(s)+3});
  u.wars++;u.wins+=+w.win;u.merit+=record.kills+Number(w.win)*10+Number(!!w.strategic55)*5;
  const text=w.name+' · '+(w.grade55||(w.win?'승리':'철수'))+' · 전사 '+(lost-injured)+' / 부상 '+injured;
  u.history.push(text);u.history=u.history.slice(-8);c.notes.push(u.name+' · '+text);
  const gain=w.win?(G.fronts[w.id]?84:w.op55&&G.operation56(w).merit>=10?64:42):w.withdraw55?26:w.strategic55?36:18;
  L.earn(s,u,gain,'참전',c);
  if(lost*2<record.size)u.trust=clamp(u.trust+3);
  const earned=[u.wars>=4,w.second>w.first&&u.size>0,record.charge>0,w.defending&&w.win,record.moves>=2,record.bow>=2,u.trust>=50,!!w.rescued.length,record.siege>0,w.withdraw55,w.op55?.id===1&&w.win,u.xp>=800];
  earned.forEach((ok,i)=>{if(ok){u.marks[i]=(u.marks[i]||0)+1;if(u.traits.length<3&&!u.traits.includes(i))u.traits.push(i)}});
  const title=u.xp>=800?'전설의 군단':u.wins>=5&&u.wins===u.wars?'백전불패':w.win&&u.spec===23?'전설의 친위대':w.win&&u.role===6?'군주의 방패':w.win&&w.defending?'철벽의 군단':w.win&&u.role===0?'천하의 선봉':w.win&&['북방','하북'].includes(s.location)?'북방의 공포':'';
  if(title&&title!==u.title){u.title=title;G.H.notify(s,u.name+' · '+title)}
  if(!u.size)c.notes.push(u.name+' 전멸 · 전통을 보존했습니다. 군영에서 재건할 수 있습니다.')
 }
};
})();