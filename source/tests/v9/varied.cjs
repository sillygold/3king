const {G,A}=require('../v8/setup.cjs'),fs=require('fs');
const V=require('../hero/engine.cjs')(__dirname+'/../fixtures/v08.html');
const rows=[];
for(let i=0;i<240;i++){
 const era=[190,194,200,208][i%4],stat=G.K[i%5];
 for(let mode=0;mode<=3;mode++){
  const H=mode?G:V;
  let seed=20301+i*789259;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const s=H.create({kind:'direct',era,id:'cao'},r);
  Object.assign(s,{age:24,rank:4,showCard:false,quest:null,card:'quiet',favor:79,budget:50});
  Object.assign(s.stats,{gold:240,fame:50,pol:78,merit:170,[stat]:65+i%35});
  s.unit.size=900;H.L.sync(s);s.realm.order=null;
  s.stats.pol=Math.max(78,s.stats.pol);if(mode===2)A(G.Prov.appoint(s,2,G.Prov.seats(s,2)[0]),[i,era,s.fid,s.city]);
  if(mode===3){A(G.Prov.tickStop(s));A(G.Prov.appoint(s,2,G.Prov.seats(s,2)[0],"keep"));A(!G.Prov.tickStop(s))}
  const b=s.run55=H.begin55(s,{task:stat,limit:9});
  while(!b.finished){
   H.step55(s,b,r);
   if(H.required(s)||s.war||s.captive||s.realm.order?.column||mode&&G.Prov.tickStop(s))A(b.stop&&b.finished)
  }
  const v=H.result55(s,b);rows.push({i,mode,stat,era,days:v.days,stop:v.stop})
 }
}
fs.writeFileSync('evidence/varied91.json',JSON.stringify(rows));console.log('PASS',rows.length)
