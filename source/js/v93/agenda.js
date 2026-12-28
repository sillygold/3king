(()=>{
const G=SG,N=G.Crown,D=G.Prov,H=G.H,T=G.ticks;
const X=G.Final={};
X.mode=s=>s.stop55||(N.is(s)?'urgent':'key');
X.quiet=(s,p)=>X.mode(s)==='urgent'&&!p?.next93;
X.hold=s=>{
 const z=s.realm.saga54,id=s.card,e=G.catalog54[id];
 if(!z||!s.showCard||!e||e.north||G.required(s)||G.current(s).group==='역사'||!G.eligible54(s,e))return;
 const ids=z.later55??=[];
 if(!ids.includes(id)&&ids.length<100){
  ids.push(id);
  (z.hold61??={})[id]={inbox93:true,at:T(s),until:T(s)+54,actor:z.actor,city:s.city,fid:s.fid};
 }
 if(ids.includes(id)){s.card='quiet';s.showCard=false}
};
X.deadline=s=>{
 if(G.L.cupActive(s))return '대회 속행';
 const h=H.init(s),z=s.realm.saga54;
 const soon=t=>t!=null&&t>=T(s)&&t<=T(s)+1;
 if(soon(h.visitUntil)&&H.visitor(s))return h.visit+' 방문 종료 임박';
 for(const id of z?.later55||[])if(soon(z.hold61?.[id]?.until)&&G.held61(s,id))return G.catalog54[id].tag+' 기한 임박';
 for(const a of h.waiting)if(soon(a.until)&&H.pending(s,a))return '인연 선택 기한 임박';
 return ''
};
X.agenda=s=>{
 const out=[],h=H.init(s),z=s.realm.saga54,c=s.crown92,d=s.gov91;
 const add=(key,kind,title,link,rank='A',meta={})=>{
  if(!out.some(a=>a.key===key))out.push({key,kind,title,link,rank,...meta})
 };
 const urgent=G.required(s)||s.captive||s.battle||s.war||s.stats.hp<27;
 if(urgent)add('required','긴급',s.captive?'포로 상태':G.current(s).tag,'close','S');
 const q=s.realm.order;if((q?.column||q?.urgent)&&!q.delegate8)add('call'+(q.column||q.start),'긴급 군사',q.city+' · '+(q.text||G.orderName61(q)),'close','S');
 if(d?.post){
  for(const n of D.domain(s))for(const a of D.danger(s,n))if(!a.delegate91&&q?.column!==a.uid)add('attack'+a.uid,'긴급 군사',n+' 방어 결정','p9:council:'+n,'S');
  if(d.crisis)add('crisis','국가 운영',d.crisis+' 재정 위기','p9:council:'+d.crisis,'S');
  if(d.event&&D.available(s,d.event))add('region','연속 이야기',D.arcs[d.event.arc]?.title||'지방 안건','p9:council:'+(d.event.n||d.post.base))
 }
 if(D.offer(s)>=2)add('post','인사',D.titles[D.offer(s)]+' 임명 제안','p9:office');
 if(N.is(s)&&c.urgent)add('council',c.offer?'외교':c.invite?'인재 방문':c.tale?'연속 이야기':'국가 운영',c.urgent,'n92:council',c.offer||c.invite||c.tale?'A':'S');
 for(const [key,label] of H.choices(s)){
  const id=key.split(':')[1],rec=key.startsWith('held:')?z.hold61?.[id]:null;
  const group={guest:'인재 방문',house8:'가족 및 가신',story7:'연속 이야기',court:'인사',council:'국가 운영',cup7:'대회'};
  const until=rec?.until??(key==='guest'?h.visitUntil:h.waiting.find(a=>a.id===id)?.until);
  add(key,group[key]||(/도전|라이벌|맞수/.test(label)?'라이벌':'개인 인연'),label,({house8:'k8:story',story7:'v7:story',cup7:'v7:cup'})[key]||'h60:'+key,key==='cup7'||until<=T(s)+1?'S':'A',{until,actor:rec?.actor|| (key==='guest'?h.visit:''),city:rec?.city,fid:rec?.fid,at:rec?.at})
 }
 return out.sort((a,b)=>(b.rank==='S')-(a.rank==='S'))
};
X.reject=(s,id)=>{
 const z=s.realm.saga54;
 if(!G.held61(s,id)||!z.hold61?.[id]?.inbox93)return false;
 z.later55=z.later55.filter(x=>x!==id);delete z.hold61[id];(z.skip93??={})[id]=T(s)+108;
 return true
};
X.valid=s=>{
 const z=s?.realm?.saga54;
 if(z?.later55&&new Set(z.later55).size!==z.later55.length)return false;
 for(const id of z?.later55||[]){
  const a=z.hold61?.[id];
  if(a?.inbox93&&(!G.cities[a.city]||!G.factions[a.fid]||!Number.isInteger(a.until)||a.until<a.at||a.actor&&!G.people[a.actor]))return false
 }
 return (!s.crown92?.united||!!s.final93)&&(!s.final93||X.validEnd?.(s))&&(!s.front93||X.validWar?.(s))
};
X.tick=(s,c)=>{
 X.track?.(s);
 if(N.is(s)){X.warTick?.(s,c);X.reign?.(s)}
};
})();
