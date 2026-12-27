// Node 18. Same seeds, actors, troops and order for both revisions. 194 is an isolated what-if.
const G=require(process.env.OLD?'../../v55/tests/load.cjs':'./load.cjs'),A=require('node:assert/strict'),fs=require('fs');
const cases=process.argv[2]||'h_zan',n=Number(process.argv[3]||720),prefix=process.argv[4]||'new';
const styles=['공격','균형','방어','생존'],results=[];
function run(id,year,side,i,variant=false){
 let seed=(i+38+year)*143387;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const fid=G.fronts[id][side],s=G.create({kind:'direct',id:fid,era:year},r),q=s.realm;
 if(year!==194)s.turn=G.byId[id].at-1;
 s.rank=4;s.phase=0;s.card='quiet';s.quest=null;
 Object.assign(s.unit,{size:1000,morale:100,food:100,drill:70,arms:70,type:G.troops[Math.floor(i/4)%7]});
 let cond=variant||'기본';
 if(variant)Object.assign(s.stats,{str:55,cmd:55,int:55,[variant.slice(0,3)]:+variant.slice(3)});
 const style=q.auto.style=styles[i%4];
 const act=(op,arg)=>{let log=G.command(s,op,arg,r);if(log?.error)throw Error([id,year,fid,i,arg,log.error]);};
 const get=G.upcoming;if(year===194)G.upcoming=()=>[id];
 act('startwar',id);G.upcoming=get;act('war','0');act('war','3');
 let w=s.war,chief=w.general;
 act('tactic','instant');A.equal(w.stage,5);
 const g=w.grid,targets=g.units.filter(u=>!u.side&&u.leader),d=g.units.filter(u=>u.side===side);
 const data={id,i,limit:g.limit,round:w.round,timeout:+(w.round>=g.limit),gate:g.tiles.includes(5)?+(g.wall>0&&!g.breach55):null,
 draw:+!!w.draw55,retired:+!!w.withdraw55,score:w.score56,year,side,style,cond,win:+w.win,f:w.first,h:w.second,rem:w.friendly/w.first,enemy:w.hostile/w.second,wall:w.grid.wall,reason:w.reason,grade:w.grade55||'',own:s.unit.size/1000,ret:+(w.reason==='자진 퇴각'||!!w.withdraw55),breach:+!!w.grid.breach55,objective:+!!w.strategic55};
 act('war','0');act('war','0');
 A(!s.war&&q.reports.length===1);
 if(i%30===0)A(G.validate(s));
 results.push({...data,known:targets.length,safe:targets.filter(u=>G.alive(s,u.leader)).length,cap:+!!s.captive,inj:+!!(s.conditions.중상||s.conditions.가벼운부상),dead:+!!s.end,commander:chief?+G.alive(s,chief):null})
}
for(const id of (cases==='all'?Object.keys(G.fronts):[cases])){
 for(const year of (id==='h_zan'?[194,199]:[G.byId[id].date])){
  if(process.env.STATS&&year===194)continue;
  for(const side of process.env.DEF?[1]:[0,1]){
   const start=results.length;
   for(let i=0;i<n;i++){
    if(process.env.STATS){for(const k of ['str','int','cmd'])for(const level of [55,75,85,92,98])run(id,year,side,i,k+level)}
    else run(id,year,side,i)
   }
   let a=results.slice(start),hist={};for(let t of a)hist[t.reason]=(hist[t.reason]||0)+1;
   console.log(id,year,side,Math.round(a.filter(v=>v.win).length/a.length*100),JSON.stringify(hist))
  }
 }
 fs.writeFileSync(__dirname+'/results56/'+prefix+'-'+cases+'.json',JSON.stringify(results));
}
