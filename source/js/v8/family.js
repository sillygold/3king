(()=>{
const G=SG,K=G.Kin,T=G.ticks,C=G.clamp;
K.crests=['鶴','虎','龍','蓮','月','山'];
K.clans=['평범한 가문','지역 명문','유력 가문','명장 가문','천하 명문','전설의 가문'];
K.homes=['작은 거처','일반 저택','대형 저택','장군 저택','명문가 저택','영웅의 저택'];
K.grade=s=>s.kin8?.clan?[15,40,80,150,250].filter(x=>s.kin8.glory>=x).length:0;
K.price=s=>Math.max(1,([18,35,60,95,140][s.kin8.home]||0)-K.assist(s,9,3));
K.establish=(s,name,crest)=>{
 const k=K.init(s);
 if(!K.open(s)||k.clan||!G.L.clean(name.trim(),12)||!K.crests[crest])return false;
 k.clan={name:name.trim(),crest,year:G.year(s)};K.note(s,k.clan.name+' 창설');return true
};
K.expand=(s,level)=>{
 const k=s.kin8;if(!K.open(s)||k.home!==level||level>=5||s.stats.gold<K.price(s))return false;
 s.stats.gold-=K.price(s);K.note(s,K.homes[++k.home]+' 입주');return true
};
K.weddings=['소박한 혼례','마을 잔치','명문가 혼례','군주 축하 혼례'];
K.fees=[0,10,32,18];
K.spouse=s=>s.kin8?.pairs[s.kin8.id];
K.match=(s,n)=>{
 const k=s.kin8,p=K.profile(s,n);
 // Conservative whitelist, a fictional branch, not a claim about historical marital status.
 return K.open(s)&&G.age(s)>=18&&K.local(s,n)&&!k.pairs[n]&&!K.spouse(s)&&!k.kids[n]&&!k.elders[n]&&!k.oaths[k.id]?.includes(n)&&
 (!p.hist||['여령기','관은병','포삼랑','하후패','강유','서서'].includes(n)&&!p.fid)&&!p.lord&&p.bond>=70&&p.trust>=55&&!(k.ties[n]?.decline>T(s))
};
K.propose=(s,n)=>{
 const k=s.kin8;if(k.promise||!K.match(s,n))return false;
 const p=K.profile(s,n),t=K.tie(s,n);
 if(p.trust+(p.personality==='신중'?0:9)+Math.floor(p.bond/5)<76){t.decline=T(s)+9;return false}
 K.mark(s,n);k.promise=n;return true
};
K.wed=(s,n,i)=>{
 const k=s.kin8,cost=K.fees[i];
 if(k.promise!==n||!K.match(s,n)||!Number.isInteger(cost)||s.stats.gold<cost||i===3&&(!G.ruler(s)||s.favor<70))return false;
 s.stats.gold-=cost;s.stats.fame=C(s.stats.fame+[0,2,4,5][i]);k.promise=null;k.pairs[k.id]=n;k.pairs[n]=k.id;
 k.married=T(s);k.birth=0;k.spouseRole=0;K.bond(s,n,12,16);K.note(s,K.name(s,n)+' · '+K.weddings[i],3);return true
};
K.birth=(s,mode)=>{
 const k=s.kin8;if(!K.spouse(s)||![0,1,2].includes(mode)||!K.open(s))return false;
 k.birth=mode;if(!mode){delete k.due;delete k.baby}
 else k.due??=T(s)+(mode===1?27:36+Math.floor(K.rand(s)*55));
 return true
};
K.childIDs=s=>Object.keys(s.kin8?.kids||{}).filter(n=>s.kin8.kids[n].parents.includes(s.kin8.id));
K.young=s=>K.childIDs(s).filter(n=>K.profile(s,n).age<18);
K.welcome=(s,name)=>{
 const k=s.kin8,n=K.spouse(s),p=K.profile(s,n);
 if(!K.open(s)||!k.baby||!k.birth||!G.L.clean(name.trim(),12)||!p?.alive||p.age<18||G.age(s)<18)return false;
 const id='c'+(++k.seq),r=()=>K.rand(s);
 const parents=G.K.map(x=>(s.stats[x]+p[x])/2),gift=r()+Math.max(...parents)/270>1.1;
 const talent=G.talents[gift?9:Math.floor(r()*9)][0];
 k.kids[id]={name:name.trim(),born:T(s),year:G.year(s),parents:[k.id,n],persona:['신중','호방','침착','온화'][Math.floor(r()*4)],talent,cap:C(Math.round(Math.max(...parents)*.28+52+12*r()+(gift?14:0))),focus:6,tutor:'teacher',values:parents.map(x=>Math.floor(x/6+4+r()*8)),career:'가족'};
 K.bond(s,id,60,55);K.note(s,name.trim()+' 출생',4);delete k.baby;delete k.due;
 if(k.birth===1)k.birth=0;else if(K.childIDs(s).length<4)k.due=T(s)+80+Math.floor(r()*50);else k.birth=0;
 return id
};
K.stages=['유년기','기초 교육','재능 발견','진로 준비','성인'];
K.stage=age=>K.stages[[6,12,16,18].filter(x=>age>=x).length];
K.tutors=s=>['teacher',s.kin8.id,...(K.spouse(s)&&!s.gov91?.staff[K.spouse(s)]&&K.profile(s,K.spouse(s))?.alive?[K.spouse(s)]:[]),...K.list(s).filter(n=>K.ready(s,n)),...Object.keys(s.bonds).filter(n=>s.bonds[n]>=80&&K.local(s,n)&&G.person(s,n).trust>=60&&!G.house(s,n))];
K.educate=(s,n,amount)=>{
 const k=s.kin8,a=k.kids[n],p=K.profile(s,n);if(!a||p.age<6||p.age>=18)return;
 const ix=a.focus===6?Math.floor(K.rand(s)*5):a.focus;
 for(let i=0;i<5;i++){
  const tutor=a.tutor===k.id?s.stats:K.tutors(s).includes(a.tutor)?K.profile(s,a.tutor):null;
  const plus=(ix===i?1.6:ix===5?.55:0)+(a.talent==='시대의 천재'?.65:0)+(k.home>=2?.35:0)+(tutor?.[G.K[i]]>=80?.55:0)+(K.assist(s,10,1)||k.spouseRole===3?.4:0);
  const base=amount===1?+(ix===i||ix===5&&K.rand(s)<.25):Math.floor(amount+plus+K.rand(s));
  a.values[i]=Math.min(a.cap,Math.max(a.values[i],Math.min(24+p.age*4,a.values[i]+base)))
 }
};
K.familyTick=(s,c)=>{
 const k=s.kin8,now=T(s),n=K.spouse(s),p=K.profile(s,n);
 if(n&&p?.alive){
  if(k.birth&&now>=k.due)k.baby=true;
  if((now-k.married)%36===0){
   K.bond(s,n,4,4);
   if(!k.ties[n]?.job){
    if(k.spouseRole===1)s.stats.stress=C(s.stats.stress-Math.ceil(p.pol/10));
    if(k.spouseRole===2)k.wealth+=Math.floor(p.pol/7);
    if(k.spouseRole===4)s.stats.fame=C(s.stats.fame+Math.floor(p.cha/30))
   }
   c.notes.push('혼인 기념일 · '+p.name+'와의 신뢰 상승');if(k.clan)k.glory+=3
  }
 }
 for(const id of K.childIDs(s)){
  const a=k.kids[id];if((now-a.born)%36||now===a.born)continue;
  const age=(now-a.born)/36;
  if(age<18)K.educate(s,id,age>=12?4:3);
  if(age<=18)c.notes.push(a.name+' '+age+'세 · '+K.stage(age));
  if(age===18)K.note(s,a.name+' 성년',10)
 }
 if(k.clan&&now%36===0){
  const score=(s.forge7?.special?5:0)+(s.legion?.units.some(u=>u.xp>=500)?8:0)+s.changes.length*3;
  k.glory+=Math.max(0,score-(k.recognized||0));k.recognized=Math.max(score,k.recognized||0);
 k.glory+=Math.max(0,s.rank-2)+K.childIDs(s).filter(id=>k.kids[id].career!=='가족').length}
};
K.career=(s,n,i)=>{
 const k=s.kin8,a=k.kids[n],p=K.profile(s,n);
 if(!K.open(s)||!K.childIDs(s).includes(n)||p.age<18||a.career!=='가족'||![0,1,2,3].includes(i))return false;
 if(s.gov91?.staff[n])return false;
 if(i===1&&!K.join(s,n)||i===2&&(p.pol<60||s.favor<40||!G.ruler(s))||i===3&&p.int<65)return false;
 a.career=['가문 일원','가신','세력 문관','가문 책사'][i];if(i===2)a.fid=s.fid;
 K.note(s,p.name+' · '+a.career,8);return true
};
})();
(()=>{
const G=SG,K=G.Kin,T=G.ticks;
K.heirs=s=>!s?.kin8?.clan||s.war||s.battle||s.trip||s.captive||s.roadEvent||s.run55||G.expired(s)||s.realm.order?.column||K.list(s).some(n=>s.kin8.ties[n].job)?[]:K.childIDs(s).filter(n=>K.profile(s,n).age>=18);
K.inherit=(s,id)=>{
 if(G.Crown?.is(s)||!K.heirs(s).includes(id))return false;
 const b=JSON.parse(JSON.stringify(s)),k=b.kin8,old=k.id,a=k.kids[id],p=K.profile(b,id);
 if(b.gov91&&b.crown92?.ruler!==id)G.Prov.remove(b,"계승");
 k.elders[old]={name:b.name,age:G.age(b),alive:!b.end,date:T(b),look:b.look,...Object.fromEntries(G.K.map(x=>[x,b.stats[x]])),personality:b.talent,trait:b.traits.join(' '),legacy:{office:b.hero60.office,bonds:b.bonds,merit:b.stats.merit,badges:b.hero60.badges}};
 if(k.ties[id]?.swornIn){K.leave(b,id);k.counts.left--}
 for(const [n,t] of Object.entries(k.ties)){
  if(t.swornIn){t.loyal=Math.floor(t.loyal*.62)+10;t.unit=null;t.role=0}
  t.bond=t.swornIn?25:0;t.trust=t.swornIn?20:0
 }
 for(const v of Object.values(b.npcs)){delete v.oath;delete v.trust;delete v.rival;delete v.pupil;delete v.teacher}
 k.parentsArchive??=[];k.parentsArchive.push({id:old,children:K.childIDs(b),representative:id,date:T(b)});
 Object.assign(k,{id,born:a.born,birth:0,promise:null,baby:false,auto:{gold:0,budget:0},event:null,arcs:{},next:T(b)+9,returned:0});
 delete k.due;k.generation=(k.generation||1)+1;
 Object.assign(b,{name:p.name,look:G.look51(p.name),end:null,age:18,talent:a.talent,traits:[],conditions:{},injuries:0,habits:0,
  bonds:{},staff:[],rank:0,favor:0,since:b.turn,hero60:null,guards:0,skills:{},activeSkills:{},practice:{},offers:[],hires:[],also:[],quest:null,contract:null,stories:{},treaty:null,showCard:false,flags:{},training:{},commendation:0,earned:0,renown:0,wonWars:0});
 for(const key in b.count)b.count[key]=0;
 delete b.fractions54;
 for(const x of G.K){b.stats[x]=p[x];b.cap[x]=a.cap;b.xp[x]=0}
 Object.assign(b.stats,{hp:90,stress:0,loy:55,fame:Math.min(20,K.grade(b)*3),merit:0});
 if(b.nations[b.fid])b.nations[b.fid].cash+=b.budget;
 b.budget=0;
 b.realm.order=null;b.realm.lastIssue=T(b);b.realm.glory=0;b.realm.titles=[];
 for(const u of b.legion?.units||[]){u.size=0;u.lead='간부'}
 if(b.legion){b.legion.wounds=[];b.legion.auto={max:0}}
 Object.assign(b.unit,{size:0,deputy:null,food:0,arms:0,type:'보병',fatigue:0,drill:0,morale:65,xp:0});
 delete b.duelDue;delete b.cup7;
 G.H.init(b);b.card=G.draw(b,()=>K.rand(b));
 K.note(b,s.name+' → '+b.name+' · 가주 계승',12);
 if(!G.validate(b))return false;
 for(const key of Object.keys(s))if(!Object.hasOwn(b,key))delete s[key];
 Object.assign(s,b);return true
};
K.valid=s=>{
 const k=s.kin8;if(!k)return true;
 if(!k.ties||!k.kids||!k.pairs||!k.oaths||!k.elders||!k.arcs||!k.opened||!k.auto||!k.seen||!k.visited||k.v!==8)return false;
 const nat=(v,max=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 const known=n=>typeof n==='string'&&(n===k.id||[K.people,G.people,k.kids,k.elders].some(obj=>Object.hasOwn(obj,n)));
 if(k.v!==8||!(k.id==='h0'||Object.hasOwn(k.kids,k.id))||!nat(k.home,5)||!nat(k.glory)||!nat(k.birth,2)||!nat(k.seq)||!nat(k.auto.gold,999999)||!nat(k.auto.budget,999999)||!nat(k.frequency,2)||!nat(k.wealth)||!nat(k.serial)||!Array.isArray(k.notes)||!k.history.every(v=>typeof v==='string'))return false;
 if(k.clan&&(!G.L.clean(k.clan.name,12)||!K.crests[k.clan.crest]))return false;
 if(k.promise&&!known(k.promise)||Object.keys(k.elders).some(n=>!G.L.clean(k.elders[n].name,12))||!Object.entries(k.arcs).every(([id,a])=>K.arcs[id]&&known(a.n)&&nat(a.step,3)&&Array.isArray(a.route)&&a.route.length===a.step&&a.route.every(v=>nat(v,1))))return false;
 if(k.event&&(!known(k.event.n)||!nat(k.event.token)||!['visit','warning','episode','arc'].includes(k.event.kind)))return false;
 if(k.id!=='h0'&&k.kids[k.id].born!==k.born)return false;
 for(const [n,t] of Object.entries(k.ties)){
  if(!known(n)||!K.roles[t.role]||!nat(t.loyal,100)||!nat(t.focus,6)||!nat(t.trust,100)||!nat(t.bond,100)||t.study.length!==5||!t.study.every(x=>nat(x,100))||!nat(t.merit)||!Array.isArray(t.skills)||!t.skills.every(x=>typeof x==='string')||!t.xp.every(x=>nat(x)))return false;
  const j=t.job;
  if(t.swornIn&&k.kids[n]&&K.profile(s,n)?.age<18)return false;
  if(j&&(!t.swornIn||!K.jobs[j.i]||!G.towns.includes(j.city)||!nat(j.due)||!nat(j.chance,98)||!nat(j.x,4)||j.title!==K.jobs[j.i][0]))return false
 }
 for(const [n,v] of Object.entries(k.pairs))if(!known(n)||!known(v)||v===n||k.pairs[v]!==n)return false;
 for(const [n,a] of Object.entries(k.oaths))if(!known(n)||!Array.isArray(a)||a.length!==new Set(a).size||a.some(v=>n===v||!known(v)||!k.oaths[v]?.includes(n)))return false;
 if(k.pairs[k.id]&&(!k.ties[k.pairs[k.id]]||G.age(s)<18||k.kids[k.pairs[k.id]]||!K.profile(s,k.pairs[k.id])||K.profile(s,k.pairs[k.id]).age<18))return false;
 if(s.realm?.order?.delegate8&&!k.ties[s.realm.order.delegate8]?.job?.issuer)return false;
 for(const [id,a] of Object.entries(k.kids))if(!/^c[1-9]\d*$/.test(id)||+id.slice(1)>k.seq||!G.L.clean(a.name,12)||!nat(a.born,T(s))||!a.parents.every(known)||!nat(a.cap,100)||!G.talents.some(t=>t[0]===a.talent)||a.parents.length!==2||a.parents.includes(id)||k.pairs[a.parents[0]]!==a.parents[1]||!nat(a.focus,6)||a.values.length!==5||!a.values.every(v=>nat(v,100)))return false;
 return true
};
})();
