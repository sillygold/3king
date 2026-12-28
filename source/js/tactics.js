(()=>{
const G=SG,{clamp,ticks,empire,people:P,factions:F,pick}=G;
const err=error=>({error});
const dist=(g,a,b)=>Math.abs(a%g.n-b%g.n)+Math.abs(Math.floor(a/g.n)-Math.floor(b/g.n));
const adj=(g,p)=>[p-g.n,p+g.n,p-1,p+1].filter(i=>i>=0&&i<g.tiles.length&&dist(g,i,p)===1);
const terrain=['평지','숲','산지','강','교량','성문','성벽','군량','진영'];
const acts=['이동','공격','돌격','방어','측면','기습','진형','계략','지원','고양','일기토','퇴각'];
const terrainBonus=[0,12,24,-19,-8,26,38,6,10];
const type=u=>G.specials.find(([n])=>n===u.type)?.[2]??G.troops.indexOf(u.type);
const alive=(w,i)=>w.grid.units.filter(u=>u.side===i&&u.size>0);
const meta=(s,w)=>w.id==='h_lu'?'수문':w.id==='h_fleet'?'화공':w.id==='h_shao'?'오소':w.id==='h_stars'?'산길':w.terrain==='수전'?'교량':'';
const siege=w=>w.rules56?['공성전','수성전'].includes(w.terrain):w.id!=='h_fleet'&&(w.defending||w.terrain==='공성전');
function recruitForce(s,id,base,count){
 const a=s.land[base],n=a.owner===id?Math.min(a.garrison,count):0;
 const size=n+Math.min(G.reserve(s,id),count-n);
 a.garrison-=n;return {fid:id,from:base,size,initial:size};
}
function enlistFront(s,w,col,r=Math.random){
 const me=s.fid,other=w.enemy,dst=s.land[w.site];
 const [a,d]=col?[col.fid,col.target]:G.fronts[w.id]||[w.defending?other:me,w.defending?me:other];
 w.attack=a;w.defense=d;w.sideId=w.defending?d:a;
 const site=w.site,from=col?.from||G.home(s,a);
 const g=dst.owner===d?dst.garrison:0;
 const force=col?{fid:col.fid,size:col.size,initial:col.size,from}:recruitForce(s,a,from,Math.max(500,Math.floor(Math.min(s.nations[a].total*.35,Math.max(1200,g*(.82+G.dice(s)*.48))))));
 if(col)G.removeColumn(s,col);
 const host=recruitForce(s,d,g?site:G.home(s,d),g||Math.max(100,Math.min(force.size,Math.floor(s.nations[d].total*.32))));
 // Reserve mobilisation draws from unassigned troops only. A moving column has already committed its force.
 if(!col&&force.size&&host.size&&Math.max(force.size,host.size)<50000){
  const foe=w.defending?force:host,own=w.defending?host:force;
  const quality=G.npcStats(s,G.ruler(s,F[foe.fid]))?.cmd||48;
  const target=Math.floor((own.size+s.unit.size)*(.76+quality*.002+r()*.45));
  const support=Math.min(Math.max(0,G.reserve(s,foe.fid)-foe.size),Math.max(0,target-foe.size),Math.floor(foe.size*.55));
  foe.size+=support;foe.initial+=support;
 }
 const [left,right]=w.defending?[host,force]:[force,host];
 w.contingents=[left,right];w.origin=from;w.started=ticks(s);w.initialOwn=s.unit.size;
 w.aux=s.unit.size?0:Math.min(10,left.size);
 w.friendly=w.first=left.size+s.unit.size;w.hostile=w.second=right.size;w.foes=right.size;
 w.general=G.leader(s,left.fid,left.from);w.officer=col?.leader&&w.defending?col.leader:G.leader(s,right.fid,right.from);
 if(w.general==='조조'||w.general==='곽가')w.scout+=4;
 w.heroics=0;w.damage=0;w.rescued=[];w.prisoners=[];w.injured=[];w.dead=[];w.auto=false;w.pause='';
}
function startFront(s,id,r,request){
 const q=s.realm,o=q.order,h=G.campaigns[id],me=s.fid;
 if(s.war||F[me].free||s.trip||!G.exists(s,me)||s.captive)return err('먼저 여정을 마치고 소속을 확인하세요.');
 if(!['border','raid'].includes(id)&&!h||id==='raid'&&s.rank<3)return err('교위 이상의 지휘권이 필요합니다.');
 let col=q.columns.find(x=>x.uid===o?.column&&(!h||x.story===id));
 if(col&&G.campaigns[col.story]){if(id==='border')return startFront(s,col.story,r);if(id!==col.story)return err('긴급 전선을 먼저 확인하세요.')}
 if(h&&!col&&(!G.upcoming(s).includes(id)||q.history[id]?.end))return err('지금은 해당 전역에 참여할 수 없습니다.');
 let atk=col?.fid,def=col?.target,site=col?.to;
 if(!col&&h){
  [atk,def,site]=G.fronts[id];
  if(!G.exists(s,atk)||!G.exists(s,def)||s.land[site].owner!==def)return err('거점의 주인이 바뀌어 전역이 취소되었습니다.');
 }
 if(request){site=request.site;def=s.land[site].owner;atk=me}
 else if(!col&&!h){
  const ls=empire(s,me),targets=ls.flatMap(n=>G.cities[n].links.filter(k=>s.land[k].owner&&s.land[k].owner!==me&&!G.Crown?.blocked(s,me,s.land[k].owner)&&!G.ally(s,s.land[k].owner)&&!G.atWar(s,k)));
  site=pick(targets.length?targets:G.towns.filter(n=>s.land[n].owner&&s.land[n].owner!==me&&!G.ally(s,s.land[n].owner)&&!G.atWar(s,n)),r);
  if(!site)return err('교전할 이웃 세력이 없습니다.');
  def=s.land[site].owner;atk=me;
 }
 if(G.Crown?.blocked(s,atk,def)||G.Crown?.is(s)&&!col&&(atk!==me||!G.cities[site].links.some(k=>s.land[k].owner===me)))return err('전쟁 중인 인접 도시만 공격할 수 있습니다.');
 if(!atk||!def||!s.nations[atk]?.total||!s.nations[def]?.total||atk===def)return err('맞서는 정규군이 없습니다.');
 const defending=me===def||me!==atk&&!['h_yellow','h_gate','h_lu'].includes(id);
 const w=s.war={id,new7:true,rules56:1,name:h?h[0]:id==='raid'?'산성 탈환':'변경의 불길',site,defending,enemy:defending?atk:def,
  stage:0,round:0,wave:0,weather:pick(['맑음','폭우','안개','강풍'],r),terrain:id==='h_fleet'?'수전':defending?'수성전':id==='raid'?'공성전':h?.[2]||pick(['야전','기습전','수전','매복전'],r),
  scout:o?.alt?7:q.intel>ticks(s)?5:0,enemyType:pick(G.troops,r),challenged:false,log:[],ordered:!!col,bonus:o?.reward||0};
 G.prepare56(w);
 enlistFront(s,w,col,r);
 if(!w.first||!w.second){
  for(const a of w.contingents)G.dock(s,a);
  s.war=null;return err('소집할 병력이 부족합니다.');
 }
 const c=G.context(s,'출정 명령',w.name);
 if(G.profile56(w)){
  const intel=Math.max(0,G.effective(s,'int')-65);
  w.scout+=Math.floor(intel*.5);
  // Counter-tunnel reconnaissance places the main reserve on the open wing.
  if(w.id==='h_zan')w.wing56=(w.defending?(G.effective(s,'cmd')>=58||w.scout>=10):G.effective(s,'cmd')<58)?1:-1;
 }
 w.story=col?.story||(h?id:null);
 if(w.story==='you54'){
  const prep=q.north54?.prep||0;
  const intel=Math.min(20,Math.floor(prep*(2+G.effective(s,'int')/30)));
  w.scout+=intel;
  if(intel)c.notes.push('유주 사전 정찰 · 작전 정보 +'+intel)
 }
 if(id==='border'&&!w.story)G.pickOp55(s,w,r,request);
 if(w.op55)c.notes.push(w.op55.label+' · '+G.operation56(w).risk+' · '+G.operation56(w).aim);
 if(G.battleNames54[w.story])w.name=G.battleNames54[w.story];
 if(w.story){
  s.seen[w.story]=s.turn;q.history[w.story]={status:'참전',site,at:G.time(s)};
 }
 if(!col){q.stats.wars++;G.say(s,w.name+' · '+F[atk].name+' 진군')}
 if(col&&(s.quest||s.contract))c.notes.push('소집 중 의뢰 기한 정지');
 const hero=G.H.init(s);
 hero.lastMilitary=ticks(s);
 if(request){
  hero.sortieDue=ticks(s)+18;hero.lastSortie={at:ticks(s),site,id:request.id};
  w.voluntary61=true;
  if(q.order){w.savedOrder61=q.order;w.bonus=0}
 }
 q.order=null;s.wars++;s.showCard=false;
 if(!s.unit.size)s.unit.morale=Math.max(65,s.unit.morale);
 c.notes.push('집결 · '+site+' 방면, '+(w.objective||(defending?'진지를 지킨다':'적진을 돌파한다')));
 return G.complete(s,c,r);
}
function importFront(s){
 const w=s.war;
 if(!w.enemy||!s.nations[w.enemy])w.enemy=G.active(s).find(f=>f.id!==s.fid)?.id;
 if(!w.enemy){s.war=null;return}
 w.defending=G.fronts[w.id]?.[1]===s.fid||w.terrain==='수성전';
 const old={round:w.round,officer:w.officer,stage:w.stage,aux:w.aux};
 enlistFront(s,w,null);
 if(old.officer&&G.alive(s,old.officer))w.officer=old.officer;
 if(w.stage===4)makeGrid(s);
 if(w.stage>=5)w.reason='이전 버전 전투 결과';
}
const countFor=n=>Math.min(n,n<1000?2:n<5000?3+Math.floor(n/2400):n<20000?5+Math.floor((n-5000)/4500):n<50000?8+Math.floor((n-20000)/9500):Math.min(15,12+Math.floor((n-50000)/18000)));
const jobs=['정찰','적군 저지','적 분대 격퇴','성문 지원','퇴로 확보','군량 보호','전령','상관 호위','부상병 구원','궁병 엄호','일기토','퇴각'];
const jobHint=['적 배치 파악 · 전군 정찰 +6','가까운 적의 기세 꺾기','적 선봉 일부 격파','수비진 보강 · 성벽 수리','본대 피로 회복','군량 수습','사기 회복 명령 전달','호위 방패 전개','최약 부대의 사기와 피로 회복','궁병 또는 우군 보호'];
const attached=w=>!!w.grid?.detail;
function hierarchy(s,w){
 const g=w.grid,u=g.units[0];
 for(const v of g.units){
  v.parent=v.side?'east':'west';v.children=[];v.call=v.player&&s.rank>=3?s.name:v.leader||['중영','좌영','우영','후영','선봉'][v.id%5]+(v.id+1)+'장';
 }
 g.armies=[0,1].map(side=>({id:side?'east':'west',chief:side?w.officer:w.general,children:g.units.filter(v=>v.side===side).map(v=>v.id)}));
 if(s.rank<=2){
  u.children.push('company');
  g.detail={id:'squad',parent:'company',rank:s.rank,chief:u.call,initial:w.initialOwn,assigned:s.unit.size,task:'대기',wins:0,pos:u.pos};
  g.company={id:'company',parent:0,children:['squad'],size:Math.min(100,u.size)}
 }
}
function makeGrid(s){
 const w=s.war;if(w.grid)return;
 const sea=w.terrain==='수전'||meta(s,w)==='화공',large=Math.max(w.first,w.second);
 const n=large>=20000?9:large>=5000?7:5,mid=n>>1,center=n*mid+mid;
 const tiles=Array.from({length:n*n},(_,i)=>(i*7+3)%11<2?1:(i*5+3)%13<2?2:0);
 for(let j=0;j<n;j++)tiles[mid*n+j]=j===mid?4:meta(s,w)==='산길'?2:sea||!j||j===n-1?3:j%2;
 tiles[0]=0;tiles[mid]=8;tiles[n-1]=7;tiles[n*n-1-mid]=8;tiles[n*(n-1)]=7;
 if(siege(w))tiles.splice(center+(w.defending?n:-n)-1,3,6,5,6);
 const units=[],leaders=new Set([w.general,w.officer,s.unit.deputy]);
 for(let side=0;side<=1;side++){
  const chief=side?w.officer:w.general,fid=w.contingents[side].fid;
  const officers=Object.keys(s.realm.posts).filter(n=>!leaders.has(n)&&s.realm.posts[n].fid===fid&&G.alive(s,n)&&!G.busy(s,n)&&!s.npcs[n]?.prisoner&&!(s.npcs[n]?.hurtUntil>s.turn)&&[w.site,w.contingents[side].from].includes(G.place(s,n)));
  const total=side?w.second:w.first,independent=!side&&s.rank>=3&&w.initialOwn>0;
  let count=countFor(total);
  if(!side)count=Math.min(count,w.contingents[0].size+1);
  let remain=total;
  for(let j=0;j<count;j++){
   const player=!side&&!j,lead=player&&independent?null:j===(!side&&independent?1:0)?chief:!side&&j===2&&s.unit.deputy&&!units.some(v=>v.leader===s.unit.deputy)?s.unit.deputy:officers.shift();
   const size=player&&independent?w.initialOwn:Math.max(player?w.initialOwn:0,Math.ceil(remain/(count-j)));
   remain-=size;
   const row=j<n?(side?mid-1:mid+1):(side?mid-2:mid+2);
   const col=(mid+(j%2?-1:1)*Math.ceil(j/2)+n)%n;
   const kind=player?s.unit.type:!j?w.enemyType:sea&&j%2?'수군':['보병','창병','궁병','기병','중보병','중기병'][j%6];
   const u=s.unit;
   units.push({id:units.length,side,pos:row*n+col,leader:lead||null,player,fid:player?s.fid:fid,type:kind,size,max:size,
    morale:player?u.morale:72,food:player?u.food:80,drill:player?u.drill:lead==='고순'?61:44,fatigue:player?u.fatigue:4,stance:0,guard:false,confused:0,order:'대기'});
  }
 }
 w.grid={n,tiles,units,wall:siege(w)?s.land[w.site].wall:0,limit:w.defending?10:14,control:0,effect:meta(s,w),support:false};
 G.deploy53(s,w,siege(w));hierarchy(s,w);G.H.deploy(s);
 w.objective=w.defending?'10턴 방어 · 성문·본진을 지키고 전력 20% 이상 유지':siege(w)?'성벽 파괴 후 적진 진입 또는 수비군 와해':'적진 점령 또는 적군 와해';
 if(w.id==='h_fleet')w.objective=w.defending?'10턴 · 수상 진영을 지키고 전력 우위 확보':'적 함대 와해 또는 수상 진영 점령';
 if(w.id==='h_zan'&&w.defending)w.objective='10턴 · 성문과 전력 20% 유지, 굴착대를 격파해 적의 압박을 꺾어라';
 if(G.profile56(w)){G.field56(w);G.L.deploy(s);return}
 if(w.op55)G.placeOp55(w);G.L.deploy(s);
 if(w.id==='h_shao')w.objective+=' · 적 군량고 점령도 승리';
}
function migrateField51(s){
 const w=s.war,g=w.grid;if(g.n)return;
 if(g.units.length!==6||g.tiles.length!==25||g.units.some((u,i)=>u.id!==i||u.side!==+(i>=3)||u.pos<0||u.pos>=g.tiles.length))throw Error('이전 전장 구조 오류');
 g.n=5;
 if(s.rank<=2){
  const main=g.units[0],parent=g.units.slice(1,3).sort((a,b)=>b.size-a.size)[0];
  main.size+=parent.size;main.max+=parent.max;main.leader=parent.leader;parent.size=0;parent.leader=null;
 }
 hierarchy(s,w)
}
function choice51(s,i){
 const w=s.war,g=w.grid;
 if(!attached(w)||i>=10)return options(s,i);
 const u=g.units[0];
 if(!u.size||w.stage!==4||!jobs[i])return [];
 if([1,2].includes(i))return alive(w,1).filter(v=>dist(g,v.pos,u.pos)<=2).map(v=>v.pos);
 if(i===8||i===9)return alive(w,0).map(v=>v.pos);
 return [u.pos]
}
function duty(s,i,pos,c,r){
 const w=s.war,g=w.grid,u=g.units[0],v=g.units.find(a=>a.size&&a.pos===pos),d=g.detail;
 d.task=jobs[i];const k=['int','cmd','str','cmd','int','pol','cha','str','cha','cmd'][i];
 const chance=clamp(39+G.effective(s,k)*.46+u.morale*.16-u.fatigue*.12,20,94);
 if(r()*100>=chance){c.notes.push('임무 차질 · 피로 +5');u.fatigue=clamp(u.fatigue+5);return}
 d.wins++;w.heroics+=2;c.notes.push('성공 · '+jobHint[i]);
 if(!u.side)u.drill=clamp(u.drill+1);
 switch(i){
 case 0:w.scout=Math.min(60,w.scout+6);break;
 case 1:v.morale=clamp(v.morale-12);break;
 case 2:w.damage+=hit(s,v,Math.ceil(Math.min(v.size*.09,12+s.unit.size*2)));break;
 case 3:if(w.defending&&siege(w))g.wall=clamp(g.wall+5);u.morale=clamp(u.morale+6);break;
 case 4:u.fatigue=clamp(u.fatigue-20);break;
 case 5:u.food=clamp(u.food+14);break;
 case 6:for(const a of alive(w,0))a.morale=clamp(a.morale+5);break;
 case 7:case 9:v.cover=true;break;
 case 8:v.fatigue=clamp(v.fatigue-12);v.morale=clamp(v.morale+10);if(v.leader&&!w.rescued.includes(v.leader)){G.bond(s,v.leader,3,2);w.rescued.push(v.leader)}break;
 }
}
Object.assign(G,{migrateField51,choice51,fieldActions:w=>attached(w)?jobs:acts,formationCount:countFor});

const terrainAt=(w,pos)=>w.grid.tiles[pos];
const stepCost=(w,u,i)=>G.L.type(u)?.terrain===terrainAt(w,i)?1:[2,3,6].includes(terrainAt(w,i))&&type(u)!==6?2:1;
const reach=(w,u)=>{
 const left=Array(w.grid.tiles.length).fill(-1),todo=[u.pos];left[u.pos]=G.L.stride(u)+([3,5].includes(type(u))?2:1)+(u.form===3?1:0);
 while(todo.length){
  const p=todo.shift();
  for(const n of adj(w.grid,p)){
   if(w.grid.units.some(a=>a.size&&a.pos===n)||siege(w)&&w.grid.wall>0&&((w.defending?u.side===1:u.side===0)&&terrainAt(w,n)===6))continue;
   const rest=Math.max(0,left[p]-stepCost(w,u,n));if(rest>left[n]){left[n]=rest;if(rest)todo.push(n)}
  }
 }
 return w.grid.tiles.map((v,i)=>i).filter(i=>i!==u.pos&&left[i]>=0);
};
function options(s,i,u=s.war.grid.units[s.war.grid.control]){
 const w=s.war,g=w.grid;
 if(!u.size||w.stage!==4||!acts[i])return [];
 const opponents=alive(w,1-u.side),own=alive(w,u.side);
 const adjacent=opponents.filter(v=>dist(g,v.pos,u.pos)===1);
 const match=(list)=>list.map(v=>v.pos);
 switch(i){
  case 0:return reach(w,u);
  case 1:return match(opponents.filter(v=>dist(g,v.pos,u.pos)<=(G.L.range(u)??(type(u)===2?2:1))));
  case 2:return u.fatigue>75||u.food<6?[]:match(adjacent);
  case 4:return match(adjacent.filter(a=>own.some(b=>b!==u&&dist(g,b.pos,a.pos)===1)));
  case 5:return [1,2].includes(terrainAt(w,u.pos))||w.weather==='안개'?match(adjacent):[];
  case 7:return u.food>=5?match(opponents.filter(v=>dist(g,v.pos,u.pos)<=2)):[];
  case 8:return g.support?[]:match(own.filter(a=>a!==u));
  case 9:return match(own.filter(a=>a.morale<100));
  case 10:return u.player&&!w.challenged&&!s.conditions.중상&&s.stats.hp>=18&&w.officer&&G.alive(s,w.officer)&&G.house(s,w.officer)===w.enemy&&!s.npcs[w.officer]?.prisoner&&!(s.npcs[w.officer]?.hurtUntil>s.turn)?match(adjacent.filter(a=>a.leader===w.officer)):[];
  default:return [u.pos];
 }
}
const disabled=['이동할 빈칸 없음','사거리 밖','인접 또는 피로·군량 확인','대기','협공할 아군 필요','숲·산·안개에서 인접','대기','두 칸 안의 적과 군량 필요','지원대 없음','최대 사기','인접한 적장과 대결 조건 필요','대기'];
function damage(s,u,v,i){
 const w=s.war,g=w.grid,t=type(u),b=type(v);
 const rank=u.player?G.effective(s,'cmd'):(G.npcStats(s,u.leader)?.cmd||48),force=u.player?G.effective(s,'str'):G.npcStats(s,u.leader)?.str||52;
 const adj=([2,3,1,2,0,4,6][t]===b?13:0)+(t===6&&[3,4].includes(terrainAt(w,u.pos))?21:0)+(t===2&&w.weather==='폭우'?-20:0);
 const bonus=(u.leader==='여포'&&i===2?12:0)+(u.leader==='장료'&&(i===5||u.size<v.size)?9:0)+(u.leader==='주유'&&(g.effect==='화공'||t===6)?11:0)+(u.leader==='조운'&&i===2?8:0)-(v.leader==='사마의'&&w.round>3?9:0)-(v.leader==='고순'?6:0);
 const flank=w.defending&&g.wall&&!u.side?Math.max(0,Math.min(14,(G.effective(s,'cmd')-42)*.26)):0;
 const signal=G.profile56(w)&&!u.side?Math.max(0,G.effective(s,'cmd')-60)*.22+(u.player?Math.max(0,force-60)*.4:0):0;
 const factor=70+signal+G.mod53(w,u,v,i)+flank+bonus+(u.player?s.unit.arms*.12+G.gear(s,0)+Math.min(6,s.guards*.3):0)-(v.player?G.gear(s,1):0)+rank*.22+force*.14+adj+u.morale*.3+u.drill*.14-u.fatigue*.24+u.stance*14-(u.confused?33:0)-(u.food?0:36)-(v.cover?40:v.guard?26:0)-terrainBonus[terrainAt(w,v.pos)]+v.stance*9+(u.side?0:w.scout*.46);
 const fort=w.defending&&g.wall>0&&!v.side&&[5,6].includes(terrainAt(w,v.pos));
 const cover=fort?1-Math.min(.19,g.wall*.0016+(v.guard?.04:0)):1;
 // Archers screen the commander's assault while there is a supplied reserve.
 const screen=w.rules56&&w.id!=='h_fleet'&&v.player&&(!w.defending||!g.wall)&&alive(w,0).some(a=>a!==v&&a.morale>35&&a.food&&dist(g,a.pos,v.pos)<=2);
 const skillGuard=screen?(G.effective(s,'cmd')+G.effective(s,'str')*.6)/470:0;
 const coverPlan=G.profile56(w)?.point;
 // A second line can cover the withdrawal from burning stockades.
 const relief=!w.defending&&coverPlan==='ridge'&&v.food&&v.morale>20?.16:0;
 const shield=screen?Math.min(.48,skillGuard+relief+(w.op55&&[1,5,6,8,9,10].includes(w.op55.id)?.11:0)+(!w.defending&&siege(w)?.10:0)+(w.defending&&['ridge','store'].includes(coverPlan)?.11:0)):0;
 const base=cover*(1-shield)*(Math.min(u.size,v.max*(v.player?.95:1.45))*.68+Math.min(v.max,u.size*3)*.13)*(.21+(i===2?.13:i===4?.2:i===5?.17:0));
 return Math.min(v.size,Math.max(1,Math.round(G.L.mod(s,w,u,v,i)*base*clamp(factor,20,185)/100*(v.ward60>=w.round?.62:1)*(v.exposed60>=w.round?1.24:1))));
}
const reasons=['이동 · 군량 거점에서 보급','공격','돌격 · 피로 +20','방어 · 피로 −18','협공 · 포위 피해','기습 · 지형 공격','진형을 선택하세요','혼란 2턴 · 사기 −14','지원대 사기·피로 회복','사기 +18','일기토 승리 시 적 사기 붕괴','전장 이탈 · 패전 위험'];
function preview(s,i,pos){
 const w=s.war,u=w.grid.units[w.grid.control],v=w.grid.units.find(x=>x.pos===pos&&x.size);
 if(attached(w)&&i<10)return jobHint[i];
 if(i===7)return '혼란 '+(v.form===5?'1턴 · 산개진으로 피해 감소':'2턴 · 사기 하락');
 if(i===0)return terrain[terrainAt(w,pos)]+' 이동 · 방어 '+terrainBonus[terrainAt(w,pos)]+'%';
 if([1,2,4,5].includes(i)&&v)return reasons[i]+' · 예상 피해 '+damage(s,u,v,i)+'명';
 return reasons[i]
}
function hit(s,u,amount){
 const w=s.war,a=w.contingents[u.side],loss=Math.min(u.size,amount);u.size-=loss;u.loss51=(u.hit51===w.round?u.loss51:0)+loss;u.hit51=w.round;
 const d=w.grid.detail;
 const own=u.det7&&w.legion7?G.L.loss(s,u,loss):u.player?Math.min(s.unit.size,Math.round(loss*s.unit.size/Math.max(1,u.size+loss))):0;
 if(own){s.unit.size-=own;G.debit(s,s.fid,own)}
 a.size-=loss-own;G.debit(s,a.fid,loss-own);
 if(u.player&&d){d.assigned=s.unit.size;w.grid.company.size=Math.min(100,u.size)}
 if(u.player&&w.aux)w.aux=Math.min(w.aux,u.size);
 if(u.side)w.hostile-=loss;else w.friendly-=loss;
 u.morale=clamp(u.morale-Math.ceil((1-((G.L.type(u)?.cohesion||0)*.007+(G.L.has(u,1)?.12:0)+(G.L.has(u,11)?.07:0))*(u.det7?.scale||0))*(u.leader==='관우'&&u.size<u.max*.6?24:u.form===0?34:45)*loss/Math.max(1,u.max)));
 if(!u.size&&u.leader&&G.alive(s,u.leader)){
  G.patch(s,u.leader).hurtUntil=s.turn+2;w.injured.push(u.leader);u.leader=null;
 }
 return loss;
}
function play(s,u,i,pos,c,r){
 const w=s.war,g=w.grid,v=g.units.find(a=>a.size&&a.pos===pos);
 g.fx?.push([u.pos,pos,i,type(u)]);u.guard=false;u.order=acts[i];u.food=clamp(u.food-G.L.rations(s,u,[2,7].includes(i)?6:3)+(u.leader==='제갈량'?2:0));
 if(u.leader==='장비')for(const e of alive(w,1-u.side))if(dist(g,e.pos,u.pos)===1)e.morale=clamp(e.morale-3);
 u.fatigue=clamp(u.fatigue+(i===2?20:i===3?-18:5));
 if(!u.food)u.morale=clamp(u.morale-9);
 if(i===0){
  u.pos=pos;
  if(terrainAt(w,pos)===7)u.food=clamp(u.food+35);
  if([2,3].includes(terrainAt(w,pos))&&type(u)!==6)u.fatigue=clamp(u.fatigue+11);
 }else if(i===3)u.guard=true;
 else if(i===6){u.form=g.pendingForm??((u.form||0)+1)%6;delete g.pendingForm;u.stance=0;u.order=G.forms53[u.form]}
 else if(i===7){
  const stat=u.player?G.effective(s,'int'):G.npcStats(s,u.leader)?.int||40;
  const n=Math.round(8+(['곽가','제갈량'].includes(u.leader)?4:0)+stat*.12+(w.weather==='강풍'?3:0));
  v.morale=clamp(v.morale-(v.form===5?Math.ceil(n*.6):n));v.confused=v.form===5?1:2;
  c.notes.push(u.call+'의 계략 · '+v.call+' 혼란');
  if(u.player)w.heroics+=2;
 }else if(i===8){
  g.support=true;v.fatigue=clamp(v.fatigue-30);v.morale=clamp(v.morale+20);v.guard=true;
  if(u.player&&v.leader){G.bond(s,v.leader,4,3);c.notes.push(v.leader+' 구원 · 유대 강화')}
  u.guard=true;if(u.player){w.heroics+=3;w.rescued.push(v.leader||'우군')}
 }else if(i===9)v.morale=clamp(v.morale+18);
 else{
  const skill=u.player?[1,2].reduce((a,f)=>a+G.invoke(s,f,({1:type(u)===2?4:0,2:3,4:1,5:5})[i],c.notes),0):0;
  const loss=hit(s,v,Math.max(1,Math.round(damage(s,u,v,i)*(.85+r()*.3+skill*.01))));G.L.step(w,u,i,v,loss);
  if(!u.side&&siege(w)&&!w.defending&&[5,6].includes(terrainAt(w,v.pos)))g.wall=Math.max(0,g.wall-(u.ram53?30:17));
  if(u.side&&w.defending&&[5,6].includes(terrainAt(w,v.pos)))g.wall=Math.max(0,g.wall-(type(u)===2&&!u.ram53?0:u.ram53?13:v.guard?2:i===2?8:4));
  if(!u.side&&!g.detail&&u.id===g.control){w.damage+=loss;w.heroics+=1+Math.floor(loss/Math.max(1,u.max)*4)}
  if(!v.size||i===4||i===5)c.notes.push(u.call+' · '+v.call+' '+(!v.size?'격파':acts[i]+' 성공')+' −'+loss);
  if(u.id===g.control||v.player)c.notes.push((v.player?'우리 부대 피해 ':'적군 피해 ')+loss+'명');
 }
 if([0,3,6,7,8,9].includes(i))G.L.step(w,u,i,v);
 u.confused=Math.max(0,u.confused-1);
}
function plan(s,u,style='균형'){
 style=G.L.roleStyle(u,style);
 if(G.L.range(u)>1&&style!=='생존'){const shots=options(s,1,u);if(shots.length)return [1,shots[0]]}
 const w=s.war,g=w.grid,foes=alive(w,1-u.side),own=alive(w,u.side),base=u.side?g.tiles.length-1-(g.n>>1):g.n>>1;
 const choose=(i,a=options(s,i,u))=>[i,a[0]];
 const defending=w.defending&&!u.side&&g.wall>0,gate=(g.tiles.length>>1)+g.n;
 const stay=defending&&[5,6].includes(g.tiles[u.pos])&&style!=='공격';
 if(style==='생존'&&!u.side){
  const risk=foes.filter(v=>dist(g,u.pos,v.pos)<=(type(v)===2?2:1));
  const escape=own.some(a=>a!==u&&a.size>0&&dist(g,a.pos,u.pos)<=2)||u.pos>=g.n*(g.n-2);
  // At Xiapi and Yijing a viable siege thrust can still open the way. Never override a rout.
  const siege8=['h_lu','h_zan'].includes(w.id)&&!w.defending;
  const close8=siege8&&(g.wall<=40||dist(g,u.pos,g.point56)<=2||own.some(v=>v!==u&&v.ram53&&v.size&&dist(g,v.pos,u.pos)<=3));
  const relief91=siege8&&escape&&risk.length===0&&w.friendly>=w.first*.56&&
    u.size>=u.max*.63&&u.food>=18&&u.morale>=56&&w.round<=6&&
    (close8||own.some(v=>v!==u&&v.size&&dist(g,v.pos,g.point56)<=3));
  const supported92=siege8&&escape&&risk.length<2&&u.food>=18&&u.morale>=55&&u.size>=u.max*.6&&w.friendly>w.first*.6&&w.friendly>w.hostile*.68&&(g.wall<=35||own.some(v=>v!==u&&v.size&&v.ram53&&dist(g,v.pos,g.point56)<4));
  const breach93=siege8&&escape&&risk.length===0&&u.food>13&&u.morale>45&&u.size>u.max*.5&&w.friendly>w.first*.50&&w.friendly>w.hostile*.64&&
   (g.wall<=50||u.det7?.grade>=3||own.some(v=>v!==u&&v.size&&dist(g,v.pos,g.point56)<4));
  const hold8=breach93||supported92||relief91||close8&&(w.id!=='h_zan'||g.wall<=50||u.det7?.grade>=3)&&risk.length<=1&&u.food>=12&&u.morale>=42&&u.size>u.max*(u.det7?.grade>=3?.40:.52)&&w.friendly>w.first*.47;
  // A flanking defender on the wall is also a siege objective.
  if(siege8&&g.wall>0&&escape&&u.size>=u.max*.55&&u.food>=12&&u.morale>=48&&risk.length<=1&&w.friendly>w.first*.54){
   const target=options(s,1,u).find(p=>[5,6].includes(terrainAt(w,p)));
   if(target!=null)return [1,target]
  }
  if(hold8&&options(s,1,u).includes(g.point56))return [1,g.point56];
  if(!hold8&&!g.detail&&u.player&&u.id===g.control&&w.round>2&&escape&&
     (w.round>=3&&w.friendly<w.first*.74&&w.hostile>w.friendly*1.25&&w.hostile/w.second>w.friendly/w.first+.1||u.size<=u.max*.28||u.morale<19||!u.food&&w.friendly<w.hostile*.75||
      w.round>=5&&w.friendly<w.hostile*.58&&w.friendly<w.first*.54&&(!w.defending||!g.wall)))return choose(11);
  const isolated=own.filter(a=>a!==u&&a.size<a.max*.6&&foes.some(v=>dist(g,v.pos,a.pos)<=2)).sort((a,b)=>(a.size/a.max-(a.leader===w.general?.18:0))-(b.size/b.max-(b.leader===w.general?.18:0)))[0];
  if(u.player&&isolated&&!g.support&&risk.length<2)return [8,isolated.pos];
  if((risk.length>=2||u.size<u.max*.42||u.food<9)&&risk.length){
   const safety=p=>terrainBonus[g.tiles[p]]*.06+own.filter(a=>a!==u&&dist(g,a.pos,p)<=2).length-Math.max(0,...foes.map(v=>3-dist(g,v.pos,p)))*2+Math.floor(p/g.n)*.55;
   const back=reach(w,u).sort((a,b)=>safety(b)-safety(a))[0];
   if(!stay&&back!=null&&safety(back)>safety(u.pos)+1.4)return [0,back];
   if(!u.guard)return choose(3)
  }
 }
 if(w.defending&&(w.rules56?siege(w)||['ridge','store'].includes(G.profile56(w)?.point):w.id!=='h_fleet')&&u.player&&style!=='공격'&&u.pos===Math.floor(g.tiles.length/2)+g.n&&(!u.guard||u.morale<45)&&w.round>1)return choose(3);

 if(G.profile56(w)?.wall&&!w.defending&&u.ram53&&g.wall){
  const target=g.point56;
  if(options(s,1,u).includes(target))return [1,target];
  const p=reach(w,u).sort((a,b)=>dist(g,a,target)-dist(g,b,target))[0];
  if(p!=null&&dist(g,p,target)<dist(g,u.pos,target))return [0,p];
 }
 if(w.op55){
  const o=w.op55,t=G.opTarget55(w,u);
  const guard=u.id===o.actor&&[0,2,5,11].includes(o.id)&&!(w.rules56&&o.id===2&&o.hold);
  if(w.rules56&&!u.side){
   const actor=g.units[o.actor],escort=[1,2,4,5,11].includes(o.id);
   if(escort&&u!==actor&&dist(g,u.pos,actor.pos)===1&&!u.player&&actor.size<actor.max*.8)actor.cover=true;
   if(o.id===2&&u!==actor&&u.pos===o.point){
    const clear=reach(w,u).find(p=>dist(g,p,actor.pos)<=2);
    if(clear!=null)return [0,clear];
   }
   if(o.id===2&&u===actor&&o.hold&&u.pos===o.point)return choose(3);
   if([7,10].includes(o.id)&&options(s,1,u).includes(t)){
    for(const attack of [4,5,2,1])if(options(s,attack,u).includes(t))return [attack,t];
   }
   if([1,3,6,8,9].includes(o.id)||o.id===2&&u===actor&&o.hold){
    const best=reach(w,u).sort((a,b)=>dist(g,a,t)-dist(g,b,t))[0];
    if(best!=null&&dist(g,best,t)<dist(g,u.pos,t)&&(o.id===3&&!u.player||o.id===8&&!u.player||o.id===1&&u===actor||u.ram53||best===t||o.id===2||o.id===9&&u===actor))return [0,best];
   }
  }
  if(!u.side&&(guard&&g.tiles[u.pos]!==5||t===u.pos&&[1,4,6,9].includes(o.id)))return choose(3);
  if(t!=null){
   const hits=options(s,1,u),paths=reach(w,u).sort((a,b)=>dist(g,a,t)-dist(g,b,t));
   if(hits.includes(t))return [1,t];
   if(paths.length&&dist(g,paths[0],t)<dist(g,u.pos,t)&&(!hits.length||u.id===o.actor||paths[0]===t))return [0,paths[0]]
  }
 }
 const attacks=options(s,1,u),skills=options(s,7,u);
 if(['생존','방어'].includes(style)&&!u.guard&&u.size<u.max*.55)return choose(3);
 if(attacks.length){
  if(type(u)===2)return choose(1,attacks.sort((a,b)=>Number(g.units.some(v=>v.pos===b&&v.ram53&&v.size))-Number(g.units.some(v=>v.pos===a&&v.ram53&&v.size))));
  if(options(s,4,u).length)return choose(4);
  if(options(s,5,u).length)return choose(5);
  if(options(s,2,u).length&&(style==='공격'||u.fatigue<38))return choose(2);
  return choose(1,attacks);
 }
 // Watch the flanks before committing. Waiting indefinitely cannot secure an attacking objective.
 const pressure=p=>foes.reduce((n,f)=>n+(dist(g,p,f.pos)<=(type(f)===2?2:1)?1:0),0);
 const support=p=>own.filter(a=>a!==u&&dist(g,p,a.pos)<=2).length;
 const rush=style==='공격',hold=style==='방어'&&w.defending;
 const targets=reach(w,u).filter(p=>!defending||style==='공격'||p>=g.n*(g.n>>1));
 const score=p=>{
  const near=Math.min(...foes.map(f=>dist(g,p,f.pos))),risk=pressure(p);
  const exposed=Math.max(0,risk-Math.min(2,support(p)));
  const reserve=defending&&style!=='공격'?Math.min(4,dist(g,p,gate))*.3:0;
  return reserve+near*1.25+dist(g,p,base)*(rush?.58:.43)-terrainBonus[terrainAt(w,p)]*.018+
   (u.player?exposed*2.1+Math.max(0,risk-1)*1.7:exposed*.36);
 };
 if(foes.length)targets.sort((a,b)=>score(a)-score(b));
 const first=targets[0],danger=targets.length&&pressure(first)>1;
 if(skills.length&&(u.player&&(danger||rush||w.round%2===0)||w.round%3===1))return choose(7,skills);
 if(stay&&!(type(u)===2&&w.round<2))return choose(3);
 if(targets.length&&foes.length&&!hold){
  const outgunned=first!=null&&foes.some(v=>dist(g,v.pos,first)===1&&v.size>u.size*1.75);
  const advance=!u.player||rush||style!=='방어'||w.round>=3&&!outgunned;
  if(advance&&!(w.defending&&u.player&&u.pos===Math.floor(g.tiles.length/2)+g.n&&!rush)){
   if(u.player&&danger&&w.round<3)return choose(3);
   return choose(0,targets);
  }
 }
 if(options(s,9,u).includes(u.pos)&&u.morale<60)return choose(9,[u.pos]);
 return choose(3);
}
function storyTurn(s,w,c,r){
 const g=w.grid,me=g.units[0],log=(k,text)=>{c.notes.push(text);if(s.realm.auto[k])w.pause=text};
 if(G.profile56(w)?.wall&&g.wall&&w.id!=='h_zan'){
  const ram=alive(w,w.defending?1:0).find(v=>v.ram53&&v.morale&&v.food&&dist(g,v.pos,g.point56)<=2);
  if(ram)g.wall=clamp(g.wall-10);
 }
 if(!w.defending&&G.profile56(w)&&['h_yellow','h_gate'].includes(w.id)){
  const guns=alive(w,0).find(v=>v.ram53&&v.food&&v.morale&&dist(g,v.pos,g.point56)<=3);
  if(guns&&w.round<=6){
   const fire=w.id==='h_yellow'?23:15;
   g.wall=clamp(g.wall-fire);
   const front=alive(w,1).filter(v=>dist(g,v.pos,g.point56)<=2);
   for(const v of front){v.guard=false;v.fatigue=clamp(v.fatigue+fire);v.morale=clamp(v.morale-(w.id==='h_yellow'?7:4))}
   if(!g.siege61){g.siege61=true;log('story','공성대의 엄호 사격 · 관문 수비대 피로 누적')}
  }
 }
 if(w.rules56&&w.op55?.id===5&&w.round===4){
  const chief=g.units[w.op55.actor];
  if(chief.size&&chief.morale){
   chief.morale=clamp(chief.morale+12);chief.fatigue=clamp(chief.fatigue-15);log('story','원군의 봉화 · 지휘대 사기 회복')
  }
 }
 if(w.op55?.id===6&&g.wall>0){
  const builders=alive(w,0).filter(u=>dist(g,u.pos,w.op55.point)<=1);
  const siegeTeam=alive(w,0).some(u=>u.ram53&&u.food&&(!w.rules56||dist(g,u.pos,w.op55.point)<=2));
  const breach=builders.reduce((n,u)=>n+(u.ram53?25:14),siegeTeam?13:0);
  if(breach)g.wall=clamp(g.wall-breach);
  if(w.rules56&&siegeTeam&&!g.wall){
   const gate=alive(w,1).find(v=>v.pos===w.op55.point);
   if(gate){
    const loss=hit(s,gate,Math.ceil(gate.max*.27));
    c.notes.push('공성대 돌입 · 성문 수비대 −'+loss);
   }
  }
 }
 if(w.round===3&&g.effect){
  const defending=w.defending,center=g.tiles.length>>1;
  // A coordinated line across the ridge can cut a firebreak before the wind turns.
  const firebreak=g.effect==='산불'&&!defending&&alive(w,0).filter(u=>u.food&&u.morale>=45&&dist(g,u.pos,center)<=1).length>=2;
  const good=me.pos===center||me.pos===center+g.n&&(g.effect!=='산불'||defending||me.guard)||w.scout>=14||G.effective(s,'int')>=68;
  const names={산불:'동남풍에 목책이 불탔다',수문:'하비 제방이 터졌다',화공:'불붙은 배가 떠밀려 왔다',오소:'오소에 횃불이 올랐다',산길:'산길에 복병이 나타났다',교량:'교량 쟁탈전'};
  const target=good?1:0;
  if(g.effect==='오소'){
   w.supply55=good?'적 보급로 차단':'아군 군량 소실';
   if(good)w.strategic55=true;
  }
  const dispersed=g.effect==='산불'&&!defending&&(me.form===5||w.scout>=10&&G.effective(s,'int')>=60);
  const sheltered=(firebreak||dispersed)&&!good;
  for(const v of alive(w,target)){
   v.morale=clamp(v.morale-(sheltered?4:13));
   if(g.effect==='오소')v.food=clamp(v.food-(good?52:43));else hit(s,v,Math.floor(v.size*(sheltered?.04:.12)));
  }
  if(g.effect==='수문'){g.tiles[(g.tiles.length>>1)-1]=3;g.tiles[(g.tiles.length>>1)+1]=3;g.wall=clamp(g.wall-26)}
  if(g.effect==='산불'&&!sheltered){
   for(const v of alive(w,target))if([1,2].includes(g.tiles[v.pos])||(target===1?v.pos<=g.tiles.length/2:v.pos>=g.tiles.length/2)&&w.defending){
    v.morale=clamp(v.morale-12);v.confused=2;v.fatigue=clamp(v.fatigue+15);
   }
  }
  if(g.effect==='화공')g.tiles[(g.n>>1)*g.n]=3;
  if(good){w.heroics+=7;if(w.defending&&siege(w))g.wall=clamp(g.wall+16)}
  log('story',names[g.effect]+' · '+(sheltered?dispersed?'산개·정찰로 불길 회피':'고지에 모인 두 부대가 불길을 막아 피해 경감':good?'선제 대응으로 적군 타격':'대응이 늦어 아군 피해'));
 }
 if(w.id==='h_zan'&&w.defending&&!alive(w,1).some(v=>v.ram53)&&!w.tunnel55){
  w.tunnel55=true;w.strategic55=true;w.heroics+=4;log('story','굴착대 격퇴 · 땅굴을 봉쇄했다')
 }
 if(w.round===2&&options(s,10,me).length)log('duel',w.officer+'의 일기토 요청');
 if(w.round===4&&alive(w,0).some(a=>a.leader&&a.size<a.max*.65))log('lord','아군 장수 고립 · 지원 요청');
 if(w.round===5&&w.officer&&G.alive(s,w.officer)&&alive(w,1).some(x=>x.leader===w.officer)&&w.hostile<w.second*.5&&r()<.36&&!G.person(s,w.officer).lord){
  const a=G.patch(s,w.officer);a.prisoner=true;w.prisoners.push(w.officer);const caught=g.units.find(x=>x.leader===w.officer);caught.leader=null;caught.call='부장';log('capture',w.officer+' 생포');
 }
 if(me.size<me.max*.33&&!g.warned){g.warned=true;log('low','직속대 급감 · 퇴각 주의')}
 if(!me.size){c.fx.hp=-10;log('wound','선봉 붕괴 · 부상')}
 if(w.round===7&&w.friendly<w.hostile*.45)log('withdraw','본대 철수 권고');
}
function endCheck(w){
 const g=w.grid,me=g.units[0],a=alive(w,0),b=alive(w,1);
 if(w.op55)return G.checkOp55(w);
 if(w.defending&&siege(w)&&b.some(u=>u.pos===(g.tiles.length>>1)+g.n||u.pos===g.tiles.length-1-(g.n>>1)))g.breach55=true;
 if(!w.hostile||b.every(u=>!u.morale))return [true,'적군 와해'];
 if(G.profile56(w)&&w.id!=='h_fleet'&&!me.size&&a.length&&w.friendly>w.first*.22){
  const escort=a.some(v=>v.leader&&v.morale>=30&&v.food);
  const balance=w.friendly/w.first-w.hostile/w.second;
  const rallied=escort&&balance>(w.defending?.01:.055)&&(!g.wall||w.defending||w.hostile<w.second*.3);
  if(rallied)return [true,'잔여 부대 재집결 · 적군 격퇴'];
 }
 if(!me.size&&(g.detail||w.initialOwn<w.first*.03)&&a.length){const ratio=w.friendly/w.first-w.hostile/w.second;return [ratio>0,ratio>0?'후속 부대가 전세를 뒤집었다':'후속 부대 철수']}
 if(!me.size||!me.morale&&!g.detail||!w.friendly)return w.friendly>w.hostile*1.26&&w.friendly>w.first*.4?[true,'아군 본대의 역전']:[false,'직속대 붕괴'];
 if(G.profile56(w))return G.finish56(w,a,b);
 if(a.some(u=>u.pos===(g.n>>1))&&(!siege(w)||w.defending||!g.wall)||w.id==='h_shao'&&a.some(u=>u.pos===g.n-1))return [true,'적진 점령'];
 if(b.some(u=>u.pos===g.tiles.length-1-(g.n>>1))&&(!w.defending||!g.wall))return [false,'본진 함락'];
 if(w.round>=g.limit){
  const own=w.friendly/w.first,foe=w.hostile/w.second;
  if(w.defending&&g.wall>0&&!g.breach55&&own>=.20){
   const tunnelling=w.id==='h_zan'&&b.some(v=>v.ram53&&v.food&&v.morale);
   const pressure=foe*(w.supply55==='적 보급로 차단'?.58:w.id==='h_zan'?(tunnelling?1.46:1.16):.78);
   if(own>=pressure)return [true,'성문 사수 · 방어선 유지'];
  }
  // A breached tunnel makes holding Yijing much harder. A successful
  // raid on the granary can sustain a Guandu defence even without the rampart.
  const ratio=w.defending?(w.id==='h_zan'?1.52:w.supply55==='적 보급로 차단'?.94:1.08):1.08;
  const win=own>foe*ratio&&(!siege(w)||w.defending||!g.wall);
  if(!win&&Math.abs(own-foe)<.025&&!g.breach55&&own>.2)w.draw55=true;
  return [win,win?'방어선 유지':w.draw55?'쌍방 교착':'작전 시한 초과'];
 }
}
function decide(s,w,win,reason,c){
 if(!win&&(w.rescued.length||w.grid?.detail?.wins>=4))w.strategic55=true;
 if(reason==='자진 퇴각'&&w.round>=2&&w.friendly>=w.first*(G.profile56(w)?.withdraw??.2)&&w.grid?.units[0].size)w.withdraw55=true;
 w.grade55=win?(w.hostile<=w.second*.18&&w.friendly>=w.first*.55?'대승':w.defending&&w.round>=w.grid.limit?'방어 성공':'승리'):
  w.draw55?'무승부':w.withdraw55?'성공적인 퇴각':w.strategic55?'전략적 성공':w.friendly<w.first*.18?'대패':'패배';
 w.win=win;w.stage=5;w.reason=reason;w.auto=false;w.pause='';c.result=win?'승리':'철군';c.notes.push(reason);
 if(!win&&reason!=='자진 퇴각')c.fx.hp=(c.fx.hp||0)-6;
}
function challenge(s,c,won){
 const w=s.war;w.challenged=true;w.duel=won?'승리':'물러남';
 if(won){w.heroics+=7;for(const v of alive(w,1))v.morale=clamp(v.morale-23)}
 else if(s.captive)decide(s,w,false,'생포',c);
 else w.grid.units[0].morale=clamp(w.grid.units[0].morale-10);
}
function tactic(s,arg,r=Math.random){
 const w=s.war,g=w?.grid;
 if(!g||s.end||s.battle||w.stage!==4)return err('교전이 진행 중이지 않습니다.');
 const instant=arg==='instant',auto=instant||arg==='auto';
 if(!auto&&+arg.split('|')[2]!==w.round)return err('지난 턴의 명령입니다.');
 let result;
 do{
  const u=g.units[g.control],c=G.context(s,w.name,'작전'),[i,pos]=auto&&g.detail?(()=>{
   const pick=({'공격':[2,1,0,6],균형:[2,0,8,6],방어:[3,7,9,6],생존:[8,4,5,7]})[s.realm.auto.style]||[6];
   const j=pick.slice(w.round%3).find(k=>choice51(s,k).length)??6;
   return [j,choice51(s,j)[0]]
  })():auto?plan(s,u,s.realm.auto.style):arg.split('|').map(Number);
  const hero=auto?G.H.pick(s,i):i===60?G.L.find(s,pos,Number(arg.split('|')[3])):null;
  if(i===60&&!hero)return err('기술 조건이나 대상이 달라졌습니다.');
  if(!hero&&!choice51(s,i).includes(pos))return err('이 대상에 실행할 수 없습니다.');
  if(i===6&&!g.detail&&!auto&&arg.split('|').length===4){
   const form=Number(arg.split('|')[3]);if(!Number.isInteger(form)||!G.forms53[form])return err('진형을 확인하세요');
   g.pendingForm=form;
  }
  w.pause='';c.choice=G.fieldActions(w)[i];c.kind='전투';
  if(!hero&&i===10){w.auto=false;return G.openBattle(s,w.officer,'battle',{war:true},r)}
  w.round++;g.fx=[];g.skip7=instant;w.wave=w.round>4?1:0;
  if(i===11){g.fx.push([u.pos,u.pos,11,type(u)]);decide(s,w,false,'자진 퇴각',c)}
  else{
   for(const v of g.units)v.cover=false;
   if(hero)G.H.perform(s,hero,c,r,hit);else if(g.detail)duty(s,i,pos,c,r);else play(s,u,i,pos,c,r);
   const turnOrder=g.units.slice().sort((a,b)=>((a.side+w.round)%2)-((b.side+w.round)%2));
   for(const v of turnOrder){
    if(v===u&&!g.detail||!v.size||!alive(w,1-v.side).length&&!w.op55)continue;
    const style=!v.side&&s.realm.auto.style==='생존'&&(s.rank>=5||g.detail&&v.player||!g.detail&&s.rank>=3&&dist(g,u.pos,v.pos)<=2)?'생존':'균형';
    const [a,b]=plan(s,v,style);if(a===0&&v.root60>=w.round){v.order='포위됨';continue}play(s,v,a,b,c,r);
   }
   if(g.fx.length>30)g.fx.length=30;
   if(g.detail)g.detail.pos=g.units[0].pos;
   storyTurn(s,w,c,r);
   const me=g.units[0];Object.assign(s.unit,{morale:me.morale,food:me.food,fatigue:me.fatigue});s.unit.xp+=2;
   w.foes=w.hostile;
   if(!u.size)g.control=0;
   const done=endCheck(w);if(done)decide(s,w,...done,c);
  }
  if(w.pause&&!instant)w.auto=false;
  w.log.unshift(w.round+'턴 · '+c.choice+(c.notes.length?' · '+c.notes.join(' / '):' · 군량 '+u.food+' / 사기 '+u.morale));w.log.length=Math.min(18,w.log.length);
  c.ticks=w.round%4===0||w.stage===5?1:0;
  result=G.complete(s,c,r);
 }while(instant&&w.stage===4&&!s.end&&s.war===w);
 return result;
}

function settle(s,w,c,r){
 const favor=s.favor,q=s.realm,won=w.win,attackWon=won!==w.defending,city=s.land[w.site],old=city.owner;
 const [atk,def]=w.defending?[w.contingents[1],w.contingents[0]]:w.contingents;
 if(w.ordered)for(const j of [s.quest,s.contract])if(j){
   const extra=(G.route(s,j.city)?.time||0)+3;j.due+=extra;c.notes.push('군령 종료 · 귀환 기한 '+extra+'순 추가')
 }
 w.contingents=[];
 const result=attackWon&&!w.draw55&&old===def.fid&&(!w.op55||w.op55.occupy);
 if(w.grid&&siege(w))city.wall=w.grid.wall;
 if(result){
  G.conquer(s,w.site,atk.fid,atk.size);
  G.dock(s,def);
 }else{G.dock(s,atk);G.dock(s,def)}
 if(w.savedOrder61&&!q.order&&s.fid===w.savedOrder61.fid){
  q.order=w.savedOrder61;
  const delta=ticks(s)-w.started+1+(G.route(s,q.order.city)?.time||0);
  q.order.due+=delta;q.order.startDue+=delta;delete w.savedOrder61
 }
 if(w.ordered&&won)q.ordersWon++;
 const saveLu=w.id==='h_lu'&&s.fid==='lu'&&!won&&w.rescue&&!s.captive&&G.alive(s,'여포');
 if(saveLu){
  G.rewrite(s,c,G.byId.h_lu,'lu','護 · 여포와 함께 탈출');
  G.closeStory(s,w.id,'여포 구출');G.patch(s,'여포').fid='lu';delete q.npcPrison.여포;
  const home=G.home(s,'lu');G.post(s,home);s.positions.여포={city:home,id:'lu',until:s.turn+2};
  if(!empire(s,'lu').length)q.exiles.lu={due:s.turn+12,winner:'cao'};
 }else if(w.draw55&&w.story){
  if(w.story==='you54')G.finishNorth54(s,'장기 대치',true);else G.closeStory(s,w.story,'무승부')
 }else if(w.story||G.campaigns[w.id])G.worldResult(s,{story:w.story||w.id,fid:atk.fid,target:def.fid},attackWon,c);
 if(!won&&!w.draw55&&!saveLu&&!s.captive&&w.reason!=='자진 퇴각'){
  const helper=s.retainers.concat(w.general||[]).find(n=>G.alive(s,n)&&s.bonds[n]>=34&&!G.Kin.suspended(s,n));
  if(helper){c.notes.push(helper+'의 엄호로 탈출');G.bond(s,helper,8,4)}
  else if(r()<.22)G.capture(s,w.enemy,c);
  else if(r()<.37)G.afflict(s,'가벼운부상',c);
 }
 if(w.op55){
  const o=w.op55,h=q.ops55??=[];
  h.unshift({region:o.region,id:o.id,at:ticks(s),enemy:w.enemy,won});h.length=Math.min(h.length,24);
  if(won){
   w.heroics+=G.operation56(w).merit;
   if(o.id===1)s.unit.food=clamp(s.unit.food+18);
   if(o.id===10)city.order=clamp(city.order+12);
   if(o.id===11)s.favor=clamp(s.favor+6);
   if(o.id===8)city.rice=Math.floor(city.rice*.85)
  }
 }
 const priority=w.strategic55?8:w.withdraw55?4:0;
 const bonus=Math.min(25,w.heroics+priority+(w.vanguard?3:0)),merit=Math.max(0,(won?17:3)+(w.ordered&&won?w.bonus:0)+bonus-(w.reason==='자진 퇴각'&&!w.withdraw55?6:0)-(w.initialOwn&&!s.unit.size?5:0));
 c.fx.merit=merit;c.fx.fame=(won?5:-1)+Math.floor(bonus/5);c.fx.gold=won?26:5;
 if(won){
  if(w.defending)q.guard54=true;
  if(w.first<w.second){G.boon54(s,c,'cmd',3);G.distinguish54(s,c,'열세 극복')}
  else if(w.heroics>=14)G.distinguish54(s,c,'전선 돌파');
  s.wonWars++;G.loot(s,c,r,G.campaigns[w.id]?3:2);G.teach(s,2,c,r);s.commendation=s.rank+1;
 }
 G.gain(s,'cmd',18+bonus,c);G.gain(s,w.scout>10||s.path!=='army'?'str':'int',7,c);G.gain(s,w.scout>10||s.path!=='army'?'int':'str',won?20:10,c);
 if(w.grid?.detail?.wins){s.favor=clamp(s.favor+Math.min(4,w.grid.detail.wins));c.fx.fame+=Math.ceil(w.grid.detail.wins/3)}
 for(const u of w.grid?.units||[])if(u.leader)G.npcTrain(s,u.leader,'cmd',15+w.round);
 G.L.finish(s,w,c);G.L.warLoot(s,w,c);G.H.finish(s,w,c,won);q.glory+=c.fx.merit;c.result=won?'전쟁 승리':'철군 보고';
 const lord=w.general,foe=w.officer;
 const service=w.strategic55?'전략적 성공':w.withdraw55?'성공적인 퇴각':w.heroics>=4||w.grid?.detail?.wins?'임무 기여':'전공 미달';
 const state=n=>!n?'무명 지휘관':n+' · '+(!G.alive(s,n)?'전사':s.npcs[n]?.prisoner||q.npcPrison[n]?'생포':w.injured.includes(n)?'부상':'생존');
 const details=w.supply55|| (w.tunnel55?'굴착대 격퇴':w.op55?.label||w.grid?.effect||'주요 거점');

 const report={hero60:w.hero60||null,grade55:w.grade55|| (won?'승리':'패배'),service,commanders:[state(lord),state(foe)],goal55:details+' · '+(won||w.strategic55?'달성':'미달성'),name:w.op55?.label||w.name,site:w.site,won,reason:w.reason,first:w.first,second:w.second,rem:w.friendly,foe:w.hostile,player:w.initialOwn,left:s.unit.size,
  city:result?F[atk.fid].name+' 점령':'지배 유지',merit,damage:w.damage,duel:w.duel||'없음',rescue:w.rescued,captured:w.prisoners,injured:w.injured,dead:w.dead,task:w.grid?.detail?'배속 임무 '+w.grid.detail.wins+'회 성공':w.vanguard?'선봉':'엄호',time:ticks(s)-w.started+1,round:w.round};
 if(w.id==='h_lu'&&!G.alive(s,'여포'))report.dead.push('여포');
 if(w.duel&&s.npcs[w.officer]?.prisoner&&!report.captured.includes(w.officer))report.captured.push(w.officer);
 q.reports.unshift(report);q.reports.length=Math.min(12,q.reports.length);
 G.say(s,report.name+' · '+w.reason+' · 공적 '+merit);
 s.war=null;
 const log=G.complete(s,c,r);report.promote=!!G.eligible(s);report.exp=log.exp;report.reward=log.notes.filter(x=>x.includes('장비 ·'));report.delta=log.deltas;
 report.special55=log.notes.find(x=>x.includes('특별 승진'))||'';
 report.favor55=s.favor-favor;report.fame55=log.deltas.find(x=>x.key==='fame')?.n||0;
 report.history55=(w.story&&q.history[w.story]?.status||'')+(log.notes.filter(x=>x.includes('역사 변경')).join(' · '));
 report.merit=log.deltas.find(x=>x.key==='merit')?.n||0;
 return log;
}
function front(s,op,arg,r){
 if(op==='startwar'&&String(arg).startsWith('vol|')){
  const p=G.sortie61(s);
  if(!p||p.reason||arg!=='vol|'+p.key)return err(p?.reason||'전선이 바뀌었습니다. 군영에서 다시 확인하세요.');
  return startFront(s,'border',r,p)
 }
 if(op==='startwar')return startFront(s,arg,r);
 const w=s.war,u=s.unit;
 if(!w)return err('진행 중인 전역이 없습니다.');
 if(w.stage===4){
  if(!w.grid)makeGrid(s);
  if(op!=='field')return err('전술 지도를 이용하세요.');
  const i=[1,4,3,2,1,5,7,10,11][+arg];
  if(w.grid.detail){
   const d=w.grid.detail,delta=u.size-d.assigned;
   if(delta>0&&delta<=w.contingents[0].size&&u.size<=w.grid.units[0].size){
    w.contingents[0].size-=delta;w.aux=Math.max(0,w.aux-delta);d.rank=s.rank;d.assigned=u.size;
    w.initialOwn=d.initial=u.size;
   }
   const to=choice51(s,i);return tactic(s,to.length?[i,to[0],w.round].join('|'):'auto',r);
  }
  const [a,p]=options(s,i).length?[i,options(s,i)[0]]:plan(s,w.grid.units[w.grid.control]);
  return tactic(s,[a,p,w.round].join('|'),r);
 }
 const i=+arg,c=G.context(s,w.name,G.strategies[w.stage]?.[i]||'철군');
 if(arg==='leave'&&w.stage<4){decide(s,w,false,'자진 퇴각',c);return G.complete(s,c,r)}
 if(!G.strategies[w.stage]?.[i]&&!(w.stage===5&&i===2&&w.id==='h_lu'&&!w.win&&s.fid==='lu'&&!s.captive))return err('다른 선택을 해 주세요.');
 switch(w.stage){
  case 0:c.ticks=Math.max(1,G.route(s,w.site)?.time||1);w.vanguard=!i;w.scout+=i?5:0;G.post(s,w.site);c.notes.push(w.site+' 도착');break;
  case 1:
   if(i===0){const problem=G.logistics(s,'보급',c);if(problem)return err(problem);G.gain(s,'cmd',6,c);G.gain(s,'pol',8,c)}
   if(i===1){if(u.morale>=100)return err('사기가 이미 최대입니다.');u.morale=clamp(u.morale+25)}
   if(i===3)w.stage=3;break;
  case 2:G.gain(s,'int',12,c);w.scout+=i?7:16;if(!i)c.fx.hp=-4;break;
  case 3:if(i&&s.rank<5)return err('장군 이상 필요');w.scout+=i?17:0;break;
  case 5:
   if(i===2){w.rescue=true;c.choice='여포 구출';c.fx.hp=-7}
   else if(i===1)u.morale=clamp(u.morale+14);else c.fx.gold=w.win?17:6;
   break;
  case 6:return settle(s,w,c,r);
  default:return err('전역 상태를 다시 불러오세요.');
 }
 w.stage++;
 if(w.stage===4)makeGrid(s);
 return G.complete(s,c,r);
}
function validFront(s){
 const w=s.war;if(!w)return true;
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 if(w.rules56!==undefined&&w.rules56!==1)return false;
 if(!G.cities[w.site]||!s.nations[w.attack]||!s.nations[w.defense]||!s.nations[w.enemy]||!Number.isInteger(w.stage)||w.stage<0||w.stage>6||!Array.isArray(w.contingents)||w.contingents.length!==2||!w.contingents.every(a=>Object.hasOwn(s.nations,a.fid)&&G.cities[a.from]&&nat(a.size)&&a.size<=a.initial)||!['heroics','damage','first','second','started','initialOwn'].every(k=>nat(w[k])))return false;
 if(w.op55){
  const a=w.op55;
  if(w.id!=='border'||w.story||!nat(a.id)||G.ops55[a.id]?.[0]!==a.label||a.occupy!==(a.id===6)||G.cities[w.site].region!==a.region)return false;
  if(w.grid&&(![a.actor,a.second,a.point,a.hold].every(nat)||!w.grid.units[a.actor]||!w.grid.units[a.second]||a.point>=w.grid.tiles.length||w.grid.limit!==G.operation56(w).limit))return false
 }
 if(w.stage!==4)return !!G.strategies[w.stage]?.length;
 const g=w.grid;
 const p=G.profile56(w);
 if(p&&(!g||g.limit!==(w.defending?p.hold:p.assault)||!nat(g.point56)||g.point56>=g.tiles.length||!p.wall&&g.wall))return false;
 if(!g||!nat(g.control)||!nat(w.round)||w.round>=g.limit||!p&&!w.op55&&![10,14].includes(g.limit)||![5,7,9].includes(g.n)||g.tiles.length!==g.n*g.n||!g.tiles.every(i=>nat(i)&&terrain[i])||g.units.length<2||g.units.length>30||!g.units[g.control]?.size||g.units[g.control].side!==0||g.control&&s.rank<5)return false;
 if(w.friendly!==w.contingents[0].size+s.unit.size||w.hostile!==w.contingents[1].size)return false;
 if(g.fx&&(!Array.isArray(g.fx)||g.fx.length>30||g.fx.some(a=>!Array.isArray(a)||a.length!==4||a.some((v,i)=>!nat(v)||v>=(i<2?g.tiles.length:i===2?12:7)))))return false;
 if(g.detail&&(!g.company||g.company.size!==Math.min(100,g.units[0].size)||!nat(g.detail.wins)))return false;
 if(g.detail&&(g.detail.assigned!==s.unit.size||g.detail.pos!==g.units[0].pos||g.units[0].size<s.unit.size))return false;
 const used=new Set();
 for(const [k,u] of g.units.entries()){
  if(u.form!=null&&(!nat(u.form)||!G.forms53[u.form]))return false;
  if(k!==u.id||![0,1].includes(u.side)||u.player!==(k===0)||u.leader&&!P[u.leader]||!nat(u.pos)||u.pos>=g.tiles.length||!['size','max','morale','food','drill','fatigue'].every(j=>nat(u[j]))||u.size>u.max||u.size&&used.has(u.pos)||type(u)<0)return false;
  if(u.size)used.add(u.pos);
 }
 return alive(w,0).reduce((n,u)=>n+u.size,0)===w.friendly&&alive(w,1).reduce((n,u)=>n+u.size,0)===w.hostile&&options(s,3).length>0;
}
Object.assign(G,{front,importFront,validFront,acts,terrain,options,disabled,preview,tactic,challengeResult:challenge});
})();
