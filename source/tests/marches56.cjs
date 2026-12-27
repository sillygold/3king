// Campaign orders, normal event scheduler and real roads. No forced hazard or reroll.
const old=!!process.env.OLD,G=require(old?'../../v55/tests/load.cjs':'./load.cjs'),fs=require('fs'),A=require('assert/strict'),out=[];
for(const mode of ['safe','fast','active','manual'])for(let i=0;i<100;i++){
 let x=112311+i*77119;const r=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'direct',era:194,id:['cao','lu','biao','shao','liu'][i%5]},r);
 s.rank=3;s.stats.gold=150;s.unit.size=400;s.quest=null;s.card='quiet';s.showCard=false;
 const options=Object.values(G.routes(s)).filter(q=>q.time>=3&&q.time<=6);
 const dest=G.pick(options,r).path.at(-1);G.issueOrder(s,true,null,5,dest);
 A.equal(s.realm.order.city,dest);
 if(!old)s.travel56=mode;
 const db=new Map(),v=G.vault({getItem:k=>db.get(k)??null,setItem:(k,b)=>db.set(k,b)},()=>{});
 let b=s.run55=G.begin55(s,{task:'jobs',limit:9}),writes=0,events=0,resolved=0,checks=0;
 while(!b.finished){
  const t=G.ticks(s),evt=s.roadEvent;G.step55(s,b,r);
  if(evt&&!s.roadEvent)resolved++;
  if(!evt&&s.roadEvent)events++;
  if(G.ticks(s)===t){A(b.finished);break}
  A.equal(G.ticks(s),t+1);writes++;
  A(v.save(1,s),[i,mode,dest,b.stop].join(' '));
  if(G.mustStop55(s)){checks++;A(b.finished&&b.stop)}
 }
 out.push({i,mode,dest,writes,checks,events,resolved,stop:b.stop,days:G.result55(s,b).days});
}
fs.writeFileSync(__dirname+'/results56/'+(old?'base':'tuned')+'-marches.json',JSON.stringify(out));
for(const mode of ['safe','fast','active','manual']){
 const a=out.filter(b=>b.mode===mode);console.log(mode,a.filter(x=>x.days===90).length,a.reduce((s,x)=>s+x.resolved,0))
}
