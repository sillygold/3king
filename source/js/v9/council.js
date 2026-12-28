(()=>{
const G=SG,D=G.Prov,K=G.Kin,T=G.ticks,C=G.clamp;
D.advice=(s,n)=>{
 const b=s.land[n],d=s.gov91.cities[n],out=[];
 if(b.rice<400)out.push([3,'군량 '+b.rice+' · 모병을 멈추고 농업을 우선합니다.']);
 if(b.money<d.keep+30)out.push([2,'재정 '+b.money+'냥 · 상업 수입을 우선합니다.']);
 if(b.order<62||b.heart<58)out.push([6,'치안 '+b.order+' · 민생을 안정시킵니다.']);
 const rivals=D.neighbors(s,n);
 if(D.danger(s,n).length||rivals.length&&b.wall<70)out.push([4,'인접 전선 '+rivals.join('·')+' · 성벽 '+b.wall+'을 강화합니다.']);
 if(d.guest&&G.alive(s,d.guest)&&!G.house(s,d.guest)&&G.place(s,d.guest)===n)out.push([5,'재야 '+d.guest+' · 인재를 우대합니다.']);
 if(!out.length&&b.farm<55)out.push([3,'농업 '+b.farm+' · 논밭을 개량합니다.']);
 return out
};
D.approve=s=>{
 let changed=0;
 for(const n of D.domain(s)){const a=D.advice(s,n)[0],m=s.gov91.cities[n];if(a&&m.policy!==a[0]){
  const flags=m.auto.slice();if(a[0]===3)flags[3]=false;
  if(D.configure(s,n,a[0],m.keep,m.limit,flags))changed++
 }}
 if(changed)D.report(s,2,changed+'개 도시 일반 방침 승인');return !!changed
};
D.help=(s,n)=>{
 if(!D.power(s,n,2)||s.gov91.crisis!==n)return false;
 const a=s.gov91.cities[n];a.policy=2;a.auto[3]=false;a.auto[5]=true;s.gov91.crisis=null;
 D.report(s,4,n+' 지출 조정 · 모집 중지',n);return true
};
D.effects={farm:'농업',shop:'상업',heart:'민심',order:'치안',wall:'성벽',rice:'군량',money:'재정',pop:'인구',drill:'훈련',favor:'신임',merit:'공적',learn:'장수 공적',intel:'정찰 기간',aid:'세력 보급',vision:'독립 논의',bond:'장수 신뢰',levy:'모집 후보',honor:'명성'};
D.offerText=route=>route[0]+' · '+Object.entries(route[1]).map(([k,v])=>D.effects[k]+' '+(v>0?'+':'')+v).join(' / ');
D.activeOfficer=(s,n,kin=false)=>Object.keys(s.gov91.staff).find(x=>{
 const r=s.gov91.staff[x];return r.city===n&&!r.trip&&!r.force&&(!kin||s.kin8?.ties[x]?.swornIn||s.kin8?.kids[x])
});
D.check=(s,n,g)=>{
 if(!D.managed(s,n))return false;
 const d=s.gov91,a=s.land[n],p=D.activeOfficer(s,n),fam=D.activeOfficer(s,n,true);
 return [true,a.heart<95||a.shop<90,p,d.forces.some(f=>f.city===n&&!f.trip&&!f.column)||D.danger(s,n).length,d.post.level>=3,G.ruler(s)&&s.favor>=40,fam,a.money<200||a.wall<65||a.heart<55||a.order<60||a.rice<300][g]
};
D.arcOK=(s,n,i)=>{
 const d=s.gov91,b=s.land[n],list=Object.keys(d.staff).filter(k=>d.staff[k].city===n&&!d.staff[k].trip);
 if(!D.managed(s,n))return false;
 return !![true,b.heart<55||b.wall<55,b.heart>=75,b.wall>=70,d.cities[n].guest&&G.alive(s,d.cities[n].guest)&&G.place(s,d.cities[n].guest)===n&&!G.house(s,d.cities[n].guest),d.forces.some(a=>a.city===n&&s.kin8?.ties[a.crew[0]]?.swornIn),list.length>=2,b.rice>=450,s.favor>=80,d.post.level>=3,d.post.level>=3&&['하북','북방','요동','서량'].includes(G.cities[n].region),list.some(k=>s.kin8?.kids[k]&&K.profile(s,k).age>=18),d.forces.some(f=>f.city===n)&&D.neighbors(s,n).length,D.grade(s,n)>=4,s.kin8?.future?.plan&&d.post.level>=3&&D.activeOfficer(s,n,true)][i]
};
D.available=(s,q)=>!!q&&s.fid===q.fid&&D.managed(s,q.n)&&(q.arc!=null?D.arcOK(s,q.n,q.arc)&&!s.gov91.stories[q.arc]?.done:!s.gov91.seen[q.scene]&&D.check(s,q.n,D.scenes[q.scene].group));
D.events=s=>{
 const d=s.gov91;if(d.event&&!D.available(s,d.event))d.event=null;
 if(d.pending&&!D.available(s,d.pending))d.pending=null;
 if(d.event&&d.event.scene!=null&&T(s)>=d.next&&!d.pending){d.pending=d.event;d.event=null}
 if(d.event||T(s)<d.next||!K.open(s)||d.post.level<2)return;
 const towns=D.domain(s);d.next=T(s)+6+Math.floor(D.rand(s)*6);
 const put=(n,entry)=>{d.event={...entry,n,token:++d.seq,fid:s.fid}};
 for(const [i,a] of Object.entries(d.stories))if(!a.done&&D.arcOK(s,a.n,+i)&&a.fid===s.fid)return put(a.n,{arc:+i});
 const n=towns[Math.floor(D.rand(s)*towns.length)];
 if(D.rand(s)<.35||!Object.keys(d.stories).length){
  const arcs=D.arcs.filter((e,i)=>!d.stories[i]&&D.arcOK(s,n,i));
  if(arcs.length)return put(n,{arc:arcs[0].id})
 }
 if(d.pending)return;
 const scenes=D.scenes.filter(e=>!d.seen[e.id]&&D.check(s,n,e.group));
 if(scenes.length)put(n,{scene:scenes[Math.floor(D.rand(s)*scenes.length)].id})
};
D.choices=(s,q)=>{
 if(q.scene!=null)return D.scenes[q.scene];
 const a=D.arcs[q.arc],path=s.gov91.stories[q.arc]?.path||[];
 return !path.length?{title:a.title,body:a.start,routes:a.open}:path.length===1?{title:a.title,body:a.mid[path[0]],routes:a.turn}:{title:a.title,body:a.last[path[1]],routes:a.end}
};
D.awaiting=s=>{const d=s.gov91;return [d?.event,d?.pending].find(q=>q&&D.available(s,q))};
D.decide=(s,id,i)=>{
 const d=s.gov91,q=D.awaiting(s);if(!K.open(s)||!D.available(s,q)||q.token!==id||![0,1].includes(i))return false;
 const e=D.choices(s,q),[choice,fx]=e.routes[i],n=q.n,b=s.land[n],who=q.arc===11?Object.keys(d.staff).find(x=>d.staff[x].city===n&&s.kin8?.kids[x]):q.arc===5?d.forces.find(a=>a.city===n&&s.kin8?.ties[a.crew[0]]?.swornIn)?.crew[0]:D.activeOfficer(s,n,q.scene!=null&&D.scenes[q.scene].group===6);
 if(Object.entries(fx).some(([k,v])=>k!=="vision"&&v<0&&(b[k]??s[k]??0)<-v))return false;
 for(const [k,v] of Object.entries(fx)){
  if(['pop','money','rice','levy'].includes(k))b[k]+=v;
  else if(['heart','order','farm','shop','wall'].includes(k))b[k]=C(b[k]+v);
  else if(k==='drill')d.cities[n].drill=C(d.cities[n].drill+v);
  else if(k==='favor')s.favor=C(s.favor+v);
  else if(k==='merit')s.stats.merit+=v;
  else if(k==='honor')s.stats.fame=C(s.stats.fame+v);
  else if(k==='intel')s.realm.intel=Math.max(T(s)+v,s.realm.intel||0);
  else if(k==='aid')s.nations[s.fid].grain+=v;
  else if(k==='learn'&&who)D.credit(s,who,3,v);
  else if(k==='bond'&&who)K.bond(s,who,2,v,2);
  else if(k==='vision')d.future={willing:v>0,at:T(s),fid:s.fid,towns:[...d.post.towns]}
 }
 if(q.arc!=null){
  const a=d.stories[q.arc]??={n,fid:s.fid,path:[]};a.path.push(i);a.done=a.path.length===3;
  if(a.done&&q.arc===8){d.charter={fid:s.fid,kind:i};D.update(s)}
 }else d.seen[q.scene]=i+1;
 D.report(s,2,n+' · '+e.title+' · '+choice,n);if(q===d.pending)d.pending=null;else d.event=null;d.next=T(s)+(q.arc!=null?5:8);return true
};
})();
