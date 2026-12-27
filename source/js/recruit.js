(()=>{
const G=SG,{pick,clamp,person,patch,house,bond,alive,active,exists,system,factions:F}=G;
const methods={
 companion:{name:'동료 합류 제안',fee:0},friend:{name:'지인의 추천',fee:2},lord:{name:'주군에게 천거',fee:0},favor:{name:'특별한 부탁 해결',fee:6},visit:{name:'진심으로 설득',fee:1},gift:{name:'예물 전달',fee:12},pay:{name:'봉록 지원 건의',fee:0,min:4},office:{name:'관직 임명 건의',fee:8,min:4},honor:{name:'뜻을 함께하자고 제안',fee:0},unhappy:{name:'처우 개선',fee:4},family:{name:'가족 안전 보장',fee:8},release:{name:'석방·등용 건의',fee:0,min:5}
};
const authority=s=>F[s.fid].free?'개인 동료':s.rank<2?'상관에게 추천':s.rank<4?'등용 요청':'주군에게 건의';
const sponsor=(s,p)=>Object.keys(s.bonds).find(n=>n!==p.name&&s.bonds[n]>=40&&G.alive(s,n)&&house(s,n)===s.fid&&!G.busy(s,n)&&!s.npcs[n]?.prisoner);
G.motive53=p=>p.name==='화타'?'의술과 자유':/충|의리/.test(p.personality)?'의리':/야심|오만/.test(p.personality)?'승진':/책사|군사/.test(p.post)?'계책':/무|장군/.test(p.post)?'활약':!p.fid?'신뢰':'안정';
function officerPost(s,id,n){
 if(!F[id]||F[id].free||id===s.fid||!exists(s,id)||n&&(!alive(s,n)||house(s,n)!==id||s.npcs[n]?.prisoner))return null;
 const list=G.ranks({...s,fid:id}),index=Math.min(3,s.rank+1,list.length-1);
 return list[index]?{index,title:list[index]}:null;
}
function hireIssue(s,p,k){
 if(!p.alive||!alive(s,p.name))return '활동 기간 밖의 인물';
 if(G.busy(s,p.name))return G.busy(s,p.name);
 if(s.city&&p.place!==s.city)return '같은 도시에서만 가능합니다';
 if(s.retainers.includes(p.name))return '이미 동행하는 가신입니다';
 if(F[s.fid].free&&k!=='companion')return '동료 합류만 제안할 수 있습니다';
 if(k==='companion'&&(!F[s.fid].free||p.fid||p.prisoner||p.bond<35||p.trust<20))return '재야끼리 친밀 35 · 신뢰 20 필요';
 if(p.prisoner&&k!=='release')return '포로 처리 권한을 확인하세요';
 if(k==='friend'&&!sponsor(s,p))return '같은 세력의 친구 필요 · 친밀 40';
 if(k==='pay'&&s.nations[s.fid]?.cash<24)return '세력 자금 24냥 필요';
 if(k==='office'&&!s.vacancy)return '빈 관직이 없습니다';
 if(k==='favor'&&p.bond<15)return '친밀 15 필요';
 if(house(s,p.name)===s.fid)return '이미 같은 세력입니다';
 if(p.lord)return '현직 군주입니다';
 if(!Object.hasOwn(methods,k))return '방식을 선택하세요';
 const method=methods[k];
 if(s.rank<method.min)return method.min+'차 승진 필요';
 if(k==='release'&&!p.prisoner)return '포로만 가능';
 if(s.stats.gold<method.fee)return '재산 부족';
 if(s.turn-(p.lastHire??-10)<6)return (6-s.turn+p.lastHire)+'개월 후 재시도';
 if(s.offers.some(o=>o.n===p.name))return '답신 대기 중';
 return '';
}
function hireChance(s,p,k,won=false){
 if(hireIssue(s,p,k))return 0;
 const own=F[s.fid],enemy=F[p.fid],rebel=!enemy||G.time(s)>=enemy.endKey-12&&s.mode==='history'&&!s.preserved.includes(p.fid);
 const loyal=/충|의리/.test(p.personality)||['관우','장비','조운','제갈량'].includes(p.name);
 const trait=/야심|오만/.test(p.personality)?'office':/탐욕/.test(p.personality)?'pay':loyal?'honor':/신중|침착/.test(p.personality)?'family':/학자|박식/.test(p.personality)?'honor':/용맹|호방/.test(p.personality)?'visit':'';
 const incentive={companion:p.trust*.32,friend:15,lord:Math.min(20,s.favor*.17+s.stats.merit/40),favor:16,visit:p.rival>=30?10:3,gift:8,pay:12+p.ambition*.09,office:10+p.ambition*.19,honor:p.trust*.13,unhappy:(55-p.sat)*.45,family:own.stability*1.5,release:21}[k];
 let v=15+(G.effective(s,'cha')-30)*.37+(G.effective(s,'pol')-30)*.28+s.stats.fame*.17+p.bond*.32+p.trust*.26+(60-p.loyalty)*.32+(50-p.sat)*.23+(p.ambition-50)*.06+own.stability+own.finance*.7-(enemy?.stability||0)+incentive+(trait===k?12:0)-(p.failures||0)*6+(rebel?16:0)+(p.prisoner?11:0)+G.bonus(s,'hire')+G.gear(s,4)*2+(p.oath?24:0)-(4-Math.min(4,s.rank))*3;
 if(enemy&&!rebel&&!p.prisoner)v-=Math.max(0,p.loyalty-42)*.25+Math.max(0,enemy.stability-3)*2+Math.max(0,Math.max(...G.K.map(k=>p[k]))-73)*.8;
 const motive=G.motive53(p);
 v+=({'의술과 자유':k==='favor'?18:k==='office'?-18:p.bond*.1,'승진':k==='office'?13:s.rank-5,'의리':p.trust*.18-7,'활약':s.favor*.08+s.rank,'안정':own.stability*2-7,'계책':(s.stats.int-50)*.26,'신뢰':p.bond*.25-7})[motive];
 if(s.rank<4&&!own.free)v+=s.favor*.19-11;
 if(loyal&&enemy&&!rebel)v-=21;
 if(loyal&&p.loyalty>=85&&enemy&&!rebel&&p.trust<40&&['pay','gift'].includes(k))v=Math.min(2,v);
 return clamp(Math.round(v),1,95);
}
function enlist(s,n,c,k){
 const p=person(s,n);
 if(!Object.hasOwn(methods,k)||!p.alive||p.lord||p.fid===s.fid||F[s.fid].free)return false;
 if(p.prisoner&&(s.rank<5||k!=='release'))return false;
 if(k==='office'){if(!s.vacancy||s.rank<4)return false;s.vacancy=false}
 if(k==='pay'){const t=s.nations[s.fid];if(!t||t.cash<24||s.rank<4)return false;t.cash-=24}
 Object.assign(patch(s,n),{fid:s.fid,post:k==='office'?G.ranks(s)[Math.max(1,s.rank-1)]:G.people[n].post,prisoner:false,loyalty:60,sat:72,failures:0});
 s.positions[n]={id:s.fid,city:s.city,until:s.turn+6};bond(s,n,16,15);
 s.count.recruits++;if(p.fid)s.count.enemies++;if(p.prisoner)s.count.captives++;
 c.fx.merit=(c.fx.merit||0)+18;c.fx.fame=(c.fx.fame||0)+6;
 c.notes.push('등용 성공 · '+n+' → '+F[s.fid].name);
 s.hires.push(G.date(s)+' · '+n+' · '+(F[p.fid]?.name||'재야')+' → '+F[s.fid].name);
 return true;
}
function recruit(s,n,k,c,r,won=true){
 const p=person(s,n),a=patch(s,n);
 const prob=hireChance(s,p,k);
 if(!prob)return;
 a.lastHire=s.turn;G.gain(s,'cha',28,c);G.gain(s,'pol',12,c);
 const roll=r()*100;
 const record={n,fid:s.fid,due:s.turn+2,method:k};
 if(k==='companion'){
  if(roll<prob){s.retainers.push(n);bond(s,n,14,22);c.notes.push(n+' 개인 동료로 동행 · 세력 관직 없음')}
  else{a.failures=(a.failures||0)+1;c.notes.push('거절 · 친밀도와 신뢰를 높인 뒤 6개월 후 다시 제안')}
  return
 }
 if(k==='favor'){c.ticks=2;c.notes.push(n+'의 부탁 · '+(n==='화타'?'민가에 약재 배달':p.str>p.int?'부상병 호위':'문서 전달'));bond(s,n,6,5)}
 if(won&&roll<prob){
  if(s.rank>=4||p.prisoner||s.rank>=2&&s.realm.order?.person===n){
   if(enlist(s,n,c,k))c.notes.push('주군 재가');return
  }
  s.offers.push({...record,type:'recommend'});c.notes.push(authority(s)+' 제출 · 두 달 후 답신');return;
 }
 if(k==='release'){a.prisoner=false;c.notes.push(n+' 석방')}
 a.failures=(a.failures||0)+1;
 if(won&&k!=='release'&&roll-prob<12){
  s.offers.push({...record,type:'conditional'});c.notes.push('조건부 영입 · 이사 비용을 논의할 시간을 청했다');return;
 }
 bond(s,n,-5,-4,6);c.notes.push('중시하는 가치 · '+G.motive53(p)+' / 친분을 쌓아 6개월 후 재시도');
 if(!p.prisoner&&officerPost(s,p.fid,n)&&r()<.25){
  s.offers.push({...record,type:'counter',target:p.fid});c.notes.push('회유 거절 · 상대 측에서 답신을 약속했다');
 }else if(r()<.26){c.fx.loy=-9;c.notes.push('회유 발각 · 밀서가 새어 나갔다')}
 else c.notes.push('회유 거절 · 친밀도 하락');
}
function nextPending(s,r){
 s.offers=s.offers.filter(o=>alive(s,o.n)&&o.fid===s.fid&&house(s,o.n)!==s.fid&&(o.type!=='counter'||officerPost(s,o.target,o.n))&&!person(s,o.n).lord);
 const due=s.offers.find(o=>o.due<=s.turn);
 if(due){s.offers.splice(s.offers.indexOf(due),1);s.pending={...due,id:'reply'};return 'reply'}
 if(s.captive){s.pending={id:'rescue'};return 'rescue'}
 if(s.duelDue&&s.duelDue.due<=s.turn){
  const n=s.duelDue.n,p=person(s,n);s.duelDue=null;
  if(p.alive&&!p.hurt&&!p.prisoner&&p.place===s.city){
   s.pending={id:'rematch',n};return 'rematch';
  }
 }
 if(s.turn>10&&s.turn-(s.seen.scout??-24)>=36&&s.stats.fame>=12&&r()<.038){
  const f=pick(active(s).filter(f=>officerPost(s,f.id)),r);
  if(f){s.pending={id:'scout',target:f.id,n:G.ruler(s,f)||'밀사'};return 'scout'}
 }
}
function pendingCard(s){
 const {id,n,target,type}=s.pending;
 if(id==='rematch')return system(id,'라이벌의 재대결',n,'지난 대련에서 미처 쓰지 못한 초식이 있소. 다시 겨루겠소?','목검을 받는다/명3///sparring','술잔을 나눈다/매4심-6',...(s.bonds[n]>=60&&!s.npcs[n].oath?['의형제를 맺는다/명5///kin']:[]));
 if(id==='rescue')return G.prisonCard(s);
 if(id==='scout'||type==='counter'){
  const rank=officerPost(s,target,type==='counter'?n:null)?.title;
  if(!rank)return system(id,'답신',n,'초빙이 취소되었다.','서신을 정리한다/','돌려보낸다/');
  return system(id,'역회유',n,F[target].name+'에서 오히려 그대를 부른다. '+rank+' 자리와 봉록 24냥을 약속하겠다.','제안을 받는다/재24명3///scout','주군에게 알린다/충12공8///report','정중히 거절한다/매3심-5');
 }
 return system(id,'등용 답신',n,type==='recommend'?'주군이 등용을 허락했다. 나를 맡아 줄 부서가 정해졌소?':'식솔을 옮길 수 있도록 12냥을 보태 주면 그대와 함께하겠소.',
  type==='recommend'?'임명장을 건넨다/명2///approve':'이사 비용을 댄다/재-12///approve','다음을 기약한다/심-4');
}
Object.assign(G,{officerPost,methods,authority,hireIssue,hireChance,enlist,recruit,nextPending,pendingCard});
})();
