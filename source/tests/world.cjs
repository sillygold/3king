const fs=require('fs'),G=require('./load.cjs'),assert=require('node:assert/strict');
const run=+process.argv[2]||0,limit=+process.argv[3]||25;
const out=[];
for(let i=run*25;i<run*25+limit;i++){
 let seed=183247*(i+1);
 const r=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const era=[184,190,194,198,200,208,219,234,249,194][i%10],mode=i%10===9?'fiction':'history';
 const s=G.create({era,mode,kind:'free'},r),q=s.realm;
 const view=()=>G.active(s).reduce((obj,{id})=>{
  const a=s.nations[id];for(const k of ['cash','total','grain'])obj[k]+=a[k];
  obj.largest=Math.max(obj.largest,G.empire(s,id).length);
  if(!a.actions)obj.idle++;return obj},{cash:0,total:0,grain:0,largest:0,idle:0});
 const first=view(),recent={};let stable=0;
 let peak=first.largest;
 for(let k=1;k<=720;k++){
  s.phase=k%3;s.turn=Math.floor(k/3);G.tickRealm(s,{notes:[]});
  if(!s.phase){
   for(const {id} of G.active(s)){
    const d=G.ledger(s,id),prev=recent[id];
    recent[id]={total:d.total,land:d.cities,cash:s.nations[id].cash,same:prev&&prev.total===d.total&&prev.land===d.cities&&prev.cash===s.nations[id].cash?prev.same+1:0};
    if(recent[id].same===60)stable++;
    assert(d.reserve>=0&&s.nations[id].cash>=0&&s.nations[id].grain>=0,JSON.stringify({i,k,id,d}));
   }
   for(const key of G.towns){const a=s.land[key];assert(!a.owner||G.exists(s,a.owner));assert(a.garrison>=0&&a.rice>=0&&a.money>=0)}
   if(!(k%36))peak=Math.max(peak,view().largest);
  }
 }
 assert(G.worldOK(s));out.push({i,era,mode,first,last:view(),peak,stable,...q.stats,history:q.history});
 console.log(i,era,q.stats.wars,q.stats.captures,q.stats.eliminated,peak);
}
fs.writeFileSync(__dirname+'/world-'+run+'.json',JSON.stringify(out));
