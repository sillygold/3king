(()=>{
const G=SG,K=G.Kin,C=G.clamp,T=G.ticks;
const blank=()=>({bond:0,trust:0,loyal:0,role:0,focus:6,study:[0,0,0,0,0],xp:[0,0,0,0,0],merit:0,skills:[],attitude:'유보'});
K.init=s=>{
 if(s.kin8)return s.kin8;
 const k=s.kin8={v:8,id:'h0',seq:0,seed:(s.start*5009+T(s)+s.name.charCodeAt(0))>>>0,ties:{},pairs:{},oaths:{},kids:{},elders:{},home:0,wealth:0,glory:0,credit:0,history:[],notes:[],auto:{gold:0,budget:0},birth:0,frequency:1,opened:{},next:T(s)+5,arcs:{},seen:{},serial:0,counts:{jobs:0,success:0,left:0},visited:{}};
 for(const n of s.retainers||[])if(!G.factions[s.fid].free)Object.assign(K.tie(s,n),{swornIn:true,loyal:C(s.npcs[n]?.trust||50,40,100),since:T(s),legacy:true});
 for(const n in s.npcs)if(s.npcs[n]?.oath)K.link(k,n);
 return k
};
K.link=(k,n)=>{for(const [x,y] of [[k.id,n],[n,k.id]]){const a=k.oaths[x]??=[];if(!a.includes(y))a.push(y)}};
K.tie=(s,n)=>K.init(s).ties[n]??=blank();
K.migrate=s=>{K.inventory(s);if(s.retainers.length||Object.values(s.npcs).some(x=>x.oath))K.init(s)};
K.rand=s=>{const k=s.kin8;return (k.seed=(Math.imul(1664525,k.seed)+1013904223)>>>0)/4294967296};
K.open=s=>!s.end&&!s.captive&&!s.war&&!s.battle&&!s.trip&&!s.roadEvent;
K.list=s=>Object.keys(s.kin8?.ties||{}).filter(n=>s.kin8.ties[n].swornIn);
K.cap=s=>G.factions[s.fid].free&&G.age(s)>=18&&s.stats.fame>=35?2:G.Crown?.is(s)?Math.max(8,[0,1,3,5,8,12,20][Math.min(s.rank,6)]):!G.cap(s)||G.factions[s.fid].free||!s.rank?0:([0,1,3,5,8,12,20][Math.min(s.rank,6)]+(s.kin8?.home>=3?1:0)+(s.stats.fame>=85?1:0));
K.name=(s,n)=>n===s.kin8?.id?s.name:K.people[n]?.name||s.kin8?.kids[n]?.name||s.kin8?.elders[n]?.name||n;
K.note=(s,msg,points=0)=>{
 const k=K.init(s);k.history.unshift(G.date(s)+' · '+msg);k.history.length=Math.min(180,k.history.length);if(k.clan)k.glory+=points
};
K.profile=(s,n)=>{
 const k=s.kin8,t=k?.ties[n]||{},a=K.people[n],kid=k?.kids[n],old=k?.elders[n];
 if(!n||n===k?.id)return null;
 if(Object.hasOwn(G.people,n)){
  const p=G.person(s,n);
  return {...p,age:G.npcAge(s,n),cap:Math.max(...G.K.map(x=>p[x])),hist:true,alive:p.alive&&!p.prisoner&&G.year(s)>=p.first}
 }
 if(old)return {...old,age:old.age+Math.floor((T(s)-old.date)/36),place:s.gov91?.staff[n]?.city||s.city,fid:s.gov91?.staff[n]?.fid||null,cap:100,bond:90,trust:75,...Object.fromEntries(G.K.map((x,i)=>[x,C(old[x]+(t.study?.[i]||0))]))};
 if(!a&&!kid)return null;
 const age=kid?Math.floor((T(s)-kid.born)/36):G.year(s)-a.birth;
 const alive=kid?true:age>=18&&age<=94&&G.year(s)>=a.first&&!!(k?.opened[n]||k?.frequency&&k.frequency!==2&&a.city===s.city);
 const place=s.gov91?.staff[n]?.city||t.job?.city||(t.swornIn||k?.pairs[n]===k?.id||kid||t.travel>=T(s)?s.city:a.city);
 return {name:K.name(s,n),age,alive,place,fid:s.gov91?.staff[n]?.fid||kid?.fid||null,bond:t.bond||0,trust:t.trust||0,personality:(a||kid).persona,trait:a?.trait||kid?.talent,cap:(a||kid).cap,
 ...Object.fromEntries(G.K.map((x,i)=>[x,C((a||kid).values[i]+(t.study?.[i]||0))]))}
};
K.local=(s,n)=>{const p=K.profile(s,n);return !!(!s.gov91?.staff[n]&&p?.alive&&p.place===s.city&&p.age>=18&&!p.hurt&&(!p.hist||!G.busy(s,n)))};
K.ready=(s,n)=>{const t=s.kin8?.ties[n];return !!(t?.swornIn&&(!G.people[n]||(!G.house(s,n)||G.house(s,n)===s.fid)&&!G.person(s,n).lord)&&!t.away&&!t.job&&!(t.hurt>T(s))&&K.local(s,n))};
K.suspended=(s,n)=>!!(s.gov91?.staff[n]||s.kin8?.ties[n]?.job||s.kin8?.ties[n]?.hurt>T(s));
K.mark=(s,n)=>{if(K.people[n])s.kin8.opened[n]=true};
K.bond=(s,n,b,r,l=0)=>{
 const t=K.tie(s,n);K.mark(s,n);
 if(G.people[n])G.bond(s,n,b,r);else{t.bond=C(t.bond+b);t.trust=C(t.trust+r)}
 if(t.swornIn){t.loyal=C(t.loyal+l);if(!s.kin8.future)t.attitude=t.loyal>=85?'우호':t.loyal<40?'반대':'유보'}
};
K.score=(s,n)=>{
 const p=K.profile(s,n),a=K.people[n],m=s.stats,match=['cha','str','cmd','int','pol'][['인의','용기','약속','학문','공명'].indexOf(a?.value)]||'cha';
 return Math.floor(m.fame*.24+m.cha*.18+Math.max(...G.K.map(x=>m[x]))*.1+m[match]*.12+s.rank*2+Math.min(6,m.gold/25)+Math.min(7,s.wonWars+(s.hero60?.badges?.length||0))+p.bond*.5+p.trust*.35+K.grade(s)*2+(s.kin8?.ties[a?.friend]?.swornIn?8:0))
};
K.refusal=(s,n)=>{
 const p=K.profile(s,n),t=s.kin8?.ties[n];
 if(!K.open(s)||p?.hist&&s.unit.deputy===n||!K.local(s,n)||p.lord||s.kin8?.elders[n])return '현재 만날 수 없는 인물';
 if(t?.swornIn)return '이미 합류한 가신';
 if(K.list(s).length>=K.cap(s))return '지휘 직책 또는 가신 자리 필요';
 if(p.fid&&(p.fid!==s.fid||!s.staff.includes(n)||s.favor<35||p.loyalty>=80))return '재야 또는 직속 부하 · 신임 35 · 기존 충성 80 미만 필요';
 if(t?.decline>T(s))return '다음 만남을 기다리는 중';
 if(p.hist&&(p.bond<45||p.trust<30))return '서로의 친밀도 45 · 신뢰 30 필요';
 const min=p.hist?75:46+(K.people[n]?.tier||0)*5;
 if(K.score(s,n)<min)return '합류 의사 '+K.score(s,n)+' / '+min+' · 함께 교류하거나 명성을 높이세요';
 return ''
};
K.join=(s,n)=>{
 if(K.refusal(s,n))return false;
 const k=K.init(s),p=K.profile(s,n),t=K.tie(s,n);
 Object.assign(t,{swornIn:true,loyal:C(48+Math.round(p.trust*.42)),since:T(s),fid:p.fid,attitude:p.trust>=60?'우호':'유보',focus:G.K.findIndex(x=>p[x]===Math.max(...G.K.map(y=>p[y])))});
 if(p.hist&&!s.retainers.includes(n))s.retainers.push(n);
 K.bond(s,n,6,6);K.note(s,p.name+' 가신 합류',4);k.first??=T(s);return true
};
K.leave=(s,n)=>{
 const k=s.kin8,t=k.ties[n];if(!t?.swornIn)return false;
 K.returnAll(s,n);t.swornIn=false;if(s.realm.order?.delegate8===n)delete s.realm.order.delegate8;t.job=null;t.unit=null;t.decline=T(s)+36;delete k.auto[n];k.counts.left++;
 s.retainers=s.retainers.filter(x=>x!==n);K.note(s,K.name(s,n)+'와 주종 관계 종료');return true
};
K.oathOK=(s,n)=>{
 const k=s.kin8,p=K.profile(s,n);
 return G.age(s)>=18&&K.local(s,n)&&!k?.kids[n]&&!k?.elders[n]&&k?.promise!==n&&!k?.pairs[n]&&!s.npcs[n]?.oath&&!(k?.oaths[k.id]||[]).includes(n)&&(k?.oaths[k.id]?.length||s.count.oaths)<5&&p.bond>=75&&p.trust>=45&&(!p.rival||p.rival<50)&&(p.str<90||s.stats.fame>=60||s.count.giant>0)
};
K.swear=(s,n)=>{
 if(!K.oathOK(s,n))return false;
 const k=K.init(s);K.link(k,n);K.mark(s,n);if(G.people[n])G.patch(s,n).oath=true;
 s.count.oaths++;K.note(s,K.name(s,n)+'와 의형제 결의',5);return true
};
K.train=(s,n,i,points)=>{
 const t=K.tie(s,n),p=K.profile(s,n),x=G.K[i],v=p[x];if(v>=100)return;
 if(p.hist)G.npcTrain(s,n,x,points);
 else{
  t.xp[i]+=Math.round(points*(v>=p.cap?.42:1)*(p.age<30?1.3:1)*(v>=80?1.2:1));
  const cost=v>=95?410:v>=90?310:v>=80?205:v>=70?135:85;
  if(t.xp[i]>=cost){t.study[i]++;t.xp[i]-=cost}
 }
 if(K.profile(s,n)[x]>v){
  if(v===79||v===89)t.skills.push(G.labels[x]+(v===79?' 숙련':' 달인'));
  return p.name+' '+G.labels[x]+' +1'
 }
};
K.effective=(s,n,i)=>{
 const p=K.profile(s,n),x=G.K[i];
 return p[x]+Math.round((s.armory8?.list||[]).filter(a=>a.owner===n).reduce((v,a)=>{
  const g=G.items[a.name];return v+(g.key===x?g.value:g.sub===x?g.extra:0)*[1,1.05,1.1,1.16,1.23,1.3][a.level]
 },0))
};
})();
(()=>{
const G=SG,K=G.Kin,T=G.ticks;
K.interact=(s,n,op,i=0)=>{
 if(!K.open(s)||G.required(s))return false;
 const k=K.init(s),p=K.profile(s,n),t=K.tie(s,n);
 const names={study:'합동 수련',meet:'함께 길을 걷다',aid:'고민을 듣고 돕다',guide:'직접 지도',swear:'생사의 결의',gift:'공로 포상',promise:'혼인 약속',heal:'부상 치료'};
 if(!names[op]||(!K.local(s,n)&&op!=='heal')||t.job||s.kin8.elders[n]||!G.K[i])return false;
 if(op==='guide'&&(s.stats[G.K[i]]<85||!t.swornIn))return false;
 if(op==='swear'&&!K.swear(s,n)||op==='promise'&&!K.propose(s,n))return false;
 if(op==='heal'&&(!(t.hurt>T(s))||!K.local(s,n))||['heal','gift'].includes(op)&&(!t.swornIn||s.stats.gold<4))return false;
 if(op==='study'&&p.bond<40)return false;
 const c=G.context(s,p.name,names[op]);c.ticks=1;
 if(op==='gift'||op==='heal'){s.stats.gold-=4;t.hurt=0;K.bond(s,n,6,5,op==='heal'?15:9)}
 if(op==='meet'||op==='aid'){
  K.bond(s,n,(op==='meet'?21:15)+K.assist(s,8,4),op==='meet'?11:21,4);
  c.notes.push((K.people[n]?.story||p.trait)+' · 서로의 뜻을 들었다.');G.gain(s,'cha',12,c)
 }
 if(['study','guide'].includes(op)){
  const oath=k.oaths[k.id]?.includes(n);
  K.train(s,n,i,op==='guide'?s.stats[G.K[i]]>=95?160:95:oath?70:36);K.bond(s,n,14,14,4);
  G.gain(s,G.K[i],oath?52:24,c)
 }
 if(op==='swear')c.notes.push('서로를 지키기로 했다. 각자의 관직과 병력은 그대로다.');
 if(op==='promise')c.notes.push('두 사람 모두 혼인에 뜻을 모았다. 가족 탭에서 혼례를 준비할 수 있다.');
 return c
};
K.lesson=(s,i)=>{
 const a=K.list(s).filter(n=>K.ready(s,n));if(!K.open(s)||G.required(s)||!a.length||!G.K[i]||s.stats[G.K[i]]<85)return false;
 const c=G.context(s,'가신 합동 지도',G.labels[G.K[i]]);c.ticks=1;
 for(const n of a){K.train(s,n,i,s.stats[G.K[i]]>=95?100:60);K.bond(s,n,2,3,2);c.notes.push(K.name(s,n)+' 수료')}
 return c
};
})();
