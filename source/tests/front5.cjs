const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('fs');
let seed=177;const r=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
const copy=x=>JSON.parse(JSON.stringify(x));
function check(s){
 if(!G.validate(s)){fs.writeFileSync('/tmp/fail5.json',JSON.stringify(s));throw Error([s.fid,s.card,s.war?.id,s.war?.stage,G.validFront(s),G.valid41(s),G.validRealm(s),G.valid4(s)].join('/'))}
 for(const f of G.active(s))A(G.ledger(s,f.id).reserve>=0,JSON.stringify([f.id,G.ledger(s,f.id)]));
}
function test(id,it,style,type='보병',manual=false){
 const e=G.byId[id],fid=G.campaigns[id]?.[5]||'cao';
 const s=G.create({kind:'direct',id:fid,era:e?.date||194},r);
 s.turn=e?e.at-1:0;s.phase=0;s.card='quiet';s.quest=null;
 s.rank=4;Object.assign(s.unit,{size:1000,morale:100,food:100,drill:70,arms:70,type});
 s.realm.auto.style=style;
 const run=(k,v)=>{
   let result=G.command(s,k,v,r);
   if(result.error)throw Error([id,k,v,result.error].join('/'));
   if(it<2)check(copy(s));
 };
 run('startwar',id);run('war','0');
 A.equal(s.war.stage,1);
 A(G.command(s,'war','0').error);A(G.command(s,'war','1').error);
 if(it%2){run('war','2');run('war','1');run('war','0')}else run('war','3');
 A.equal(s.war.stage,4);
 const w=s.war;
 if(it<2){
  A(G.options(s,0).length);A(!G.options(s,1).length||s.unit.type==='궁병');
  const pre=JSON.stringify(s);A(G.command(s,'tactic','1|999|0',r).error);A.equal(pre,JSON.stringify(s));
  let turns=0;
  while(w.stage===4&&turns++<15){
   const round=w.round;
   const ids=[1,2,7,0,3],i=ids.find(i=>G.options(s,i).length);
   const a=[i,G.options(s,i)[0],w.round].join('|');
   run('tactic',a);A(G.command(s,'tactic',a,r).error);A.equal(round+1,w.round);
  }
 }else run('tactic','instant');
 A(w.round<=14&&w.stage===5);
 run('war','0');run('war','0');
 A(!s.war);A(s.realm.reports.length===1);
 const last=JSON.stringify(s);
 A(G.command(s,'war','0',r).error);A.equal(last,JSON.stringify(s));
 A(!G.campaigns[id]||!G.upcoming(s).includes(id));check(s);
 return [w.win,w.round,w.heroics,w.reason,s.realm.reports[0].exp.cmd||0];
}
const stats={};
for(const name of ['border','raid',...Object.keys(G.campaigns)]){
 for(const style of ['공격','균형','방어','생존']){
  const trials=Array.from({length:14},(_,i)=>test(name,i,style,G.troops[i%7]));
  const results=trials.slice(2);
  const avg=k=>+(results.reduce((a,b)=>a+Number(b[k]),0)/results.length).toFixed(2);
  stats[name]??={};stats[name][style]=[results.filter(a=>a[0]).length,results.length,avg(1),avg(2),avg(4)];
 }
 console.log(name,JSON.stringify(stats[name]));
}
fs.writeFileSync(__dirname+'/front5.json',JSON.stringify(stats));
