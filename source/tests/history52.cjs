const G=require('./load.cjs'),A=require('node:assert/strict'),r=()=>.43;
const s=G.create({kind:'direct',id:'dong',era:190},r);s.age=20;
G.post(s,'장안');A.equal(s.card,'h_league');A.equal(G.current(s).how,'후방 보고');
const token=G.token52(s,G.current(s));
A(!G.current(s).choices.some(o=>/묶는다|선봉|원소/.test(o.label)));
s.fid='cao';A(G.apply(s,0,null,r,token).error);s.fid='dong';
G.patch(s,'동탁').dead=true;A(G.apply(s,0,null,r).error);delete s.npcs.동탁;
const before=s.city;A(!G.apply(s,0,null,r).error);A.equal(s.city,before);A(!s.flags.league);
let checked=0,valid=0;
for(const e of G.hist){
 const t=G.create({kind:'free',id:'farm',era:184},r);t.turn=(e.date-184)*12+e.at-1;t.card=e.id;
 for(const h of G.hist)if(h.date*12+h.at<e.date*12+e.at)t.seen[h.id]=0;
 A(G.cities[G.site52(e.id)]);
 for(const id of [...e.parties,'farm',G.list.find(f=>!f.free&&!e.parties.includes(f.id)&&G.exists(t,f.id)).id]){
  t.fid=id;
  for(const path of ['army','strategist','civil'])for(let i=0;i<=6;i++)for(const city of [G.site52(e.id),G.site52(e.id)==='장안'?'낙양':'장안']){
   t.path=path;t.rank=i;G.post(t,city);
   const cur=G.current(t),matches=G.matches(t,e);
   A.equal(!!cur.choices.length,e.parties.includes(t.fid));
   if(matches){valid++;A(cur.choices.some(c=>!G.choiceIssue(t,c)))}
   if(!e.parties.includes(t.fid))A(!matches);
   if(city!==cur.site)A(!cur.choices.some(c=>c.action==='if'||c.action==='assassin'));
   if(i<3)A(!cur.choices.some(c=>/동맹을 체결|전군을 지휘|연합군을 하나|본대를 이끌/.test(c.label)));
   checked++;
  }
 }
}
console.log(G.hist.length,'history windows',checked,'contexts',valid,'eligible views. Dong in Changan, changed allegiance, death & stale action PASS');
{
 const u=G.create({kind:'direct',id:'dong',era:190},r);
 G.post(u,'장안');
 A(G.depart52(u,'낙양'));A(!G.depart52(u,'허창'));
 const a=G.command(u,'walk','낙양|solo|fast',()=>.95);
 A(!a.error);A(u.trip&&u.trip.path.includes('낙양'));A.notEqual(u.city,'낙양');A(G.ticks(u)>0);A(G.validate(u));
 const db=new Map([['samgukji.life.v54.1','{'],['samgukji.life.v54.1.bak','broken'],['samgukji.life.v51.1',require('fs').readFileSync(__dirname+'/v051.json','utf8')]]);
 const v=G.vault({getItem:k=>db.get(k)}).load(1);A(v.recovered);A.equal(v.state.xp.int,26);G.switch54(v.state,'normal');A.equal(v.state.xp.int,44);A.equal(db.get('samgukji.life.v54.1'),'{');
 console.log('actual trip & corrupt primary and backup recovery OK');
}
{
 const u=G.create({kind:'direct',id:'dong',era:190},r);
 G.post(u,'장안');A(G.apply(u,3,'dong',()=>0).error);A(!G.apply(u,3,'cao',()=>0).error);A.equal(u.fid,'cao');A.equal(u.city,'장안');A(G.validate(u));
 const v=G.create({kind:'direct',id:'dong',era:190},r);
 G.post(v,'장안');G.command(v,'walk','낙양|solo|fast',()=>.95);
 A(!G.command(v,'walk','next',()=>.95).error);A.equal(v.city,'낙양');A.equal(G.current(v).how,'현장');
 const w=G.create({kind:'direct',id:'cao',era:190},r);G.post(w,'낙양');w.card='h_league';
 A(G.current(w).choices[0].label.includes('선봉'));w.rank=5;A(G.current(w).choices[3].label.includes('건의'));
 const actors=[G.create({kind:'free',id:'farm',era:190},r),G.create({kind:'direct',id:'dong',era:190},r),G.create({kind:'direct',id:'cao',era:190},r),G.create({kind:'direct',id:'biao',era:190},r)];
 let n=0,choices=0;
 for(const t of actors)for(const path of ['army','strategist','civil'])for(let rank=0;rank<7;rank++){
  Object.assign(t,{rank,path});
  for(const e of G.events){
   if(e.parties)continue;
   t.card=e.id;n++;
   if(!G.matches(t,e))continue;
   A(!(rank>e.maxRank||rank<e.minRank),e.id);
   A(!e.fids||e.fids.includes(t.fid),e.id);
   const card=G.current(t);A(card.choices.length>=2,e.id);
   for(const c of card.choices){
    if(card.remote)A(!['fight','argue','sparring','kin','lubu','learn','asylum'].includes(c.action),e.id);
    A(!/\{fac\b/.test(c.label),e.id);
   }
   choices++;
  }
 }
 console.log(n,'non-historical contexts;',choices,'matching views. Arrival, coalition, desertion PASS');
}
