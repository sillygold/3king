(()=>{
const G=SG,K=['str','int','cmd','pol','cha'];
const talents=[
 ['평범한 재능',400,1],['성장 속도가 느림',100,.79],['대기만성',120,.9],['무술 재능',80,1.32,'str'],['학문 재능',80,1.32,'int'],['통솔 재능',60,1.32,'cmd'],['정치 재능',50,1.32,'pol'],['교섭 재능',50,1.32,'cha'],['다재다능',40,1.18],['시대의 천재',19,1.47],['백년에 한 번 나올 천재',1,1.86]
];
const traits={};
const effect={...G.labels,all:'모든 분야',guard:'피해 경감',hit:'공격 피해',roll:'행동 판정',trust:'신뢰 획득',hire:'등용 확률',learn:'사사 경험',health:'최대 건강',heal:'회복량',talk:'설전 위력',work:'생업 수입',rest:'휴식 효과'};
const catalog=`
용맹 hit 9
냉철 talk 9
성실 all 7
의리 trust 24
강인한_체질 health 8
뛰어난_기억력 int 14
협상가 hire 5
전장의_직감 guard 12
학문_애호 learn 18
명장_기질 cmd 17
인재를_알아보는_눈 hire 6
위기_대처 roll 4
지도력 cmd 12
불굴의_의지 guard 10
늦게_핀_꽃 all 13
장사_수완 work 22
장인의_손 pol 14
숙면 rest 25
창술가 str 15
명필 cha 15
통역의_귀 cha 14
의술 heal 30
군량_관리 work 14
활쏘기 str 13
치밀한_기록 pol 12
전술가 int 16
화합 trust 20
성벽의_방패 guard 15
격문가 talk 12
자립심 work 18
-겁이_많음 hit -9
-성급함 roll -3
-허약 health -10
-탐욕 trust -16
-오만 hire -6
-질투 cha -12
-고집 learn -18
-우유부단 cmd -13
-충동적 guard -9
-게으름 all -8
-의심이_많음 trust -19
-명예욕 pol -10
-과도한_야심 hire -4
-불면 rest -22
-병약 heal -15
*무쌍의_재목 str 40
*와룡의_재능 int 40
*패왕의_기질 cmd 36
*천하의_인망 hire 12
*백전불굴 guard 24
*기사회생 heal 45
*왕좌지재 pol 38
*타고난_군략가 roll 8
*세_치_혀 talk 25
*천하의_스승 learn 40`;
for(const line of catalog.trim().split('\n')){
 const [n,k,v]=line.split(' '),name=n.replace(/^[-*]/,'').replaceAll('_',' ');
 traits[name]={name,k,v:+v,rare:n[0]==='*',bad:n[0]==='-',info:effect[k]+(+v>0?' +':' ')+v+(['health'].includes(k)?'':k==='roll'||k==='hire'?'%p':'%')};
}
const ordinary=Object.keys(traits).filter(n=>!traits[n].rare);
function talent(r=Math.random){let v=r()*1000;return talents.find(t=>(v-=t[1])<0)[0]}
function bonus(s,k){let v=0;for(const n of s.traits){const t=traits[n];if(t.k===k)v+=t.v}return v}
function addTrait(s,name,notes){
 if(!traits[name]||s.traits.includes(name))return;
 s.traits.push(name);
 notes.push((traits[name].rare?'희귀 특성 · ':'특성 · ')+name);
}
// Only the player's tariff changes in hero mode. Older saves without a pace used fast.
G.defaultPace='hero';
G.paces={hero:'영웅 성장',fast:'초고속 성장',real:'현실 성장',normal:'일반 성장 (구버전)'};
G.growthBands=[
 // from, hero, fast (V1.0), legacy normal & real
 [0,15,15,20], [30,20,20,30], [40,30,30,50], [50,54,45,80],
 [60,195,65,130], [70,350,90,300], [80,470,130,650], [85,570,180,650],
 [90,710,300,1300], [95,1400,500,2500], [98,2450,800,2500], [100,0,0,0]
];
const costs=Array.from({length:101},(_,l)=>G.growthBands.findLast(row=>row[0]<=l));
const quick54=s=>!!s&&(!s.pace||s.pace==='fast'||s.pace==='hero');
function need(l,s){
 // No state means an old (<0.5.4) meter, used by the historical save converter.
 return costs[l][s?.pace==='hero'?1:quick54(s)?2:3]
}
// Keep the original fraction while switching pace without earning anything.
G.switch54=(s,pace,legacy=false)=>{
 if(!Object.hasOwn(G.paces,pace))return;
 const to={pace};
 for(const k of K){
  const v=s.stats[k],cost=need(v,legacy?null:s),next=need(v,to);
  if(!cost||cost===next)continue;
  const ratio=s.fractions54?.[k],prev=s.xp[k];
  if(!Number.isInteger(prev)||prev<0||prev>=cost)throw Error('성장 경험치 오류');
  const exact=ratio&&ratio[0]===v&&ratio[3]===prev&&
   Math.min(cost-1,Math.round(ratio[1]*cost/ratio[2]))===prev;
  const [a,b]=exact?ratio.slice(1,3):[prev,cost];
  const x=Math.min(next-1,Math.round(a*next/b));
  if(a)(s.fractions54??={})[k]=[v,a,b,x];
  else if(s.fractions54)delete s.fractions54[k];
  s.xp[k]=x;
 }
 if(!legacy)s.pace=pace;
};
G.quick54=quick54;
function ageRate(s,k){
 if(quick54(s)){
  const a=G.age(s);
  return a<30?1.1:a<50?1:a<60?.95:k==='str'?.8:.9
 }
 const a=G.age(s),base=a<20?2.5:a<25?2:a<30?1.5:a<40?1:a<50?.85:a<60?.65:.45;
 return ['int','pol','cmd'].includes(k)&&a>=40?(1+base)/2:base;
}
function aptitude(s,k){
 const t=talents.find(a=>a[0]===s.talent);
 return s.talent==='대기만성'&&G.age(s)>=32?1.52:t[3]&&t[3]!==k?1:t[2];
}
function seedStats(s,r){
 const t=talents.find(a=>a[0]===s.talent),f=G.factions[s.fid],org=G.effects(G.origins[s.origin][0]);
 for(const k of K){
  const [lo,hi]=t[3]===k?[55,75]:({100:[20,45],120:[25,50],40:[45,65],19:[55,80],1:[65,90]})[t[1]]||[35,60];
  const mod=Math.round((s.age-18.5)*.55+(org[k]||0)*.35+(G.stat(f.boost)===k?2:0));
  s.stats[k]=G.clamp(lo+Math.floor(r()*(hi-lo+1))+mod,lo,hi);
  s.cap[k]=Math.min(100,Math.max(s.cap[k],s.stats[k]+5,t[1]===1?97:0));
 }
}
function init(s,r){
 s.talent=talent(r);
 s.traits=[];
 const count=1+Math.floor(r()*3);
 for(let i=0;i<count;i++)s.traits.push(G.pick(ordinary.filter(n=>!s.traits.includes(n)),r));
 s.xp={};s.cap={};s.conditions={};s.injuries=0;s.habits=0;s.medicine=0;
 const t=talents.find(a=>a[0]===s.talent);
 for(const k of K){
  const [low,span]=t[1]<=19?[90,11]:t[3]===k||t[1]===40?[80,16]:[65,21];
  s.cap[k]=Math.max(s.stats[k],low+Math.floor(r()*span));
  s.xp[k]=0;
 }
}
// The XP meter and old balances stay denominated in the same units.
function tier52(level){return level<40?3:level<50?2.5:level<60?2:level<70?1.5:level<80?1.2:1}
G.rate53=(s,v)=>s.pace==='normal'?1:s.pace==='real'?.75:v<50?2:v<70?1.8:v<80?1.5:v<90?1.3:v<95?1.1:1;
function gain(s,k,value,ctx,source=''){
 if(!K.includes(k)||!Number.isFinite(value)||value<=0||ctx.ticks===0)return;
 const speed=aptitude(s,k),age=ageRate(s,k),level=s.stats[k],gap=s.cap[k]-level;
 if(level>=100)return;
 if(gap<=1&&['mentor','history'].includes(source)&&s.cap[k]<100){s.cap[k]++;ctx.notes.push(G.labels[k]+' 잠재력 돌파')}
 const quick=quick54(s),rate53=quick?1:G.rate53(s,level);
 const efficiency=quick?1:level<70?(gap<=0?.97:1):gap<=0?.58:gap<=3?.73:gap<=7?.88:1;
 const b=(k==='int'?(G.gear?.(s,3)||0)*6:0)+bonus(s,k)+bonus(s,'all')+(s.origin==='고아'?7:0)+(source==='mentor'?bonus(s,'learn'):0);
 const rate=quick?1:tier52(level),method=ctx.method52||1,repeat=quick?1:ctx.repeat52||1;
 const scale=ctx.practice||ctx.method52?(level>=70?.63:level>=60?.34:level>=50?.51:.29):source==='mentor'?.145:source==='history'?.3:value>45?.22:.42;
 // Fast track has its own rewards. No inherited tier or old age multipliers.
 const base=!quick?value*scale:ctx.practice||ctx.method52?value*(level<70?1.9:level<80?2:2.15):
  Math.min(130,value*(source==='history'?1.6:source==='mentor'?1.8:value>=15?1.55:1.15));
 if(s.fractions54?.[k])delete s.fractions54[k];
 const n=Math.max(1,Math.round(base*method*speed*(1+b/100)*efficiency*age*rate*repeat*rate53));
 s.xp[k]+=n;ctx.exp[k]=(ctx.exp[k]||0)+n;
 while(s.stats[k]<100&&s.xp[k]>=need(s.stats[k],s)){s.xp[k]-=need(s.stats[k],s);s.stats[k]++}
 if(s.stats[k]===100)s.xp[k]=0;
 if(ctx.method52)ctx.detail52={k,level,after:s.stats[k],base,method,age,speed,b,efficiency,rate:rate*rate53,repeat,n};
 if(level<s.stats[k])ctx.notes.push(G.labels[k]+' 성장 · '+level+' → '+s.stats[k]);
}
G.tier52=tier52;
function maxHP(s){
 const h=s.conditions;
 return G.clamp(100+bonus(s,'health')-Math.max(0,G.age(s)-(s.life54==="historic"?46:60))-(h.중상?18:h.가벼운부상?6:0)-(h.만성질환?9:0)-(h.노환?7:0),40,110);
}
function effective(s,k){
 const h=s.conditions;
 const penalty=(h.중상?12:h.가벼운부상?4:0)*(k==='str'||k==='cmd')+(h.전염병?8:0)+(h.과로?5:0)+(s.stats.stress>=85?4:0);
 const add=G.gearBonus?.(s,k)||0;return G.clamp(s.stats[k]+add-penalty,0,100+add);
}
function afflict(s,n,ctx){
 const d={가벼운부상:3,중상:6,전염병:4,만성질환:20,노환:12,과로:3};
 if(n==='중상')delete s.conditions.가벼운부상;
 if(n==='가벼운부상'&&s.conditions.중상)return;
 if(!s.conditions[n]){ctx.notes.push('건강 · '+n);if(n.includes('상')&&n!=='노환')s.injuries++}
 s.conditions[n]=d[n];
}
function healthTick(s,c,r){
 const age=G.age(s),h=s.conditions,p=s.stats;
 for(const n of Object.keys(h))if(--h[n]<=0){if(['중상','전염병','만성질환'].includes(n))h[n]=1;else delete h[n]}
 if(h.전염병)p.hp-=7;
 if(h.중상)p.hp-=3;
 if(h.만성질환||h.노환)p.hp--;
 if(p.stress>83&&r()<.18)afflict(s,'과로',c);
 if(age>=(s.life54==="historic"?45:61)&&r()<.009+(age-60)*.0006)afflict(s,r()<.5?'만성질환':'노환',c);
 if(age>=(s.life54==="historic"?50:60)&&G.month(s)===1&&r()<(s.life54==="historic"?.35:.18)&&p.str>0){
  const old=need(p.str,s);
  p.str--;
  s.xp.str=old?Math.floor(s.xp.str*need(p.str,s)/old):0;
 }
 if(s.life54!=="never"&&age>=(s.life54==="historic"?48:68)){
  const hazard=Math.exp((age-(s.life54==="historic"?69:84))/9)*.0039*G.clamp(1+(65-p.hp)/100+(s.injuries*.04)+(p.stress-35)/120-s.habits*.01-s.medicine*.01-bonus(s,'health')*.02,.4,3);
  if(r()<hazard){c.cause=h.만성질환||h.전염병?'sick':'natural';c.ageDeath=true}
 }
}
Object.assign(G,{K,ageRate,aptitude,seedStats,talents,traits,bonus,addTrait,need,gain,maxHP,effective,afflict,healthTick,talent,initGrowth:init});
})();
