const G=require('./engine.cjs')('SamgukjiSurvival-v0.6.html');
const result=(function sample(G,offset=0,count=25,limit=36){
 const fids=['liuyu','luZ','biao','zhang','teng','sui','kong','tao','yang','duG'];
 const res={offset,count,limit,ticks:0,ended:0,interrupt:0,year:0,events:0,invalid:0,saves:0},H=G.H;
 for(let i=offset;i<offset+count;i++){
  let seed=1177+i*197,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const id=fids[i%10],year=Math.max(190,G.factions[id].from);
  let s=G.create({kind:'direct',id,era:year},r);
  const start=G.ticks(s);
  for(let j=0;j<limit*3&&G.ticks(s)-start<limit&&!s.end;j++){
   if(s.war||s.captive||s.battle||s.trip||s.fid!==id)break;
   let log;
   if(G.required(s)||s.showCard){
    const e=G.current(s);
    for(let k=e.choices.length-1;k>=0;k--){
     if(['offer','desert52','exile','fight','argue','sparring'].includes(e.choices[k].action))continue;
     log=G.apply(s,k,undefined,r);if(log&&!log.error)break
    }
   }else if(H.visitor(s))log=H.receive(s,s.hero60.visit,true,r);
   else if(H.pending(s)){log=H.choose(s,H.pending(s).id,j%2,r);res.events++}
   else if(s.hero60.review&&H.offers(s).length)log=H.assign(s,H.offers(s)[0].id,r);
   else if(s.hero60.meetNow&&H.council(s))log=H.propose(s,j%8,r);
   else if(s.realm.order&&s.realm.order.city===s.city&&G.plan53(s).slack>=0)log=G.command(s,'court',s.realm.order.stage?'work':'yes',r);
   else log=G.direct(s,{key:s.stats.hp<40||s.stats.stress>76||!s.stats.gold?'rest':G.K[Math.floor(i/10)%5]},r);
   if(!log||log.error)break;
   if(j%9===8){
    const next=JSON.parse(JSON.stringify(s));
    if(!G.validate(next)||!H.valid(next)){res.invalid++;if(!res.first)res.first=[i,j,s.card,s.fid];break}
    s=next;res.saves++
   }
  }
  const elapsed=G.ticks(s)-start;res.ticks+=elapsed;
  if(elapsed>=limit)res.year++;else if(s.end)res.ended++;else res.interrupt++;
 }
 return res
})(G,+process.argv[2]||0,+process.argv[3]||25,36);
console.log('HERO_SAMPLE='+JSON.stringify(result));
if(result.invalid)process.exitCode=1;
