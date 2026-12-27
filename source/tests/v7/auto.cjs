'use strict';
const fs=require('fs'),A=require('assert/strict');
const old=process.argv.includes('old'),era=Number(process.env.ERA||194);
if(old){
 const code=[...fs.readFileSync(__dirname+'/../fixtures/v061.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].slice(0,53).map(m=>m[1]).join('\n;\n');
 new Function(code)()
}
const G=old?global.SG:require('../load.cjs'),H=G.H,rows=[];
for(const [j,k] of G.K.entries())for(const limit of [1,3,9])for(let i=0;i<80;i++){
 let seed=10533+i*93+j;const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const id=['cao','liuyu','biao','teng','kong','zan','shao','dong'][i%8];
 const s=G.create({kind:'direct',id:era===194?['cao','lu','biao','teng','kong','zan','shao','liu'][i%8]:id,era,path:['army','strategist','army','civil','civil'][j]},r);
 s.card='quiet';s.quest=null;s.stats.gold=350;s.stats[k]=[69,74,79,89][Math.floor(i/8)%4];s.stats.merit=42;s.favor=38;
 if(j===2){s.rank=3;s.unit.size=400}
 const b=s.run55=G.begin55(s,{task:k,limit}),db=new Map(),vault=G.vault({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},()=>{});
 let ticks=0,mandatory=0;
 while(!b.finished){
  const t=G.ticks(s);G.step55(s,b,r);
  const req=G.required(s)||!!s.war||s.captive||s.stats.hp<27||s.realm.order?.column||(!old&&G.L.pending(s)?.urgent&&G.H.safe(s))||(!old&&H.important(H.pending(s)));
  if(req){mandatory++;A(b.finished&&b.stop,'missed important stop')}
  if(t!==G.ticks(s)){
   A.equal(t+1,G.ticks(s));ticks++;
   A(vault.save(1,s));const copy=vault.load(1).state;
   A.equal(G.ticks(copy),t+1);A.deepEqual(copy.xp,s.xp);A.equal(copy.card,s.card);
   A.deepEqual(copy.hero60,s.hero60)
  }
 }
 const v=G.result55(s,b);A.equal(v.days,ticks*10);
 const notices=v.news.filter(x=>/^(영웅 기술|숙련|위명|천하 순위)/.test(x));
 if(!old){A.equal(new Set(notices).size,notices.length);A(!s.hero60.inbox.length)}
 rows.push({k,limit,days:v.days,stop:v.stop,mandatory,ticks,notices:notices.length})
}
fs.writeFileSync(__dirname+'/../../evidence/'+era+'-'+(old?'auto61':'auto70')+'.json',JSON.stringify(rows));
for(const k of [...G.K,'all']){
 const t=rows.filter(o=>(k==='all'||o.k===k)&&o.limit===9);console.log(k,t.length,t.filter(a=>a.days===90).length,t.map(a=>a.days).sort((a,b)=>a-b)[t.length/2])
}
