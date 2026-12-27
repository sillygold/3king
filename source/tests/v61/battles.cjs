const fs=require('fs'),a=require('node:assert/strict');
const old=process.argv.includes('old'),n=Number(process.argv[2]||240),extra=process.argv.includes('extra');
const G=old?loadOld():require('../load.cjs');
function loadOld(){
 const code=[...fs.readFileSync(__dirname+'/../fixtures/v060.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].slice(0,53).map(m=>m[1]).join('\n;\n');
 new Function(code)();return global.SG
}
const results=[];
for(const id of (process.env.CASES||Object.keys(G.fronts).join(',')).split(','))for(const side of [0,1]){
 if(process.env.TARGET&&side!==+(id==='h_zan'))continue;
 for(let j=0;j<(extra?7:1);j++){
 const rows=[];
 for(let i=0;i<n;i++){
 let seed=(i+38+G.byId[id].date)*143387;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'direct',id:G.fronts[id][side],era:G.byId[id].date},r);
 s.turn=G.byId[id].at-1;s.rank=4;s.phase=0;s.quest=null;s.card='quiet';
 if(j) for(const k of G.K)s.stats[k]=j>4||G.K[j-2]===k?95:55;
 if(j===6)G.H.init(s).deeds.fill(4);
 Object.assign(s.unit,{size:1000,morale:100,food:100,drill:70});
 s.realm.auto.style=['공격','균형','방어','생존'][i%4];
 const go=(k,v)=>{let x=G.command(s,k,v,r);a(!x?.error,x?.error)};
 go('startwar',id);go('war','0');go('war','3');
 const w=s.war;go('tactic','instant');a.equal(w.stage,5);
 rows.push([+w.win,w.reason,w.round,s.unit.size,w.grid.wall,w.score56,w.hero60?.log.length||0]);
 }
 const wins=rows.reduce((n,x)=>n+x[0],0);
 console.log(id,side,j,wins,n,Math.round(wins/n*100));
 results.push({id,side,j,wins,n,rows});
 }
}
fs.writeFileSync(process.env.OUTPUT||__dirname+'/'+(old?'before':'after')+'.json',JSON.stringify(results))
