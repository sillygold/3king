const {G,K,A,D,N}=require('./base.cjs'),fs=require('fs');
const rows=[];
for(let i=0;i<+(process.argv[2]||36);i++){
 let seed=50101+215534*i;
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),free=i%6===0;
 const s=G.create({kind:free?'free':'direct',era:194,id:free?'trade':'cao',path:'army'},r);
 const rec={i,free,seed,initial:{...s.stats},start:s.fid};
 K.init(s);
 const act=(key,name)=>G.direct(s,{key,name},r),cmd=(op,v)=>G.command(s,op,v,r);
 function step(){
  const p=s.stats,q=s.realm.order,l=G.ruler(s),k=s.kin8;
  if(s.battle)return G.fight(s,G.autoChoice(s),r);
  if(s.war)return s.war.stage===4?cmd('field',p.hp<28?'8':'1'):cmd('war',s.war.stage===1?'3':'0');
  if(G.required(s)||s.showCard&&['promote','fall'].includes(s.card)){
   const opts=G.current(s).choices.map((o,i)=>({o,i})).filter(({o})=>!G.choiceIssue(s,o));
   const {o,i}=opts[0];return G.apply(s,i,['offer','exile','work','desert52'].includes(o.action)?G.targets(s,o)[0]?.id:null,r)
  }
  if(p.hp<38||p.stress>72||s.conditions.중상||s.conditions.전염병)return act(p.gold>20?'treat':'rest');
  if(s.trip)return cmd('walk',s.roadEvent?'wait':'next');
  if(p.gold<30)return act('work');
  if(K.list(s).length){
   rec.join??=G.ticks(s);
   const a=N.preview(s,free?1:2);
   if(!a.why.length&&N.found(s,a.m,a.n)){rec.founded=true;return}
   if(free&&p.gold>=95&&p.fame>=50&&p.cmd>=80&&a.n&&s.city!==a.n)return cmd('walk',a.n+'|solo|fast')
  }else if(K.cap(s)){
   const n=Object.keys(K.people).find(x=>K.local(s,x));
   if(n){if(K.join(s,n))return;const t=k.ties[n];if(!t||t.trust<85){const c=K.interact(s,n,'aid');if(c)return G.complete(s,c,r)}}
  }
  if(!free&&!s.gov91?.post&&D.seats(s,2).length){const a=D.seats(s,2);if(D.appoint(s,2,a.includes(s.city)?s.city:a[0])){rec.post=G.ticks(s);return}}
  if(!free&&q){
   if(!q.stage)return cmd('court','yes');
   if(!q.column&&q.city!==s.city&&G.plan53(s).slack>=0)return cmd('walk',q.city+'|solo|fast');
   return cmd('court','work')
  }
  if(p.cmd<85)return act('cmd');
  if(p.cha<76)return act('cha');
  if(!free&&s.favor<70&&l&&!G.issue(s,{key:'visit',name:l}))return act('visit',l);
  if(p.gold<130)return act('work');
  if(!free&&p.fame<50&&r()<.45)return cmd('startwar','border');
  if(free&&p.fame<50)return r()<.5?act('work'):cmd('explore','');
  return act(p.str<95?'str':'work')
 }
 for(let j=0;j<580&&!s.end&&!rec.founded;j++){
  try{const log=step();if(log?.error){rec.lastError=log.error;if(!s.battle&&!s.war&&!G.required(s))act(s.stats.hp<40?'rest':'work')}}
  catch(e){rec.error=e.stack.slice(0,230);break}
 }
 rows.push({...rec,age:G.age(s),fid:s.fid,turn:s.turn,gold:s.stats.gold,fame:s.stats.fame,merit:s.stats.merit,cmd:s.stats.cmd,favor:s.favor,rank:s.rank,city:s.city,war:s.wonWars,valid:G.validate(s),why:s.crown92?[]:N.preview(s,free?1:2).why});
 console.log(i,JSON.stringify(rows.at(-1)).slice(-310));fs.writeFileSync('evidence/natural92.json',JSON.stringify(rows))
}
