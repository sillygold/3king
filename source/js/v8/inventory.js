// Legacy pack counts include the entire household. The active copy supplies the legacy gear view.
(()=>{
const G=SG,K=G.Kin={},L=G.L;
K.inventory=s=>{
 if(s.armory8)return s.armory8;
 const a=s.armory8={next:0,list:[],pick:{},history:[]};
 for(const [name,n] of Object.entries(s.pack)){
  if(!Object.hasOwn(G.items,name))continue;
  for(let i=0;i<n;i++)K.addItem(s,name,true);
 }
 return a
};
K.addItem=(s,name,old=false)=>{
 const a=s.armory8;if(!a||!G.items[name])return;
 const id=++a.next;
 a.list.push({id,name,level:old?s.forge7?.levels[name]||0:0,lock:old?!!s.locks[name]:!!G.items[name].custom,
  fav:old&&!!s.forge7?.fav[name],owner:null,credit:old&&G.items[name].custom?s.forge7?.fame||0:0});
 if(!a.pick[name])a.pick[name]=id;
 if(!old)K.project(s,name)
};
K.current=(s,n)=>s.armory8?.list.find(x=>x.id===s.armory8.pick[n]&&!x.owner&&x.name===n);
K.available=(s,n)=>!s.armory8||!!K.current(s,n);
K.project=(s,n)=>{
 const a=s.armory8,f=L.work(s);
 let x=K.current(s,n)||a.list.find(t=>!t.owner&&t.name===n);
 if(x)a.pick[n]=x.id;else delete a.pick[n];
 if(x?.level)f.levels[n]=x.level;else delete f.levels[n];
 f.fav[n]=!!x?.fav;s.locks[n]=!!x?.lock;
};
K.capture=(s,n)=>{
 const x=K.current(s,n);
 if(x){x.level=s.forge7?.levels[n]||0;x.fav=!!s.forge7?.fav[n];x.lock=!!s.locks[n]}
};
K.sold=(s,n)=>{
 if(!s.armory8)return;
 const a=s.armory8,x=K.current(s,n);
 a.list=a.list.filter(i=>i!==x);K.project(s,n)
};
K.worn=(s,x)=>!x.owner&&s.equip[G.items[x.name].t]===x.name&&K.current(s,x.name)===x;
K.gear=(s,op,id,key,confirm=false)=>{
 const a=K.inventory(s),x=a.list.find(t=>t.id===id);
 if(!x||!K.open(s))return false;
 const n=x.name,t=G.items[n].t;
 if(op==='give'){
  const p=s.kin8?.ties[key];
  if(!p?.swornIn||!K.ready(s,key)||K.worn(s,x)||x.owner||G.items[n].custom||a.list.some(y=>y.owner===key&&G.items[y.name].t===t))return false;
  if((x.lock||x.fav)&&!confirm)return false;
  x.owner=key;if(!x.given){p.loyal=G.clamp(p.loyal+2);x.given=true}
 }else if(op==='return'){
  if(!x.owner||x.owner!==key||!K.ready(s,key))return false;
  x.owner=null
 }else if(op==='lock'&&!G.items[n].custom)x.lock=!x.lock;
 else if(op==='fav')x.fav=!x.fav;
 else if(op==='temper'){
  if(key!==x.level||x.level>=5)return false;
  const price=L.price(s,n,x.level);
  if(s.stats.gold<price)return false;
  s.stats.gold-=price;x.level++;x.lock=true
 }else if(op==='wear'&&!x.owner){
  if(K.worn(s,x))delete s.equip[t];else{a.pick[n]=id;s.equip[t]=n}
 }else if(op==='sell'&&!x.owner&&!K.worn(s,x)&&!x.lock&&!x.fav&&!G.heirlooms[n]&&!G.items[n].custom){
  const active=K.current(s,n);
  if(!(s.equip[t]===n)){
   a.pick[n]=id;K.project(s,n);if(!G.trade(s,'sell',n))return false
  }else{
   a.list.splice(a.list.indexOf(x),1);s.pack[n]--;s.stats.gold=G.clamp(s.stats.gold+G.price(s,n,true),0,999999999);
   if(!active)throw Error('착용 기록 불일치')
  }
 }else return false;
 K.project(s,n);a.history.unshift(G.date(s)+' · #'+id+' '+n+' · '+({give:'지급',return:'회수',lock:'잠금 변경',fav:'관심 변경',wear:'착용 변경',sell:'판매',temper:'강화'}[op])+(typeof key==='string'?' · '+K.name(s,key):''));a.history.length=Math.min(a.history.length,80);
 return true
};
K.returnAll=(s,key)=>{
 const a=s.armory8;if(!a)return;
 for(const x of a.list)if(x.owner===key){x.owner=null;K.project(s,x.name);a.history.unshift(G.date(s)+' · #'+x.id+' 자동 회수')}
 a.history=a.history.slice(0,80)
};
K.checkItems=s=>{
 const a=s.armory8;if(!a)return true;
 const ids=new Set(),slots=new Set(),count={},available=new Set();
 if(!Number.isSafeInteger(a.next)||a.next<0||!Array.isArray(a.list)||!Array.isArray(a.history)||!a.history.every(x=>typeof x==='string'))return false;
 for(const x of a.list){
  const n=x.name;
  if(!Object.hasOwn(G.items,n)||!Number.isSafeInteger(x.id)||x.id<1||x.id>a.next||ids.has(x.id)||!Number.isInteger(x.level)||x.level<0||x.level>5||typeof x.lock!=='boolean'||typeof x.fav!=='boolean'||!Number.isSafeInteger(x.credit)||x.credit<0)return false;
  ids.add(x.id);count[n]=(count[n]||0)+1;
  if(x.owner!==null){
   const slot=x.owner+'/'+G.items[n].t;
   if(!s.kin8?.ties[x.owner]?.swornIn||slots.has(slot)||G.items[n].custom)return false;
   slots.add(slot)
  }else available.add(n)
 }
 for(const n of new Set([...Object.keys(count),...Object.keys(s.pack)]))if(G.items[n]&&s.pack[n]!==count[n])return false;
 for(const n of available){
  const x=K.current(s,n);if(!x||x.level!==(s.forge7?.levels[n]||0)||x.lock!==!!s.locks[n]||x.fav!==!!s.forge7?.fav[n])return false
 }
 return Object.keys(a.pick).every(n=>available.has(n))&&Object.values(s.equip).every(n=>available.has(n))
};
})();
