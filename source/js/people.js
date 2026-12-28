(()=>{
const G=SG,{people:P,factions:F,clamp,pick,year,alive,exists}=G;
const paths={
 태사자:[[190,'kong'],[194,'yao'],[196,'ce'],[200,'quan']],강유:[[227,'wei'],[228,'shu']],유비:[[184,null],[194,'liu'],[221,'shu']],관우:[[184,null],[194,'liu']],장비:[[184,null],[194,'liu'],[221,'shu']],
 여포:[[189,'dong'],[192,'lu']],조운:[[191,'zan'],[199,null],[200,'liu'],[221,'shu']],제갈량:[[207,'liu'],[221,'shu']],
 장료:[[189,'dong'],[192,'lu'],[199,'cao'],[220,'wei']],가후:[[189,'dong'],[192,'jue'],[196,'xiu'],[200,'cao'],[220,'wei']],
 사마의:[[208,'cao'],[220,'wei'],[249,'sima']],황충:[[200,'biao'],[208,'xuan'],[210,'liu']],
 주유:[[194,'ce'],[200,'quan']],서서:[[205,'liu'],[208,'cao'],[220,'wei']],장합:[[190,'hanfu'],[191,'shao'],[200,'cao'],[220,'wei']],
 마초:[[197,'teng'],[208,'ma'],[214,'liu'],[221,'shu']],유엽:[[197,null],[200,'cao'],[220,'wei']],
 조상:[[230,'wei'],[239,'caoshuang']],하후패:[[230,'wei'],[249,'shu']],맹달:[[211,'zhang'],[214,'liu'],[220,'wei']],
 이엄:[[202,'biao'],[208,'zhang'],[213,'liu'],[221,'shu']],진군:[[194,'liu'],[198,'cao'],[220,'wei']],
 주치:[[188,'jian'],[192,'ben'],[194,'ce'],[200,'quan']],신비:[[191,'shao'],[202,'tan'],[204,'cao'],[220,'wei']],
 장패:[[194,'zangba'],[199,'cao'],[220,'wei']],화타:[[180,null]],관로:[[230,null]],좌자:[[184,null]],사마휘:[[184,null]],우길:[[184,null]]
};
const rankOwners={};
for(const f of G.list){
 if(f.ruler!=='-')(rankOwners[f.ruler]??=[]).push(f.id);
 for(const [,k] of G.reigns[f.id]||[])(rankOwners[k]??=[]).push(f.id);
}
function patch(s,n){
 if(!Object.hasOwn(P,n))throw Error('인물 오류 '+n);
 return s.npcs[n]??={};
}
function successor(s,k){
 let guard=0;
 while(k&&!exists(s,k)&&F[k]?.heir&&G.time(s)>F[k].endKey&&guard++<6)k=F[k].heir;
 return exists(s,k)&&!F[k].free?k:null;
}
function house(s,n){
 const p=P[n],mod=s.npcs[n];
 if(!p||!alive(s,n))return null;
 if(mod&&Object.hasOwn(mod,'fid'))return successor(s,mod.fid);
 if(s.mode==='fiction'&&n==='유선')return 'shu';
 if(s.mode==='fiction'&&n==='손량')return 'wu';
 const throne=rankOwners[n]?.find(k=>G.ruler(s,F[k])===n);
 if(throne)return throne;
 if(s.mode==='fiction')return p.houses.find(k=>!F[k].free&&exists(s,k))||null;
 if(paths[n])return successor(s,paths[n].filter(([t])=>year(s)>=t).slice(-1)[0]?.[1]);
 for(const k of p.houses)if(!F[k].free&&exists(s,k))return k;
 return successor(s,p.faction);
}
function relationship(p){
 const b=p.bond;
 return p.oath?'의형제':p.teacher?'스승':p.pupil?'제자':b<=-60?'원수':b<-25?'적대':b<0?'경계':b>=75?'절친':b>=42?'친구':b>=12?'지인':p.rival>=40?'라이벌':'중립';
}
function person(s,name){
 const p=P[name],a=s.npcs[name]||{},fid=house(s,name);
 const lord=fid&&G.ruler(s,F[fid])===name;
 const status={...p,...a,...G.npcStats(s,name),name,fid,lord,bond:s.bonds[name]??0,trust:a.trust??0,rival:a.rival??0,
  loyalty:a.loyalty??p.loyalty,sat:a.sat??(fid?40+F[fid].stability*4:20),merit:a.merit??0,
  alive:alive(s,name),hurt:a.hurtUntil>s.turn,prisoner:!!a.prisoner,post:lord?'군주':a.post||(fid?p.post:'재야'),
  place:s.land?G.place(s,name,fid):a.prisoner?F[s.fid].region:fid?F[fid].region:F[p.faction]?.region||'중원'};
 status.relation=relationship(status);
 return status;
}
function bond(s,n,friend,trust=0,rival=0){
 if(!P[n]||!alive(s,n))return;
 const a=patch(s,n);
 if(friend>0){if(s.stats.cha>=60)friend+=1;if((s.hero60?.badge??-1)>=16)friend+=2;G.npcTrain(s,n,"cha",4);if(n==="유비")friend+=2}
 s.bonds[n]=clamp((s.bonds[n]??0)+friend,-100,100);
 a.trust=clamp((a.trust??0)+Math.round(trust*(1+G.bonus(s,'trust')/100)),-100,100);
 a.rival=clamp((a.rival||0)+rival);
}
const mentors={여포:['str'],관우:['str','cmd'],조운:['str','cmd'],장료:['cmd','str'],제갈량:['int','pol'],곽가:['int'],순욱:['pol'],주유:['int','cmd'],노숙:['pol','cha'],화타:['int','health'],방통:['int'],사마의:['int','cmd'],황충:['str'],사마휘:['int','cha'],채염:['cha'],장비:['str'],조조:['cmd','pol']};
const special={str:'무쌍의 재목',cmd:'패왕의 기질',int:'와룡의 재능',pol:'왕좌지재',cha:'천하의 인망',health:'기사회생'};
function ally(s,id){
 if(G.Crown?.is(s)&&id&&id!==s.fid)return !!s.crown92.deals[id]?.ally;
 const t=s.treaty;
 return !!(s.realm&&G.stance(s,s.fid,id)>=3)||id&&id===s.fid||!id||(s.diplomacy[id]||0)>0||!!(t?.ally&&[t.a,t.b].includes(s.fid)&&[t.a,t.b].includes(id));
}
G.fields52=(s,p)=>mentors[p.name]||G.K.filter(k=>p[k]>=55&&p[k]>s.stats[k]);
G.lesson52=(s,p,k)=>{
 if(k==='health')return 1;
 const diff=p[k]-s.stats[k],expert=p[k]>=80||mentors[p.name]&&p[k]>=70;
 if(p.teacher&&p.bond>=75&&p.trust>=40&&diff>0)return Math.min(4,3.25+(p.bond-75)/50+diff/80);
 const factor=(expert?3:2)+Math.min(.12,(p.bond-50)/250)+Math.min(.15,(diff-15)/130);
 return Math.round(Math.max(1.6,Math.min(3.25,factor))*100)/100;
};
function teacherIssue(s,p){
 if(G.busy(s,p.name))return G.busy(s,p.name);
 if(s.city&&p.place!==s.city)return '같은 도시에 있어야 합니다';
 if(!G.fields52(s,p).length)return '전수 분야 없음';
 if(!p.alive||p.hurt||p.prisoner)return '현재 수련 불가';
 if(p.teacher)return '';
 if(p.pupil)return '이미 제자로 삼은 인물';
 const need=35+(/엄|냉|신중/.test(p.personality)?10:0)-(s.talent.includes('천재')?10:0);
 if(p.bond<need||p.trust<18||s.stats.fame<10)return `친밀도 ${need} · 신뢰 18 · 명성 10 필요`;
 return !ally(s,p.fid)&&p.bond<70?'타 세력은 친밀도 70 필요':'';
}
function findActor(s,e,r,friend=false){
 const i=Math.floor(r()*G.names.length);
 for(let pass=0;pass<2;pass++)for(let j=0;j<G.names.length;j++){
  const n=G.names[(i+j)%G.names.length];
  if(!alive(s,n)||G.busy(s,n)||s.npcs[n]?.prisoner||s.npcs[n]?.hurtUntil>s.turn)continue;
  const k=house(s,n);
  if(e.befriend&&(!(s.bonds[n]>=42)||s.npcs[n]?.oath)||e.master&&!s.npcs[n]?.teacher||e.id==='sudden59'&&G.person(s,n).lord)continue;
  if(friend&&k!==s.fid||e.enemy&&(!k||ally(s,k))||e.local&&(s.city?G.place(s,n,k)!==s.city:F[k||P[n].faction]?.region!==F[s.fid].region))continue;
  if(pass===0&&(s.bonds[n]!=null||e.foil&&P[n][e.foil]<65))continue;
  if(e.foil&&P[n][e.foil]<50)continue;
  return n;
 }
}
function manage(s,p,key,c,r){
 const a=patch(s,p.name),n=p.name;
 a.loyalty=p.loyalty;a.sat=p.sat;
 switch(key){
 case 'assign':s.staff.push(n);a.fid=s.fid;a.sat+=5;s.positions[n]={id:s.fid,city:s.city,until:s.turn+6};break;
 case 'release':s.staff=s.staff.filter(x=>x!==n);break;
 case 'reward':a.loyalty+=12;a.sat+=18;bond(s,n,6,6);break;
 case 'drill':{const k=p.str>=p.int?'str':'int';G.npcTrain(s,n,k,65);a.sat-=7;break}
 case 'mission':a.merit=p.merit+15;a.sat-=9;c.fx.merit=13;c.fx.gold=8;if(r()<.15)a.hurtUntil=s.turn+3;break;
 case 'chat':bond(s,n,10,9);a.sat+=12;break;
 case 'rank':a.post=p.str>p.int?'副將 · 부장':'幕僚 · 막료';a.sat+=22;a.loyalty+=8;a.merit=p.merit-30;break;
 case 'recover':a.hurtUntil=s.turn;a.sat+=10;break;
 case 'punish':a.loyalty+=4;a.sat-=25;bond(s,n,-12,-10,12);break;
 }
 a.loyalty=clamp(a.loyalty);a.sat=clamp(a.sat);
 c.notes.push(`${n} · 충성 ${a.loyalty} · 만족 ${a.sat}`);
}
function staffTick(s,ctx,r){
 s.staff=s.staff.filter(n=>alive(s,n)&&house(s,n)===s.fid&&G.ruler(s)!==n);
 for(const n of s.staff){
  const p=person(s,n),a=patch(s,n);
  if(s.retainers.includes(n)&&p.trust>=45&&p.sat>20)a.loyalty=clamp(p.loyalty+2);
  if(p.sat<35&&r()<.3)a.loyalty=clamp(p.loyalty-10);
  if(!(s.kin8?.ties[n]?.loyal>=80)&&(p.loyalty<35||p.sat<12)&&r()<.15+p.ambition/500){
   const to=pick(G.active(s).filter(f=>f.id!==s.fid),r);
   a.fid=to?.id||null;s.retainers=s.retainers.filter(k=>k!==n);a.trust=-20;a.rival=60;s.staff=s.staff.filter(m=>m!==n);
   if(p.ambition>70){ctx.notes.push(n+'의 반란');s.stats.merit=Math.max(0,s.stats.merit-15)}
   ctx.notes.push(`${n} 배신 · ${to?.name||'재야'} 이탈`);s.count.betrayals++;
  }
 }
}
Object.assign(G,{patch,house,person,bond,mentors,mentorTrait:special,ally,teacherIssue,findActor,manage,staffTick});
})();
