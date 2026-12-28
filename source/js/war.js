(()=>{
const G=SG,F=G.factions,{pick,clamp}=G;
const troops=['보병','창병','궁병','기병','중보병','중기병','수군'];
const specials=[
 ['백마의종','zan',3],['서량 철기','ma teng sui',5],['호표기','cao wei',5],['선등사사','shao tan shang',2],['강동 수군','jian ce quan wu',6],['남중 전사','meng gao yong zhou',0]
];
const campaigns={
 h_yellow:['황건의 난','yellow han he liu jian','기습전','광종의 외곽을 확보해 퇴로를 연다.','공성전','yellow'],
 h_gate:['호로관의 결전','dong cao shao jian liu zan shuY','야전','관문 안의 사수를 몰아내고 본대를 맞는다.','공성전','dong'],
 h_lu:['하비의 수문','lu cao liu','매복전','제방을 선점해 하비로 들어가는 물길을 돌린다.','수성전','lu'],
 h_zan:['역경루 구원전','zan shao','기습전','터널의 굴착대를 무너뜨리고 탑을 지킨다.','수성전','zan'],
 h_shao:['관도대전','shao cao','매복전','오소의 수레를 사수하고 새벽에 적 지휘부를 친다.','야전','shao'],
 h_fleet:['적벽대전','cao liu quan qi','수전','연환선의 닻을 끊고 화공선을 추격한다.','추격전','cao'],
 h_yiling:['이릉대전','shu wu','후퇴전','불타는 목책을 벗어나 흩어진 병력을 다시 모은다.','야전','shu'],
 h_stars:['오장원 전투','shu wei','야전','군량로를 확보하고 위수 북쪽에 교두보를 세운다.','수성전','shu']
};
const orders=['정면 공격','측면 공격','방어','기병 돌격','궁병 집중 사격','매복','계략 사용','적장 도전','후퇴'];
const operations=['참전 결정','군량과 배치','정찰','작전 수립','교전','전후 처리','포상'];
function cap(s){
 if(F[s.fid].free)return 0;
 return Math.min(G.Crown?.is(s)?10000:[0,10,100,500,1000,3000,10000][s.rank],Math.floor((s.nations?.[s.fid]?.total??F[s.fid].troops)/4));
}
const types=s=>troops.concat(specials.filter(([,ids])=>ids.split(' ').includes(s.fid)).map(a=>a[0]));
function syncUnit(s,c){
 const u=s.unit;
 if(s.war)return;
 if(!s.staff.includes(u.deputy)||!G.alive(s,u.deputy))u.deputy=null;
 if(!types(s).includes(u.type))u.type=troops[0];
 u.size=Math.min(cap(s),u.size);
 if(!s.war&&cap(s)&&!u.size&&(c.notes.some(n=>/승진|임명|계승/.test(n)))){
  u.size=Math.min(10,cap(s),s.realm?G.reserve(s,s.fid):10);c.notes.push('지휘권 · '+u.size+'명');
 }
 if(s.war?.enemy&&!s.realm&&!G.exists(s,s.war.enemy)){s.war=null;c.notes.push('적의 해산으로 전역 종료')}
}
function upcoming(s){
 if(!G.historical54(s))return [];
 return Object.keys(campaigns).filter(id=>{
  const e=G.byId[id],d=G.time(s)-e.date*12-e.at;
  return !s.realm?.history[id]?.end&&!['시작 이전','조건 불충족','전선 변경'].includes(s.realm?.history[id]?.status)&&s.seen[id]==null&&campaigns[id][1].split(' ').includes(s.fid)&&d>=(id==="h_lu"?-1:0)&&d<e.window&&(!e.forbiddenFlags||!e.forbiddenFlags.some(x=>s.flags[x]))&&
   (e.requiresAll||e.requires||[]).every(fid=>G.exists(s,fid))&&(!e.requiredCharacters||e.requiredCharacters.every(n=>G.alive(s,n)&&!s.npcs[n]?.prisoner&&!s.realm?.npcPrison[n]))&&
   !s.flags[e.flag]&&(!e.requiredFlags||e.requiredFlags.every(x=>s.flags[x]))&&
   !G.ally(s,G.fronts[id][s.fid===G.fronts[id][0]||!G.fronts[id].includes(s.fid)&&['h_yellow','h_gate','h_lu'].includes(id)?1:0]);
 });
}
function strength(s){
 const u=s.unit,p=u.deputy?G.person(s,u.deputy):null;
 return Math.round(G.effective(s,'cmd')*.42+G.effective(s,'str')*.18+G.effective(s,'int')*.18+u.drill*.12+u.arms*.09+u.morale*.14-u.fatigue*.19+(p?p.cmd*.14:0)+Math.min(13,u.xp/15)+(u.food?0:-20)+G.gear(s,1));
}
function challengeResult(s,c,won){
 const w=s.war;w.challenged=true;
 if(won){w.foes=Math.max(1,Math.round(w.foes*.56));s.unit.morale=clamp(s.unit.morale+20);c.notes.push('적 전열 붕괴')}
 else s.unit.morale=clamp(s.unit.morale-12);
}
function military(s,op,arg,r){
 const err=error=>({error}),u=s.unit,w=s.war,c=G.context(s,'부대 관리',arg);
 if(op==='unit'){
  if(!cap(s)||w)return err('지휘권이 없거나 교전 중입니다.');
  if(types(s).includes(arg)){u.type=arg;const lead=s.legion?.units.find(x=>x.size);if(lead){lead.base=arg;lead.spec=null}u.drill=Math.max(0,u.drill-5)}
  else if(s.staff.includes(arg)&&G.alive(s,arg)){u.deputy=arg;c.choice='부관 임명 · '+arg}
  else{
   const problem=G.logistics(s,arg,c);if(problem)return err(problem);
   if(arg==='지원'){c.ticks=0;return G.free51(s,c)}
   if(arg==='훈련'){u.drill=clamp(u.drill+16+(s.stats.cmd>=60?4:0));if(s.stats.cmd>=80)G.H.init(s).corps.skill=clamp(s.hero60.corps.skill+3);u.fatigue=clamp(u.fatigue+10);u.morale=clamp(u.morale+3);u.food-=3;G.gain(s,'cmd',8,c);G.L.train(s,c);u.xp+=8}
   if(arg==='보급'){G.gain(s,'pol',10,c);G.gain(s,'cmd',7,c)}
   if(arg==='정비')u.arms=clamp(u.arms+20);
   
   if(arg==='휴식'){u.fatigue=clamp(u.fatigue-45);u.morale=clamp(u.morale+20)}
  }
  c.notes.push(u.size+'명 · 훈련 '+u.drill+' · 군량 '+u.food);
 }else return G.front(s,op,arg,r);
 return G.complete(s,c,r);
}
const strategies=[['선봉으로 나선다 · 공적','후방 엄호 · 전력 +5'],['군량 지원 요청','사기 +25','준비 완료 · 정찰','교전 시작'],['직접 정찰 · 건강 −4 / 전력 +16','척후 파견 · 전력 +7'],['본대와 합류','독자 지휘 · 전력 +17'],[],['노획물 정리','부상병 구호 · 사기 +14'],['전공 보고 및 정산']];
Object.assign(G,{upcoming,troops,specials,campaigns,orders,operations,strategies,cap,types,syncUnit,strength,challengeResult,military});
})();
