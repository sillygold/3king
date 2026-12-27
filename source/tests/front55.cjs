// Node 18. Same seeds, actors, troops and order for both revisions. 194 is an isolated what-if.
const G=require(process.env.BASE54?'../../v54/tests/load.cjs':'./load.cjs'),A=require('node:assert/strict'),fs=require('fs');
const cases=process.argv[2]||'h_zan',n=Number(process.argv[3]||720),prefix=process.argv[4]||'new';
const styles=['공격','균형','방어','생존'],results=[];
function run(id,year,side,i,variant=false){
 let seed=(i+38+year)*143387;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const fid=G.fronts[id][side],s=G.create({kind:'direct',id:fid,era:year},r),q=s.realm;
 if(year!==194)s.turn=G.byId[id].at-1;
 s.rank=4;s.phase=0;s.card='quiet';s.quest=null;
 Object.assign(s.unit,{size:1000,morale:100,food:100,drill:70,arms:70,type:G.troops[Math.floor(i/4)%7]});
 let cond=variant?['낮음','평균','무통','지력'][Math.floor(i/4)%4]:'기본';
 if(variant)Object.assign(s.stats,{str:cond==='무통'?94:cond==='낮음'?30:55,cmd:cond==='무통'?95:cond==='낮음'?30:55,int:cond==='지력'?95:cond==='낮음'?30:55});
 const style=q.auto.style=styles[i%4];
 const act=(op,arg)=>{let log=G.command(s,op,arg,r);if(log?.error)throw Error([id,year,fid,i,arg,log.error]);};
 const get=G.upcoming;if(year===194)G.upcoming=()=>[id];
 act('startwar',id);G.upcoming=get;act('war','0');act('war','3');
 let w=s.war,chief=w.general;
 act('tactic','instant');A.equal(w.stage,5);
 const data={year,side,style,cond,win:+w.win,f:w.first,h:w.second,rem:w.friendly/w.first,enemy:w.hostile/w.second,wall:w.grid.wall,reason:w.reason,grade:w.grade55||'',own:s.unit.size/1000,ret:+(w.reason==='자진 퇴각'||!!w.withdraw55),breach:+!!w.grid.breach55,objective:+!!w.strategic55};
 act('war','0');act('war','0');
 A(!s.war&&q.reports.length===1);
 if(i%30===0)A(G.validate(s));
 results.push({...data,cap:+!!s.captive,inj:+!!(s.conditions.중상||s.conditions.가벼운부상),dead:+!!s.end,commander:chief?+G.alive(s,chief):null})
}
for(const year of (cases==='h_fleet'?[208]:[194,G.byId[cases].date]))for(let side=0;side<2;side++){
 if(process.env.PILOT&&(!side||year!==194))continue;
 let start=results.length;
 for(let i=0;i<n;i++)run(cases,year,side,i);
 console.log(cases,year,side,results.slice(start).filter(v=>v.win).length,n);
 if(n>=720&&year!==194)for(let i=0;i<192;i++)run(cases,year,side,i,true);
 fs.writeFileSync(__dirname+'/'+prefix+'-'+cases+'.json',JSON.stringify(results));
}
