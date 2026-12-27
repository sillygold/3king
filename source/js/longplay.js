(()=>{
const G=SG,F=G.factions;
G.endings.captivity=['옥중의 마지막 밤','옥문을 나설 날을 기다렸지만 새벽보다 군령이 먼저 찾아왔다.','포로로 잡힌 뒤 위험을 감수하다'];
function capture(s,id,c){
 s.captive=true;s.jail={fid:id||null,wait:0};c.notes.push('포로가 되었다');
}
const exchange=s=>G.names.find(n=>s.npcs[n]?.prisoner&&G.alive(s,n)&&G.house(s,n)===s.jail?.fid);
function prisonCard(s){
 const id=s.jail?.fid,t=s.jail?.wait||0,p=id&&G.ruler(s,F[id]),nature=G.people[p]?.personality||'신중';
 const strict=/야심|냉|과감|잔혹/.test(nature),kind=/인자|인덕|의리|충/.test(nature);
 const ally=Object.keys(s.bonds).find(n=>s.bonds[n]>=35&&G.alive(s,n)&&G.house(s,n)===id&&!G.busy(s,n)&&!s.npcs[n]?.prisoner);
 const danger=G.clamp(10+5*t+(strict?10:0)-(s.stats.fame>50?6:0)+(s.diplomacy[id]<0?7:0)+s.count.moves*2-(ally?8:0),4,55);
 const mercy=G.clamp(14+Math.floor(s.stats.fame/5)+t*9+(kind?18:0)+(ally?22:0)-(strict?10:0)-s.rank*2,5,85);
 const expired=id&&!G.exists(s,id)||t>=6,peace=id&&s.diplomacy[id]>0;
 const news=[p?p+'의 심문이 시작됐다.':'간수가 옥문을 잠갔다.','옆방 포로에게서 교대 시각을 들었다.','옥중에 병이 돈다. 치료를 청할 수 있다.','적장이 찾아와 충의를 묻는다.','아군 구원대가 성 밖에 모였다.','포로 송환 협상이 열렸다.'];
 const events=[
  (expired?'송환 협정에 따라 돌아간다':'선처 요청 · '+mercy+'%')+'/심-3///petition',
  '탈출 시도 · 처형 위험/명3/지'+(t===1?33:52+s.rank*2)+'/체-6/jailbreak',
  '충성 유지 · 구원 대기/심5///wait/2'
 ];
 if(G.officerPost(s,id))events.push('귀순 제안을 받아들인다/충-8///yield');
 if(exchange(s))events.push('포로 교환 · '+exchange(s)+'/심-5///swap');
 else if(t===2||s.stats.hp<45)events.push('옥중 치료와 휴식/체10심-8///nurse');
 else if(t>=3)events.push('항복 거부 · 처형 위험/충5///resist');
 const e=G.system('rescue','옥중의 선택','간수',`${F[id]?.name||'적진'} · ${nature}. ${expired?'송환 협정이 성립됐다.':peace?'휴전으로 석방 논의가 시작됐다.':news[t]} ${ally?ally+'의 선처 건의. ':''}탈출 실패·항복 거부 시 처형 위험 ${danger}%.`,...events);
 return Object.assign(e,{danger,mercy,expired,peace,kind});
}
function sendHome(s,n,c){
 const p=G.patch(s,n),id=G.house(s,n);p.prisoner=false;
 if(id)s.positions[n]={id,city:G.home(s,id),until:s.turn+3};
 c.notes.push(n+' 송환');
}
function jailResult(s,c,e,a,win,r){
 const j=s.jail||{fid:null,wait:0};let leave=false;
 if(a==='petition'){leave=e.expired||e.peace||r()*100<e.mercy;c.notes.push(leave?'석방 허가':'선처 기각 · 투옥 연장')}
 if(a==='yield'&&G.officerPost(s,j.fid))leave=G.transfer(s,j.fid,c.notes,'포로 귀순');
 if(a==='swap'&&exchange(s)){sendHome(s,exchange(s),c);leave=true}
 if(a==='jailbreak'&&win){leave=true;c.notes.push('경비를 따돌리고 탈출')}
 if(a==='jailbreak'&&!win||a==='resist'){
  if(r()*100<e.danger)c.cause='captivity';
  else{leave=a==='resist'&&e.kind&&r()<.45;c.notes.push(leave?'충의를 높이 사 석방했다':'독방 투옥')}
 }
 if(a==='wait'){
  const allies=new Set(s.staff.concat(Object.keys(s.bonds).filter(n=>s.bonds[n]>=30&&G.alive(s,n)&&G.house(s,n)===s.fid)));
  leave=r()<.17+allies.size*.08+j.wait*.13+(j.wait===4?.2:0);
  c.notes.push(leave?'동료의 구조로 풀려났다':'투옥 연장 · 구원 요청을 보냈다');
 }
 if(a==='nurse')G.cure(s,1);
 if(!leave&&!c.cause&&(e.expired||e.peace)){leave=true;c.notes.push('전후 송환 협정으로 귀환')}
 s.captive=!leave;
 if(leave)s.jail=null;else{s.jail=j;j.wait++;if(j.wait===2){c.fx.hp=(c.fx.hp||0)-4;c.notes.push('옥중 발열 · 건강 악화')}}
}
function custody(s,arg,r){
 const [op,n]=arg.split('|'),p=G.people[n]&&G.person(s,n);
 if(!p?.alive||!p.prisoner||!['hand','report','swap','free'].includes(op)||s.captive||s.war)return {error:'처리할 포로가 없습니다.'};
 if(s.rank<({hand:0,report:3,swap:5,free:5})[op])return {error:'지휘 권한이 부족합니다.'};
 const c=G.context(s,'포로 처리',n);
 if(op==='hand'||op==='report'){c.fx.merit=op==='hand'?9:12;c.notes.push(op==='hand'?'상관에게 인계':'포로 처분 보고 · 송환 승인')}
 else if(r()>.55+Math.min(.4,s.favor/240)){c.notes.push('주군이 건의를 기각했다. 상관에게 인계했다.')}
 else if(op==='free'){G.bond(s,n,20,14);c.fx.fame=4;c.notes.push('석방 승인')}
 else{c.fx.merit=14;s.unit.morale=G.clamp(s.unit.morale+10);c.notes.push('포로 교환으로 아군 병사가 돌아왔다')}
 sendHome(s,n,c);return G.complete(s,c,r);
}
const work=[
 ['국경 순찰','cmd','봉화를 잇는다','흩어진 초소를 점검한다','초병이 사라진 초소를 찾아라.'],
 ['적진 정찰','int','밀서를 복원한다','수풀에 매복한다','성문을 드나드는 수레에 단서가 있다.'],
 ['상단 호위','str','길목을 지킨다','야습을 막는다','비단 수레가 고개를 넘을 때까지 지켜라.'],
 ['군량 수송','cmd','수레를 나눈다','우회로를 찾는다','무너진 다리 너머에 보급을 기다리는 병사들이 있다.'],
 ['도적 토벌','str','정면을 뚫는다','두목을 추격한다','산채로 이어지는 말발굽을 쫓아라.'],
 ['인재 탐문','cha','향리를 만난다','천거장을 쓴다','서원에 이름을 숨긴 학자를 찾는다.'],
 ['접경 교섭','pol','통행증을 검토한다','통행세를 협상한다','두 고을이 나루의 통행세를 놓고 대립한다.'],
 ['논밭 분쟁','pol','토지를 측량한다','중재안을 낸다','범람 뒤 뒤섞인 두 마을의 경계를 되찾아라.']
];
function jobs(s){
 const first=(G.towns.indexOf(s.city)+s.turn+s.rank+s.jobsDone)%8;
 return Array.from({length:8},(_,i)=>(i+first)%8).filter(i=>i!==s.lastJob&&(!F[s.fid].free||![0,1,3].includes(i))).sort((a,b)=>s.war?Number(b<4)-Number(a<4):0).slice(0,3);
}
function contract(s,arg,r){
 const [op,id]=arg.split('|'),i=+id;
 if(op==='take'){
  if(s.quest||s.contract||!jobs(s).includes(i))return {error:'다른 임무를 먼저 마치세요.'};
  const level=1+Math.floor((s.rank+G.level(s))/3)+Number(!!s.war);
  s.contract={i,city:s.city,fid:s.fid,level,step:0,due:G.ticks(s)+9,success:0};
  return {accepted:true};
 }
 const p=s.contract;if(!p)return {error:'의뢰가 없습니다.'};
 const [title,key,a,b]=work[p.i],c=G.context(s,p.city+' · '+title,p.step?b:a);
 if(op==='cancel'){s.contract=null;c.choice='의뢰 반납';s.lastJob=p.i;return G.complete(s,c,r)}
 if(s.trip||p.city!==s.city)return {error:p.city+'에서 진행하세요.'};
 if(op==='help'){
  if(s.stats.gold<4)return {error:'조력자 비용 4냥 필요'};
  c.fx.gold=-4;c.choice+=' · 조력자';
 }
 const hit=r()*100<G.clamp(47+G.effective(s,key)*.66-p.level*9+(op==='help'?20:0),18,96);
 c.result=hit?'성공':'고전';if(hit)p.success++;else c.fx.hp=-5;
 G.gain(s,key,hit?20:13,c);
 if(++p.step===2){
  if(p.success){
   c.fx.gold=(c.fx.gold||0)+9+p.level*6+p.success*3;c.fx.merit=4*p.level;c.fx.fame=p.success;
   c.result='임무 완료';s.jobsDone++;
   if(p.i===5){const n=G.names.find(n=>G.alive(s,n)&&!s.npcs[n]?.prisoner&&G.place(s,n)===s.city);if(n){G.bond(s,n,12,6);c.notes.push(n+' 소개')}}
   if(p.success===2&&r()<.22)G.loot(s,c,r,Math.min(3,p.level));
  }else c.notes.push('실패 · 다시 일할 기회를 기다리자');
  s.contract=null;s.lastJob=p.i;
 }
 return G.complete(s,c,r);
}
Object.assign(G,{capture,prisonCard,jailResult,custody,jobs41:jobs,work41:work,contract});
})();
