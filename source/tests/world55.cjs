const fs=require('fs'),A=require('node:assert/strict'),G=require('./load.cjs');
const outputs=[],batch=Number(process.argv[2]||0),year=+process.argv[3]||190,N=+process.argv[4]||25;
for(let i=batch*N;i<batch*N+N;i++){
 let seed=(i+19)*27047+year*79;
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 let north=null;G.trace55=(s,d)=>north=d;
 let launches=[],actors={},dead=new Set(),prior=new Set(),hold={},drops={},changes=0;
 const add=id=>actors[id]??={months:0,quiet:0,lastEvent:0,histEvents:0,wars:0,minor:0,hist:0,gained:0,lost:0,dead:0,moves:0,leaders:0,removed:0};
 G.trace54=(s,c)=>{
  launches.push([c.fid,c.target,c.size,c.story||null]);
  for(const id of [c.fid,c.target])if(id){
   let a=add(id);a.wars++;a.quiet=Math.max(a.quiet,a.months-a.lastEvent);a.lastEvent=a.months;if(c.story)a.hist++;if(c.size<2000)a.minor++
  }
 };
 const s=G.create({kind:'free',era:year,mode:'history'},r),q=s.realm;
 function record(){
  const current=G.active(s).map(f=>f.id);
  for(const id of prior)if(!current.includes(id))add(id).removed++;
  prior=new Set(current);
  for(const id of current){
   const a=add(id);a.months++;const leader=G.ruler(s,G.factions[id]);
   if(leader&&a.last&&leader!==a.last)a.leaders++;if(leader)a.last=leader;
   const d=G.ledger(s,id);A(d.reserve>=0&&s.nations[id].cash>=0&&s.nations[id].grain>=0,[i,s.turn,id,JSON.stringify(d)].join(' '));
  }
  for(const n of G.names){
   if(G.alive(s,n)){
    const f=G.house(s,n)||'',city=G.place(s,n);
    if(drops[n]&&drops[n].city!==city&&f)add(f).moves++;
    drops[n]={f,city};
   }else if(drops[n]&&!dead.has(n)){
    dead.add(n);if(drops[n].f)add(drops[n].f).dead++
   }
  }
  for(const n of G.towns){
   const a=s.land[n],f=a.owner;A(!f||G.exists(s,f));A(a.garrison>=0&&a.money>=0&&a.rice>=0);
   if(hold[n]&&f&&hold[n]!==f){add(f).gained++;add(hold[n]).lost++}
   hold[n]=f;
  }
 }
 const history=new Set(Object.keys(q.history));record();
 for(let t=1;t<=720;t++){
  s.phase=t%3;s.turn=t/3|0;G.tickRealm(s,{notes:[]});
  if(!s.phase){
   record();
   for(const id of Object.keys(q.history))if(!history.has(id)&&!['조건 불충족','시작 이전','전선 변경'].includes(q.history[id].status)){
    history.add(id);
    for(const fid of G.byId[id]?.parties||[])if(G.exists(s,fid)){
     const a=add(fid);a.histEvents++;a.quiet=Math.max(a.quiet,a.months-a.lastEvent);a.lastEvent=a.months;
    }
   }
  }
 }
 A(G.worldOK(s));A.equal(q.stats.wars,launches.length);
 const stories=Object.entries(q.history).filter(([k,h])=>!['시작 이전','조건 불충족','전선 변경'].includes(h.status));
 for(const a of Object.values(actors))a.quiet=Math.max(a.quiet,a.months-a.lastEvent);
 outputs.push({detail:north,i,year,stats:q.stats,dead:dead.size,hist:stories.length,histWars:launches.filter(a=>a[3]).length,small:launches.filter(a=>a[2]<2000).length,
 changes:s.changes.length,north:q.north54?.outcome||'',actors});
 console.log(i,year,q.stats.wars,q.stats.captures,q.north54?.outcome)
}
fs.writeFileSync(__dirname+'/world55-'+year+'-'+batch+'.json',JSON.stringify(outputs));
