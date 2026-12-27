(()=>{
const G=SG,keys=G.attributes51;
const stages=[[15,73,75,49,56,78],[16,76,78,53,61,81],[20,88,87,70,76,90],[25,97,94,89,92,97],[30,100,100,100,100,100],[40,98,108,104,103,101],[50,89,115,105,105,101],[60,77,121,102,106,100],[75,58,115,92,101,95],[95,37,99,74,87,80]];
function curve(a,i,v){
 a=G.clamp(a,15,95);
 const j=Math.max(1,stages.findIndex(row=>a<=row[0])),l=stages[j-1],h=stages[j],k=i+1;
 const mult=l[k]+(a-l[0])*(h[k]-l[k])/(h[0]-l[0]);
 return Math.round(v+(mult-100)*(mult>100?Math.min(v,Math.max(0,(97-v)*2)):v)/100);
}
function npcStats(s,n){
 if(!Object.hasOwn(G.rates,n))return;
 const base=G.rates[n],a=G.npcAge(s,n),o=s.study?.[n],out={};
 for(let i=0;i<5;i++){
  const k=keys[i];
  out[k]=G.clamp(s.npcs[n]?.[k]??(curve(a,i,base[k])+(o?.[i]||0)),1,100)
 }
 return out
}
function ceiling(n,k){return Math.min(100,Math.round(40+G.rates[n][k]*.63))}
function npcTrain(s,n,k,points){
 if(!s.study||!Object.hasOwn(G.rates,n)||!G.alive(s,n)||!keys.includes(k))return;
 const i=keys.indexOf(k),o=s.study[n]??=Array(10).fill(0),a=G.npcAge(s,n),power=npcStats(s,n)[k],cap=ceiling(n,k);
 if(power>=100||s.npcs[n]?.hurtUntil>s.turn)return;
 const affinity=G.rates[n][k]>=80?1.2:1;
 o[i+5]+=Math.max(1,Math.round(points*affinity*(a<20?1.7:a<30?1.3:a>=50&&i===0?.55:1)*(power>=cap?.42:1)));
 for(let j=power;j<100;j++){
  const need=j>=95?410:j>=90?310:j>=80?205:j>=70?135:85;
  if(o[i+5]<need)break;
  o[i+5]-=need;o[i]++;if(j===99)o[i+5]=0;
 }
}
function workXP(s,n,job=''){
 if(/휴식|치료/.test(job))return;
 const k=/무예/.test(job)?'str':/훈련|출정|경계/.test(job)?'cmd':/치안|군량|정청|군정/.test(job)?'pol':/학문|유람/.test(job)?'int':'cha';
 npcTrain(s,n,k,/출정|수련/.test(job)?9:4);
 if(job==='출정')npcTrain(s,n,G.rates[n].int>G.rates[n].str?'int':'str',6);
 if(job==='군정 총괄')npcTrain(s,n,'cmd',3)
}
function upgrade51(s){
 if(!s.study){
  if(s.quest&&!s.quest.city)s.quest.city=s.location===s.quest.place?s.city:G.towns.find(n=>G.cities[n].region===s.quest.place)||s.city;
  s.study={};s.look=G.look51(s.name+s.start+s.origin+s.talent+s.age);
  for(const [n,a] of Object.entries(s.npcs))for(const [i,k] of keys.entries())if(a[k]!=null){
   // V5 stores only trained overrides, not the pre-training baseline
   const val=a[k];delete a[k];
   const o=s.study[n]??=Array(10).fill(0);o[i]=G.clamp(val-G.rates[n][k],1,6);
  }
  if(s.war?.grid)G.migrateField51(s)
 }
}
function valid51(s){
 const ints=(a,ns)=>Array.isArray(a)&&a.length===ns.length&&a.every((x,i)=>Number.isSafeInteger(x)&&x>=0&&x<ns[i]);
 return s&&(!s.quest?.city||Object.hasOwn(G.cities,s.quest.city))&&ints(s.look,G.parts51)&&s.study&&!Array.isArray(s.study)&&typeof s.study==='object'&&Object.entries(s.study).every(([n,a])=>Object.hasOwn(G.rates,n)&&ints(a,[150,150,150,150,150,411,411,411,411,411]));
}
Object.assign(G,{upgrade51,valid51,npcStats,npcTrain,workXP,ceiling,curve});
})();
