(()=>{
const G=SG,N=G.Crown,D=G.Prov,K=G.Kin,X=G.Final,T=G.ticks;
X.titles=['신생 군주','지역 군주','제후','왕','패왕','황제'];
X.ends=['천하무쌍의 황제','신산귀모의 황제','전설의 군신','백성의 황제','인덕의 황제','천하의 만능 영웅','가문의 영광','충성스러운 가신단','한 왕조의 재건','새로운 시대의 창시자'];
X.paths=['천하제일 무장','전설적인 책사','백전의 명장','존경받는 문관','충성스러운 신하','천하의 인재를 모은 영웅','평화로운 은퇴','명문가의 창시자'];
X.book=s=>s.final93??={entries:[],first:{},archives:[],serial:0,capture:0,merger:0,max:0};
X.record=(s,key,msg,value=0)=>{
 const h=X.book(s);
 if(['capture','merger'].includes(key))h[key]+=value;
 h.entries.unshift({date:G.date(s),age:G.age(s),msg,key});
 if(h.entries.length>240)h.entries.pop()
};
X.track=s=>{
 if(!s.kin8&&!s.crown92&&!s.final93)return;
 const h=X.book(s),k=s.kin8;
 const flags={promotion:s.rank>0&&'첫 승진',war:s.count.field&&'첫 전장',hero:G.H.skills.some(v=>G.H.learned(s,v.id))&&'영웅 기술 습득',elite:s.legion?.units.some(u=>G.L.grade(u)>=3)&&'첫 정예 부대',item:s.armory8?.list.some(a=>G.items[a.name]?.grade>=4)&&'전설 장비 소장',bond:k&&K.list(s).length&&'첫 가신',oath:k?.oaths[k.id]?.length&&'의형제 결성',wedding:k?.pairs[k.id]&&'혼인',local:s.gov91?.post?.level===2&&'태수 부임',region:s.gov91?.post?.level===3&&'도독 부임'};
 for(const x of G.K)if(s.stats[x]===100)flags[x]=G.labels[x]+' 100';
 for(const [key,msg]of Object.entries(flags))if(msg&&h.first[key]==null){
  h.first[key]=T(s);
  if(h.fromStart)X.record(s,key,msg)
 }
};
X.progress=s=>{
 const cities=G.towns.filter(n=>s.land[n]),remaining=cities.filter(n=>s.land[n].owner!==N.id),others=G.active(s).filter(f=>f.id!==N.id);
 const neutral=remaining.filter(n=>!s.land[n].owner),own=cities.length-remaining.length;
 const why=[];
 if(!N.is(s)||!s.nations[N.id]||s.land[s.crown92.capital]?.owner!==N.id)why.push('유효한 군주와 수도');
 if(remaining.length)why.push('미확보 도시 '+remaining.length+'곳');
 if(others.length)why.push('독립 세력 '+others.length+'개');
 if(s.realm.columns.length||s.gov91?.forces.some(f=>f.column||f.due||f.trip)||s.war||s.battle||s.captive||s.trip||s.crown92?.envoy||s.front93?.allies.length||s.gov91?.transit.length||Object.keys(s.realm.exiles).some(x=>G.exists(s,x)))why.push('이동·교섭·전선 정산');
 if(s.end||G.required(s)||s.run55&&!s.run55.finished)why.push('긴급 선택과 진행 정리');
 return {total:cities.length,own,remaining,others,neutral,why}
};
X.title=s=>{
 if(!N.is(s))return G.rankName(s);
 const c=s.crown92,m=G.empire(s,N.id).length;
 return X.titles[c.united?5:c.king?m>=36?4:3:m>=5?2:m>=2?1:0]
};
X.royal=s=>{
 const a=G.empire(s,N.id),c=s.crown92;
 return [[a.length>=10,'거점 10곳'],[c.prestige>=20,'국가 위신 20'],[s.nations[N.id].total>=10000,'병력 1만'],[N.people(s).length>=2,'소속 장수 2명'],[a.filter(n=>s.land[n].order>=50&&s.land[n].heart>=50).length>=5,'안정 도시 5곳'],[!!c.petition,'공신 추대 회의']]
};
X.petition=s=>{
 if(!N.is(s)||s.crown92.petition||X.royal(s).slice(0,5).some(([ok])=>!ok))return false;
 s.crown92.petition=G.date(s);X.record(s,'petition','공신들의 추대문을 접수했다');return true
};
X.king=(s,title)=>{
 const c=s.crown92;
 if(!N.is(s)||c.king||c.united||!title||!/^[가-힣一-鿿a-zA-Z0-9]{1,8}$/.test(title)||X.royal(s).some(([ok])=>!ok))return false;
 c.king={date:G.date(s),title,capital:c.capital,court:N.people(s).slice(0,6),aim:c.aim};
 c.prestige+=10;X.record(s,'king',c.capital+'에서 '+title+' 즉위');N.log(s,title+' 즉위 · 왕업을 세우다');return true
};
X.reign=s=>{
 const h=X.book(s),c=s.crown92,count=G.empire(s,N.id).length;
 h.max=Math.max(count,h.max);
 if(c.united)return;
 if(!c.finalCouncil&&count&&G.active(s).length===2){c.finalCouncil=G.date(s);N.log(s,'마지막 군사 회의 · 최후의 한 세력과 교섭 또는 교전',1)}
};
X.border=(s,n)=>G.cities[n]?.links.find(x=>s.land[x].owner===N.id);
X.settle=(s,n)=>{
 if(!N.is(s)||!s.land[n]||!X.border(s,n)||s.land[n].owner||s.land[n].garrison||s.nations[N.id].cash<40||s.realm.columns.some(x=>x.to===n))return false;
 const b=s.land[n];s.nations[N.id].cash-=40;b.money+=40;b.owner=N.id;b.governor=null;N.sync(s);N.log(s,n+' · 자치 마을 편입과 관청 지원');s.crown92.prestige+=2;return true
};
// A landless faction retains its own reserve until it explicitly joins.
X.amnesty=(s,x)=>{
 if(!N.is(s)||x===N.id||!G.exists(s,x)||!s.nations[x]||G.empire(s,x).length||s.realm.exiles[x]||s.realm.columns.some(v=>v.fid===x||v.target===x)||s.front93?.allies.some(v=>v.id===x)||s.crown92.envoy?.id===x)return false;
 const a=s.nations[N.id],b=s.nations[x];if(a.total<2*b.total||a.cash<60||s.stats.cha+s.stats.pol+s.crown92.prestige<120)return false;
 a.cash-=60;for(const k of ['cash','total','grain']){a[k]+=b[k];b[k]=0}
 G.endHouse(s,x,N.id);G.refreshWorld(s);X.book(s).merger++;N.log(s,N.meta(s,x).name+' 잔여 세력의 귀순');X.record(s,'amnesty',N.meta(s,x).name+' 잔여 세력을 받아들였다');return true
};
X.evaluate=s=>{
 const {str,int,cmd,pol,cha}=s.stats,h=s.final93||{},c=s.crown92,k=s.kin8;
 const all=G.K.filter(x=>s.stats[x]>=90).length,kin=k?K.list(s):[],wins=s.wonWars||0;
 const life=[str>=95,int>=95,wins>=5||cmd>=95,pol>=90,s.favor>=90&&!G.factions[s.fid].free,kin.length>=3||cha>=90,true,k?.glory>=50];
 const home=G.empire(s,N.id),happy=home.filter(n=>s.land[n].heart>=75).length;
 const awards=[str>=90&&(wins||h.capture),int>=90&&c?.prestige>=20,cmd>=90&&(h.capture||c?.battles.some(x=>x.win)),pol>=85&&happy>=home.length/2,cha>=85&&h.merger,all===5,k?.pairs[k.id]&&Object.keys(k.kids).length,kin.length>=3&&kin.some(x=>k.ties[x].merit>=10),c?.method===4&&c.old==='han',c?.method!==4];
 return {life:X.paths.filter((_,i)=>life[i]),awards:X.ends.filter((_,i)=>awards[i]),happy,kin}
};
X.picture=(s,empire)=>{
 const v=X.evaluate(s),c=s.crown92,k=s.kin8,h=s.final93||{};
 const art=s.armory8?.list.filter(a=>a.owner===k?.id||s.equip&&Object.values(s.equip).includes(a.name)).map(a=>a.name)||[];
 const honors=empire?v.awards:v.life;
 const main=empire?(honors.includes(X.ends[8])?X.ends[8]:honors.includes(X.ends[5])?X.ends[5]:honors[0]||'천하의 황제'):honors[0];
 const fam=[k?.pairs[k?.id],...Object.keys(k?.kids||{})].filter(Boolean).map(id=>K.name(s,id));
 return {main,honors,date:G.date(s),age:G.age(s),person:s.name,title:empire?'황제':X.title(s),country:c?.name||'',badge:G.H.names[s.hero60?.badge]||'',kin:v.kin.map(id=>K.name(s,id)),fam,art,
  army:[...(s.gov91?.forces||[]).map(f=>f.name),...(s.legion?.units||[]).map(u=>u.name)].filter(Boolean).slice(0,4),
  merits:['무력·지력·통솔·정치·매력 '+G.K.map(x=>s.stats[x]).join(' / '),'공적 '+s.stats.merit+' · 명성 '+s.stats.fame+' · 개인 승전 '+(s.wonWars||0)+'회','가문 명성 '+(k?.glory||0)+' · 가신 '+v.kin.length+'명','도시 점령 '+(h.capture||0)+'곳 · 교섭 편입·잔여군 귀순 '+(h.merger||0)+'건 · 높은 민심 '+v.happy+'곳']}
};
X.unify=s=>{
 if(X.progress(s).why.length||s.crown92.united||!G.validate(s))return false;
 const c=s.crown92,h=X.book(s);
 const method=c.method===4?'기존 왕조 계승':h.capture&&h.merger?'혼합 통일':h.capture?'무력 통일':h.merger?'외교 통일':'영토 통합';
 c.united={...X.picture(s,true),method};c.offer=null;delete c.invite;delete c.urgent;delete c.tale;
 c.aim=5;c.policies=[4,7,9];c.auto[0]=true;
 for(const n of G.empire(s,N.id))D.recommend(s,n,s.land[n].order<60?7:6);
 X.record(s,'emperor',c.name+' · '+method+'과 황제 즉위');N.log(s,method+' · '+s.name+' 황제 즉위');K.note(s,c.name+' 천하 통일');G.refreshWorld(s);
 return true
};
X.retire=(s,i)=>{
 if(s.end||s.war||s.captive||s.battle||G.required(s)||!X.evaluate(s).life.includes(X.paths[i]))return false;
 const h=X.book(s);if(h.retired)return false;
 h.retired={...X.picture(s,false),main:X.paths[i]};X.record(s,'retire',X.paths[i]+' · 일생을 돌아보다');return true
};
X.validEnd=s=>{
 const h=s.final93,c=s.crown92;
 const clean=o=>typeof o==='string'?o.length<1024&&!/[<>]/.test(o):o&&typeof o==='object'?Object.entries(o).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&clean(v)):true;
 const picture=v=>!v||typeof v.main==='string'&&['honors','merits','fam','kin','army','art'].every(k=>Array.isArray(v[k])&&v[k].every(a=>typeof a==='string'));
 const tales=h.stories;
 if(tales&&(!tales.done||!tales.paths||!Array.isArray(tales.log)||!Number.isSafeInteger(tales.after)||!Object.entries(tales.paths).every(([k,a])=>X.arcs.some(e=>e.id===k)&&a.length<=3&&a.every(i=>i===0||i===1))))return false;
 return clean(h)&&picture(c?.united)&&picture(h.retired)&&!!h.first&&Array.isArray(h.entries)&&h.entries.length<=240&&[h.serial,h.max,h.capture,h.merger].every(v=>Number.isSafeInteger(v)&&v>=0)&&h.archives.length===h.serial&&h.serial<=12&&
 h.archives.every((v,i)=>v.id==='court93_'+i&&s.nations[v.id]&&v.faction.id===v.id)&&(!c?.united||!N.is(s)||G.towns.every(n=>s.land[n].owner===N.id))
};
})();
