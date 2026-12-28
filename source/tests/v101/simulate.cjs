'use strict';
const fs=require('node:fs'),A=require('node:assert/strict');
const {ages,targets,axes,plans,run,summarize}=require('./schedule.cjs');
const G=require('../v93/inline.cjs')('SamgukjiSurvival-v1.0.1-WebFinal.html');
const out=[],raw=[];
for(const mode of ['hero','fast','real','normal']){
 for(const [role,stat] of Object.entries(axes))for(const plan of plans){
  const rows=Array.from({length:36},(_,j)=>run(G,mode,plan,stat,j));
  for(const v of rows){
   A(v.results.length===8&&v.results.every((x,i)=>x<=100&&x>=(v.results[i-1]||60)));
   A(new Set(v.awarded).size===v.awarded.length);
   const rate=v.practice/864;A(plan.includes('집중')?rate>=.4&&rate<=.6:rate>=.15&&rate<=.25);
  }
  const summary=summarize(rows);
  if(mode==='hero'&&stat==='int'&&plans.indexOf(plan)<4){
   summary.forEach(({mean,median},k)=>{
    const [lo,hi]=targets[+plan.includes('집중')][k];
    A(mean>=lo&&mean<=hi&&median>=lo&&median<=hi,JSON.stringify({plan,k,lo,hi,mean,median}))
   })
  }
  const id='workload/'+mode+'/'+stat+'/'+plans.indexOf(plan);
  out.push({id,name:role+' · '+plan,stat,mode,plan,count:rows.length,summary});
  raw.push({id,rows});
 }
}
A.equal(raw.reduce((n,b)=>n+b.rows.length,0),7776);
const check=out.filter(r=>r.mode==='hero'&&r.stat==='int');
console.table(check.map(v=>[v.plan,...v.summary.map(x=>x.mean)]));
fs.writeFileSync('evidence/paths101.json',JSON.stringify(raw));
fs.writeFileSync('evidence/sim101.json',JSON.stringify({ages,targets,out},null,1));
console.log('PASS',raw.length*36,'paths');
