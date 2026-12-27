const A=require('assert/strict'),fs=require('fs'),old=process.argv.includes('old');
if(old){
 const code=[...fs.readFileSync(__dirname+'/../fixtures/v061.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].slice(0,53).map(m=>m[1]).join('\n;\n');
 new Function(code)()
}
const G=old?global.SG:require('../load.cjs'),H=G.H;
function life(fid,i,years){
 let seed=73711+103*i;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'direct',id:fid,path:'army',era:Math.max(190,G.factions[fid].from)},r),start=G.ticks(s);
 if(years===15){s.favor=45;s.stats.merit=51;s.stats.str=75}
 const data={fid,i,years,first:null,military:null,joined:0,settled:0,meet:0,offers:0,repeat:0,orders:0,routine:0,post:0},seen=new Set(),orders=new Set();
 let t;
 const go=(a,v)=>G.command(s,a,v,r);
 for(let j=0;j<years*210&&!s.end&&(t=G.ticks(s)-start)<36*years;j++){
  let x,h=s.hero60,o=s.realm.order;
  if(o&&!orders.has(o.start)){data.orders++;orders.add(o.start);data.post+=+(o.job61!=null);data.routine+=+([2,3,4,5].includes(o.type)&&o.job61==null&&o.elite7==null)}
  const board=G.sortie61?.(s);
  if(H.stop(s)||G.required(s)||s.war||o?.column)data.first??=t*10;
  if(s.war||o?.column||board&&!board.reason)data.military??=t*10;
  if(s.battle)x=G.fight(s,G.autoChoice(s),r);
  else if(s.war){
   const w=s.war;if(w.stage===4)x=go('tactic','instant');
   else x=go('war',w.stage===1?'3':'0');
   if(!s.war)data.settled++
  }else if(s.showCard||G.required(s)||s.captive){
   const e=G.current(s);
   for(let k=e.choices.length-1;k>=0;k--){
    if(['offer','exile','desert52'].includes(e.choices[k].action))continue;
    if(G.choiceIssue(s,e.choices[k]))continue;
    x=G.apply(s,k,undefined,r);if(x&&!x.error)break
   }
  }else if(G.L.pending(s)&&H.safe(s))x=G.L.answer(s,G.L.pending(s).uid,j%2,r);else if(h.review&&H.offers(s).length){
    data.offers++;
    for(const p of H.offers(s)){const k=[s.fid,G.ruler(s),p.id].join('/');if(seen.has(k))data.repeat++;seen.add(k)}
    x=H.assign(s,years===15?-1:H.offers(s)[0].id,r)
  }else if(H.visitor(s)){data.meet++;x=H.receive(s,h.visit,true,r)}
  else if(H.pending(s)){if(h.pending.n&&G.K.some(k=>G.npcStats(s,h.pending.n)[k]>=80))data.meet++;x=H.choose(s,h.pending.id,0,r)}
  else if(years===1&&s.fid===fid&&i%2===0&&!data.joined&&board&&!board.reason){
    x=go('startwar','vol|'+board.key);A(!x?.error,x?.error);A.equal(s.war.op55.id,board.id);A(G.validate(s));data.joined++
  }else if(o&&G.plan53(s).slack>=0&&(o.city===s.city||o.column))x=go('court',o.stage?'work':'yes');
  else if(o&&G.plan53(s).slack<0)x=go('court','no');
  else if(h.meetNow&&H.council(s))x=H.propose(s,2,r);
  if(!x||x.error){
   if(G.required(s)||s.war||s.battle){data.error=x?.error||s.card;break}
   let k=s.stats.hp<55||s.stats.stress>68?'rest':s.stats.gold<10?'work':G.K.find(k=>s.stats[k]<100)||'work';
   x=G.direct(s,{key:k},r);
   if(x.error){data.error=x.error;break}
  }
  if(years===1&&s.fid!==fid)data.changedAt??=(G.ticks(s)-start)*10;
 }
 data.days=(G.ticks(s)-start)*10;data.end=s.end;A(G.validate(s));return data
}
const ids=['liuyu','luZ','biao','zhang','teng','sui','kong','tao','yang','duG'];
const save=(k,x)=>fs.writeFileSync(__dirname+'/../../evidence/'+k+'.json',JSON.stringify(x));
const rows=[],long=[];
if(!old)for(const id of ids){
 for(let i=0;i<20;i++)rows.push(life(id,i,1));
 console.log(id,rows.slice(-20).filter(x=>x.military!=null).length);save('small',rows);
}
for(let i=0;i<20;i++){long.push(life(ids[i%10],i,15));save(old?'priorOffice':'offices',long)}
