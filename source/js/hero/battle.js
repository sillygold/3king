// All commands run inside tactic(). No extra time step, independent RNG or casualty counter.
(()=>{
const G=SG,H=G.H,{clamp}=G;
const dist=(g,a,b)=>Math.abs(a%g.n-b%g.n)+Math.abs(Math.floor(a/g.n)-Math.floor(b/g.n));
const friends=(g,side)=>g.units.filter(x=>x.side===side&&x.size);
const next=(g,u,to,away=false)=>{
 const p=u.pos,d=x=>dist(g,x,to)*(away?-1:1);
 return [p+g.n,p-g.n,p+1,p-1].filter(x=>x>=0&&x<g.tiles.length&&dist(g,x,p)===1&&d(x)<d(p)&&![5,6].includes(g.tiles[x])&&!g.units.some(t=>t.size&&t.pos===x)).sort((a,b)=>d(a)-d(b))[0]
};
const state=w=>w.hero60??={used:{},log:[],success:[0,0,0],merit:0,alert:0};
H.deploy=s=>{
 const w=s.war,{units}=w.grid,h=H.init(s),u=units[0],office=H.post?.(s);
 if(w.started60)return;
 w.started60=true;
 if(s.unit.size){
  u.drill=clamp(u.drill+Math.floor(h.corps.skill/10));
  u.morale=clamp(u.morale+Math.floor(h.corps.trust/12));
 }
 if(office?.id===0)for(const a of units)if(!a.side&&a.leader===w.general)a.ward60=2;
 if(office?.id===1)w.vanguard=true;
 if(office?.id===2)u.stance=1;
 if(office?.id===3)u.drill=clamp(u.drill+8);
 if(office?.id===4)for(const a of friends(w.grid,0))a.morale=clamp(a.morale+6);
 H.deployLife?.(s);
};
H.manual=i=>![5,12,28,29].includes(i);
H.options=(s,all=false)=>{
 const w=s.war,g=w?.grid;
 if(!g||s.end||s.battle||s.captive||w.stage!==4||g.control!==0)return [];
 const u=g.units[0],a=friends(g,0),b=friends(g,1),z=w.hero60,cmd=s.rank>=3&&!g.detail||s.hero60?.delegate===s.fid&&s.unit.size>0;
 if(!u.size||!b.length)return [];
 const out=[],D=x=>dist(g,u.pos,x.pos),low=x=>x.size/x.max+x.morale/200;
 b.sort((x,y)=>D(x)-D(y)||low(x)-low(y));a.sort((x,y)=>low(x)-low(y));
 for(let i=0;i<38;i++){
  const t=H.skills[i],r=z?.used[i],left=t.limit-(r?.count||0);
  if(!H.learned(s,i)||!left||r&&w.round<r.next||i>=34&&!cmd||i>=30&&(!u.size||!s.unit.size&&i!==30))continue;
  const mind=t.k===1,lead=t.k===2,team=[4,30,31,32,33,35,36].includes(i),radius=mind?4:team?cmd?3:1:[3,5,10,12,14,34,37].includes(i)?2:1;
  const targets=(team?a:b).filter(x=>D(x)<=radius&&(![4,6,11].includes(i)||x.leader&&G.alive(s,x.leader))&&(i!==4||x!==u)&&(i!==33||x!==u&&low(x)<1.17)&&(i!==36||x!==u&&x.pos>u.pos&&next(g,x,u.pos)!=null)&&(i!==35||next(g,x,g.n*g.n-1-(g.n>>1))!=null));
  for(const v of (all&&H.manual(i)?targets:targets.slice(0,1))){
  if(!v||i===7&&u.size>v.size&&u.size>u.max*.7||i===34&&!a.some(x=>x!==u&&dist(g,x.pos,v.pos)<=2))continue;
  const cover=[1,2].includes(g.tiles[u.pos])||w.weather==='안개';
  if(i===19&&!cover||i===18&&next(g,v,u.pos)==null||i===23&&next(g,v,u.pos,true)==null)continue;
  const stat=G.effective(s,t.key),opp=G.npcStats(s,v.leader)?.[t.key]||55;
  const weather=i===20?(w.weather==='폭우'?-36:w.weather==='강풍'?10:[1,8].includes(g.tiles[v.pos])?7:0):cover?6:0;
  const rate=team||i===15?100:Math.round(clamp(72+(stat-opp)*.65+H.lvl(s,i)*4+(mind?(w.new7&&G.L.art(s,"지략")?8:0)+weather+Math.min(10,w.scout*.55)+(u.morale+u.food-130)*.09-(z?.alert||0):u.morale*.09-u.fatigue*.12),22,98));
  const tag=i===4&&v.leader===G.ruler(s)?'군주 직접 호위':i===4&&low(v)<1?'고립 장수 구출':i===11?'지휘부 습격':i===3?'선봉 돌파':i===33?'위기 지원':i===1&&v.leader&&low(v)<.9?'패잔 장수 추격':'';
  out.push({i,v:v.id,rate,left,center61:all&&[30,32].includes(i),tag:s.stats.str>=80?tag:'',name:v.player?'내 부대':v.leader||v.type+' '+v.id})
  }
 }
 return out
};
const prefs={공격:[14,11,10,13,6,3,34,37,29,25,20,1,9,0],균형:[37,29,14,33,13,11,34,27,10,4,25,6,20,21,30,3,1],방어:[33,31,4,32,37,30,26,27,28,12,22,7,2,17],생존:[35,33,4,31,32,30,28,26,12,17,7,2]};
H.pick=(s,op)=>{
 const w=s.war,style=s.realm.auto.style,u=w.grid.units[0];
 if(op===11||w.round%2||style==='생존'&&u.size<u.max*.32)return;
 const choices=H.options(s),list=prefs[style]||prefs.균형;
 const score=x=>{
  const i=x.i,a=list.indexOf(i);
  if(i===6&&style==='공격'&&!w.hero60?.used[6]&&x.rate>=70)return 112;
  return x.rate*.35+(a===-1?0:40-2*a)+H.skills[i].level*.3-(i===35&&u.size>u.max*.75?45:0)
 };
 return choices.filter(x=>x.rate>=48&&(op!==0||x.i!==15||w.scout<12)&&(op!==0||x.i!==30||u.morale<93)&&!(style==='생존'&&!list.includes(x.i)&&u.size<u.max*.65)).sort((a,b)=>score(b)-score(a))[0]
};
H.perform=(s,m,c,r,hit)=>{
 const w=s.war,g=w.grid,z=state(w),{i}=m,t=H.skills[i],u=g.units[0],v=g.units[m.v],a=friends(g,0),b=friends(g,1),lv=H.lvl(s,i),enemy=v.side,old=w.damage;
 const oldMorale=v.morale,oldFood=v.food,oldFat=v.fatigue,oldPos=v.pos;
 const center=m.point??v.pos,around=b.filter(x=>dist(g,x.pos,center)<=1),near=b.filter(x=>dist(g,x.pos,u.pos)<=2),aid=a.filter(x=>dist(g,x.pos,[30,32].includes(i)&&m.center61?center:u.pos)<=(s.rank>=3&&!g.detail?2:1));
 const morale=(x,n)=>x.morale=clamp(x.morale+n),guard=(x,n=1)=>{x.ward60=w.round+n;x.guard=true},tire=(x,n)=>x.fatigue=clamp(x.fatigue+n);
 const dmg=(x,f)=>{
  if(!x.size)return;
  const cap=g.detail?Math.min(105,28+s.unit.size*1.6):Math.min(750,u.size*.55+75);
  const n=Math.min(cap,Math.max(3,Math.min(u.max,x.max)*.23+35))*(1+.065*lv)*f;
  const loss=hit(s,x,Math.max(1,Math.round(Math.min(x.max*.48,n*(u.det7?G.L.mod(s,w,u,x,i===3?2:1):1)))));w.damage+=loss;G.L.step(w,u,i===3?2:1,x,loss);
 };
 const shift=(x,to,away)=>{const p=next(g,x,to,away);if(p!=null){g.fx.push([x.pos,p,0,0]);x.pos=p}};
 const shock=(x,n=2)=>{x.confused=Math.max(n,x.confused);x.guard=false};
 const charge=()=>{shift(u,v.pos);dmg(v,1.32);morale(v,-13)};
 c.choice=t.name+(m.tag?' · '+m.tag:'')+' → '+m.name;
 z.used[i]={count:1+(z.used[i]?.count||0),next:w.round-1+t.cd};
 H.use(s,i,c);u.food=clamp(u.food-G.L.rations(s,u,3));tire(u,3);u.order=t.name;u.guard=false;
 g.fx.push([u.pos,v.pos,t.k===1?7:enemy?2:8,0]);
 const ok=r()*100<m.rate;
 if(w.new7&&!g.skip7)g.fx7={turn:w.round,i,ok,from:u.pos,to:center,points:(!ok?[v]:[24,25,26].includes(i)||m.point!=null&&[19,20].includes(i)?around:[30,32].includes(i)?aid:[v]).map(x=>x.pos)};
 if(t.k===1)z.alert=Math.min(18,z.alert+3);
 if(ok){
  switch(i){
   case 0:dmg(v,1.24);break;
   case 1:dmg(v,.81);dmg(v,.68);break;
   case 2:morale(u,22);dmg(v,1);break;
   case 3:charge();break;
   case 4:guard(v,2);tire(v,-28);if(v.size<v.max*.65)w.rescued.push(m.name);break;
   case 5:near.forEach(x=>morale(x,-16));break;
   case 6:guard(u);morale(v,-28);shock(v);dmg(v,.8);morale(u,12);z.duels=(z.duels||0)+1;break;
   case 7:dmg(v,1.45+1-u.size/u.max);guard(u);break;
   case 8:v.form=5;shock(v);dmg(v,1.18);break;
   case 9:dmg(v,v.size<=u.size?2:1.22);morale(v,-14);break;
   case 10:charge();guard(u,1);morale(u,12);w.heroics+=2;break;
   case 11:shock(v,3);dmg(v,2);morale(v,-23);guard(u);break;
   case 12:near.forEach(x=>{morale(x,-25);shock(x)});break;
   case 13:charge();dmg(v,.75);guard(u);break;
   case 14:dmg(v,2.4);near.forEach(x=>morale(x,-29));morale(u,20);break;
   case 15:w.scout=Math.min(100,w.scout+14);c.notes.push(m.name+' 군량 '+v.food+' · 사기 '+v.morale);break;
   case 16:shock(v);v.cover=false;v.exposed60=w.round+2;break;
   case 17:shock(v,3);tire(v,26);break;
   case 18:shift(v,u.pos);tire(v,14);shock(v);break;
   case 19:for(const x of m.point==null?[v]:around){dmg(x,x===v?1.55:.72);shock(x)}break;
   case 20:for(const x of m.point==null?[v]:around){dmg(x,(w.weather==='폭우'?.65:1.52)*(x===v?1:.55));morale(x,-20)}break;
   case 21:v.food=clamp(v.food-64);tire(v,15);break;
   case 22:shock(v,3);morale(v,-22);break;
   case 23:shift(v,u.pos,true);shock(v);break;
   case 24:around.forEach(x=>{shock(x);morale(x,-14)});break;
   case 25:around.forEach(x=>{dmg(x,.85);tire(x,15)});break;
   case 26:around.forEach(x=>{x.root60=w.round+1;shock(x)});break;
   case 27:shock(v,3);v.food=clamp(v.food-55);morale(v,-22);dmg(v,.8);break;
   case 28:b.forEach(x=>morale(x,-13));a.forEach(x=>tire(x,-25));break;
   case 29:b.forEach(x=>{dmg(x,.55);shock(x)});a.forEach(x=>morale(x,18));break;
   case 30:aid.forEach(x=>{morale(x,20+lv);x.drill=clamp(x.drill+3)});break;
   case 31:guard(v,2);guard(u);break;
   case 32:aid.forEach(x=>{x.confused=0;tire(x,-36);guard(x)});break;
   case 33:guard(v,2);morale(v,29);w.rescued.push(m.name);break;
   case 34:dmg(v,1.95);morale(v,-15);aid.forEach(x=>morale(x,8));break;
   case 35:shift(v,g.n*g.n-1-(g.n>>1));guard(v,2);tire(v,-22);break;
   case 36:shift(v,u.pos);morale(v,20);guard(v);break;
   case 37:aid.forEach(x=>{guard(x);x.drill=clamp(x.drill+12)});dmg(v,2);break;
  }
  z.success[t.k]++;w.heroics+=t.level>=90?3:2;
  z.merit=Math.min(22,z.merit+(t.level>=90?5:3)+(m.tag?2:0));
  if(g.detail)g.detail.wins++;
  H.deed(s,t.k,1,c.notes);
 }else{morale(u,i===6?-12:-4);tire(u,6)}
 const fmt=(n,k)=>n?' · '+k+(n>0?'+':'')+n:'';
 const result=(ok?'성공':'실패')+fmt(w.damage-old,'피해 ')+fmt(v.morale-oldMorale,'대상 사기 ')+fmt(v.food-oldFood,'군량 ')+fmt(v.fatigue-oldFat,'피로 ')+(oldPos!==v.pos?' · 재배치':'')+(ok&&v.ward60>=w.round?' · 보호':'')+(ok&&v.confused?' · 혼란':'');
 z.log.push(w.round+'턴 '+c.choice+' · '+result);c.notes.push(result)
};
H.finish=(s,w,c,won)=>{
 const h=H.init(s),a=h.corps,z=w.hero60;
 if(w.initialOwn){
  a.wars++;if(won)a.wins++;a.skill=clamp(a.skill+(won?10:5));a.trust=clamp(a.trust+(won?9:w.withdraw55?4:1));
  if(won||w.heroics>=10){a.honours.unshift(w.name+' · '+(won?'승리':'분전'));a.honours.length=Math.min(6,a.honours.length)}
  a.name=a.wins>=5?'백전대':a.skill>=30?'강철대':'첫깃발대'
 }
 if(z){c.fx.merit+=z.merit;c.fx.fame+=Math.floor(z.merit/4);c.notes.push('영웅 활약 · 공적 +'+z.merit+' · 명성 +'+Math.floor(z.merit/4))}
 if(w.heroics>=4||won){H.deed(s,2,1,c.notes);H.deed(s,w.scout>=14?1:0,1,c.notes)}
 if(!won)h.lost=true;
 if(s.hero60.delegate)delete h.delegate;
 if(w.officer&&G.alive(s,w.officer))H.rival?.(s,w.officer,2,won?1:-1);
};
})();
