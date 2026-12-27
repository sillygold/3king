(()=>{
const G=SG;
// Only nonhistorical border actions receive a field assignment. Historical and scripted
// city sieges keep their own settlement rules.
const types=[
 ['국경 방어전',8,'우리 진영을 지키며 전력 25% 유지',6],
 ['군량 호송전',10,'수송대를 중앙 도로까지 호위',8],
 ['장수 구출전',9,'고립된 장수에 인접한 뒤 1턴 엄호',10],
 ['적진 돌파전',10,'적 후방의 깃발까지 진격',9],
 ['퇴로 확보전',8,'후위대를 남쪽 길로 빼고 아군 절반 보전',7],
 ['원군 대기전',6,'원군 합류까지 지휘대 전력 30% 사수',5],
 ['성문 공략전',14,'성벽 파괴 뒤 성문·성내 진입 또는 병력 우세로 성벽 점거',13],
 ['적장 격파전',11,'표식이 있는 적 지휘대 격파',10],
 ['보급 차단전',10,'적 군량고 점령 또는 보급대 격파',8],
 ['매복 대응전',7,'숲을 벗어나 동쪽 출구로 탈출',9],
 ['반란 진압전',12,'두 반란 부대의 병력 또는 사기 소진',10],
 ['주군 호위전',9,'군주 부대 전력 절반과 진영 사수',12]
];
const zones={하북:[0,3,7,4],북방:[0,7,3],중원:[6,7,8,10],서량:[3,1,4],형주:[0,1,5],강동:[8,1,5],익주:[9,2,10],한중:[0,5,9]};
const river=['강동','형주'],mountain=['익주','한중'];
G.ops55=types;
const risk=['보통','어려움','쉬움','어려움','보통','보통','어려움','어려움','어려움','보통','어려움','어려움'];
const merit=[7,12,6,13,8,8,16,15,12,9,14,14];
const limits=[8,10,10,12,9,5,14,13,10,8,13,10];
const brief={2:'고립 장수와 접촉 후 남쪽 금색 표식까지 엄호',5:'지원군 도착까지 지휘대 30% 유지',6:'공성대와 성벽을 깨고 성문 또는 성 안을 점거',10:'반란 지휘대 두 곳을 격파하거나 사기를 무너뜨린다'};
G.operation56=w=>{
 const i=w.op55.id,t=types[i];
 return w.rules56?{risk:risk[i],merit:merit[i],limit:limits[i],aim:brief[i]||t[2]}:{risk:'',merit:t[3],limit:t[1],aim:t[2]}
};
// A voluntary sortie never annexes a neighbouring town, nor overrides a mobilisation.
const patrols={
 liuyu:[0,5],luZ:[5,9],biao:[0,1],zhang:[9,10],teng:[3,1],sui:[1,3],
 kong:[2,0],tao:[4,1],yang:[5,4],duG:[0,9]
};
G.sortie61=s=>{
 const q=s.realm,h=G.H.init(s),now=G.ticks(s);
 if(!patrols[s.fid]||!G.exists(s,s.fid)||!s.nations[s.fid]?.total||!G.ruler(s))return;
 const front=G.empire(s,s.fid).flatMap(n=>G.cities[n].links);
 const candidates=[...new Set(front.concat(front.flatMap(n=>G.cities[n].links)))];
 const site=candidates.find(k=>{
  const f=s.land[k].owner;
  return f&&s.nations[f]?.total&&s.fid!==f&&!G.ally(s,f)&&!G.atWar(s,k)&&G.route(s,k)
 });
 if(!site)return;
 const recent=q.ops55||[],region=G.cities[site].region;
 const id=[...patrols[s.fid],0,4,5,1,9].find(i=>i!==recent[0]?.id&&!recent.some(x=>x.id===i&&now-x.at<12)&&
  (i!==2||G.leader(s,s.fid,G.home(s,s.fid))));
 if(id==null)return;
 const rule=G.operation56({op55:{id},rules56:1});
 const reason=!G.H.safe(s)?'진행 중인 상황부터 마치세요':q.order?.column||q.order?.story||q.order?.urgent?'긴급 명령 우선':
  h.sortieDue>now?(h.sortieDue-now)*10+'일 뒤 재신청':s.stats.hp<30?'건강 회복 필요':'';
 return {site,id,region,...rule,key:id+'|'+site+'|'+s.land[site].owner,reason,
  days:(5+Math.max(1,G.route(s,site).time)+Math.ceil(rule.limit/4))*10}
};
G.pickOp55=(s,w,r,requested)=>{
 const region=G.cities[w.site].region,q=s.realm,h=q.ops55||[],last=h.find(v=>v.region===region);
 const choices=types.map((_,i)=>i).filter(i=>i!==last?.id&&i!==h[0]?.id&&
 !h.some(v=>v.id===i&&G.ticks(s)-v.at<6)&&
 (i!==11||w.general&&q.chiefs[s.fid]===w.general)&&
 (i!==2||w.general)&&(i!==7||w.officer)&&(i!==6||!w.defending)&&
 (!w.defending||[0,2,4,5,7,9,11].includes(i)));
 const follow=last&&last.enemy===w.enemy?(last.won?[3,6,7,8]:[0,2,4,5]):[];
 const bag=[...choices,...[...(zones[region]||[0,10]),...follow,11].filter(i=>choices.includes(i))];
 if(!bag.length)return;
 const id=requested?.id??G.pick(bag,r);
 w.op55={id,region,label:types[id][0],occupy:id===6};
 w.terrain=id===6?'공성전':id===9?'매복전':river.includes(region)?'수전':w.defending?'수성전':'야전';
 if(['하북','서량','북방'].includes(region))w.enemyType='기병';
 if(region==='강동')w.enemyType='수군';
};
G.placeOp55=w=>{
 const g=w.grid,o=w.op55,{id,region}=o,n=g.n,m=n>>1,c=n*m+m;
 const allies=g.units.filter(u=>!u.side),enemies=g.units.filter(u=>u.side);
 const lead=allies.find(u=>u.leader&&u.leader===w.general)||allies[1]||allies[0];
 const boss=enemies.find(u=>u.leader&&u.leader===w.officer)||enemies[0];
 const cargo=allies[allies.length-1],store=enemies[enemies.length-1];
 const actor=[lead,cargo,lead,allies[0],cargo,lead,allies[0],boss,store,allies[0],boss,lead][id];
 const pos=[n*n-m-1,c-1,c,m,n*n-2,n*n-m-1,c-n,boss.pos,n-1,c+m,boss.pos,n*n-m-1][id];
 o.actor=actor.id;o.point=pos;o.second=(enemies.find(u=>u!==boss)||boss).id;o.hold=0;
 const rule=G.operation56(w);
 g.limit=rule.limit;w.objective=(rule.risk?rule.risk+' · ':'')+rule.aim;g.effect='';
 if(mountain.includes(region))for(let j=0;j<n;j++)if(j!==m)g.tiles[n*m+j]=2;
 if(river.includes(region))for(let j=0;j<n;j++)g.tiles[n*m+j]=j===m?4:3;
 const place=(u,p)=>{const other=g.units.find(v=>v.pos===p);if(other)other.pos=u.pos;u.pos=p};
 if(id===1){place(actor,c+n-2);g.tiles[o.point]=0}
 if(id===11)place(actor,n*(n-2)+m);
 if(id===2||id===4)place(actor,c-1);
 if(id===9){place(boss,c-1);place(g.units[o.second],c+1);g.tiles[c+1]=g.tiles[c-1]=1}
 if(id===8)place(actor,n-1);
 if(id===10)place(boss,c+1);
 if(id===3)place(boss,m-1);
 if(id===5)place(lead,c+n);
 if(id===7)place(boss,c-n);
 if(id===0)place(lead,c+n);
 if(w.rules56){
  if(id===2){
   o.point=c+2*n-1;place(boss,c-n-1);
  }
  if(id===6){ // Move a real engineer to the assault line.
   const ram=allies.find(u=>u.ram53);
   if(ram)place(ram,c+n+1);
  }
  if([1,4,5].includes(id))actor.form=0;
  if(id===5)place(lead,c+2*n);
  if(id===10)for(const u of [boss,g.units[o.second]]){
   u.drill=Math.min(30,u.drill);u.morale=g.detail?43:51;u.food=40;
  }
 }
 if(g.detail)g.detail.pos=g.units[0].pos;
};
const d=(g,a,b)=>Math.abs(a%g.n-b%g.n)+Math.abs(Math.floor(a/g.n)-Math.floor(b/g.n));
G.opTarget55=(w,u)=>{
 const o=w.op55,a=w.grid.units[o.actor];
 if(w.rules56){
  if(o.id===2&&u===a&&o.hold)return o.point;
  if(o.id===10&&!u.side&&(!a.morale||!a.size))return w.grid.units[o.second].pos;
  if(o.id===6&&!u.side&&w.grid.wall)return o.point;
  if(o.id===11&&u.side)return a.pos;
 }
 if(u.side)return [0,5,11].includes(o.id)?o.point:[1,2,4].includes(o.id)?a.pos:null;
 if([1,4,9].includes(o.id))return u===a?o.point:a.pos;
 if([2,7,10,11].includes(o.id))return a.pos;
 return [3,6,8].includes(o.id)?o.point:null
};
G.checkOp55=w=>{
 const g=w.grid,o=w.op55,{id,point}=o,a=g.units[o.actor],b=g.units[o.second],end=w.round>=g.limit;
 const own=g.units.filter(u=>!u.side&&u.size),there=own.some(u=>u.pos===point);
 const breach=g.units.some(u=>u.side&&u.size&&u.pos===g.tiles.length-1-(g.n>>1));
 const good=[true,o.label+' · '+G.operation56(w).aim],lost=[false,o.label+' 실패'];
 const routed=u=>!u.size||!u.morale;
 if(!own.length||breach||!a.side&&routed(a)&&![0,3,6].includes(id))return lost;
 if(id===2&&own.some(u=>u!==a&&d(g,u.pos,a.pos)===1))o.hold++;else o.hold=0;
 const evac=!w.rules56||a.pos===point;
 const over=end||!w.hostile||g.units.filter(u=>u.side).every(routed);
 const done=[over&&w.friendly>=w.first*.25,a.pos===point,o.hold>=2&&evac,there,
  a.pos===point&&w.friendly>=w.first*.5,over&&a.size>=a.max*.30,
  !g.wall&&(there||own.some(u=>u.pos<Math.floor(point/g.n)*g.n||g.tiles[u.pos]===6&&w.friendly>w.hostile||w.rules56&&d(g,u.pos,point)===1&&u.ram53&&!g.units.some(v=>v.side&&v.size&&v.pos===point))),routed(a),there||routed(a),a.pos===point,routed(a)&&routed(b),over&&a.size>=a.max*.5][id];
 if(done){if(id===2&&a.leader&&!w.rescued.includes(a.leader))w.rescued.push(a.leader);return good}
 if(w.rules56&&id===6&&g.wall===0&&own.some(u=>d(g,u.pos,point)<=1)&&w.friendly>w.hostile*.9){
  const guard=g.units.find(u=>u.side&&u.pos===point&&u.size);
  if(guard&&guard.size<guard.max*.35&&guard.morale<35)guard.morale=0;
 }
 if(end||!g.units[0].size||id===11&&a.size<a.max*.5||id===5&&a.size<a.max*.3)return lost;
};
})();
