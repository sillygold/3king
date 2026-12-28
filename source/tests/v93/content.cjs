const {X,G,N,A,multi,finish,almost,reload,tick}=require('./setup.cjs'),fs=require('fs'),rows=[];
for(const e of [...X.events,...X.arcs])for(const branch of (e.mid?[0,1,2,3]:[0,1])){
 const i=e.i;
 const a=e.mid?(i<3?0:i===3?1:i===7||i>=8?2:1):i<20?0:i>=50?2:1;
 const s=a===0?multi(799):a===1?almost(3):finish(7,true);
 if(a===0)A(X.call(s,1,'jue'));
 if(a===1){A(X.petition(s));A(X.king(s,'한왕'));for(const u of s.gov91.forces[0].units)u.xp=801}
 const steps=[];
 for(let k=0;k<(e.mid?3:1);k++){
  const z=X.stories(s).find(x=>x.id===e.id);A(z,[e.id,k]);
  const pick=k===2?branch>>1:branch%2; A(X.choose(s,e.id,pick));A(!X.choose(s,e.id,pick));steps.push([z.text,...z.options[pick]]);reload(s);
  s.phase=(s.phase+1)%3;if(!s.phase)s.turn++
 }
 A(!X.choose(s,e.id,branch));rows.push({id:e.id,branch,steps});
}
for(const e of X.arcs){const a=rows.filter(r=>r.id===e.id);A.notEqual(a[0].steps[1][0],a[1].steps[1][0]);A.notEqual(a[0].steps[2][2],a[2].steps[2][2])}
A.equal(new Set(X.events.map(e=>e.text)).size,60);
fs.writeFileSync('evidence/tales93.json',JSON.stringify(rows));console.log('PASS',rows.length)
