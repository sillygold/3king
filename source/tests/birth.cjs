const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
let seed=90243;
const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const nations={},rows={},start=Object.keys(G.origins);
for(const [name,weight,m,field] of G.talents)rows[name]={weight,field:field||null,count:0,sum:G.K.map(()=>0),min:100,max:0,potential:0};
for(let i=0;i<50000;i++){
 const picked=G.resolve({kind:'full',mode:'history',era:'random'},r),f=G.factions[picked.fid];
 const ym=picked.start*12+1+(picked.offset||0);
 A(!f.free&&ym>=f.startKey&&ym<=f.endKey);
 nations[f.name]=(nations[f.name]||0)+1;
 const s={age:15+Math.floor(r()*8),stats:{str:0,int:0,cmd:0,pol:0,cha:0},origin:G.pick(start,r),fid:f.id};
 G.initGrowth(s,r);G.seedStats(s,r);
 const x=rows[s.talent];x.count++;
 for(const [j,k] of G.K.entries()){
  const [a,b]=x.field===k?[55,75]:({100:[20,45],120:[25,50],40:[45,65],19:[55,80],1:[65,90]})[x.weight]||[35,60];
  const val=s.stats[k];A(val>=a&&val<=b&&val<=s.cap[k]&&s.cap[k]<=100);
  x.sum[j]+=val;x.potential+=s.cap[k];
  if(!x.field||k===x.field){x.min=Math.min(val,x.min);x.max=Math.max(val,x.max)}
 }
}
const amount=G.list.filter(f=>!f.free).length;
A.equal(Object.keys(nations).length,amount);
const chi=Object.values(nations).reduce((v,x)=>v+(x-50000/amount)**2/(50000/amount),0);
A(chi<125);
for(const x of Object.values(rows))A(Math.abs(x.count-x.weight*50)<5*Math.sqrt(x.weight*50));
let starts=0;
for(const f of G.list){
 for(const mode of ['history','fiction']){
  const s=G.create({kind:f.free?'free':'direct',id:f.id,mode,era:'random'},r);
  A(G.validate(s),f.id);A(G.cities[s.city]);starts++;
 }
}
for(const era of Object.keys(G.eras))for(const kind of ['all','main','minor']){
 const pool=G.available('history',+era,kind);
 if(pool.length)for(let j=0;j<100;j++)A(pool.includes(G.factions[G.resolve({kind,mode:'history',era:+era},r).fid]));
 else A.throws(()=>G.resolve({kind,mode:'history',era:+era},r));
}
console.log(starts,'starts, 50,000 full draws, 50,000 births, chi-square',chi);
fs.writeFileSync(__dirname+'/birth.json',JSON.stringify({rows,nations,chi},null,2));
