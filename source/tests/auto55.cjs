const fs=require('fs'),A=require('assert/strict'),old=!!process.env.BASE54,G=require(old?'../../v54/tests/load.cjs':'./load.cjs');
let seed;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const groups=['평시','전시','재야','병사','중급','고위','수련','군령','병사 훈련','평시 구간'];
const rows=[];
for(const [i,group] of groups.entries())for(const limit of [1,3,9])for(let rep=0;rep<40;rep++){
 seed=44137+rep*31+i;
 const id=['biao','liuyu','farm','cao','zan','shao','liu','dong','lu','farm'][i];
 const s=G.create({kind:G.factions[id].free?'free':'direct',id,era:[6,8].includes(i)?194:190},r);
 s.stats.gold=150;s.card='quiet';s.quest=null;
 if([4,5,8].includes(i)){s.rank=i===5?5:3;s.unit.size=400;s.budget=250;s.unit.food=96;s.unit.drill=15}
 if(i===1)G.issueOrder(s,true,{fid:'zan',target:s.fid,to:s.city,uid:50});
 if(i===9){s.history54='open';s.realm.saga54.next=12}
 const plan={task:i===7?'jobs':i===8?'train':i===0||i===2?'work':'int',limit};
 let writes=0,checked=0;
 let v;
 if(old)v=G.advance54(s,plan,r);
 else{
  const db=new Map(),vault=G.vault({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},()=>{});
  const b=s.run55=G.begin55(s,plan);
  while(!b.finished){
   const before=G.ticks(s);
   G.step55(s,b,r);
   if(before===G.ticks(s))break;
   A.equal(before+1,G.ticks(s));writes++;
   A(vault.save(1,s),JSON.stringify([group,s.card,b.stop,G.ticks(s),s.realm.order]));
   const copy=vault.load(1).state;A.equal(G.ticks(copy),G.ticks(s));A.deepEqual(copy.xp,s.xp);A.equal(copy.card,s.card);
   if(G.mustStop55(s)){A(b.finished&&b.stop);checked++}
  }
  v=G.result55(s,b);A.equal(writes*10,v.days);
 }
 rows.push({group,limit,days:v.days,stop:v.stop,writes,checked,war:s.realm.stats.wars});
}
fs.writeFileSync(__dirname+'/'+(old?'prior-':'')+'auto55.json',JSON.stringify(rows));
for(const g of groups){const a=rows.filter(x=>x.group===g&&x.limit===9);console.log(g,a.filter(x=>x.days===90).length,a.slice(0,2).map(x=>x.stop))}
