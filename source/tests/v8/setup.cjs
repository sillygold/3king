const G=require('../load.cjs'),A=require('assert/strict'),K=G.Kin;
function make(seed=17,rank=4){
 const s=G.create({kind:'direct',era:194,id:'cao'},()=>.32);
 Object.assign(s,{age:21,rank,showCard:false,card:'quiet',quest:null,budget:90,favor:80,life54:'never'});
 s.realm.order=null;
 Object.assign(s.stats,{gold:300,fame:82,str:93,int:92,cha:88,cmd:91});
 s.unit.size=Math.min(700,G.cap(s));G.L.sync(s);
 const k=K.init(s);k.seed=seed;K.inventory(s);A(G.validate(s));return s
}
function meet(s,n='p0'){
 const t=K.tie(s,n);t.travel=5000;K.bond(s,n,96,91);return t
}
function join(s,n='p0'){const t=meet(s,n);A(K.join(s,n),n+' '+K.refusal(s,n));return t}
function marry(s,n='p5'){meet(s,n);A(K.propose(s,n));A(K.wed(s,n,0));A(!K.wed(s,n,0))}
function db(){const raw=new Map(),vault=G.vault({getItem:k=>raw.get(k)||null,setItem:(k,v)=>raw.set(k,v)},()=>{});return {raw,vault}}
function reload(s){const {vault}=db();A(vault.save(1,s),'save '+s.card);const b=vault.load(1)?.state;A(b&&G.validate(b));A.deepEqual(b.kin8,JSON.parse(JSON.stringify(s.kin8)));return b}
function step(s){s.phase=(s.phase+1)%3;if(!s.phase)s.turn++;const c={notes:[]};K.tick(s,c);return c}
module.exports={G,K,A,make,meet,join,marry,db,reload,step}
