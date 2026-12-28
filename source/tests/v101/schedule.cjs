// One tick = 10 days. A workload creates inputs, never assigns the outcomes.
const {ages,levels,targets}=require('./pilot.cjs');
const axes={무장:'str',책사:'int',지휘관:'cmd',문관:'pol',인덕:'cha',만능:'all'};
const plans=['일반','집중','자동 일반','자동 집중','전쟁','특별 사건','명장 지도','기존 일반','기존 집중'];
function run(G,pace,plan,axis,j,n=36,base=60,talent='평범한 재능',tariff){
 const old=plan.startsWith('기존'),master=plan==='명장 지도',war=plan==='전쟁',events=plan==='특별 사건',split=axis==='all',automatic=plan.startsWith('자동');
 const s={pace,age:16,origin:'농민',talent,cap:{},stats:{},xp:{},traits:[]};
 for(const k of G.K){s.stats[k]=base;s.cap[k]=75;s.xp[k]=0}
 let seed=55400+j;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const share=plan.includes('집중')?.4+(j+.5)*.2/n:.15+(j+.5)*.1/n;
 const results=[],details=[],awarded=[];
 const feats=master||events?Object.values(G.catalog54).filter(e=>!!e.guide===master&&e.limit===1):[];
 const prize=o=>master||['경','구','합','승','비','치'].includes(o.prize);
 let bank=r(),rest=0,practice=0,days=0,work=0,other=0,visits=0,idx=0;
 for(let t=0;t<864;t++){
  s.turn=Math.floor(t/3);s.phase=t%3;
  const c={notes:[],exp:{}};
  let xp=0,source='',k=split?G.K[idx%5]:axis;
  bank+=share;rest+=old?0:.25;
  if(bank>=1){
   bank--;practice++;c.practice=k;c.method52=r()<.25?1.5:automatic?.9:1;
   xp=13+Math.floor(12*r())
  }else if(rest>=1){rest--;days++}
  else if(old){
   if(r()<.21)xp=8+Math.floor(13*r())
  }else if(war){
   xp=r()<.33?30+Math.floor(r()*5)*6:12;source=r()<.08?'history':'';work++
  }else if(master||events){
   // Controlled rewards. Assume eligibility, admit each distinct card at most once.
   const e=t>=visits*108+36&&feats.find(e=>!awarded.includes(e.id)&&e.choices.some(o=>o.key===k&&prize(o)));
   if(e){
    const o=e.choices.find(o=>o.key===k&&prize(o));
    visits++;awarded.push(e.id);
    const v=master?2+Math.floor(r()*4):o.prize==='경'?1:o.prize==='구'?3:2+Math.floor(r()*2);
    G.boon54(s,c,k,v);xp=e.stop?20:12
   }else if(r()<.5){xp=master?13+Math.floor(r()*12):r()<.3?20:12;source=master?'mentor':'';work++}
  }else{
   // Approximate career time outside training: 1 in 4 orders and 1 in 4 work, rest unrelated to this stat.
   const p=r();
   if(p<.25){xp=22;work++}
   else if(p<.5){xp=9+Math.floor(9*r());other++}
  }
  if(xp){
   if(tariff){
    const v=s.stats[k],x=s.xp[k];s.xp[k]=0;
    G.gain(s,k,xp,c,source);s.stats[k]=v;s.xp[k]=x+(c.exp[k]||0);
    while(s.stats[k]<100){
     const price=tariff[levels.findLastIndex(n=>n<=s.stats[k])];
     if(s.xp[k]<price)break;
     s.xp[k]-=price;s.stats[k]++
    }
    if(s.stats[k]===100)s.xp[k]=0
   }else G.gain(s,k,xp,c,source);
   idx++;
   if(!old&&c.practice&&practice===24)G.addTrait(s,'성실',c.notes)
  }
  if(ages.includes(16+(t+1)/36)){
   results.push(split?G.K.reduce((v,k)=>v+s.stats[k],0)/5:s.stats[k]);
   if(split)details.push(G.K.map(k=>s.stats[k]))
  }
 }
 return {seed:55400+j,practice,days,work,other,visits,awarded,results,...(split?{details}:{})}
}
function summarize(rows){
 return ages.map((age,i)=>{
  const a=rows.map(r=>r.results[i]).sort((a,b)=>a-b),n=a.length;
  return {age,mean:+(a.reduce((t,v)=>t+v,0)/n).toFixed(2),median:+((a[(n-1)>>1]+a[n>>1])/2).toFixed(2),min:a[0],max:a[n-1]}
 })
}
module.exports={run,summarize,ages,targets,plans,axes};
if(require.main===module){
 const G=require('../load.cjs');
 for(const arg of process.argv.slice(2)){
  const price=[15,20,30,54,...arg.split(',').map(Number)];console.log(price.join('/'));
  for(const p of plans.slice(0,4).concat(plans.slice(-2))){
   const a=summarize(Array.from({length:36},(_,j)=>run(G,'fast',p,'int',j,36,60,'평범한 재능',price)));console.log(p,a.map(r=>r.mean).join('/'))
  }
 }
}
