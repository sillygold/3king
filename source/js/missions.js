(()=>{
const G=SG,F=G.factions;
const grades=['일반','어려움','정예','영웅','전설'];
function starter(s){
 return ({army:s.origin==='서생'?1:0,tribal:4,trade:2,medic:6,strategist:3,civil:1,sage:3,farm:7,hunter:6,smith:5,ronin:2,militia:0,band:5})[G.career(s)]??5;
}
const clearance=s=>Math.min(5,1+Math.floor(Math.sqrt(Object.keys(s.done).length))+Math.floor(s.rank/2));
const prize=q=>({gold:q.level*12+6,fame:q.level*2+2,merit:q.level*7+7});
function take(s,id,r=Math.random){
 const q=G.quests[id];
 if(!q||s.quest||s.contract||s.done[id]||q.level>clearance(s)||s.battle||s.end)return false;
 const patron=(G.people[G.ruler(s)]?G.ruler(s):null)||s.favorites.find(n=>G.alive(s,n))||G.findActor(s,{},r)||'마을 어른';
 s.quest={id,city:s.city,patron,place:s.location,fid:s.fid,step:0,hits:0,due:G.ticks(s)+8+q.level*2,enemy:G.findActor(s,{enemy:true},r)||G.findActor(s,{},r)||null,route:[],attempt:s.retryQuest===id};
 return true;
}
function chances(s,p,k){
 const level=G.quests[p.id].level;
 return G.clamp(Math.round(87+G.effective(s,k)-36-(level-1)*12+p.hits*6+(p.attempt?12:0)+(s.unit.size&&k==='cmd'?6:0)),15,97);
}
function crisis(s,c,why){
 const p=s.quest;s.retryQuest=p.id;s.quest=null;
 c.notes.push(G.quests[p.id].title+' · '+why+' · 재도전 시 성공률 +12%p');
 if(p.enemy&&G.alive(s,p.enemy)){G.bond(s,p.enemy,-3,0,18);c.notes.push(p.enemy+'의 경쟁심 상승')}
}
function questFinish(s,c,won,r){
 const p=s.quest;if(!p)return;
 const last=G.quests[p.id].epilogue?4:3;
 if(won){p.hits+=2;c.notes.push('상대가 길을 열었다. 포상을 보고하자.');p.step=last}
 else if(p.hits>0){p.hits--;p.step=last;c.notes.push('손실을 감수하고 귀환한다.')}
 else crisis(s,c,'대결 실패');
}
function questAction(s,i,r=Math.random){
 const p=s.quest,q=G.quests[p.id],c=G.context(s,q.title,'');
 if(i!==9&&(p.city&&p.city!==s.city||s.trip))return {error:'임무 지역으로 이동하세요.'};
 c.kind=q.kind;
 if(i===3&&p.step===1)return G.shortcut(s,c,r);
 if(i===9){crisis(s,c,'의뢰 반납');c.choice='의뢰 반납';return G.complete(s,c,r)}
 if(!Number.isInteger(i)||i<0||i>(p.step===2?2:1))return {error:'선택을 다시 확인해 주세요.'};
 if(p.step<=1){
  const a=q.steps[p.step][i],succeed=r()*100<chances(s,p,a.key);
  c.choice=a.label;c.result=succeed?'성공':'고전';p.route.push(i);p.hits+=+succeed;
  G.gain(s,a.key,succeed?24:12,c);
  c.fx.stress=2;if(!succeed)c.fx.hp=-4;
  if(!p.step)p.success=succeed;
  if(!p.step&&G.alive(s,p.patron)){
   G.bond(s,p.patron,5,3);c.notes.push(p.patron+' 친밀도 +5');
  }
  p.step++;
  if(p.step===2){
   if(!p.hits&&q.level>1)crisis(s,c,'목표를 놓쳤다');
   else if(q.level===1)p.step=3;
  }
 }else if(p.step===2){
  if(i<2&&p.enemy&&G.alive(s,p.enemy)&&!s.npcs[p.enemy]?.prisoner){
   if(!i&&(s.conditions.중상||s.stats.hp<18))return {error:'치료 후 도전하세요.'};
   return G.openBattle(s,p.enemy,i?'debate':q.kind==='전투'||q.kind==='토벌'?'battle':'duel',{quest:true},r);
  }
  c.choice=p.route[1]?'밀약을 지키고 우회한다':'야간 철수를 엄호한다';
  if(p.route[1]){c.ticks=2;c.fx.stress=3}else c.fx.hp=-6;
  p.step=q.epilogue?4:3;
 }else if(p.step===4){
  c.choice=q.epilogue[i+1];p.final=i;
  if(i===1&&p.id===20&&G.alive(s,p.enemy)){
   const n=p.enemy;G.patch(s,n).prisoner=false;G.bond(s,n,18,9);c.notes.push(n+' 휘하 잔병 석방');
  }
  p.step=3;
 }else{
  const first=!Object.keys(s.done).length;
  c.choice=i?'동료에게 공을 돌린다':'의뢰인에게 보고한다';c.result='임무 완료';
  c.fx=prize(q);s.done[p.id]=true;s.quest=null;s.retryQuest=null;
  const extra=p.hits>=2;
  if(p.success)G.award(s,c,q.branch[2+p.route[0]]);
  if(p.final!=null)G.award(s,c,q.epilogue[3+p.final]);
  if(p.enemy&&G.alive(s,p.enemy)&&q.kind==='인재')G.bond(s,p.enemy,12,8);
  if(G.alive(s,p.patron))G.bond(s,p.patron,i?18:8,i?10:5);
  if(i)c.fx.loy=6;else c.fx.merit+=extra?10:3;
  if(!F[s.fid].free)s.favor=G.clamp(s.favor+6);
  if(first||extra||r()<.42)G.loot(s,c,r,Math.min(4,q.level-1+(extra&&r()<.24?1:0)));
  if(first||extra)G.teach(s,({전투:0,정치:3,외교:3,첩보:1,보급:2,토벌:0,인재:3,호위:2,개인:0,탐험:1})[q.kind],c,r);
  if(first)c.notes.push('어려움 임무 해금 · 장비에서 전리품을 착용하세요');
  if(q.level>=3&&extra){s.commendation=s.rank+1;G.addTrait(s,'성실',c.notes)}
  if(q.kind==='인재'&&extra){
   const n=G.names.find(n=>G.alive(s,n)&&!G.house(s,n)&&!s.npcs[n]?.prisoner);
   if(n&&!F[s.fid].free){G.enlist(s,n,c,'visit');if(s.rank>=3&&s.staff.length<s.rank-1)s.staff.push(n)}
  }
  c.notes.unshift('임무 완료 · '+q.title);
 }
 return G.complete(s,c,r);
}
Object.assign(G,{grades,starter,prize,take,chances,clearance,crisis,questAction,questFinish});
})();
