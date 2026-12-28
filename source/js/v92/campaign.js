(()=>{
const G=SG,N=G.Crown,D=G.Prov,K=G.Kin,T=G.ticks,C=G.cities;
N.details=(s,f)=>{
 const n=f.crew[0],p=K.profile(s,n),t=s.kin8?.ties[n],r=s.gov91.staff[n],u=f.units;
 const [str,int,cmd]=[0,1,2].map(i=>K.effective(s,n,i));
 const skills=[str>=80?'무력 돌파':'',int>=80?'지략 지원':'',cmd>=85?'통솔 지원':'',...(t?.skills||[])].filter(Boolean);
 const gear=(s.armory8?.list||[]).filter(a=>a.owner===n&&G.items[a.name]?.grade>=4);
 const kit=Math.min(.15,gear.reduce((v,a)=>v+(G.items[a.name].power==='원사'&&f.kind===3?.08:.04),0));
 const match=(t?.skills||[]).some(x=>f.kind===1?/통솔|방어/.test(x):/무력|지력|공격/.test(x));
 const fit=(f.kind===3?int:1===f.kind?cmd:str)>=80||/수비|기마|돌격|용맹/.test(p.trait);
 const bonus=(str-50)/420+(int-50)/460+(cmd-50)/350+Math.min(.16,(r?.merit||t?.merit||0)/800)+
  Math.min(.12,skills.length*.04)+(fit?.065:0)+((t?.swornIn?t.loyal:p.loyalty??50)-50)/780+Math.min(.12,(u[0].xp+u[1].xp)/12000);
 return {skills:[...skills,...gear.map(x=>x.name)],cmd,bonus:bonus+kit+(match?.04:0),fit}
};
N.previewArmy=(s,f,to)=>{
 const b=s.land[to],intel=s.realm.recon53===to&&s.realm.intel>=T(s),cost=Math.ceil(D.size(f)/55);
 const eta=C[to]?.terrain==='산지'?3:2;
 const ratio=intel?(D.quality(s,f)*D.size(f))/(b.garrison+500):0;
 return {eta,cost,def:intel?b.garrison:null,risk:D.food(f)<cost?'군량 부족':!intel?'정찰 필요 · 원군 미확인':ratio<.9?'매우 위험':ratio<1.45?'경합':'우세',support:s.gov91.forces.filter(g=>g!==f&&!g.column&&!g.trip&&!g.due&&g.city===f.city&&D.food(g)>=Math.ceil(D.size(g)/55)&&!D.wounds(g)&&D.size(g)>=120)}
};
N.command=(s,i,j,to,plan={})=>{
 const d=s.gov91,f=d?.forces.find(x=>x.id===i);
 if(!N.is(s)||!f||!N.orders[j]||!D.power(s,f.city,2)||f.trip)return false;
 const col=s.realm.columns.find(x=>x.uid===f.column);
 if(j===9){
  if(col){N.release(s,col);G.removeColumn(s,col);delete f.column;f.task=0;N.log(s,f.name+' 전략적 철수',1);return true}
  if(f.due&&!f.paired){delete f.due;f.task=0;return true}return false
 }
 if(f.column||f.due)return false;
 if(j===2||j===10)return D.ship(s,f.city,j===10?s.crown92.capital:to,0,0,0,'',i);
 if(j===3){
  if(!D.ship(s,f.city,to,0,100,0))return false;
  f.task=3;f.target=to;f.due=d.transit.at(-1).eta+1;return true
 }
 if(j===0||j===5)return D.order(s,i,2,f.city);
 if(j===1||j===4)return D.order(s,i,1,to);
 if(j===8||j===11){
  if(j===11&&!D.wounds(f))return false;
  f.task=j;f.due=T(s)+2;
  if(j===11)for(const u of f.units)if(u.hurt)u.due=Math.min(u.due,f.due);
  return true
 }
 const preview=N.previewArmy(s,f,to),wing=preview.support.find(g=>g.id===plan.wing);
 if(plan.wing&&!wing||!D.order(s,i,3,to))return false;
 const x=s.realm.columns.find(y=>y.uid===f.column);
 x.raid=j===6;x.style=['공격','균형','방어','생존'].includes(plan.style)?plan.style:'균형';x.limit=[25,40,60].includes(plan.limit)?plan.limit:60;
 if(wing){
  const cost=Math.ceil(D.size(wing)/55);let left=cost;
  for(const u of wing.units){const sub=Math.min(left,u.rice);u.rice-=sub;left-=sub}
  x.escort=wing.id;x.food+=cost;x.eta++;wing.paired=x.uid;wing.due=x.eta+5;wing.task=8
 }
 N.log(s,f.name+' → '+to+' '+N.orders[j]+' · '+x.style,1);return true
};
N.release=(s,col)=>{
 const wing=s.gov91?.forces.find(x=>x.paired===col.uid);
 if(wing){delete wing.paired;delete wing.due;wing.task=0}
};
N.resolve=(s,col,power,shield)=>{
 const d=s.gov91,def=D.managed(s,col.to),att=d?.forces.find(x=>x.column===col.uid);
 if(!att&&!def)return;
 const city=att?col.from:col.to,f=att||d.forces.find(x=>x.city===city&&!x.trip&&!x.column);
 const wing=att&&d.forces.find(x=>x.paired===col.uid&&x.city===city);
 let skills=[];
 if(f){
  const info=N.details(s,f);skills=info.skills;
  if(att){
   // The existing world roll includes the neutral 46 fallback when no historical leader is attached.
   power*=((.78+info.cmd*.005)/1.01)*(col.style==='공격'?1.11:col.style==='생존'?.94:1);
   const a=s.land[col.to];
   if(f.kind===3)shield-=a.garrison*a.wall*.0035;
   if(wing){power+=D.size(wing)*D.quality(s,wing)*.81;skills.push('협공')}
  }
 }
 if(att){
  const bonus=f.units.reduce((v,u)=>v+Math.min(1,(u.merit||0)/120)*.025,0);
  const terrain=G.cities[col.to].terrain;
  power*=1+bonus+(f.kind===4&&D.river(col.to)?.08:terrain==='평지'&&f.kind===2?.06:0)+(D.food(f)>=col.food?.02:0)
 }
 const mix=G.Final.coalition(s,col,power,shield);power=mix.power;shield=mix.shield;
 if(mix.aid)skills.push('동맹 지원 '+mix.aid+'명');
 const ratio=power/shield,withdraw=att&&ratio<({25:.82,40:.66,60:.42}[col.limit]||.32)&&s.land[col.to].heart>=11;
 if(wing){
  const loss=Math.floor(D.size(wing)*(withdraw?.025:ratio>1?.07:.15));
  for(const [i,u] of wing.units.entries()){u.size-=D.split(loss,i);u.xp+=15}
  G.debit(s,wing.fid,loss);col.auxLoss=loss;N.release(s,col)
 }
 col.report92={allies:mix.aid,power:Math.round(power),shield:Math.round(shield),skills,att:!!att,food:col.food,withdraw:!!withdraw,raid:!!col.raid};
 return {power,shield,withdraw}
};
N.summary=(s,col,won,lost,dl,used)=>{
 const r=col.report92;if(!r)return;
 const v=r.att?won:!won,ratio=r.att?r.power/r.shield:r.shield/Math.max(1,r.power);
 const result=r.withdraw?'성공적인 퇴각':v?r.raid?'전략적 성공':!r.att?'방어 성공':ratio>1.7?'대승':'승리':ratio<.54?'대패':ratio>.94?'무승부':'패배';
 const out={...r,result,uid:col.uid,site:col.to,win:v,loss:r.att?lost+(col.auxLoss||0):dl+used.drop,food:r.att?r.food:used.food,capture:!!(r.att&&won&&!r.raid)};
 const d=s.gov91;d.last92=out;
 D.report(s,1,col.to+' · '+result+' · 전력 '+r.power+' / '+r.shield+' · '+(r.skills.length?'전력 보정 '+r.skills.join('·'):'일반 지휘'),col.to);
 if(N.is(s)){const c=s.crown92;c.battles.unshift(out);c.battles.length=Math.min(20,c.battles.length);if(v)c.prestige+=5;N.log(s,col.to+' '+result+' · 손실 '+out.loss+' · 군량 '+out.food,1)}
};
})();
