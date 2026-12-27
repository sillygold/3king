const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
let seed=51285;
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const ages=[18,20,22,25,30,40],plans=['생활','틈틈이','집중'];
const recorded={},talent={},n=5500;
function fixture(start=16,v=35,t='평범한 재능',cap=80){
 return {age:start,turn:0,traits:[],origin:'농민',talent:t,stats:{str:v},cap:{str:cap},xp:{str:0}};
}
function samples(b,key,k,x){(((b[key]??={})[k]??=[])).push(x)}
function run(s,plan,out){
 let streak=0;
 for(let i=1;i<=864;i++){
  const u=r(),practice=u<[0,.15,.56][plan];streak=practice?streak+1:0;
  if(practice||u< [.22,.32,.82][plan]){
   const c={notes:[],exp:{}};
   if(practice)Object.assign(c,{practice:'str',method52:plan===2?1.5:1,repeat52:Math.max(.86,1-Math.max(0,streak-3)*.025)});
   G.gain(s,'str',practice?13+Math.floor(12*r()):9+Math.floor(9*r()),c);
  }
  if(!(i%36)){s.turn=i/3;const a=G.age(s);if(ages.includes(a)){
   samples(out,plans[plan],a,s.stats.str);samples(talent,s.talent,a,s.stats.str);
  }}
 }
}
const ordinary={};
for(let i=0;i<n;i++){
 const t=G.talents[i%11],cap=(t[1]<=19?90:t[3]==='str'||t[1]===40?80:65)+Math.floor(r()*11);
 run(fixture(16,35,t[0],cap),i%3,recorded);
}
for(let i=0;i<900;i++)run(fixture(16,35,'평범한 재능',65+Math.floor(r()*21)),i%3,ordinary);
function reduce(b){
 for(const plan of Object.values(b))for(const [age,x] of Object.entries(plan)){
  x.sort((a,b)=>a-b);const at=p=>x[Math.floor(p*x.length)];
  plan[age]={n:x.length,mean:+(x.reduce((a,b)=>a+b)/x.length).toFixed(2),p10:at(.1),median:at(.5),p90:at(.9),max:x[x.length-1],hundred:x.filter(v=>v===100).length};
 }
 return b;
}
const gains=[];
for(const start of [35,40,45,50,55,70,80,90]){
 const s=fixture(20,start,'평범한 재능',95);
 for(let i=0;i<72;i++){if(i%7===0)G.gain(s,'str',18,{notes:[],exp:{},practice:'str',method52:1});s.turn=Math.floor((i+1)/3)}
 gains.push([start,s.stats.str,s.xp.str]);
}
const potential=[65,70,75,85].map(cap=>{const s=fixture(20,70,'평범한 재능',cap);G.gain(s,'str',18,{practice:'str',notes:[],exp:{}});A(s.xp.str>0);return [cap,s.xp.str]});
const raw=fs.readFileSync(__dirname+'/v051.json','utf8'),db=new Map([['samgukji.life.v51.1',raw]]),v=G.vault({getItem:k=>db.get(k),setItem:(k,x)=>db.set(k,x)});
const s=v.load(1).state;A.deepEqual(s,JSON.parse(raw).state);A.equal(s.xp.int,44);
G.apply(s,0,null,()=>.45);
const old=s.xp.int,level=s.stats.int;
const log=G.direct(s,{key:'int'},()=>.45);
A.equal(s.xp.int+(s.stats.int-level)*G.need(level),old+log.exp.int);
A(v.save(1,s));A.deepEqual(v.load(1).state,s);A.equal(db.get('samgukji.life.v51.1'),raw);
const results={gains,potential,ordinary:reduce(ordinary),all:reduce(recorded),talent:reduce(talent)};
fs.writeFileSync(__dirname+'/growth52.json',JSON.stringify(results,null,2));console.log(gains,potential);
for(const p of Object.values(ordinary))console.log(Object.values(p).map(x=>x.mean));
