const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('fs');
let seed=5519;const r=()=>((seed= Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const results=[];
for(const [id,[title]] of G.ops55.entries()){
 let n=0,win=0,changes=0;
 for(;n<24;n++){
  let s=G.create({kind:'direct',id:'cao',era:194},r);
  s.card='quiet';s.quest=null;s.rank=n%4===0?1:4;
  Object.assign(s.unit,{size:s.rank===1?10:1000,food:94,morale:98,drill:73});
  function act(a,k){
   const log=G.command(s,a,k,r);A(!log?.error,[id,a,k,log?.error].join(' '));A(G.validate(s),[id,a,G.validFront(s),G.validRealm(s),s.war?.stage].join(' '));
  }
  act('startwar','border');
  const w=s.war;
  w.op55={id,region:G.cities[w.site].region,label:title,occupy:id===6};
  w.terrain=id===6?'공성전':id===9?'매복전':'야전';
  act('war','0');act('war','3');
  const flag=()=>structuredClone(w);
  const fail=flag();fail.grid.units.filter(u=>!u.side).forEach(u=>u.size=0);
  A.equal(G.checkOp55(fail)[0],false);
  const pass=flag(),g=pass.grid,o=pass.op55,u=g.units[o.actor];
  pass.round=g.limit;
  if([1,3,4,6,9].includes(id)){g.wall=0;u.pos=o.point}
  if(id===2){
    o.hold=1;A(!G.checkOp55(structuredClone(pass))?.[0],'rescue requires withdrawal');
    u.pos=o.point;g.units.find(v=>v!==u&&!v.side).pos=u.pos===0?1:u.pos-g.n}
  if([7,8,10].includes(id)){u.size=0;g.units[o.second].size=0}
  A(G.checkOp55(pass)?.[0],title);
  if(n%2)act('tactic','instant');else while(w.stage===4)act('tactic','auto');
  A(w.stage===5&&w.round<=g.limit);win+=+w.win;
  act('war','0');act('war','0');const report=s.realm.reports[0];changes+=+report.city.includes('점령');
  if(id!==6)A.equal(report.city,'지배 유지');
  A.equal(report.name,title);A(G.command(s,'war','0',r).error);
  const again={site:w.site,enemy:w.enemy,general:w.general};
  G.pickOp55(s,again,r);A.notEqual(again.op55?.id,id);
 }
 results.push({title,n,win,changes});console.log(results[results.length-1])
}
fs.writeFileSync(__dirname+'/operations55.json',JSON.stringify(results));
