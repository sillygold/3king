(()=>{
const G=SG;
const control=()=>({style:'균형',speed:1,low:true,capture:true,death:true,important:true});
function init41(s){
 s.serial=0;s.acquired=Object.fromEntries(Object.keys(s.pack).map(n=>[n,++s.serial]));s.tradeStudy=false;
 s.sources=Object.fromEntries(Object.keys(s.pack).map(n=>[n,s.turn||s.foundGear?'이전 여정':'첫 행장']));s.locks={};
 s.contract=null;s.lastJob=-1;s.jobsDone=0;s.jail=s.captive?{fid:null,wait:0}:null;
 s.controls={duel:control(),talk:control()};
 if(s.battle&&!G.legal(s.battle,s.battle.enemy,s.battle.intent))s.battle.intent=G.intent(s.battle,()=>.5);
 if(s.pending?.type==='counter'&&!G.officerPost(s,s.pending.target,s.pending.n)){s.pending=null;s.card=G.draw(s,()=>.5)}
 s.offers=s.offers.filter(o=>o.type!=='counter'||G.officerPost(s,o.target,o.n));
 G.initWorld?.(s);
}
function upgrade41(s){
 for(const k of G.K){
  const l=s.stats[k],old=l<40?70:l<60?120:l<70?220:l<80?400:l<90?700:l<95?1200:2200;
  s.xp[k]=Math.floor(Math.min(.99999,s.xp[k]/old)*G.need(l));
 }
 init41(s);
 if(!s.battle&&!s.end&&G.byId[s.card]&&!G.matches(s,G.byId[s.card]))s.card=G.draw(s,()=>.5);
}
function valid41(s){
 if(!Number.isSafeInteger(s.serial)||!Object.values(s.acquired).every(v=>Number.isSafeInteger(v)&&v<=s.serial))return false;
 if(!Object.values(s.locks).every(v=>typeof v==='boolean'))return false;
 if(!G.K.every(k=>s.stats[k]===100?s.xp[k]===0:s.xp[k]<G.need(s.stats[k],s)))return false;
 if(s.contract){const j=s.contract;
  if(s.quest||!Number.isSafeInteger(j.i)||!G.work41[j.i]||!Object.hasOwn(G.cities,j.city)||j.fid!==s.fid||![0,1].includes(j.step)||!Number.isSafeInteger(j.due)||!Number.isSafeInteger(j.level)||!Number.isSafeInteger(j.success))return false;
 }
 if(!Number.isSafeInteger(s.jobsDone)||!Number.isSafeInteger(s.lastJob)||s.lastJob< -1||s.lastJob>=G.work41.length)return false;
 if(s.battle){
  const b=s.battle,z=b.lastResult;
  if(b.auto!=null&&typeof b.auto!=='boolean'||b.pause!=null&&typeof b.pause!=='string')return false;
  if(z&&(![z.i,z.j].every(i=>Number.isSafeInteger(i)&&i>=0&&i<G.moves(b).length-1)||![z.take,z.give].every(d=>Number.isSafeInteger(d)&&d>=0&&d<=100)||typeof z.why!=='string'))return false;
 }
 if(s.pending?.type==='counter'&&!G.officerPost(s,s.pending.target,s.pending.n))return false;
 if(s.war&&(!Object.hasOwn(G.cities,s.war.site)||![s.war.friendly,s.war.hostile].every(n=>Number.isSafeInteger(n)&&n>=0)))return false;
 if(s.jail&&(!s.captive||s.jail.fid&&!Object.hasOwn(s.nations,s.jail.fid)||!Number.isSafeInteger(s.jail.wait)))return false;
 if(s.demand&&!Object.values(s.demand).every(v=>Number.isSafeInteger(v.turn)&&Number.isSafeInteger(v.qty)&&v.qty>=0))return false;
 return s.sources&&s.locks&&Object.values(s.sources).every(n=>typeof n==='string'&&n.length<180)&&['duel','talk'].every(k=>{const x=s.controls[k];return ['균형','공격','생존'].includes(x.style)&&[1,2,4].includes(x.speed)&&['low','capture','death','important'].every(a=>typeof x[a]==='boolean')})&&(!G.worldOK||G.worldOK(s));
}
Object.assign(G,{init41,upgrade41,valid41});
})();
