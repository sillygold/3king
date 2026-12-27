// Hold intelligence, talent, age and starting faction constant. All turns use the game engine.
const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
let seed;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const rows=[];
{
 const s=G.create({kind:'free',id:'farm',era:194},()=>.54);
 s.card='quiet';s.quest=null;s.stats.int=99;s.stats.gold=90;s.xp.int=G.need(99,s)-1;
 const t=G.ticks(s);
 A(!G.direct(s,{key:'int'},()=>.54).error);A.equal(s.stats.int,100);A.equal(G.ticks(s),t+1);
 const saved=structuredClone(s);
 for(const focus of [false,true]){
  A.match(G.direct(s,{key:'int',focus},()=>.54).error,/최고 단계/);
  A.deepEqual(s,saved);
 }
 A(!G.direct(s,{key:'cmd'},()=>.54).error);A.equal(G.ticks(s),t+2);A.equal(s.stats.int,100);
 console.log('99 → 100, full state unchanged on retry, alternate training PASS')
}
for(const [j,profile] of ['수련 없이 일과 탐험','일반','병법 집중','15세 일반'].entries()){
 const starts=j===3?15:16,report={profile,starts,years:{},total:150};
 for(let i=0;i<report.total;i++){
  seed=1340+378194*i;
  const s=G.create({kind:'direct',mode:'history',id:'cao',era:194,origin:'농민'},rand);
  s.age=starts;s.talent='평범한 재능';s.stats.int=35;s.cap.int=80;s.traits=['자립심'];s.equip={};
  for(let a=starts;a<=23;a++){
   while(G.age(s)<a&&!s.end){
    const tick=G.ticks(s),p=s.stats;
    const act=(key,extra={})=>G.direct(s,G.K.includes(key)&&p[key]===100?{key:'work'}:{key,...extra},rand);
    if(G.required(s)){
     const e=G.current(s),q=e.choices.findIndex(o=>!G.choiceIssue(s,o)&&!['offer','exile','work'].includes(o.action));
     const k=q<0?0:q;
     const dest=['offer','exile','work'].includes(e.choices[k].action)?G.targets(s,e.choices[k])[0]?.id:null;
     G.apply(s,k,dest,rand);
    }else if(p.hp<=39||p.stress>=78||s.conditions.중상||s.conditions.전염병){
     act(p.gold>9&&(p.hp<=39||s.conditions.중상||s.conditions.전염병)?'treat':'rest');
    }else if(p.gold<8)act('work');
    else if(s.quest&&s.quest.step!==4)G.command(s,'quest',s.quest.step===2?2:0,rand);
    else {
     const x=rand();
     if(x<(j===2?.66:j===0?0:.12))act(j===2?'int':G.pick(G.K,rand),{focus:j===2});
     else if(x<.74)act('work');
     else if(x<.86)G.command(s,'explore','',rand);
     else act('rest');
    }
    while(s.battle)G.fight(s,G.autoChoice(s),rand);
    A(G.ticks(s)>tick,[j,i,tick,s.card,p.int].join(' '));
   }
   A(G.validate(s));
   if(!s.end)(report.years[a]??=[]).push(s.stats.int);
  }
 }
 const vals=report.years[23];
 console.log(profile,vals.length,vals.reduce((x,y)=>x+y)/vals.length);
 rows.push(report);
}
fs.writeFileSync(__dirname+'/youth.json',JSON.stringify(rows));
