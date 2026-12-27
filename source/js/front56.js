// Rules are pinned at mobilisation. Old saves finish with the previous terrain and verdict.
(()=>{
 const G=SG;
 // Targets are from the player's side. side 0 always begins at the south camp.
 const fronts={
  h_gate:  ['관문','관문 돌파','관문 고수',12,10, .14,.25, 'gate',.05,.05,.34,.20],
  h_lu:    ['포위','제방 선점 후 입성','침수 저지와 군량 확보',14,11,.09,.255,'gate',.15,.04,.17,.22],
  h_stars: ['장기 대치','위수 교두보 구축','군량로와 북안 확보',14,14,0,.20,'ford',.26,.09,.095,.25],
  h_yellow:['공성','성내 진입','광종 주력 보전',13,11,.08,.28,'gate',.07,.07,.145,.25],
  h_yiling:['산악','목책 탈출 · 고지 점령','화공과 고지 방어',12,12,0,.23,'ridge',.06,.05,0,.22],
  h_shao:  ['야전','오소 사수와 진영 돌파','오소 기습과 진영 방어',13,11,0,.21,'store',.19,.06,.02,.2],
  h_fleet: ['수전','연환선 보호와 수로 돌파','화공과 수로 방어',14,10,0,.22,'river',.08,.04,.02,.2],
  h_zan:   ['장기 수성','굴착대 엄호와 성벽 돌파','굴착대 제압과 탑 방어',14,10,.10,.20,'gate',.09,.06,.16,.20]
 };
 G.profiles56=Object.fromEntries(Object.entries(fronts).map(([id,[type,attack,defend,assault,hold,wall,min,point,supply,reserve,pressure,withdraw]])=>
  [id,{type,attack,defend,assault,hold,wall,min,point,supply,reserve,pressure,withdraw}]));
 G.profile56=w=>w.rules56===1?G.profiles56[w.id]:null;
 G.prepare56=w=>{
  const p=G.profile56(w);if(!p)return;
  w.terrain=p.wall?(w.defending?'수성전':'공성전'):p.point==='river'?'수전':'야전';
  w.objective=w.defending?p.defend:p.attack;
 };
 G.field56=w=>{
  const p=G.profile56(w),g=w.grid,n=g.n,mid=g.tiles.length>>1;
  g.limit=w.defending?p.hold:p.assault;
  const gate=mid+(w.defending?n:-n);
  g.point56=p.wall?gate:p.point==='store'?n-1:mid;
  if(p.point==='ridge'){g.tiles[mid+(w.defending?n:-n)]=2;g.tiles[mid]=1;g.tiles[mid+1]=1;g.tiles[mid-1]=1;g.effect='산불'}
  w.objective=g.limit+'턴 · '+(w.defending?p.defend:p.attack)+(p.wall?' · 성문과 잔존 전력':' · 거점과 잔존 전력');
 };
 const nearby=(n,u,p)=>Math.abs(u.pos%n-p%n)+Math.abs(Math.floor(u.pos/n)-Math.floor(p/n))<=1;
 function status(w,p,side,army){
  const g=w.grid,ratio=side?w.hostile/w.second:w.friendly/w.first;
  let supply=0,morale=0,near=0,strength=0;
  for(const u of army){
   strength+=u.size;supply+=u.food*u.size;morale+=u.morale*u.size;
   if(nearby(g.n,u,g.point56)&&u.morale)near+=u.pos===g.point56?2:1;
  }
  const ready=army.some(u=>u.leader&&u.food>10&&u.morale>40&&u.size>=u.max*.45);
  return {ratio,near,score:ratio+(supply/strength/100-.45)*p.supply+
   (morale/strength/100-.55)*(p.point==='ridge'?.35:.16)+Math.min(3,near)*.032+(ready?p.reserve:0)};
 }
 G.finish56=(w,a,b)=>{
  const g=w.grid,p=G.profile56(w),home=g.tiles.length-1-(g.n>>1),base=g.n>>1;
  const at=(army,pos)=>army.some(u=>u.pos===pos&&u.morale);
  if(p.wall&&at(w.defending?b:a,g.point56))g.breach55=true;
  if(at(a,base)&&(!g.wall||w.defending||g.breach55)||p.point==='store'&&at(a,g.point56))return [true,p.point==='store'?'보급 진지 점령':'적진 점령'];
  if(at(b,home)&&(!g.wall||!w.defending||g.breach55))return [false,'본진 함락'];
  if(w.round<g.limit)return;
  const x=status(w,p,0,a),y=status(w,p,1,b),dir=w.defending?1:-1;
  const intact=g.wall>0&&!g.breach55,ram=(w.defending?b:a).some(v=>v.ram53&&v.food&&v.morale);
  let margin=x.score-y.score+dir*(intact?p.wall*Math.min(1,g.wall/60):p.wall?-.09:0);
  if(p.point==='store')margin+=w.supply55==='적 보급로 차단'?.075:-.075;
  if(w.id==='h_zan'&&ram)margin-=dir*.105;
  if(w.id==='h_zan'&&w.defending&&intact&&x.near&&x.ratio>=p.min){
   // The protected tower can keep the garrison supplied when the sappers are out.
   margin+=ram?.045:.095;
  }
  // The south bank fire line is only useful as long as troops actually hold it.
  if(p.point==='ridge'&&at(a,g.point56))margin+=.08;
  if(p.point==='river')margin+=(a.some(v=>G.branch53(v)===6)-b.some(v=>G.branch53(v)===6))*.045;
  const success=x.near>y.near||w.defending&&intact&&x.near||!w.defending&&g.breach55;
  margin-=w.defending?p.pressure:.035;
  w.score56=+margin.toFixed(4);
  const minimum=w.defending?p.min:Math.min(.18,p.min);
  if(success&&x.ratio>=minimum)w.strategic55=true;
  const label=w.defending?p.defend:p.attack;
  if(margin>.02&&x.ratio>=minimum&&(!p.wall||w.defending||!intact||x.near>y.near&&y.ratio<.25))return [true,label+' · 작전 우세'];
  if(x.ratio>=minimum*.7&&(Math.abs(margin)<=.02||margin>0||intact&&w.defending&&success&&margin>-.055)){
   w.draw55=true;return [false,label+' · 교착']
  }
  return [false,label+(x.ratio<minimum?' · 전력 부족':' · 작전 시한 초과')];
 };
})();
