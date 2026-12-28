(()=>{
const G=SG,X=G.Final,N=G.Crown,D=G.Prov,T=G.ticks,C=G.cities,K=G.Kin;
const state=s=>s.front93??={orders:[],allies:[],log:[],special:{},works:false};
X.states=['대기','출정 준비','이동','정찰','공격','방어','공성','지원군 대기','보급','전략적 철수','귀환','재편성','부상병 회복'];
X.special=['농업','상업','군사','기병','수군','공성','인재','방어','수도'];
X.spec=(s,n)=>s.front93?.special[n]??(n===s.crown92.capital?8:D.river(n)?4:C[n].region==='서량'?3:C[n].terrain==='산지'?7:[0,2,1,6,7,0,5,1][s.gov91.cities[n].policy]);
X.designate=(s,n,i)=>{
 if(!N.is(s)||!D.managed(s,n)||!Number.isInteger(i)||!X.special[i]||i===8&&n!==s.crown92.capital||i===4&&!D.river(n))return false;
 state(s).special[n]=i;return true
};
X.buildAuto=s=>{if(!N.is(s))return false;const a=state(s);a.works=!a.works;return true};
const plans=[[0,7,13],[1,12,13],[2,3,6],[4,3,2],[14,7,2],[6,5,3],[11,12,13],[8,9,10],[13,8,1]];
function develop(s,a){
 const c=s.crown92,t=s.nations[N.id];
 if(!a.works||a.last===s.turn)return;
 a.last=s.turn;
 let budget=Math.floor(t.cash*c.budget[2]/100);
 for(const n of D.domain(s)){
  const d=s.gov91.cities[n],b=s.land[n];
  if(!d||d.works||!budget||!(c.posts[0]||D.governor(s,n)||n===c.capital))continue;
  const danger=D.danger(s,n).length,k=X.spec(s,n);
  const ids=[...(danger?[8]:b.rice<300?[7]:[]),...plans[k]];
  const i=ids.find((v,j)=>d.levels[v]<(j===0&&b.pop>50000?4:2)&&D.cost(s,n,v)<=budget&&b.money+budget>=D.cost(s,n,v)+d.keep);
  if(i==null)continue;
  const cost=D.cost(s,n,i),need=Math.max(0,cost+d.keep-b.money);
  if(need&&!N.balance(s,n,need))continue;
  if(D.build(s,n,i,d.levels[i]+1)){budget-=cost;N.log(s,n+' · '+D.facilities[i].name+' 착공 '+cost+'냥',4)}
  else if(need)N.balance(s,n,-need)
 }
}
X.validWar=s=>{
 const a=s.front93,d=s.gov91,nat=v=>Number.isSafeInteger(v)&&v>=0;
 return !!s.crown92&&a.orders.length<=12&&new Set(a.orders.map(o=>o.id)).size===a.orders.length&&
 a.orders.every(o=>nat(o.base)&&o.base<=5000&&nat(o.id)&&typeof o.name==='string'&&/^[가-힣一-鿿A-Za-z0-9 ]{1,14}$/.test(o.name)&&o.route.length>0&&o.route.length<=12&&o.route.every((n,i)=>C[n]&&(!i||C[o.route[i-1]].links.includes(n)))&&nat(o.index)&&o.index<=o.route.length&&['공격','균형','방어','생존'].includes(o.style))&&
 a.allies.every(v=>s.nations[v.id]&&C[v.home]&&C[v.site]&&nat(v.size)&&nat(v.food)&&nat(v.eta)&&nat(v.uid)&&v.id!==N.id&&v.size<=v.initial&&['출진','귀환'].includes(v.state))&&new Set(a.allies.map(v=>v.id)).size===a.allies.length&&
 Object.entries(a.special).every(([n,i])=>C[n]&&nat(i)&&X.special[i])&&a.log.length<=40&&a.log.every(t=>typeof t==='string'&&!/[<>]/.test(t))&&
 [...new Set(a.allies.map(v=>v.id))].every(id=>G.ledger(s,id).reserve>=0)
};
const report=(s,text)=>{const a=state(s);a.log.unshift(G.date(s)+' · '+text);if(a.log.length>40)a.log.pop();N.log(s,text,1)};
X.planFront=(s,id,name,route,style='균형',resupply=false,chief=false)=>{
 const f=s.gov91?.forces.find(x=>x.id===id);
 if(!N.is(s)||!f||f.trip||f.column||f.due||!/^[가-힣一-鿿A-Za-z0-9 ]{1,14}$/.test(name)||!name.trim()||!['공격','균형','방어','생존'].includes(style)||!route.length||route.length>12||new Set(route).size!==route.length)return false;
 if(chief&&(!s.crown92.posts[12]||!s.crown92.region?.includes(f.city)))return false;
 for(const [i,n] of route.entries()){
  const p=i?route[i-1]:f.city,b=s.land[n];
  if(!b||chief&&!s.crown92.region?.includes(p)||!C[p].links.includes(n)||!b.owner||b.owner!==N.id&&N.blocked(s,N.id,b.owner))return false
 }
 const a=state(s);if(a.orders.length>=12||a.orders.some(x=>x.id===id))return false;
 const o={id,name,route:[...route],index:0,style,resupply,chief:chief?s.crown92.posts[12]:'',phase:'출정 준비',base:D.size(f)};
 a.orders.push(o);report(s,name+' · '+f.name+' 작전 승인');return true
};
X.stopFront=(s,id)=>{
 const a=s.front93,o=a?.orders.find(x=>x.id===id);
 if(!N.is(s)||!o)return false;
 a.orders=a.orders.filter(x=>x!==o);report(s,o.name+' · 후속 명령 해제');return true
};
function advance(s,a,o){
 const f=s.gov91.forces.find(v=>v.id===o.id),n=o.route[o.index],b=s.land[n];
 const pause=msg=>{o.paused=true;o.phase=msg;report(s,o.name+' · '+msg)};
 if(!f){X.stopFront(s,o.id);return}
 if(o.paused)return;
 if(f.column){const col=s.realm.columns.find(x=>x.uid===f.column);o.phase=col?.mode==='포위'?'공성':'이동';return}
 if(f.trip){o.phase='이동';return}
 if(f.due){o.phase=X.states[f.task===1?3:f.task===2?5:7];return}
 if(o.chief&&(s.crown92.posts[12]!==o.chief||!s.crown92.region?.includes(f.city)))return pause('도독 교체');
 // Never conscript from the enemy or count wounded men twice. Refill at most once per stop.
 if(o.resupply&&o.sent&&s.land[f.city].owner===N.id&&o.refilled!==o.index&&b.owner===N.id){
  const depot=s.land[f.city],count=Math.max(0,Math.min(o.base-D.size(f)-D.wounds(f),Math.floor(o.base*.25),depot.garrison-500));
  if(count>0){
   depot.garrison-=count;
   for(const [i,u] of f.units.entries()){
    const fresh=D.split(count,i);
    if(fresh)u.drill=Math.round((u.drill*u.size+fresh*s.gov91.cities[f.city].drill)/(u.size+fresh));
    u.size+=fresh
   }
   report(s,f.city+' 주둔군 '+count+'명 전입 · '+o.name);o.refilled=o.index;o.phase='재편성';return
  }
 }
 if(f.city===n){o.index++;delete o.sent;if(o.index===o.route.length){report(s,o.name+' 목표 도착 · '+n);a.orders=a.orders.filter(x=>x!==o)}else o.phase='재편성';return}
 if(!C[f.city].links.includes(n))return pause('경로 단절');
 if(D.size(f)<Math.max(120,o.base*.36)||f.units.some(u=>u.morale<30))return pause('재편성 필요');
 if(D.wounds(f)){o.phase='부상병 회복';return}
 if(o.sent&&b.owner!==N.id)return pause('공략 실패 · 재검토');
 const cost=Math.ceil(D.size(f)/55),supply=s.land[f.city];
 if(o.resupply&&D.food(f)<cost*3){
  let add=Math.min(cost*4-D.food(f),Math.max(0,supply.rice-150));
  if(add){supply.rice-=add;f.units.forEach((u,i)=>u.rice+=D.split(add,i));o.phase='보급';return}
 }
 if(b.owner===N.id){
  if(!D.ship(s,f.city,n,0,0,0,'',f.id))return pause('수송 불가');
  o.phase='이동';return
 }
 if(!b.owner||N.blocked(s,N.id,b.owner))return pause('교전권 없음');
 if(D.food(f)<cost*2)return pause('군량 부족');
 if(!N.command(s,f.id,7,n,{style:o.style,limit:40}))return pause('다른 부대와 작전 충돌');
 o.sent=f.column;o.phase='이동'
}
// An allied column stays on its own ledger throughout travel, engagement and return.
X.aidPlan=(s,uid,id)=>{
 const c=s.crown92,a=s.realm.columns.find(x=>x.uid===uid),t=s.nations[id];
 if(!N.is(s)||!a||a.relief||a.target!==N.id&&!s.gov91.forces.some(f=>f.column===uid)||!c.deals[id]?.ally||!G.exists(s,id)||!t||s.front93?.allies.some(v=>v.id===id)||!([a.target,a.fid].includes(N.id)))return;
 const attack=a.fid===N.id,foe=attack?a.target:a.fid;
 if(!c.deals[foe]?.war||G.stance(s,id,foe)>=0||G.truce54(s,id,foe)||s.realm.columns.some(x=>x.to===G.home(s,id)&&!x.relief))return;
 const home=G.empire(s,id).filter(x=>C[x].links.includes(a.to)&&s.land[x].garrison>=1200).sort((x,y)=>s.land[y].garrison-s.land[x].garrison)[0];
 if(!home||c.deals[id].score<25||s.realm.exiles[id])return;
 const size=Math.min(2200,Math.floor(s.land[home].garrison*.23)),food=Math.ceil(size/40),eta=T(s)+(C[a.to].terrain==='산지'?3:2);
 if(t.grain<food+100||eta>a.eta+(a.mode==='진군'?3:0))return;
 return {id,uid,attack,foe,site:a.to,home,size,initial:size,food,eta,state:'출진',leader:G.leader(s,id,home)||''}
};
X.call=(s,uid,id)=>{
 const v=X.aidPlan(s,uid,id);if(!v)return false;
 s.land[v.home].garrison-=v.size;s.nations[id].grain-=v.food;state(s).allies.push(v);
 report(s,N.meta(s,id).name+' · '+v.home+' 원군 '+v.size+'명 출발');return true
};
X.coalition=(s,col,power,shield)=>{
 const group=s.front93?.allies.filter(v=>v.uid===col.uid&&v.state==='출진'&&v.eta<=T(s)&&s.crown92.deals[v.id]?.ally&&G.exists(s,v.id)&&G.stance(s,v.id,v.foe)<0)||[];
 for(const v of group){
  const amt=v.size*(.85+(v.leader?G.npcStats(s,v.leader)?.cmd||50:50)/400);
  if(v.attack)power+=amt;else shield+=amt
 }
 for(const v of group){
  const win=(power>shield||s.land[col.to].heart<11)===v.attack;
  const loss=Math.floor(v.size*(win?.08:.18));v.size-=loss;G.debit(s,v.id,loss);
  if(win&&v.leader&&G.alive(s,v.leader)){const p=G.patch(s,v.leader);p.merit=(p.merit||0)+6}
  report(s,N.meta(s,v.id).name+' '+(v.attack?'협공':'방어')+' · '+v.site+' 손실 '+loss+' · 군량 '+v.food);
  v.state='귀환';v.eta=T(s)+2
 }
 return {power,shield,aid:group.reduce((v,x)=>v+x.initial,0)}
};
X.warTick=s=>{
 const a=s.front93;if(!a||a.at===T(s))return;
 a.at=T(s);
 for(const v of [...a.allies]){
  if(v.state==='출진'&&(!s.crown92.deals[v.id]?.ally||!G.exists(s,v.id)||!s.realm.columns.some(x=>x.uid===v.uid))){
   v.eta=T(s)+2;v.state='귀환';report(s,N.meta(s,v.id).name+' 원군 철수')
  }else if(v.state==='귀환'&&v.eta<=T(s)){
   const n=s.land[v.home].owner===v.id?v.home:G.empire(s,v.id)[0];
   if(n)s.land[n].garrison+=v.size;
   report(s,N.meta(s,v.id).name+' '+(n?n+' 귀환 ':'잔여 예비군 ')+v.size+'명');
   a.allies=a.allies.filter(x=>x!==v)
  }
 }
 for(const o of [...a.orders])advance(s,a,o);
 develop(s,a)
};
})();
