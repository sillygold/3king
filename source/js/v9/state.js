(()=>{
const G=SG,D=G.Prov,T=G.ticks;
D.snapshot=s=>Object.fromEntries(D.domain(s).map(n=>{const b=s.land[n];return [n,[b.money,b.rice,b.garrison,b.farm,b.shop,b.heart,s.gov91.cities[n].levied,s.gov91.cities[n].drill,s.gov91.cities[n].levels.reduce((sum,v)=>sum+v,0)]]}));
D.diff=(s,b)=>Object.keys(b.province||{}).filter(n=>D.domain(s).includes(n)).map(n=>{
 const before=b.province[n],after=D.snapshot(s)[n];
 return n+' · '+(after.map((v,i)=>v-before[i]?['재정','군량','주둔','농업','상업','민심','모집','훈련','시설 단계'][i]+(v>before[i]?' +':' ')+(v-before[i]):'').filter(Boolean).join(' · ')||'변동 없음')
});
D.tickStop=(s,quiet=false)=>{
 if(G.Crown?.is(s)&&D.danger(s,s.crown92.capital).some(a=>!a.delegate91))return '수도 방어 결정';
 if(G.Crown?.is(s)&&s.crown92.urgent&&(!quiet||!s.crown92.tale&&!s.crown92.offer&&!s.crown92.invite))return s.crown92.urgent;
 const d=s.gov91;
 if(d?.post&&d.post.level>=2){
  const city=D.domain(s).find(n=>D.danger(s,n).some(a=>!a.delegate91));
  if(city)return city+' 방어 결정';
  if(d.crisis)return d.crisis+' 재정 위기';
  if(!quiet&&d.event?.arc!=null&&D.available(s,d.event))return D.arcs[d.event.arc].title
 }
 if(quiet)return "";const l=D.offer(s);return l>=2?D.titles[l]+' 임명 제안':''
};
D.valid=s=>{
 const d=s.gov91;if(!d)return d===undefined;
 try{
  const nat=(v,m=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=m,city=n=>Object.hasOwn(G.cities,n);
  const clean=x=>x===null||typeof x==='boolean'||typeof x==='string'&&x.length<500&&!/[<>]/.test(x)||typeof x==='number'&&Number.isFinite(x)||x&&typeof x==='object'&&Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&clean(v));
  if(!clean(d)||d.schema!==1||!nat(d.seq)||!nat(d.months)||!Array.isArray(d.history)||!Array.isArray(d.reports)||d.reports.length>90||!d.cities||!d.stories||!d.seen||!d.declined)return false;
  if(!Array.isArray(d.forces)||!Array.isArray(d.transit)||d.forces.length>12||!d.staff||!nat(d.seed,4294967295))return false;
  if(d.post){
   const p=d.post,dom=D.domain(s);
   if(!p.powers||!nat(p.level,4)||p.level<1||p.fid!==s.fid||dom.length!==p.towns.length||!G.Crown?.is(s)&&dom.length> [0,1,1,4,6][p.level]||new Set(dom).size!==dom.length||dom[0]!==p.base||dom.some(n=>!d.cities[n]))return false
  }
  for(const [n,a] of Object.entries(d.cities)){
   if(!city(n)||!nat(a.policy,7)||!nat(a.keep,9999)||!nat(a.limit,9999)||a.auto.length!==8||!a.auto.every(v=>typeof v==='boolean')||a.levels.length!==15||!a.levels.every(x=>nat(x,5))||a.levels[14]&&!D.river(n)||!nat(a.last)||a.last>s.turn||!nat(a.drill,100)||a.works&&(!nat(a.works.i,14)||a.works.target!==a.levels[a.works.i]+1||!nat(a.works.left,7)))return false
  }
  const ids=new Set(),posts=new Set(),crews=new Set();
  for(const f of d.forces){
   if(!Array.isArray(f.crew)||!Array.isArray(f.units)||!nat(f.task,3)||f.trip&&!d.transit.some(t=>t.id===f.trip&&t.force===f.id)||f.column&&f.trip)return false;
   if(!d.post||!nat(f.id,d.seq)||ids.has(f.id)||!city(f.home)||!D.domain(s).includes(f.city)||f.fid!==s.fid||!nat(f.kind,5)||!f.crew.length||f.crew.length>3||f.units.length!==2)return false;
   if(f.column&&!s.realm.columns.some(a=>a.uid===f.column&&a.force91===f.id&&a.size===D.size(f)))return false;
   ids.add(f.id);
   for(const n of f.crew){if(crews.has(n)||d.staff[n]?.force!==f.id||d.staff[n].city!==f.city)return false;crews.add(n)}
   if(!f.units.every((u,i)=>u.id===f.id+'-'+i&&['size','rice','xp','hurt','merit','morale','drill'].every(k=>nat(u[k]))))return false
  }
  for(const t of d.transit){
   if(!nat(t.id,d.seq)||ids.has(t.id)||!city(t.from)||!CLink(t.from,t.to)||!['size','rice','money','eta'].every(k=>nat(t[k]))||!s.nations[t.fid])return false;
   ids.add(t.id)
  }
  for(const [n,r] of Object.entries(d.staff)){
   if(!D.domain(s).includes(r.city)||r.fid!==s.fid||!Number.isInteger(r.job)||r.job< -1||r.job>15||r.force&&!crews.has(n)||r.force&&r.job!==-1||r.trip&&!d.transit.some(a=>a.id===r.trip)||s.kin8?.ties[n]?.job)return false;
   if(n===s.kin8?.id||!Object.hasOwn(G.people,n)&&(!s.kin8||!G.Kin.profile(s,n)||G.Kin.profile(s,n).age<18))return false;
   if(r.job>=0){if(posts.has(r.city+r.job)||r.trip||r.force)return false;posts.add(r.city+r.job)}
  }
  for(const e of [d.event,d.pending])if(e&&(!d.post||!city(e.n)||!nat(e.token,d.seq)||e.fid!==s.fid||(e.arc==null?!nat(e.scene,99):!nat(e.arc,14)||e.scene!=null)))return false;
  if(d.crisis&&!D.domain(s).includes(d.crisis))return false;
  if(!d.reports.every(r=>nat(r.group,7)&&nat(r.id,d.seq)&&typeof r.msg==='string'&&typeof r.date==='string'))return false;
  return Object.entries(d.stories).every(([i,a])=>D.arcs[i]&&city(a.n)&&a.path.length<=3&&a.path.every(v=>v===0||v===1))
 }catch{return false}
};
function CLink(a,b){return G.cities[a].links.includes(b)}
})();
