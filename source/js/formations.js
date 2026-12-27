(()=>{
 const G=SG;
 G.forms53=['방진','쐐기진','학익진','장사진','원진','산개진'];
 G.formTips=['피해와 사기 손실 감소 · 공격 약화','돌격 강화 · 측후방 취약','협공 강화 · 단독전 약화','더 멀리 이동 · 평지 방어 취약','포위 방어 강화 · 돌격 약화','화살과 계략 분산 · 근접전 취약'];
 G.arm53=['관문·교량 방어','기병 돌격 저지','고지대 사격','평지 돌파','관문·교량 방어','평지 돌파','강과 교량에서 전투력 증가'];
 G.branch53=u=>G.specials.find(r=>r[0]===u.type)?.[2]??G.troops.indexOf(u.type);
 // Position by mission, reach and ground. A nested squad is already included in the weight of its parent.
 G.deploy53=(s,w,siege)=>{
  const g=w.grid,N=g.n,m=N>>1,used=new Set(),ambush=/매복|기습/.test(w.terrain)||w.id==='raid';
  for(const side of [0,1]){
   const list=g.units.filter(u=>u.side===side),total=side?w.second:w.first;
   const defending=siege&&side===+!w.defending,order=s.realm.auto.style,flip=w.wing56?(side?-1:1)*w.wing56:(w.site.charCodeAt(0)+s.turn+side)%2?1:-1;
   let pool=total,weights=0;
   const slots=Array.from({length:m*N},(_,j)=>(side?0:(m+1)*N)+j);
   list.forEach((u,j)=>{
    const type=G.branch53(u),cmd=u.leader?G.npcStats(s,u.leader).cmd:u.player?G.effective(s,'cmd'):48;
    u.ram53=!!(siege&&!defending&&j===1);
    const flank=[3,5].includes(type),bow=type===2;
    const wing=(j%2?1:-1)*flip;
    u.role53=!j?(defending?'문지기':'선봉'):u.ram53?'공성대':bow?'후방 사격':ambush?'매복':defending&&j===1?'성벽 경비':flank?(wing>0?'우익':'좌익'):j>4?'예비대':'중군';
    u.form=defending&&!bow?0:bow?5:flank?2:u.ram53||!j&&order==='공격'?1:ambush?3:j%3?0:4;
    const depth=bow?m:flank||defending&&j===1?1:Math.min(m,j%2+2);
    const col=flank?m+wing*m:m+wing*Math.min(m,Math.ceil(j/2));
    const score=p=>{
     const t=g.tiles[p],d=Math.abs((p/N|0)-m),off=p%N;
     return Math.abs(d-depth)*2+Math.abs(off-col)*1.3-(bow&&t===2?4:ambush&&[1,2].includes(t)?5:defending&&t===6?3:0)+(t===3&&type!==6?3:0);
    };
    const p=!j?N*(m+(side?-1:1))+m:slots.filter(k=>!used.has(k)).sort((a,b)=>score(a)-score(b))[0];
    u.pos=p;used.add(p);
    const independent=u.player&&s.rank>=3&&w.initialOwn;
    u.size=u.player?Math.max(1,w.initialOwn):1;
    const command=u.leader===w.general||u.leader===w.officer?1.38:u.leader?1.14:1;
    u.weight=independent?0:(.64+cmd/125)*command*(bow?.7:flank?.86:1)*(j===0?1.34:u.ram53?.8:j>4?.6:1)*(side||order!=='공격'||j?1:1.09);
    weights+=u.weight;pool-=u.size;
   });
   const flex=list.filter(u=>u.weight);
   for(const u of list){
    if(u.weight){
     const qty=flex[flex.length-1]===u?pool:Math.round(pool*u.weight/weights);
     u.size+=qty;pool-=qty;weights-=u.weight;
    }
    u.max=u.size;delete u.weight;
   }
  }
 };
 G.mod53=(w,u,v,i)=>{
  const g=w.grid,t=g.tiles[u.pos],d=g.tiles[v.pos],a=G.branch53(u),b=G.branch53(v),front=i===2;
  const adj=g.units.filter(x=>x.side===u.side&&x.size&&(Math.abs(x.pos%g.n-v.pos%g.n)+Math.abs((x.pos/g.n|0)-(v.pos/g.n|0))===1)).length;
  const strike=[-6,front?20:3,adj>1?17:-5,[3,4,5].includes(t)?12:0,front?-14:-5,a===2?3:-9][u.form]||0;
  const receive=[-9,i===4||i===5?19:7,5,d===0?10:-5,adj>1?-23:1,a===2?-24:10][v.form]||0;
  return strike+receive+([3,5].includes(a)&&front?(b===1?-34:t===0?17:-5):0)+(a===2&&t===2?16:0)-([0,4].includes(b)&&[4,5].includes(d)?16:0)+(u.ram53&&[5,6].includes(d)?25:0);
 };
})();
