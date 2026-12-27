// The existing force ledger owns the headcount. Squads partition that number.
(()=>{
const G=SG,L=G.L={},T=G.ticks;
L.max=s=>G.cap(s)?[0,1,1,2,3,5,8][s.rank]:0;
L.grades=['신병','숙련병','베테랑','정예병','최정예','전설의 군단'];
L.gates=[0,50,150,300,500,800];
L.grade=u=>L.gates.filter(x=>u.xp>=x).length-1;
L.roles='선봉 중앙 좌익 우익 후위 예비대 호위 원거리지원 공성 보급'.split(' ');
L.color=['#0d7471','#ad3621','#274d94','#713d82','#815019','#425636'];
L.newUnit=(s,id,size)=>({id,size,name:id===1?'직속대':id+'영',base:s.unit.type,spec:null,role:1,flag:(id-1)%6,
 xp:0,skill:0,trust:0,wars:0,wins:0,merit:0,history:[],traits:[],marks:{},title:'',lead:'간부',since:T(s)});
L.init=s=>{
 if(s.legion)return s.legion;
 const h=s.hero60?.corps,u=L.newUnit(s,1,s.unit.size);
 if(s.unit.size){
  u.xp=s.unit.xp;u.lead='직접';
  if(h){u.wars=h.wars;u.wins=h.wins;u.trust=h.trust;u.skill=h.skill;u.history=h.honours.slice(-8).map(String)}
 }
 return s.legion={serial:1,units:s.unit.size?[u]:[],known:[],wounds:[],visits:[],log:[],preset:0,auto:{max:12},rev:0}
};
L.sum=(a,k='size')=>a.reduce((n,x)=>n+x[k],0);
L.join=(a,b)=>{
 for(const k of ['skill','trust'])a[k]=Math.floor((a[k]*a.size+b[k]*b.size)/Math.max(1,a.size+b.size));
 for(const k of ['xp','size','merit'])a[k]+=b[k];
 a.wars=Math.max(a.wars,b.wars);a.wins=Math.max(a.wins,b.wins);
 a.traits=[...new Set([...a.traits,...b.traits])].slice(0,3);
 a.history=[...a.history,...b.history,'통합 · '+b.name].slice(-8)
};
L.sync=s=>{
 const m=L.init(s),a=m.units;
 if(!a.length&&s.unit.size){const u=L.newUnit(s,++m.serial,0);u.lead='직접';a.push(u)}
 if(!a.length)return m;
 let n=s.unit.size-L.sum(a);
 if(n>0){
  const v=a.find(x=>x.id===m.refill)||a[0];
  v.skill=Math.floor(v.skill*v.size/(v.size+n));v.size+=n;
 }else for(const u of [...a].reverse()){if(n===0)break;const lost=Math.min(u.size,-n);n+=lost;u.size-=lost}
 delete m.refill;
 if(!s.war){
  while(a.length>Math.max(1,L.max(s)))L.join(a[0],a.pop());
  const chief=a.find(x=>x.size)||a[0];
  for(const u of a){
   if(u===chief)u.lead='직접';
   else if(u.lead==='직접'||!L.canLead?.(s,u.lead))u.lead='간부'
  }
 }
 return m
};
const nat=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
L.clean=(v,len=28)=>typeof v==='string'&&v.length>0&&v.length<=len&&!/[<>;&"'|:\x00-\x1f]/.test(v);
L.valid=s=>{
 const m=s.legion;
 if(!m)return true;
 const a=m.units;
 if(s.war?.legion7){
  const w=s.war;
  if(!Array.isArray(w.legion7)||!w.grid||!w.legion7.every(r=>a.some(x=>x.id===r.id)&&w.grid.units[r.slot]&&!w.grid.units[r.slot].side&&nat(r.size,10000)&&nat(r.kills)))return false;
  if(w.grid.units.some(x=>x.det7&&(!Array.isArray(x.det7.traits)||!a.some(t=>t.id===x.det7.id&&t.spec===x.det7.spec&&t.name===x.det7.name&&t.flag===x.det7.flag))))return false
 }
 return nat(m.service??0,8)&&nat(m.serial)&&nat(m.rev)&&nat(m.preset,7)&&Array.isArray(a)&&a.length<=8&&new Set(a.map(x=>x.id)).size===a.length&&
 a.every(x=>nat(x.id,m.serial)&&x.id&&L.clean(x.name,14)&&nat(x.size,10000)&&nat(x.xp)&&nat(x.wars)&&nat(x.wins,x.wars)&&nat(x.merit)&&nat(x.trust,100)&&nat(x.skill,100)&&
 (x.spec===null||nat(x.spec,23)&&m.known.includes(x.spec))&&nat(x.role,9)&&nat(x.flag,5)&&[...G.troops,...G.specials.map(t=>t[0])].includes(x.base)&&
 (['직접','간부'].includes(x.lead)||Object.hasOwn(G.people,x.lead))&&Array.isArray(x.history)&&x.history.every(h=>typeof h==='string')&&typeof x.title==='string'&&Array.isArray(x.traits)&&x.traits.length<=3&&x.traits.every(t=>nat(t,11))&&x.marks&&typeof x.marks==='object')&&
 L.sum(a)===s.unit.size&&Array.isArray(m.known)&&m.known.every(i=>nat(i,23))&&Array.isArray(m.wounds)&&m.wounds.every(w=>nat(w.n,10000)&&nat(w.due)&&G.factions[w.fid])&&
 Array.isArray(m.visits)&&Array.isArray(m.log)&&m.auto&&nat(m.auto.max,9999)&&(!m.effects||['full','lite','off'].includes(m.effects))
};
L.after=(s,c,n)=>{
 if(s.legion||s.unit.size&&!s.war){
  const m=L.sync(s);
  if(!s.war&&n){
   for(const u of m.units)if(u.size&&T(s)-u.since>=9&&T(s)-(u.bondAt??u.since)>=9&&s.unit.food>=30){
    u.bondAt=T(s);u.trust=G.clamp(u.trust+1)
   }
  }
  if(n&&!s.war&&!s.captive&&!s.end&&G.cap(s)&&s.unit.size&&s.unit.food>=20&&s.unit.morale>=20){
   // One shared service award. Splitting or merging cannot multiply the pool.
   m.service=(m.service||0)+n;
   while(m.service>=9){
    m.service-=9;
    let total=s.unit.size,pool=32;
    for(const u of m.units)if(u.size){
     const gain=Math.round(pool*u.size/total);
     L.earn(s,u,gain,'90일 주둔 근무',c);
     pool-=gain;total-=u.size
    }
   }
  }
  if(n&&!s.war&&!s.captive){
   if(!m.visits.includes(s.location))m.visits.push(s.location);
   if(G.cap(s)){
    const newly=L.types.filter(t=>!m.known.includes(t.id)&&L.open(s,t));
    if(newly.length){
     m.known.push(...newly.map(t=>t.id));
     G.H.notify(s,'병종 해금 · '+(newly.length<4?newly.map(t=>t.name).join(' · '):newly.length+'종 · 군영에서 확인'))
    }
   }
   for(const w of m.wounds)if(w.due<=T(s)&&w.n&&G.exists(s,w.fid)){
    s.nations[w.fid].total+=w.n;
    const count=w.fid===s.fid?Math.max(0,Math.min(w.n,G.cap(s)-s.unit.size)):0;
    if(count){s.unit.size+=count;m.refill=w.id;L.sync(s);const u=m.units.find(x=>x.id===w.id)||m.units[0];u.trust=G.clamp(u.trust+2)}
    c.notes.push('치료 완료 '+w.n+'명 · 직속대 복귀 '+count+'명 · 나머지 예비대');w.n=0
   }
   m.wounds=m.wounds.filter(w=>w.n&&G.exists(s,w.fid))
  }
 }
 if(n&&!s.end){
  if(c.action==='mentor'||c.action==='explore'){
   const f=L.work(s),gift=c.action==='mentor'?'mentor':'explore';
   const n=gift==='mentor'?58:45;
   if(!f[gift]&&s.stats.fame>=12&&L.give(s,L.gearList[n],c))f[gift]=true
  }
  L.queue?.(s,c)
 }
};
})();
