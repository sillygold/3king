const G=require(process.env.BASE54?'../../v54/tests/load.cjs':'./load.cjs'),fs=require('fs'),A=require('node:assert/strict');
let seed=54001;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const out=[],years=[16,18,20,22,24,27,30],n=36;
function player(base,pace,talent){
 return {pace,stats:{int:base},cap:{int:75},xp:{int:0},age:16,turn:0,origin:'농민',traits:[],talent}
}
for(const mode of ['fast','normal','real'])for(const base of [35,50,60,70,80,90])for(const talent of ['평범한 재능','시대의 천재'])for(const plan of ['생활','틈틈이','집중','전쟁·사건','자동 집중','자동 틈틈이']){
 let hist=years.map(()=>[]);
 for(let j=0;j<n;j++){
  const s=player(base,mode,talent);
  const type=plan.replace('자동 ','');
  seed=55400+j;
  const share=type==='집중'?.4+(j+.5)*.2/n:type==='틈틈이'?.15+(j+.5)*.1/n:0;
  let streak=0,bank=r();
  for(let t=0;t<=504;t++){
   s.turn=Math.floor(t/3);s.phase=t%3;
   if(t%36===0&&years.includes(G.age(s)))hist[years.indexOf(G.age(s))].push(s.stats.int);
   if(t===504)break;
   let c={exp:{},notes:[]};bank+=share;
   if(bank>=1){bank--;streak++;Object.assign(c,{practice:'int',method52:r()<.25?1.5:plan.startsWith('자동')&&!process.env.BASE54?.9:1,repeat52:Math.max(.86,1-.025*Math.max(0,streak-3))});
    G.gain(s,'int',13+Math.floor(12*r()),c)
   }else{
    streak=0;if(plan==='전쟁·사건'){if(r()<.33)G.gain(s,'int',10+Math.floor(23*r()),c,r()<.25?'history':'')}
    else if(r()<.21)G.gain(s,'int',8+Math.floor(13*r()),c)
   }
  }
 }
 const result=hist.map(row=>{row.sort((a,b)=>a-b);A.equal(row.length,n);return [+(row.reduce((a,b)=>a+b)/n).toFixed(2),row[3],row[18],row[32]]});
 out.push({mode,base,talent,plan,result});
 if(mode==='fast'&&base===60&&talent==='평범한 재능')console.log(plan,result.map(r=>r[0]).join(' '));
}
for(let l=1;l<100;l++){
 const s=player(l,'fast','평범한 재능');
 for(const a of [0,1,G.need(l,s)-1]){s.xp.int=a;for(const k of G.K){if(k!=='int'){s.xp[k]=0;s.stats[k]=20}}
 G.switch54(s,'normal');G.switch54(s,'real');G.switch54(s,'fast');A.equal(s.xp.int,a)}
 const c={notes:[],exp:{},practice:'int',method52:1,repeat52:.86};
 const t=structuredClone(s);t.cap.int=100;
 G.gain(s,'int',18,c);const d={...c,exp:{},repeat52:1};G.gain(t,'int',18,d);A.equal(c.exp.int,d.exp.int);
}
fs.writeFileSync(__dirname+(process.env.BASE54?'/prior-growth55.json':'/growth55.json'),JSON.stringify({n,years,out}));console.log(out.length*n,'paths')
