const A=require('node:assert/strict'),fs=require('node:fs'),G=require(process.env.OLD?'../../v55/tests/load.cjs':'./load.cjs');
const n=Number(process.argv[2]||120),out=process.argv[3]||'new',rows=[];
for(let id=0;id<12;id++){
 const f={};let win=0;
 for(let i=0;i<n;i++){
  let seed=73011+id*17111+i*893;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const s=G.create({kind:'direct',id:'cao',era:194},r);
  s.rank=i%8<2?1:4;s.card='quiet';s.quest=null;
  Object.assign(s.stats,{str:58,cmd:58,int:58});
  Object.assign(s.unit,{size:s.rank===1?10:1000,food:94,morale:98,drill:73,arms:70,type:G.troops[Math.floor(i/4)%7]});
  const style=s.realm.auto.style=['공격','균형','방어','생존'][(i+Math.floor(i/8)*2)%4];
  const act=(a,k)=>{let log=G.command(s,a,k,r);A(!log?.error,a+' '+k+' '+log?.error)};
  act('startwar','border');
  const w=s.war;w.op55={id,region:G.cities[w.site].region,label:G.ops55[id][0],occupy:id===6};
  w.terrain=id===6?'공성전':id===9?'매복전':'야전';
  act('war','0');act('war','3');A(G.validate(s));
  const g=w.grid,o=w.op55,a=g.units[o.actor];
  if(i%2)act('tactic','instant');else while(w.stage===4){act('tactic','auto');A(G.validFront(s))}
  A.equal(w.stage,5);
  const why=w.win?'달성':w.reason==='자진 퇴각'?'철수':!w.friendly?'전멸':!a.side&&(!a.size||!a.morale)?'목표부대 손실':!g.units[0].size?'직속대 붕괴':w.round>=g.limit?'시한':'거점·전력 상실';
  const row={id,i,rank:s.rank,style,win:+w.win,why,left:w.friendly/w.first,own:s.unit.size/w.initialOwn,wall:g.wall,turn:w.round,limit:g.limit,guard:a.size/a.max};
  act('war','0');act('war','0'); A(G.validate(s));
  row.merit=s.realm.reports[0].merit;rows.push(row);win+=row.win;f[why]=(f[why]||0)+1;
 }
 console.log(id,win,n,JSON.stringify(f))
}
fs.writeFileSync(__dirname+'/results56/'+out+'-ops.json',JSON.stringify(rows));
