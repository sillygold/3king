// Supplement the controlled workload with elapsed world time. Only set up the initial benchmark.
const fs=require('node:fs'),A=require('node:assert/strict'),G=require('../load.cjs');
const output=process.env.BUILD?.endsWith('/v100.html')?'evidence/career100.json':'evidence/career101.json';
const out=[],ages=[18,20,23,25,28,30,35,40];
for(const focused of [false,true])for(let i=0;i<36;i++){
 let seed=1340+378194*i;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const target=focused?.4+(i+.5)*.2/36:.15+(i+.5)*.1/36;
 const s=G.create({kind:'direct',mode:'history',id:'cao',era:194,origin:'농민'},rand);
 s.age=16;s.talent='평범한 재능';s.stats.int=60;s.cap.int=75;s.traits=['자립심'];s.equip={};
 let n=0,grounds=0;
 const row={focused,seed,target,samples:[]};out.push(row);
 for(const age of ages){
  while(G.age(s)<age&&!s.end){
   const tick=G.ticks(s),p=s.stats;
   const act=(key,extra={})=>G.direct(s,{key,...extra},rand);
   if(G.required(s)){
    const e=G.current(s),q=e.choices.findIndex(o=>!G.choiceIssue(s,o)&&!['offer','exile','work'].includes(o.action));
    const k=q<0?0:q;
    const dest=['offer','exile','work'].includes(e.choices[k].action)?G.targets(s,e.choices[k])[0]?.id:null;
    G.apply(s,k,dest,rand)
   }else if(p.hp<=39||p.stress>=78||s.conditions.중상||s.conditions.전염병){
    act(p.gold>9&&(p.hp<=39||s.conditions.중상||s.conditions.전염병)?'treat':'rest')
   }else if(p.gold<8)act('work');
   else if(s.quest&&s.quest.step!==4)G.command(s,'quest',s.quest.step===2?2:0,rand);
   else if(n<(tick+1)*target&&p.int<100){
    const focus=rand()<.25;
    if(!act('int',{focus})?.error){n++;grounds+=+focus}
   }else{const v=rand();if(v<.58)act('work');else if(v<.76)G.command(s,'explore','',rand);else act('rest')}
   while(s.battle)G.fight(s,G.autoChoice(s),rand);
   if(G.ticks(s)===tick&&!s.end)act('rest');
   if(G.ticks(s)===tick&&!s.end){row.block=[age,tick,s.card];break}
  }
  if(s.end||row.block){row.end=s.end;break}
  A(G.validate(s));row.samples.push({age,int:s.stats.int,elapsed:G.ticks(s),n,grounds})
 }
 fs.writeFileSync(output,JSON.stringify(out));console.log(focused,i,row.samples.length,row.block||'',row.samples.map(r=>r.int).join('/'))
}
