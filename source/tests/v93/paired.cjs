// Match dates, profiles, years and random streams. Resolve no prompt on the player's behalf.
const {G,K,A,marry,join}=require('../v8/setup.cjs'),fs=require('fs');
const V=require('../hero/engine.cjs')(__dirname+'/../fixtures/v092.html');
const rows=[];
for(let i=0;i<300;i++){
 const id=['cao','lu','biao','teng','kong','zan','shao','liu'][i%8],stat=G.K[i%5];
 for(let m=0;m<4;m++){
  let seed=99147+i*17139;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const H=m?G:V;
  const s=H.create({kind:'direct',id,era:194},r);
  Object.assign(s,{age:22,rank:3,showCard:false,quest:null,card:'quiet',favor:48,budget:45});
  Object.assign(s.stats,{gold:240,fame:29,merit:48,[stat]:[60,68,75,82][Math.floor(i/8)%4]});
  s.unit.size=400;H.L.sync(s);
  if(m>=2){
   let k=K.init(s);K.inventory(s);k.seed=i+175;join(s);K.role(s,'p0',4);k.auto={p0:0,gold:0,budget:4};
   if(m===3){marry(s);A(K.establish(s,'동산',1))}
  }
  const b=s.run55=H.begin55(s,{task:stat,limit:9});
  let steps=0;
  while(!b.finished){
   const t=H.ticks(s);H.step55(s,b,r);
   if(t!==H.ticks(s)){A.equal(t+1,H.ticks(s));steps++}
   if(H.required(s)||s.war||s.captive||s.stats.hp<27||s.realm.order?.column||(m&&K.pending(s)?.urgent&&H.H.safe(s)))A(b.stop&&b.finished)
  }
  const result=H.result55(s,b);A.equal(result.days,steps*10);
  rows.push({i,id,stat,m,days:result.days,stop:result.stop})
 }
}
fs.writeFileSync('evidence/paired93.json',JSON.stringify(rows));
for(let m=0;m<4;m++){let a=rows.filter(x=>x.m===m);console.log(m,a.filter(x=>x.days===90).length,a.map(x=>x.days).sort((a,b)=>a-b)[150])}
