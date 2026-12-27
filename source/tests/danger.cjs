// Controlled policies for actual front-line duels. No edits to character stats.
const G=require('./load.cjs'),A=require('node:assert/strict'),fs=require('node:fs');
let seed;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const rows=[];
for(const aggressive of (process.env.SINGLE?[true]:[false,true])){
 const out={aggressive,n:100,alive:0,duels:0,captured:0,ends:{},turns:0,loot:0};
 for(let i=Number(process.env.SINGLE||0);i<out.n;i++){
  seed=678734+i*3423;
  const s=G.create({kind:'direct',mode:'history',id:'cao',era:194},rand);
  while(!s.end&&s.turn<120){
   const tick=G.ticks(s),cmd=(key,arg)=>G.command(s,key,arg,rand),act=key=>G.direct(s,{key},rand);
   const field=s.war?.stage===4,round=s.war?.round;
   if(G.required(s)&&!s.war){
    const e=G.current(s);
    const valid=e.choices.map((c,i)=>({c,i})).filter(({c})=>!G.choiceIssue(s,c));
    let v=valid.find(({c})=>!['exile','work','offer','desert52','trial'].includes(c.action))||valid[0];
    if(e.id==='rescue'){
     out.captured++;
     v=valid.find(({i})=>i===(aggressive?1:0))||valid.find(({i})=>i===2);
    }
    const dest=['exile','work','offer','desert52'].includes(v.c.action)?G.targets(s,v.c)[0]?.id:null;
    G.apply(s,v.i,dest,rand);
   }else if(field){
    if(aggressive&&!s.war.challenged&&G.choice51(s,10).length){A(cmd('field','7').battle);out.duels++}
    else cmd('field',s.stats.hp<22?'8':'5');
   }else if(s.war)cmd('war',s.war.stage===1?'3':'0');
   else if(s.stats.hp<(aggressive?25:42)||s.conditions.중상||s.conditions.전염병){
    act(s.stats.gold>=9?'treat':'rest');
   }else if(s.stats.stress>=80)act('rest');

   else if(s.stats.gold<25)act('work');
   else if(G.cap(s)&&s.unit.food<50&&!cmd('unit','보급').error){}
   else if(G.cap(s)&&s.unit.size<G.cap(s)*.5&&!cmd('unit','모집').error){}
   else if(cmd('startwar','border').error)act('work');
   while(s.battle)G.fight(s,G.autoChoice(s,'균형'),rand);
   out.turns++;A(out.turns<out.n*2100,'non-progressing test policy');
   if(field&&s.war?.round===round+1){
    const expected=s.war.stage===5||s.war.round%4===0?1:0;
    A.equal(G.ticks(s)-tick,expected);
   }else A(G.ticks(s)>tick||s.end,[i,tick,s.card,s.war?.stage,s.log[0]?.choice].join(' '));
   if(s.end||s.captive||s.turn%6===0){
    if(!G.validate(s))fs.writeFileSync(__dirname+'/results56/fail-danger.json',JSON.stringify(s));
    A(G.validate(s),[i,tick,s.card,s.fid,JSON.stringify(s.log[0])].join(' '));}
  }
  if(!s.end)out.alive++;else out.ends[s.end]=(out.ends[s.end]||0)+1;
  out.loot+=s.foundGear;
 }
 console.log(JSON.stringify(out));rows.push(out)
}
if(!process.env.SINGLE)fs.writeFileSync(__dirname+'/danger.json',JSON.stringify(rows,null,2));
