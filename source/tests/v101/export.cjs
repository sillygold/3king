const fs=require('node:fs'),A=require('node:assert/strict');
module.exports=function(G,emit){
 const modes=Object.keys(G.paces);
 emit('growth',Array.from({length:101},(_,i)=>({
  id:'ability/'+i,name:'능력치 '+i,level:i,...Object.fromEntries(modes.map(m=>[m,G.need(i,{pace:m})])),
  other:G.need(i,{pace:'normal'})
 })));
 emit('growth-modes',modes.map(pace=>({
  id:'pace/'+pace,name:G.paces[pace],pace,defaultForNew:pace===G.defaultPace,
  legacyOnly:pace==='normal',costColumn:pace,earnModel:G.quick54({pace})?'fast':pace,
  repeatPenalty:!G.quick54({pace}),auto:0.9,solo:1,ground:1.5,cap:100
 })));
 const stats=JSON.parse(fs.readFileSync('evidence/sim101.json','utf8'));
 A.equal(stats.out.reduce((n,a)=>n+a.count,0),7776);
 emit('growth-simulation',stats.out);
 const cases=[];
 for(const level of [1,29,30,39,40,49,50,59,60,69,70,79,80,84,85,89,90,94,95,97,98,99,100])for(const pace of modes){
  const price=G.need(level,{pace});
  const state={stats:{int:level},xp:{int:Math.floor(price/2)},cap:{int:75},pace,traits:[],age:20,turn:0,phase:0,origin:'농민',talent:'평범한 재능'};
  for(const [source,method,value] of [['practice',1,19],['practice',.9,19],['practice',1.5,19],['mentor',null,23],['history',null,108],['war',null,30]]){
   const s=structuredClone(state),ctx={notes:[],exp:{}};
   if(method)Object.assign(ctx,{practice:'int',method52:method});
   G.gain(s,'int',value,ctx,source);
   cases.push({id:['grow',level,pace,source,method||0].join('/'),name:'지력 경험치',input:{state,key:'int',source,method,value},random:[],
    expected:{price,earned:ctx.exp.int||0,xp:s.xp.int,level:s.stats.int,cap:s.cap.int}})
  }
  const s=structuredClone(state);for(const k of G.K){s.stats[k]=level;s.xp[k]=state.xp.int}
  const to=pace==='hero'?'fast':'hero';G.switch54(s,to);
  const after=s.xp.int;G.switch54(s,pace);A.equal(s.xp.int,state.xp.int);
  cases.push({id:'switch/'+level+'/'+pace,name:'진척률 왕복',input:{level,pace,xp:state.xp.int,to},random:[],expected:{after,returned:s.xp.int,level:s.stats.int}})
 }
 emit('growth-vectors',cases)
}
