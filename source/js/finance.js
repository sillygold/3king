(()=>{
const G=SG;
const salary=s=>G.factions[s.fid].free?0:([5,10,25,60,120,250,800][s.rank]||0)+(G.H.post(s)?.pay||0);
function payroll(s,c){
 if(s.paid>=s.turn)return;
 s.paid=s.turn;
 const a=s.nations[s.fid],f=G.factions[s.fid],u=s.unit;
 if(a){
  const levy=G.towns.filter(n=>s.land[n].owner===s.fid).length;
  const income=Math.round((f.finance*18+levy*7)*(s.war?.68:1));
  if(!s.realm)a.cash=Math.max(0,a.cash+income-Math.ceil(a.total/2400));
  if(!s.realm)a.grain=Math.min(12000,a.grain+f.finance*2+levy);
  const due=salary(s),pay=Math.min(due,a.cash);
  a.cash-=pay;s.stats.gold=G.clamp(s.stats.gold+pay,0,999999999);
  c.notes.push('월 봉록 '+pay+'냥'+(pay<due?' · 국고 부족':''));
  if(G.cap(s)){
   const transfer=Math.max(0,Math.min(a.cash,6+s.rank*3,30+12*s.rank-s.budget));
   a.cash-=transfer;s.budget+=transfer;
   const food=Math.min(a.grain,100-u.food,8);a.grain-=food;u.food+=food;
  }
 }
 const upkeep=Math.ceil(s.guards/4)+(s.porters||0);
 if(upkeep){
  if(s.stats.gold<upkeep){s.guards=Math.max(0,s.guards-4);s.porters=Math.max(0,(s.porters||0)-1);c.notes.push('유지비 부족 · 인원 이탈')}
  const cost=Math.min(upkeep,s.stats.gold);s.stats.gold-=cost;c.notes.push('사병·상단 유지비 −'+cost+'냥');
 }
}
function logistics(s,a,c){
 const t=s.nations[s.fid],u=s.unit;
 if(a==='훈련'&&(!u.size||u.food<3||u.fatigue>=95))return '병력·군량 3 이상과 피로 95 미만 필요';
 const bonus=Math.min(10,Math.floor(s.stats.merit/25))+s.rank*3+(s.war?5:0);
 if(a==='모집'){
  const n=Math.min(s.realm?G.reserve(s,s.fid):Infinity,G.cap(s)-u.size,Math.ceil(G.cap(s)*(.30+bonus/200)),Math.floor(t.total*.28)-u.size,Math.min(t.cash,s.limit7??Infinity)*10);
  if(n<=0)return '결원, 예비 병력 또는 세력 재정을 확인하세요.';
  if(s.limit7!=null)s.charge7=Math.ceil(n/10);t.cash-=Math.ceil(n/10);const corps=G.H.init(s).corps;corps.skill=Math.floor(corps.skill*u.size/(u.size+n));u.size+=n;c.notes.push('예비대 '+n+'명 배속');
 }else if(a==='보급'){
  const food=Math.min(t.grain,100-u.food,28+bonus,Math.min(t.cash,s.limit7??Infinity)*8);
  if(!food)return '군량이 가득 찼거나 세력 비축분이 부족합니다.';
  if(s.limit7!=null)s.charge7=Math.ceil(food/8);t.grain-=food;t.cash-=Math.ceil(food/8);u.food+=food;c.notes.push('군량 +'+food);
 }else if(a==='지원'){
  if(s.grant51===s.turn)return '이번 달 군비 지원을 받았습니다.';
  const grant=Math.min(t.cash,Math.max(0,50+15*s.rank-s.budget),8+bonus);
  if(!grant)return '지원 한도 또는 국고 부족';
  s.grant51=s.turn;t.cash-=grant;s.budget+=grant;c.notes.push('군비 +'+grant);
 }else{
  const cost={훈련:4,정비:8,휴식:0}[a];
  if(cost==null||s.budget<cost)return '배정 군비 부족 · 상관에게 지원을 요청하세요.';
  if(s.limit7!=null)s.charge7=cost;s.budget-=cost;if(cost)c.notes.push('군비 −'+cost);
 }
}
function casualties(s,id,loss){
 const t=s.nations[id];if(!t)return;
 t.total=Math.max(0,t.total-loss);
 let remain=Math.floor(t.total*.72);
 for(const n of G.towns){
  const a=s.land[n];if(a.owner!==id)continue;
  a.garrison=Math.min(a.garrison,remain);remain-=a.garrison;
 }
}
function privateArmy(s,arg,r){
 const c=G.context(s,'개인 사병',arg);
 if(arg==='hire'){
  if(s.guards>=20||s.stats.gold<18)return {error:'재산 부족 또는 사병 한도 도달'};
  c.fx.gold=-18;s.guards=Math.min(s.guards+4,20);c.choice='사병 고용';
 }else if(arg==='release'&&s.guards){
  s.guards=Math.max(0,s.guards-4);c.choice='사병 해산';
 }else if(arg==='donate'&&s.stats.gold>=10&&G.cap(s)){
  c.fx.gold=-10;s.budget+=10;c.choice='군비 기부';c.ticks=0;
 }else return {error:'지휘권과 재산을 확인하세요.'};
 c.notes.push('개인 사병 '+s.guards+'명');return G.complete(s,c,r);
}
Object.assign(G,{payroll,salary,logistics,casualties,privateArmy});
})();
