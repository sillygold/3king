const battle=require('../v7/battles.cjs'),fs=require('fs'),A=require('assert/strict');
for(const id of ['h_lu','h_zan']){
 let wins=0,left=0,early=0,strategic=0,withdraw=0;
 for(let i=3;i<240;i+=4){
  const {s,go,start}=battle(id,0,i),w=start();go('tactic','instant');A.equal(w.stage,5);
  if(w.win)wins++;left+=s.unit.size;if(w.strategic55)strategic++;
  if(w.withdraw55){withdraw++;if(w.round<=5)early++}
 }
 console.log(id,{wins,left,early,strategic,withdraw})
}
