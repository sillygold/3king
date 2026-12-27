'use strict';
const G=require('./load.cjs'),A=require('assert/strict'),fs=require('fs');
const file=__dirname+'/v055.json',before='samgukji.life.v55.1';
function finish(engine,s){
 for(const [op,a] of [['tactic','instant'],['war','0'],['war','0']])A(!engine.command(s,op,a,()=>.37).error);
 return {report:s.realm.reports[0],stats:s.stats,unit:s.unit,xp:s.xp,t:engine.ticks(s)}
}
if(process.env.REMAKE55){
 // Isolate the previous version's global SG object in its own process.
 const H=require('../../v55/tests/load.cjs'),r=()=>.37,id='h_lu',s=H.create({kind:'direct',id:H.fronts[id][1],era:198},r);
 s.turn=H.byId[id].at-1;s.rank=4;s.quest=null;s.card='quiet';s.phase=0;
 Object.assign(s.unit,{size:1000,morale:100,food:100,drill:70,arms:70});
 for(const [a,k] of [['startwar',id],['war','0'],['war','3'],['tactic','auto']])A(!H.command(s,a,k,r).error);
 A.equal(s.war.stage,4);A(H.validate(s));
 fs.writeFileSync(file,JSON.stringify({version:55,time:Date.now(),state:s}));
 fs.writeFileSync(__dirname+'/end055.json',JSON.stringify(finish(H,s)));process.exit()
}
const raw=fs.readFileSync(file,'utf8'),db=new Map([[before,raw]]),v=G.vault({getItem:k=>db.get(k)??null,setItem:(k,val)=>db.set(k,val)},()=>{});
const loaded=v.load(1),s=loaded.state;
A.equal(loaded.version,60);A.equal(loaded.migrated,55);const expected=JSON.parse(raw).state;G.H.init(expected);A.deepEqual(s,expected);
A.equal(s.travel56??'safe','safe');A.equal(s.war.rules56,undefined);
A(v.save(1,s));A.deepEqual(v.load(1).state,s);
const bad=structuredClone(s);bad.war.rules56=2;A(!G.validate(bad));bad.war.rules56=1;A(!G.validate(bad));
A.deepEqual(JSON.parse(JSON.stringify(finish(G,s))),{...require('./end055.json'),report:{...require('./end055.json').report,hero60:null}});
A(v.save(1,s));A.equal(db.get(before),raw);
A.equal(v.load(1).state.realm.reports.length,1);
console.log('PASS V55 active field and settlement, original bytes, no repeated awards');
