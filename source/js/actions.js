(()=>{
const G=SG,{careers,F,clamp,pick}=G;
const train={str:'무술 수련 (무력)',int:'병법 공부 (지력)',cmd:'지휘술 수련 (통솔)',pol:'행정 공부 (정치)',cha:'교섭 연습 (매력)'};
const titles={consult:'진료 요청',heal:'부상 치료',herbs:'약재 구매',apprentice:'스승으로 모시기',retainer:'가신 서약',...train,rest:'휴식',treat:'의원 치료',work:'직업 활동',finance:'재산 관리',search:'인재 탐색',visit:'인물 방문',gift:'선물 전달',mentor:'사사',duel:'친선 대련',battle:'실전 일기토',debate:'설전',hire:'인재 회유',assign:'직속 임명',release:'직속 해제',reward:'포상',drill:'수련 지시',mission:'임무 부여',chat:'개인 면담',rank:'관직 추천',recover:'휴식 명령',punish:'징계',career:'직업 변경',oath:'의형제 결의',pupil:'제자 영입',freeCaptive:'포로 석방'};
const tasks='release reward drill mission chat rank recover punish'.split(' ');
const fees={consult:4,heal:8,herbs:8,apprentice:5,treat:9,search:3,visit:2,gift:10,mentor:5,reward:12,drill:3,finance:5,career:10};
function cost(a,s){if(a.key==='mentor'&&s&&G.people[a.name])return s.npcs[a.name]?.teacher?2:(s.bonds[a.name]||0)>=55?3:5;return a.key==='hire'?G.methods[a.method]?.fee||0:train[a.key]?a.focus?4:1:fees[a.key]||0}
function canCareer(s,id){
 const c=careers[id];if(!c)return '없는 직업';
 if(id===G.career(s))return '현재 직업';
 if(id==='tribal'&&G.factions[s.fid].type!=='부족')return '부족에 입대해야 합니다';
 if(['army','civil','strategist'].includes(id)&&G.factions[s.fid].free)return '먼저 세력에 입대하세요';
 if(id==='army'&&G.factions[s.fid].type==='부족')return '부족 지도자 경로를 이용하세요';
 const min=({medic:48,sage:47,strategist:48,smith:38,trade:39,band:40,hunter:38})[id]||25;
 if(s.stats[c[1]]<min)return G.labels[c[1]]+' '+min+' 필요';
 if(id==='strategist'&&s.favor<15)return '신임 15 필요';
 if(id==='medic'&&!s.medicine&&!(s.bonds.화타>=10))return '치료 경험 또는 화타와 친밀도 10 필요';
 return '';
}
function issue(s,a){
 if(s.war)return '출정 중입니다. 군영에서 작전을 진행하세요.';
 if(s.end||s.battle)return '진행 중인 일이 있습니다.';
 if(G.required(s))return '먼저 중요한 사건을 해결하세요.';
 const {key:k,name:n}=a;
 if(!Object.hasOwn(titles,k))return '없는 행동';
 if(cost(a,s)>s.stats.gold)return '재산이 부족합니다.';
 if(['str','cmd','battle','duel'].includes(k)&&(s.conditions.중상||s.stats.hp<18))return '부상을 치료하고 건강 18 이상으로 회복하세요.';
 if(['rest','treat'].includes(k)&&s.war?.stage===4)return '교전 중에는 철수 후 회복하세요.';
 if(n&&G.people[n]&&G.busy(s,n))return G.busy(s,n);
 if(n&&G.people[n]&&G.place(s,n)!==s.city)return '같은 도시에서 가능합니다';
 if(k==='retainer')return G.Kin.refusal(s,n)||(!G.alive(s,n)||G.house(s,n)!==s.fid||!s.staff.includes(n)||s.retainers.includes(n)||s.bonds[n]<30?'직속 부하 · 친밀도 30 필요':'');
 if(train[k]&&s.stats[k]>=100)return '최고 단계입니다';
 if(train[k]||['rest','treat','work','finance','search'].includes(k))return '';
 if(k==='career')return canCareer(s,a.to);
 if(!G.alive(s,n))return '만날 수 없는 인물';
 const p=G.person(s,n);
 if(p.prisoner&&!['hire','freeCaptive','visit'].includes(k))return '포로 상태';
 if(k==='freeCaptive')return '포로 처리에서 상관에게 보고하세요';
 if(k==='freeCaptive'&&!p.prisoner)return '포로가 아닙니다';
 if(k==='mentor')return G.teacherIssue(s,p)||(!G.fields52(s,p).includes(a.field)?'수련 분야를 선택하세요':'');
 if(k==='oath'&&!G.Kin.oathOK(s,n))return '성인 · 신뢰와 동의 · 최대 다섯 명';
 if(k==='oath'&&p.str>=90&&s.stats.fame<60&&!s.count.giant)return '명장과의 결의는 명성 60 또는 명장 상대 1승 필요';
 if(k==='oath'&&(p.bond<75||p.trust<45||p.oath))return '친밀도 75 · 신뢰 45 필요';
 if(k==='pupil'&&(p.teacher||p.pupil||p.bond<42||Math.max(...G.K.map(x=>s.stats[x]-p[x]))<15))return '친구이며 한 분야에서 15 이상 앞서야 합니다';
 if(k==='battle'&&(!p.fid||G.ally(s,p.fid)||G.factions[s.fid].free))return '적대 진영에서만 가능';
 if(['duel','battle'].includes(k)&&p.hurt)return '상대가 회복 중입니다';
 if(['consult','heal','herbs','apprentice'].includes(k)){
  if(n!=='화타'||p.hurt)return '진료할 수 없습니다';
  if(k==='apprentice')return p.teacher?'이미 스승입니다':G.teacherIssue(s,p);
  if(k==='heal'&&!Object.keys(s.conditions).length&&s.stats.hp>=G.maxHP(s))return '치료할 상처가 없습니다';
  if(k==='herbs'&&(s.pack.약재||0)>=99)return '약재 보유 한도';
  return '';
 }
 if(k==='hire')return G.hireIssue(s,p,a.method);
 if(k==='assign'&&(p.lord||p.fid!==s.fid||s.rank<3||s.staff.includes(n)||s.staff.length>=s.rank-1))return '3차 승진 후 동료를 임명할 수 있습니다.';
 if(tasks.includes(k)&&!s.staff.includes(n))return '직속 부하가 아닙니다';
 if(k==='rank'&&p.merit<30)return '부하 공적 30 필요';
 return '';
}
function ctxTraining(s,c,k,method,streak){
 c.method52=method;c.repeat52=!s.pace||s.pace==='fast'?1:Math.max(.86,1-Math.max(0,streak-3)*.025);
}
function direct(s,a,r=Math.random){
 const err=issue(s,a);if(err)return {error:err};
 const {key:k,name:n,field}=a,p=n?G.person(s,n):null;
 if(['battle','duel','debate'].includes(k)){
  return G.openBattle(s,n,k,null,r);
 }
 const c=G.context(s,titles[k],p?n:'직접 행동');c.fx.gold=-cost(a,s);c.action=k;
 const f=G.factions[s.fid];
 if(train[k]){
  const focus=!!a.focus,streak=s.practice.key===k?s.practice.n+1:1;
  const base=13+Math.floor(r()*12);
  ctxTraining(s,c,k,focus?1.5:a.autoSolo55?.9:1,streak);
  c.practice=k;s.practice={key:k,n:streak};c.choice=(focus?'수련장 · ':'혼자 · ')+train[k];
  G.gain(s,k,base,c);c.fx.stress=(focus?4:2)+(c.repeat52===1?0:Math.min(4,Math.floor(streak/4)));
  c.fx.hp=focus?-2:-1;c.fx.merit=f.free?0:2;
  if(c.repeat52<1)c.notes.push('반복 수련 · 효율 '+Math.round(100*c.repeat52)+'%');
  s.count.training++;if(s.count.training===24)G.addTrait(s,'성실',c.notes);
 }else{
  s.practice={};
  switch(k){
  case 'retainer':G.Kin.join(s,n);G.bond(s,n,8,10);c.notes.push('개인 가신 · '+n);break;
  case 'rest':{
   const severe=Object.keys(s.conditions).some(x=>['중상','전염병','만성질환'].includes(x));
   if(s.streak>=3&&!a.second55)c.ticks=2;
   c.fx.hp=Math.round((severe?2:16)*(1+G.bonus(s,'rest')/100)/(1+s.streak*.45));c.fx.stress=-21;
   s.habits=Math.min(16,s.habits+1);if(severe)c.notes.push('중상과 지병은 치료가 필요합니다');
   for(const n of ['가벼운부상','과로'])if(s.conditions[n]&&--s.conditions[n]<=0)delete s.conditions[n];
   break}
  case 'treat':c.ticks=s.conditions.중상||s.conditions.만성질환?3:s.conditions.전염병?2:1;c.fx.hp=Math.round(38*(1+G.bonus(s,'heal')/100));c.fx.stress=-15;s.medicine=Math.min(16,s.medicine+1);G.cure(s,7);break;
  case 'work':{
   const job=G.career(s),[title,skill,label,pay]=careers[job];c.title=title;c.choice=label;
   const earn=Math.round((pay+s.rank*2+G.level(s)*3+Math.floor(s.stats[skill]/16))*(1+G.bonus(s,'work')/100));
   Object.assign(c.fx,{gold:earn,stress:4,hp:['hunter','army','band','farm'].includes(job)?-4:-1,merit:f.free?0:9,fame:job==='band'?-1:2,loy:f.free?0:3});
   if(job==='medic'){s.count.patients++;s.medicine++}
   s.labor[job]=(s.labor[job]||0)+1;G.gain(s,skill,9+Math.floor(r()*9),c);if(job==='trade')G.gain(s,skill==='pol'?'cha':'pol',10,c);
   if(skill!=='int')G.gain(s,'int',s.stats.int<70?5:10,c);
   else G.gain(s,'pol',9,c);
   break;
  }
  case 'finance':c.fx.gold+=r()<(G.effective(s,'pol')+s.stats.cha)/180?22:2;G.gain(s,'pol',17,c);c.fx.stress=3;break;
  case 'search':{
   s.lastFound=null;
   const locals=G.names.filter(n=>G.alive(s,n)&&!s.npcs[n]?.prisoner&&G.place(s,n)===s.city);
   let found=pick(locals.filter(n=>s.bonds[n]==null),r)||pick(locals,r);
   if(!found){c.fx.gold=0;c.notes.push('이 지역에서 활동하는 인물이 없다.');break}
   G.bond(s,found,9,5);c.notes.push(found+' 발견 · '+G.person(s,found).trait);
   s.lastFound=found;s.discoveries++;G.gain(s,'cha',16,c);break;
  }
  case 'visit':case 'gift':
   G.bond(s,n,k==='visit'?11:16,k==='visit'?7:4);c.fx.fame=1;c.fx.stress=-4;s.count.visits++;
   c.notes.push('친밀도 '+s.bonds[n]+' · 신뢰 '+s.npcs[n].trust);G.gain(s,'cha',17,c);G.gain(s,G.K.slice(0,4).sort((a,b)=>p[b]-p[a])[0],11,c);break;
  case 'mentor':{
   const t=G.patch(s,n);t.teacher=true;t.lessons=(t.lessons||0)+1;
   if(field==='health'){c.fx.hp=23;s.medicine+=2;G.cure(s,3);G.gain(s,'int',18,c,'mentor');if(s.medicine>=6)G.addTrait(s,'성실',c.notes)}
   else {
    ctxTraining(s,c,field,G.lesson52(s,p,field),1);
    G.gain(s,field,13+Math.floor(r()*12),c,'mentor');
   }
   if(field!=='health')c.fx.hp=-1;
   c.fx.stress=4;c.fx.fame=2;G.bond(s,n,4,4);s.count.lessons++;
   c.notes.push(n+' 문하 · '+t.lessons+'회');
   if(t.lessons>=8)G.addTrait(s,G.mentorTrait[field],c.notes);break;
  }
  case 'oath':G.Kin.swear(s,n);if(n==='여포')s.flags.lubu=true;c.fx.fame=5;break;
  case 'pupil':G.patch(s,n).pupil=true;s.count.pupils++;c.fx.fame=4;break;
  case 'consult':c.fx.hp=17;c.fx.stress=-13;G.bond(s,n,3,2);G.cure(s,1);s.medicine++;break;
  case 'heal':c.fx.hp=32;c.fx.stress=-6;G.cure(s,6);s.medicine++;G.bond(s,n,3,3);break;
  case 'herbs':s.pack.약재=(s.pack.약재||0)+1;c.notes.push('약재 1개 · 소지품에서 사용');break;
  case 'apprentice':G.patch(s,n).teacher=true;G.bond(s,n,6,6);c.notes.push('화타 문하 입문');break;
  case 'hire':G.recruit(s,n,a.method,c,r);break;
  case 'career':if(G.factions[a.to]?.free)G.transfer(s,a.to,c.notes);
   else{s.path=a.to==='tribal'?'army':a.to;s.rank=0;s.since=s.turn;s.staff=[];c.notes.push(careers[a.to][0]+' 전직')}
   break;
  default:G.manage(s,p,k,c,r);
  }
 }
 return G.complete(s,c,r);
}
G.forecast53=(s,k,focus=false)=>{
 const sample=v=>{
  const c={exp:{},notes:[],practice:k};
  ctxTraining(s,c,k,focus?1.5:1,s.practice.key===k?s.practice.n+1:1);
  G.gain({...s,stats:{...s.stats},xp:{...s.xp},cap:{...s.cap},fractions54:{...s.fractions54}},k,v,c);
  return c.exp[k]||0;
 };
 return [sample(13),sample(24)];
};
Object.assign(G,{train,titles,tasks,cost,issue,direct,canCareer});
})();
