(()=>{
const G=SG,{clamp,pick}=G;
const arts=[['강공',15,'강한 일격'],['일반 공격',5,'선제 공격'],['방어',-12,'피해를 줄이고 회복'],['반격',9,'강공과 필살기에 유리'],['기습',12,'방어를 뚫고 교란'],['필살기',40,'최대 피해'],['퇴각',0,'승부를 포기']];
const words=[['논리적 주장',9,'지력으로 논지를 펼친다'],['논리 반박',8,'주장과 압박에 대응'],['정치적 압박',15,'정치로 몰아붙인다'],['감정 호소',8,'매력으로 마음을 연다'],['약점 지적',18,'지력과 정치로 허점을 찌른다'],['침착한 방어',-17,'평정심을 회복한다'],['타협안 제시',11,'정치와 매력으로 양보를 얻는다']];
words.push(['포기',0,'논쟁을 끝낸다']);
const counters=[[1,3],[3,0],[3,5],[4,2]],logic=[[1,0],[1,2],[4,3],[6,5],[2,4],[0,6],[3,1]];
function matchup(t,i,j){
 const table=t?logic:counters;
 return table.some(([a,b])=>a===i&&b===j)?1.19:table.some(([a,b])=>a===j&&b===i)?.86:1;
}
function hint(b,i){
 const m=moves(b),t=b.talk,labels=v=>m.filter((_,j)=>matchup(t,i,j)===v).map(x=>x[0]).join('·');
 const plus=labels(1.19),minus=labels(.86);
 return [plus,minus];
}
const moves=b=>b.talk?words:arts;
function legal(b,a,i,exit=false){
 return !!(b&&a&&Number.isInteger(i)&&i>=0&&i<moves(b).length-(exit?0:1)&&
  [a.life,a.energy,a.hp,a.status,a.repeat,...G.K.map(k=>a[k])].every(Number.isFinite)&&
  a.life>0&&a.energy>=0&&a.energy<=100&&moves(b)[i][1]<=a.energy);
}
function intent(b,r){
 const a=b.enemy,hot=/용맹|과감|야심|호전|성급/.test(a.personality);
 const pool=b.talk?(hot?[2,2,4,0,1,5]:[0,0,1,4,5,3,6]):hot?[0,0,0,1,2,5,5]:a.int>a.str?[1,2,3,4,4,0]:[0,1,1,2,3,4,5];
 const style={여포:[0,0,5],관우:[5,0],장비:[1,1,0],조운:[2,3,3],장료:[4,3],제갈량:[0,1,4],사마의:[5,6,1],곽가:[4,4,1]}[b.name]||[];
 if(style.length)pool.push(...style.filter(i=>legal(b,a,i)));
 if(!b.talk){
  if(a.energy<15)pool.push(2,2);
  else pool.push(0,0,4);
  if(b.me.energy>=35)pool.push(2,3);
 }
 if(b.me.repeat>=1)for(let i=0;i<6;i++)if(matchup(b.talk,i,b.me.last)>1)pool.push(i,i,i);
 return pick(pool.filter(i=>legal(b,a,i)&&!(a.repeat>=2&&i===a.last&&moves(b)[i][1]>0)),r)??(b.talk?5:2);
}
function fighter(p,hp){
 const f={hp,energy:50,life:100,status:0,last:-1,repeat:0};
 for(const k of G.K)f[k]=p[k];
 return f;
}
function openBattle(s,n,type,from,r=Math.random){
 if(!Object.hasOwn(G.people,n)||from?.invite||!['battle','duel','debate'].includes(type))return {error:'유효하지 않은 상대나 승부 방식입니다.'};
 const p=G.person(s,n);
 if(s.city&&p.place!==s.city&&!(from?.quest&&s.quest?.enemy===n&&s.quest?.step===2||from?.id&&s.card===from.id&&s.actor===n||from?.war&&s.war?.officer===n))return {error:'같은 도시에서만 대결할 수 있습니다.'};
 if(s.end||s.battle||!p.alive||p.hurt||p.prisoner)return {error:'대결할 수 없습니다.'};
 if(p.place!==s.city&&s.positions)s.positions[n]={id:p.fid,city:s.city,until:s.turn};
 const b=s.battle={name:n,type,from,talk:type==='debate',round:1,me:fighter(s.stats,s.stats.hp),enemy:{...fighter(p,p.hurt?p.health:100),personality:p.personality},history:[]};
 for(const k of G.K)b.me[k]=G.effective(s,k);
 b.feint=clamp((b.talk?55:65)+Math.round((p.int-b.me.int)*.26)+(n==='곽가'?6:0)+(/신중|책략|야심/.test(p.personality)?7:0)-G.bonus(s,'roll'),35,76);
 b.intent=intent(b,r);return {battle:true};
}
function damage(b,me,i,j,r){
 const a=me?b.me:b.enemy,d=me?b.enemy:b.me;
 let base,skill,other,mult=matchup(b.talk,i,j);
 if(!b.talk){
  base=[25,14,0,7,13,39][i];skill=i===4?(a.int*.8+a.str*.2):a.str;other=i===4?d.int*.65+d.str*.35:d.str;
  if(j===2&&i!==4)mult*=.42;
  if(i===3&&[0,5].includes(j))base=16;
  if(i===4&&a.int+15*r()>d.int-5)d.status=2;
  mult*=clamp(.52+a.hp/185,.5,1.08);
 }else{
  const skillFor=(p,i)=>[p.int,p.int,p.pol,p.cha,(p.int+p.pol)/2,p.int,(p.pol+p.cha)/2][i];
  base=[23,18,25,21,27,0,21][i];skill=skillFor(a,i);other=(d.int+d.pol+d.cha)/3;
  if(j===5&&i!==6)mult*=.44;
  if(me&&(/의리|충|온화/.test(d.personality)&&i===3||/신중|학/.test(d.personality)&&i===0||/야심|오만/.test(d.personality)&&i===2))mult*=1.14;
 }
 if(a.status>0)mult*=.80;
 if(i===a.last)mult*=Math.max(.70,1-(b.talk?.075:.095)*(a.repeat+1));
 const ratio=clamp(1+(skill-other)*(b.talk?.0095:.0115),.32,1.95);
 return Math.round(base*mult*ratio*(.72+r()*.56));
}
function feint(b){
 if(b.feint!=null)return b.feint;const e=b.enemy;
 return clamp(Math.round((b.talk?23:18)+e.int*.17+((b.talk?e.int:e.str)-(b.talk?b.me.int:b.me.str))*.26),15,48);
}
function fight(s,i,r=Math.random){
 const b=s.battle;
 if(b&&!b.talk&&i===7){
  if(b.enemy.life>24||b.me.life<=b.enemy.life)return {error:'상대 전투 체력 24 이하, 내 체력 우세 시 가능합니다.'};
  b.history.unshift('항복 권유 · 승복');return settle(s,'승리',r)
 }
 if(!b||!legal(b,b.me,i,true))return;
 if(!legal(b,b.enemy,b.intent))b.intent=intent(b,r);
 if(!legal(b,b.enemy,b.intent))return {error:'상대 상태 이상 · 백업을 복원하세요.'};
 const m=moves(b),a=b.me,d=b.enemy;
 if(i===(b.talk?7:6)){b.history.unshift(b.round+'합 · '+m[i][0]+' 선택');return settle(s,'퇴각',r)}
 if(a.energy<m[i][1])return;
 const pool=m.map((action,k)=>legal(b,d,k)&&k!==b.intent?k:-1).filter(k=>k>=0);
 const response=pool.filter(k=>matchup(b.talk,k,a.last)>1);
 // Choose from last round, public resources and style. The new player move is not an input.
 const strong=a.energy>=(b.talk?16:40);
 const pressure=pool.filter(k=>k!==d.last&&(b.talk?[0,3,4,2]:[0,5,4]).includes(k));
 const guard=b.talk?5:2;
 const defend=pool.includes(guard)&&d.last!==guard&&(strong||d.energy<12)?[guard,guard,guard,guard]:[];
 const tactic=pool.filter(k=>!b.talk&&(k===3&&a.energy>=15||k===1&&a.life<14));
 const tactical=b.talk?[]:pool.filter(k=>a.energy>=35?[2,3].includes(k):d.energy>=15?[0,5].includes(k):k===2);
 const priorities=[...pressure,...pressure,...defend,...tactic,...tactical,...tactical,...tactical];
 const j=pool.length&&r()*100<feint(b)?pick([...pool,...response,...priorities,...priorities],r):b.intent;
 const prev=[a.life,d.life,a.energy,d.energy];
 const special=G.invoke(s,b.talk?3:0,i,b.history),blocking=i===(b.talk?5:2),bonus=blocking?0:special;
 const dealt=Math.round(damage(b,true,i,j,r)*(!b.talk&&G.L.art(s,'연무')?1.18:1)*(!b.talk&&G.H.learned(s,13)?1.22:!b.talk&&G.H.learned(s,0)?1.06:1)*(1+(G.bonus(s,b.talk?'talk':'hit')+(!b.talk&&[0,3,5].includes(i)?G.gear(s,0)*3:0)+bonus)/100));
 const taken=Math.round(damage(b,false,j,i,r)*(!b.talk&&G.L.art(s,'호신')?.85:1)*(!b.talk&&b.name==='여포'?1.07:b.talk&&b.name==='곽가'?1.05:1)*(1-(G.bonus(s,'guard')+(blocking?special:0)+(!b.talk?G.gear(s,1)*3:0))/100));
 function hit(p,i,dmg){
  p.life=clamp(p.life-dmg);p.energy=clamp(p.energy-m[i][1]);p.repeat=p.last===i?p.repeat+1:0;p.last=i;p.status=Math.max(0,p.status-1);
 }
 hit(a,i,!b.talk&&i===1&&j!==1&&dealt>=d.life?0:taken);
 hit(d,j,!b.talk&&j===1&&i!==1&&!a.life?0:dealt);
 const effect=matchup(b.talk,i,j),why=[effect===1?'대등':effect>1?'유리 ×1.19':'불리 ×0.86',i===a.last&&a.repeat?'반복 감쇄':'',j!==b.intent?'예고 변경':'',special?'기술 +'+special+'%':'',i===(b.talk?5:2)||j===(b.talk?5:2)?'방어':''].filter(Boolean);
 b.history.unshift(`${b.round}합 ${m[i][0]} ↔ ${m[j][0]} · ${why.join(' ')} / 피해 줌 ${prev[1]-d.life} · 받음 ${prev[0]-a.life} / ${b.talk?'평정':'기력'} 나 ${prev[2]}→${a.energy} · 상대 ${prev[3]}→${d.energy}`);
 delete b.pause; b.lastResult={i,j,give:prev[1]-d.life,take:prev[0]-a.life,why:why.join(' · ')};
 if(b.talk)b.history[0]+=' · “'+G.speeches[j]+'” '+G.answers[i];
 s.tutorial[b.talk?'talk':'duel']=true;
 if(!a.life||!d.life||b.round===12){
  const diff=a.life-d.life;
  return settle(s,diff>50?'대승':diff>0?'승리':diff<0?'패배':'무승부',r);
 }
 b.round++;b.intent=intent(b,r);return {battle:true,hit:dealt};
}
function settle(s,result,r){
 const b=s.battle,n=b.name,real=b.type==='battle',won=['승리','대승'].includes(result),loss=result==='패배',drew=result==='무승부';
 G.npcTrain(s,n,b.talk?'int':'str',loss?24:14);s.battle=null;
 const c=G.context(s,b.talk?'설전':real?'전장 일기토':'친선 대련',n);
 c.result=result;c.rounds=b.history;if(result!=='퇴각'&&G.people[n]){G.H.rival(s,n,b.talk?1:0,won?1:loss?-1:0);if(won)G.H.deed(s,b.talk?1:0,1,c.notes)}c.safe=!real;c.notes.push(result==='퇴각'?'직접 종료':b.round+'합 · '+(b.talk?'논리':'전투 체력')+' '+b.me.life+' 대 '+b.enemy.life+(b.round===12?' · 판정':'') );
 const p=G.person(s,n),a=G.patch(s,n);
 G.bond(s,n,won?4:loss?-3:1,won?5:2,b.talk?8:16);
 if(result==='퇴각')c.fx.fame=real?-5:-1;
 else{
  const k=b.talk?'debates':'duels';
  if(won){s.count[k]++;if(real)s.count.field++;if(p.str>=90&&!b.talk)s.count.giant++;
   c.fx.fame=real?9:4;c.fx.merit=real?19:7;s.favor=clamp(s.favor+4);
   if(s.count[k]===5)G.addTrait(s,b.talk?'격문가':'전장의 직감',c.notes);
  }
  if(loss){c.fx.fame=-2;s.count.losses++}
  G.gain(s,b.talk?'int':'str',won?50+Math.floor(r()*101):drew?33:22,c);
  if(b.talk){if(b.me.last===3)G.gain(s,'pol',8,c);G.gain(s,b.me.last===3?'cha':'pol',won?45:15,c);if(p.fid&&p.fid!==s.fid)s.diplomacy[p.fid]=(s.diplomacy[p.fid]||0)+(won?1:-1)}
  if(real&&won&&!p.lord&&r()<.42){a.prisoner=true;c.notes.push(n+' 생포 · 인맥에서 석방 또는 영입')}
  if(real&&loss){
   c.fx.hp=-12-Math.floor(r()*17);
   if(r()<.34){G.capture(s,p.fid,c)}
   else if(r()<.6)G.afflict(s,'중상',c);
   else c.notes.push('동료가 퇴로를 열었다');
  }
  if(real&&won&&!a.prisoner){a.hurtUntil=s.turn+3;a.health=75}
 }
 if(won){G.teach(s,b.talk?3:0,c,r);if(real)G.loot(s,c,r,1,n)}
 if(b.cup7)G.L.nextCup(s,won,c,r);
 else if(b.from?.quest)G.questFinish(s,c,won,r);
 else if(b.from?.war)G.challengeResult(s,c,won);

 else if(b.from)G.recordChoice(s,G.byId[b.from.id]||G.current(s),b.from.index,c,won,n);
 if(!b.talk&&result!=='퇴각'&&!s.duelDue&&!p.prisoner&&!a.prisoner&&a.rival>=32)s.duelDue={n,due:s.turn+6};
 return G.complete(s,c,r);
}
function estimate(b,i,s){
 const copy=()=>({...b,me:{...b.me},enemy:{...b.enemy}});
 const mid=damage(copy(),true,i,b.intent,()=>.5);
 if(!s)return mid;
 const ability=G.skills[s.activeSkills[b.talk?3:0]];
 const special=ability?.move===i?ability.power+Math.floor(s.skills[ability.name]/2):0;
 const bonus=G.bonus(s,b.talk?'talk':'hit')+(!b.talk&&[0,3,5].includes(i)?G.gear(s,0)*3:0)+special;
 return Math.min(b.enemy.life,Math.round(mid*(1+bonus/100)));
}
Object.assign(G,{legal,intent,estimate,hint,matchup,moves,feint,openBattle,fight});
})();
(()=>{
const G=SG,settings=s=>s.controls[s.battle.talk?'talk':'duel'];
function autoChoice(s,style=settings(s).style){
 const b=s.battle,t=b.talk,a=b.me,guard=t?5:2;
 if(style==='생존'&&a.life<13&&b.type==='battle'&&b.enemy.life>35)return 6;
 const score=i=>{
  const damage=G.estimate(b,i,s),cost=G.moves(b)[i][1];
  const safe=style==='생존',off=style==='공격',threat=(t?[2,4]:[0,5]).includes(b.intent);
  if(i===guard)return (a.energy<(off?9:safe?20:15)?32:7)+(threat?7:0)+(safe&&a.life<40?9:0)-(a.last===guard?15:0);
  return damage+(off&&[t?4:5,t?2:0].includes(i)?7:0)+(safe&&[t?6:3,t?1:4].includes(i)?6:0)
   +(G.matchup(t,i,b.intent)-1)*20-cost*(off?.02:.27)-(a.last===i?6:0);
 };
 return G.moves(b).map((_,i)=>i).filter(i=>G.legal(b,a,i)).sort((i,j)=>score(j)-score(i))[0];
}
function stopReason(s){
 const b=s.battle;if(!b)return '';const p=settings(s),live=b.type==='battle';
 if(live&&p.death&&s.stats.hp<=28)return '건강 저하 · 사망 위험';
 if(live&&p.capture&&b.me.life<=38)return '패배 시 생포 위험';
 if(p.low&&b.me.life<=25)return (b.talk?'논리':'전투 체력')+' 25 이하';
 if(p.important&&b.from&&b.round===12)return '마지막 결단';
 return '';
}
const speeches=['보급로를 먼저 확보해야 하오.','그 계산은 행군 일수를 빠뜨렸소.','주군께 책임을 물어도 좋겠소?','남은 가족의 심정을 헤아려 주시오.','그대의 지도로는 여울을 건널 수 없소.','잠시 장부부터 다시 살피겠소.','군량을 나누고 서로 길을 엽시다.'];
const answers=['군량 장부를 근거로 들었다','일정을 짚어 반박했다','조정의 뜻을 내세웠다','백성의 목소리를 전했다','허점을 파고들었다','숨을 고르며 들었다','절충안을 내놓았다'];
Object.assign(G,{autoChoice,stopReason,controlsFor:settings,speeches,answers});
})();
