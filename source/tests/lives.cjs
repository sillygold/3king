/* Run the production engine. Each cohort has an isolated deterministic stream. */
const G=process.env.BUILD ? require('./v93/inline.cjs')(process.env.BUILD) : require('./load.cjs');
const fs=require('fs'),assert=require('node:assert/strict');
// With no arguments run a short, clearly labeled smoke test. Full = all eight original cohorts.
if(!process.argv[2]||['quick','full'].includes(process.argv[2])){
 const mode=process.argv[2]||'quick';
 for(let i=0;i<8;i++){
  const res=require('node:child_process').spawnSync(process.execPath,[__filename,String(i),mode==='full'?'625':'1'],{stdio:'inherit'});
  assert.equal(res.status,0,'lives-'+mode+' group '+i);
 }
 console.log('PASS lives-'+mode,mode==='full'?5000:8);process.exit(0)
}
const group=Number(process.argv[2]),count=Number(process.argv[3]||625);
assert(Number.isInteger(group)&&group>=0&&group<8&&Number.isInteger(count)&&count>0);
const profile=['일반','무력 집중','지력 집중','균형','전쟁','인맥','상업','천재 집중'][group];
const primary=['int','str','int','cmd','cmd','cha','pol','int'][group];
const values=s=>G.K.map(k=>s.stats[k]);
const levels=[16,18,20,23,25,29,30,40,50];
const result={group,profile,primary,count,ticks:0,moves:0,cards:0,training:0,visits:0,wars:0,battles:0,errors:0,stories:0,exhaust:0,early:0,life:[]};
let seed;
const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function choose(s,e){
 const options=e.choices.map((o,i)=>({o,i})).filter(({o})=>!G.choiceIssue(s,o));
 let {o,i}=G.pick(options,r);
 if(e.id==='promote'||e.id==='rescue'&&s.stats.gold>=25||e.id==='medical'&&s.stats.gold>=10)({o,i}=options[0]);
 const target=['offer','exile','work','desert52'].includes(o.action)?G.pick(G.targets(s,o),r)?.id:null;
 result.cards++;
 return G.apply(s,i,target,r)
}
function step(s){
 const p=s.stats,act=(key,opts={})=>G.direct(s,G.K.includes(key)&&p[key]>=100?{key:'work'}:{key,...opts},r);
 if(!s.war&&G.required(s))return choose(s,G.current(s));
 if(s.war?.stage===4)return G.command(s,'field',p.hp<24?'8':G.pick(['0','1','5','6'],r),r);
 if(s.war)return G.command(s,'war',s.war.stage===1?'3':'0',r);
 if(p.hp<36||p.stress>=78||s.conditions.중상||s.conditions.전염병)return act(p.gold>=12&&(p.hp<36||s.conditions.중상||s.conditions.전염병)?'treat':'rest');
 if(p.gold<10)return act('work');

 if(s.trip||s.quest?.city&&s.city!==s.quest.city){
  const arg=s.roadEvent?'wait':s.trip?'next':s.quest.city+'|solo|fast';
  const leg=G.command(s,'walk',arg,r);
  if(leg.error){assert.match(leg.error,/군량|여비|경로/);return act('work')}
  return leg
 }
 if(s.quest&&s.quest.step!==4)return G.command(s,'quest',s.quest.step===2?2:0,r);
 const v=r();
 if(group===4&&!G.factions[s.fid].free){
  if(G.cap(s)&&s.unit.size<G.cap(s)*.6&&v<.7){const a=G.command(s,'unit','모집',r);if(!a.error)return a}
  if(s.unit.food<50&&G.cap(s)){const a=G.command(s,'unit','보급',r);if(!a.error)return a}
  if(v<.54){const a=G.command(s,'startwar','border',r);if(!a.error)return a}
 }
 if(group===6&&v<.75){
  if(v<.2)return act('finance');
  return act('work');
 }
 if(group===5&&v<.63){
  const n=G.ruler(s)||s.favorites[0];
  if(n&&!G.issue(s,{key:'visit',name:n}))return act('visit',{name:n});
  if(n&&G.alive(s,n)&&!s.npcs[n]?.prisoner)return G.command(s,'letter',n,r);
  return act('cha');
 }
 if(v<[.12,.72,.72,.63,.69,.87,.9,.72][group]){
  const k=group===3||group===0?G.pick(G.K,r):primary;
  return act(k,{focus:r()<.7});
 }
 if(v<.77)return group===0&&r()<.4?G.command(s,'explore','',r):act('work');
 if(v<.87)return G.command(s,'explore','',r);
 return choose(s,G.current(s));
}
const start=Number(process.argv[4]||0);
for(let i=start;i<start+count;i++){
 seed=123102+group*321947+i*478;
 const s=G.create(group===6?{kind:'free',era:194,id:'trade'}:{kind:'full',path:group===2||group===7?'civil':'army'},r);
 s.age=16;
 if(group===7){
  s.talent=i%20===0?'백년에 한 번 나올 천재':'시대의 천재';
  G.seedStats(s,r);
  for(const k of G.K)s.cap[k]=Math.max(s.cap[k],90+Math.floor(r()*11))
 }
 s.card=G.draw(s,r);
 const record={talent:s.talent,samples:{16:values(s)}};
 let early=false;
 for(let j=0;!s.end&&G.age(s)<50&&j<=1800;j++){
  const at=G.ticks(s),e=s.card,round=s.war?.stage===4?s.war.round:null;
  let log=step(s);
  if(s.battle)result.battles++;
  while(s.battle)log=G.fight(s,G.autoChoice(s),r);
  if(round!==null&&s.war?.round===round+1)assert.equal(G.ticks(s)-at,s.war.stage===5||s.war.round%4===0?1:0);
  assert(log&&!log.error&&(G.ticks(s)>at||round!==null&&s.war?.round===round+1),[profile,i,j,e,s.card,s.fid,log?.error].join(' '));
  result.moves++;
  if(j%100===0||s.end)assert(G.validate(s),[profile,i,j,s.card,s.fid,s.turn,JSON.stringify(log)].join(' '));
  const a=G.age(s);
  if(!s.end&&levels.includes(a)&&!record.samples[a])record.samples[a]=values(s);
  if(a<30&&Math.max(...values(s))===100)early=true;
 }
 assert(s.end||G.age(s)>=50);assert(G.validate(s),[profile,i,s.card,s.turn].join(" "));
 result.early+=+early;result.visits+=s.count.visits;result.training+=s.count.training;result.wars+=s.wars;result.stories+=s.count.completed;result.exhaust+=s.exhaustions;result.ticks+=G.ticks(s);
 record.stop=G.age(s);record.end=s.end;record.money=s.stats.gold;result.life.push(record);
 if(process.env.LIFE_DIR){const path=process.env.LIFE_DIR+"/"+group+"-"+i;fs.writeFileSync(path+".tmp",JSON.stringify({seed:123102+group*321947+i*478,group,i,age:record.stop,end:record.end||null,early,ticks:G.ticks(s)}));fs.renameSync(path+".tmp",path+".json")}
 if(i%20===19)console.log(profile,i+1,result.moves)
}
console.log(profile,count,'ok',result.moves,'moves',result.early,'early 100s');
if(count===625&&!start)fs.writeFileSync(__dirname+'/cohort-'+group+'.json',JSON.stringify(result));

