const {G,K,A,make,meet,join,marry,reload,step}=require('./setup.cjs'),fs=require('fs');
const services=[],families=[];
for(let i=0;i<100;i++){
 let s=make(i*12377+514),k=s.kin8;
 s.budget=380;K.establish(s,'고씨',0);
 const wait=1+i%9;
 for(let j=0;j<wait;j++)step(s);
 const trainer=join(s);join(s,'p14');join(s,'p28');
 K.role(s,'p0',4);K.role(s,'p14',11);K.role(s,'p28',6);
 k.auto={gold:0,budget:320,p0:0,p14:4,p28:8};
 if(i%4===0){
  const n='조운';G.patch(s,n).fid=null;s.city=G.place(s,n);s.location=G.cities[s.city].region;G.bond(s,n,80,60);A(K.join(s,n))
 }
 const sum=()=>['p0','p14','p28'].flatMap(n=>G.K.map(x=>K.profile(s,n)[x])).reduce((a,b)=>a+b);
 const start=sum();
 for(let j=wait;j<360;j++){
  step(s);if(j===180){s=reload(s);k=s.kin8}
 }
 A(G.validate(s));A(s.budget>=60);
 services.push({first:k.first*10,number:K.list(s).length,gain:sum()-start,history:s.retainers.length,...k.counts,loyalty:K.list(s).map(n=>k.ties[n].loyal),unit:s.legion.units[0].xp})
}
for(let i=0;i<240;i++){
 let s=make(i*5327+891);K.establish(s,'가문',0);
 if(i<220)marry(s);
 if(i<200)K.birth(s,i%2+1);
 let num=0,education=0;
 for(let j=1;j<=864;j++){
  step(s);
  if(s.kin8.baby){const id=K.welcome(s,'하연'+(++num));A(id);A(!K.welcome(s,'중복'));s.kin8.kids[id].focus=i%7}
  if(!(j%36)){
   A(K.valid(s));
   for(const id of K.childIDs(s)){
    const a=s.kin8.kids[id],age=K.profile(s,id).age;A.equal(age,Math.floor((j-a.born)/36));
    if(age<18){A(!K.heirs(s).includes(id));A(!K.career(s,id,1))}
    if(age>=6&&age<18)education++
   }
  }
  if(j===432)s=reload(s)
 }
 const adult=K.heirs(s);if(i<200){A(adult.length&&education);A.equal(K.childIDs(s).length,num);A(K.inherit(s,adult[0]));A(!K.inherit(s,adult[0]));A(G.validate(s))}else A.equal(num,0);
 families.push({i,num,education,adults:adult.length,age:G.age(s),end:s.end})
}
fs.writeFileSync('evidence/years8.json',JSON.stringify({services,families}));console.log('PASS 100 × 10 and 240 × 24 years of household ticks')
