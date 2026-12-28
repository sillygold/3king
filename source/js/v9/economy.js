(()=>{
const G=SG,D=G.Prov,T=G.ticks,cap=G.clamp;
D.managed=(s,n)=>D.domain(s).includes(n)&&s.gov91.post.level>=2;
D.grade=(s,n)=>{
 const b=s.land[n],l=s.gov91?.cities[n]?.levels||[];
 const score=(b.farm+b.shop+b.order+b.heart+Math.min(100,b.pop/1200))/5+l.reduce((a,x)=>a+x,0)*.36;
 return [38,61,74,85,97].filter(x=>score>=x).length
};
D.recommend=(s,c,i)=>{
 if(!D.power(s,c)||!D.policy[i])return false;
 return D.configure(s,c,i,75,48,D.flags.map((_,x)=>D.priorities[i].includes(x)))
};
D.configure=(s,c,i,keep,limit,auto)=>{
 if(!D.power(s,c)||!Number.isInteger(i)||!D.policy[i]||![keep,limit].every(a=>Number.isSafeInteger(a)&&a>=0&&a<=9999)||!Array.isArray(auto)||auto.length!==8||auto.some(v=>typeof v!=='boolean'))return false;
 if(s.gov91.post.level===1&&![0,6].includes(i))return false;
 Object.assign(s.gov91.cities[c],{policy:i,keep,limit,auto:[...auto]});return true
};
D.cost=(s,n,i)=>D.facilities[i]?.cost*(s.gov91.cities[n].levels[i]+1);
D.build=(s,n,i,target)=>{
 if(!D.power(s,n,2)||!D.facilities[i]||!Number.isInteger(i)||i===14&&!D.river(n))return false;
 const d=s.gov91.cities[n],b=s.land[n],cost=D.cost(s,n,i);
 if(d.works||target!==d.levels[i]+1||target>5||b.money-cost<d.keep)return false;
 b.money-=cost;d.spent+=cost;d.works={i,target,left:2+target};return true
};
D.work=(s,n,i)=>{const v=D.worker(s,n,i);return v?D.score(s,v,i):0};
D.support=(s,n)=>{
 if(!D.power(s,n,2))return false;
 const a=s.gov91.cities[n],b=s.land[n],t=s.nations[s.fid];
 if(s.favor<50||a.relief>T(s)||t.cash<150||t.grain<200)return false;
 t.cash-=60;t.grain-=100;b.money+=60;b.rice+=100;a.relief=T(s)+18;D.report(s,4,n+' 지원 승인 · 국고 60냥 · 군량 100',n);return true
};
D.month=(s,n)=>{
 const d=s.gov91,m=d.cities[n],b=s.land[n],t=s.nations[s.fid];
 if(!D.managed(s,n)||m.last>=s.turn)return false;
 m.last=s.turn;m.terms++;if(d.post.base===n)d.months++;
 const l=m.levels,p=m.policy,h=i=>D.work(s,n,i),tag=D.specialty(n),grade=D.grade(s,n);
 const chief=d.post.level===2?s.stats.pol:h(15)||G.npcStats(s,b.governor)?.pol||40;
 const factor=h(14)/150+l[13]*.15+chief/150+(tag==='행정'?.5:0);
 const auto=i=>m.auto[i]&&(!G.Crown?.is(s)||s.crown92.auto[[0,0,0,2,7,3,4,5][i]]);
 const tax=Math.floor(b.money*.05),crop=Math.floor(b.rice*.06);
 const rev=Math.floor((b.shop+chief*.18)*b.order/130)+l[1]*5+l[14]*6+Math.floor((h(3)+h(11))/18)+grade+(tag==='수운'?6:tag==='성방'?4:0);
 const food=Math.floor((b.farm+chief*.2)*b.heart/85)+l[0]*6+Math.floor(h(4)/5)+(['옥토','농군'].includes(tag)?12:0);
 b.pop=Math.max(1000,b.pop+Math.round((b.heart-40)*b.pop*.00002));b.levy=Math.min(Math.floor(b.pop*.15),b.levy+Math.floor(b.pop/3000));
 const upkeep=Math.ceil(b.garrison/750),eat=Math.max(0,Math.ceil(b.garrison/420)-l[7]*2);
 const loss=Math.min(b.rice+food-crop,Math.max(0,Math.floor((b.rice-1600-l[7]*300)/100)));
 t.cash+=tax;t.grain=Math.min(30000,t.grain+crop);
 b.money+=rev-tax;b.rice+=food-crop-loss;
 const paid=Math.min(upkeep,b.money),ate=Math.min(b.rice,eat);b.money-=paid;b.rice-=ate;
 m.earned+=rev;m.crops+=food;m.spent+=tax+paid;
 let left=Math.max(0,Math.min(m.limit,b.money-m.keep)),used=0,recruit=0,bought=0;
 function pay(v){if(left<v)return false;left-=v;used+=v;m.spent+=v;b.money-=v;return true}
 const aim=[0,3,1,0,6,7,2,6][p];
 for(const i of new Set([...D.priorities[p],...m.auto.keys()])){
  if(!auto(i))continue;
  const gain=1+Math.floor(factor+h([0,1,2,5,6,4,7,10][i])/55)+(i===aim&&p?2:0);
  if(i===0||i===1||i===2||i===6){
   const key=['farm','shop','order','','','','wall'][i];
   if((b[key]<100||i===2&&b.heart<100)&&pay(i===6?8:5)){
    b[key]=cap(b[key]+gain);
    if(i===2)b.heart=cap(b.heart+gain+(p===6?2:0));
    if(i===6&&p===7)b.heart=cap(b.heart+2)
   }
  }
  if(i===3&&d.post.powers.recruit&&b.heart>=45&&b.order>=45&&b.rice>160&&b.money>m.keep+15){
   const max=Math.floor(.085*b.pop)+l[2]*500;
   const count=Math.max(0,Math.min(b.levy,Math.floor((b.rice-160)*2),max-b.garrison,Math.max(0,b.pop-1000),left*4,Math.floor((12+gain*5+(tag==='농군'?8:0))*(t.policy==='공격'?1.2:1)*(s.favor>=85?1.3:1))));
   if(count&&pay(Math.ceil(count/4))){
    recruit=count;b.rice-=Math.ceil(count/2);b.pop-=count;b.levy-=count;b.garrison+=count;t.total+=count;s.realm.stats.levied+=count;m.levied+=count
   }
  }
  if(i===4&&b.garrison&&pay(4)){
   m.drill=cap(m.drill+gain+l[3]);for(const f of d.forces.filter(a=>a.city===n&&!a.trip&&!a.column))for(const u of f.units){u.drill=cap(u.drill+gain+l[3]);u.xp+=5+l[3]}
  }
  if(i===5&&b.rice<500&&pay(7)){bought=45+gain*3;b.rice+=bought}
  if(i===7&&m.terms%3===0&&pay(4)){
   const guest=G.names.find(x=>!G.house(s,x)&&!G.busy(s,x)&&G.alive(s,x)&&G.npcAge(s,x)>=18&&G.place(s,x)===n&&!s.npcs[x]?.prisoner);
   if(guest&&gain+grade+l[12]+(tag==='인재'?3:0)>=3){m.guest=guest;D.report(s,5,n+' 객잔에서 '+guest+' 발견',n);G.bond(s,guest,1+l[12],1)}
  }
 }
 m.balance={month:s.turn,rev,food,tax,crop,paid,ate,loss,used,recruit,bought};
 const tight=b.money<=m.keep||b.rice<100||paid<upkeep||ate<eat;
 if(tight&&!m.tight)D.report(s,4,n+' 비축 부족 · 경제 중심과 군주 지원을 검토하세요',n);
 m.tight=tight;
 if(ate<eat||paid<upkeep){b.heart=cap(b.heart-4);m.short=(m.short||0)+1}else m.short=0;
 if(m.short===2&&!d.crisis){d.crisis=n;D.report(s,0,n+' 두 달 연속 유지비 부족',n,true)}
 if(m.terms%3===0)D.report(s,2,n+' 분기 · '+D.levels[D.grade(s,n)]+' · 재정 '+b.money+' · 군량 '+b.rice+' · 모병 누계 '+m.levied,n);
 if(m.terms%12===0){
  const value=tight?-1:grade+1;
  s.favor=cap(s.favor+Math.sign(value));s.stats.merit+=Math.max(0,value);
  D.report(s,3,n+' 연간 평가 · '+D.levels[D.grade(s,n)]+' · 공적 +'+Math.max(0,value),n)
 }
 return true
};
D.tick=s=>{
 const d=s.gov91,now=T(s);if(!d||d.processed===now)return;
 d.processed=now;D.reconcile(s);D.arrive(s);
 if(!d.post)return;
 for(const n of d.post.towns){
  const a=d.cities[n],b=s.land[n],w=a.works;
  if(w&&--w.left===0){
   a.levels[w.i]=w.target;a.works=null;D.report(s,2,n+' '+D.facilities[w.i].name+' '+w.target+'단계 준공',n)
  }
  if(d.post.level===1&&now%3===0){
   b.order=cap(b.order+1+Math.floor(D.work(s,n,2)/60));
   if(D.work(s,n,0)>45)b.farm=cap(b.farm+1);
   if(D.work(s,n,1)>45)b.shop=cap(b.shop+1)
  }
 }
 for(const [n,r] of Object.entries(d.staff))if(r.job>=0&&!r.trip&&!r.force){
  r.progress=(r.progress||0)+1;
  if(r.progress%3===0)D.credit(s,n,G.K.indexOf((D.jobs[r.job]?.[1]||'pol').split(' ')[0]),1+Math.floor(d.cities[r.city].levels[11]/3))
 }
 D.events(s)
};
})();
