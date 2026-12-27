// A deterministic policy per career. Do not grant starting resources or force events.
'use strict';
const fs=require('fs'),A=require('node:assert/strict'),G=require('../load.cjs'),L=G.L,H=G.H;
function run(path,i){
 const fid=path===4?['liuyu','biao','luZ'][i%3]:'cao';
 let seed=17931+i*47+path;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'direct',era:Math.max(G.factions[fid].from,path===4?190:194),id:fid,path:path===1?'strategist':'army'},r);
 const get=()=>G.K.map(k=>s.stats[k]);
 const info={path,i,fid,seed:17931+i*47+path,initial:get(),rank:s.rank,highest:s.rank,unit:0,wins:0,issued:0,wars:0,convert:0,split:0,peakXP:0,posts:[],craft:0,council:0,cups:0,vol:0,meet:0};
 const keys=[['str'],['int'],['cmd'],['str','int','cmd'],['cmd','str']][path];
 const go=(a,b)=>G.command(s,a,b,r),safe=x=>x&&!x.error;
 const tried=new Set();
 for(let j=0;j<1400&&G.ticks(s)<360&&!s.end;j++){
  const t=G.ticks(s),h=s.hero60,o=s.realm.order,p=H.post(s);
  if(j%10===0)A(G.validate(s),'invalid: '+[path,i,j]);
  const m=L.sync(s),u=m.units.find(q=>q.size);
  if(p&&!info.posts.includes(p.name))info.posts.push(p.name);
  info.highest=Math.max(info.highest,s.rank);info.unit=Math.max(info.unit,s.unit.size);info.peakXP=Math.max(info.peakXP,...m.units.map(q=>q.xp));
  if(u)info.firstUnit??=t*10;
  if(info.peakXP>=500)info.eliteAt??=t*10;
  let x;
  if(s.battle)x=G.fight(s,G.autoChoice(s),r);
  else if(s.war){
   const w=s.war;x=w.stage===4?go('tactic','instant'):go('war',w.stage===1?'3':'0');
   if(!s.war){info.wars++;info.wins+=+!!w.win}
  }else if(s.showCard||G.required(s)||s.captive){
   const e=G.current(s);
   const choices=e.choices.map((c,k)=>({c,k})).sort((a,b)=>Number(b.c.action==='promote')-Number(a.c.action==='promote'));
   for(const {c,k} of choices){
    if(['exile','desert52','decline'].includes(c.action)||G.choiceIssue(s,c))continue;
    x=G.apply(s,k,undefined,r);if(safe(x))break
   }
   if(!safe(x))for(let k=0;k<choices.length;k++){
    if(G.choiceIssue(s,e.choices[k]))continue;
    x=G.apply(s,k,undefined,r);if(safe(x))break
   }
  }else if(L.cupActive(s))x=L.cupRound(s,0,r);
  else if(L.pending(s)&&H.safe(s))x=L.answer(s,L.pending(s).uid,0,r);
  else if(h.review&&H.offers(s).length){
   const jobs=H.offers(s),post=jobs.find(q=>keys.includes(G.K[q.k]))||jobs[0];x=H.assign(s,post.id,r)
  }else if(H.visitor(s)){x=H.receive(s,h.visit,true,r);if(safe(x))info.meet++}
  else if(H.pending(s)){x=H.choose(s,h.pending.id,0,r)}
  else if(o&&G.plan53(s).slack>=0&&(o.city===s.city||o.column)){x=go('court',o.stage?'work':'yes');if(o.stage&&safe(x)&&!s.realm.order)info.issued++}
  else if(o&&G.plan53(s).slack<0)x=go('court','no');
  else if(h.meetNow&&H.council(s)){x=H.propose(s,2,r);if(safe(x))info.council++}
  else if(L.craftable(s)){
   A(L.make(s,{name:'기린',desc:'먼 길의 약속',key:keys[0],model:'검',color:1,power:'격파'}));
   A(G.trade(s,'wear',L.signature));info.craft++;continue
  }else if(G.cap(s)&&s.unit.size<G.cap(s)*.65&&!tried.has(t)){
   tried.add(t);x=go('unit','모집')
  }else if(u&&u.spec===null&&H.safe(s)){
   const type=L.types[[0,21,3,6,18][path]];
   if(L.open(s,type)){
    if(s.budget<type.cost)x=go('unit','지원');
    else{x=L.manage(s,'convert',u.id,type.id,0,r);if(safe(x))info.convert++}
   }
  }
  if(!safe(x)&&H.safe(s)){
   const b=G.sortie61(s);
   if(u&&u.size>=10&&m.units.length===1&&L.max(s)>=2){
    x=L.manage(s,'split',u.id,0,Math.floor(u.size/3),r);
    if(safe(x)){L.preset(s,1);info.split++}
   }else if(s.stats.str>=80&&!info.cups&&[0,3].includes(path)&&L.startCup(s,0,r)){info.cups++;continue}
   else if(b&&!b.reason&&info.vol<=t/24){x=go('startwar','vol|'+b.key);if(safe(x))info.vol++}
   else if(u&&s.unit.food<25)x=go('unit','보급');
   else if(u&&s.budget>=4&&t%4===0)x=go('unit','훈련')
  }
  if(!safe(x)){
   A(!s.battle&&!s.war&&!G.required(s),'blocked '+[path,i,t,x?.error,s.card]);
   const k=s.stats.hp<55||s.stats.stress>60?'rest':s.stats.gold<10?'work':keys.find(k=>s.stats[k]<98)||G.K.find(k=>s.stats[k]<95)||'work';
   x=G.direct(s,{key:k},r);
   if(!safe(x))x=G.direct(s,{key:'rest'},r)
  }
  A(safe(x),'error '+[path,i,t,x?.error,s.card]);
 }
 A(G.validate(s));
 return {...info,days:G.ticks(s)*10,end:s.end,final:get(),known:s.legion.known.length,scenes:Object.keys(s.arc7?.seen||{}).length,arcs:Object.values(s.arc7?.arcs||{}).filter(x=>x.done).length}
}
const rows=[];
for(let p=0;p<5;p++)for(let i=0;i<3;i++){
 const a=run(p,i);console.log(a.path,a.i,a.days,a.highest,a.peakXP,a.wars,a.convert,a.craft,a.split,a.council,a.posts.join('/'));rows.push(a)
}
fs.writeFileSync('evidence/paths.json',JSON.stringify(rows))
