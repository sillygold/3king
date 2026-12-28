(()=>{
const G=SG,L=G.L,C=G.clamp;
const D=(g,a,b)=>Math.abs(a%g.n-b%g.n)+Math.abs(Math.floor(a/g.n)-Math.floor(b/g.n));
L.distance=D;
L.deploy=s=>{
 const w=s.war,g=w.grid;
 if(!w.new7||w.legion7)return;
 if(L.art(s,'위세'))w.scout=C(w.scout+8);
 if(!s.unit.size)return;
 const a=L.sync(s).units.filter(x=>x.size),me=g.units[0],home=g.n*g.n-g.n;
 w.legion7=[];w.fid7=s.fid;
 for(const [i,u] of a.entries()){
  const t=L.types[u.spec],grade=L.grade(u);
  let v=me;
  if(i&&!g.detail){
   const target=home+([2,3].includes(u.role)?(u.role===2?0:g.n-1):g.n>>1)-([0,2,3,8].includes(u.role)?g.n:0);
   const pos=g.tiles.map((_,k)=>k).filter(k=>k>=home-g.n*Math.max(1,(g.n>>1)-1)&&![5,6].includes(g.tiles[k])&&!g.units.some(x=>x.pos===k)).sort((x,y)=>D(g,target,x)-D(g,target,y))[0];
   if(pos!=null&&g.units.filter(x=>!x.side).length<15){
    const n=u.lead,l=s.staff.includes(n)&&G.house(s,n)===s.fid&&G.alive(s,n)&&!s.npcs[n]?.prisoner&&G.place(s,n)===s.city&&!G.busy(s,n)&&!g.units.some(x=>x.leader===n)?n:null;
    v={...me,id:g.units.length,size:u.size,max:u.size,player:false,leader:l,pos,call:l||u.name,children:[],ram53:false,ward60:0};
    me.size-=u.size;me.max-=u.size;
    g.units.push(v);g.armies[0].children.push(v.id)
   }
  }
  const rec={id:u.id,slot:v.id,size:u.size,kills:0,charge:0,bow:0,moves:0,siege:0};
  w.legion7.push(rec);
  if(i&&v===me)continue; // On a full board the reserve stays with the main formation.
  const traits=u.traits,role=u.role;
  const chief=v.leader?G.npcStats(s,v.leader):s.stats;
  const stat=t?.base===2||t?.id>=20?'int':[3,5].includes(t?.base)?'str':'cmd';
  v.det7={name:u.name,flag:u.flag,grade,traits,role,id:u.id,spec:u.spec,
   fit:t?Math.max(0,Math.floor(((chief?.[stat]||55)-55)/5)):0,scale:g.detail?Math.min(.35,u.size/v.size):1};
  if(!g.detail){
   v.type=t?G.troops[t.base]:i||u.base!==s.unit.type?u.base:v.type;
   if(t?.id===20)v.ram53=true;
   if(t?.id===9)w.scout=Math.min(100,w.scout+6);
   v.morale=C(v.morale+(u.spirit||0)+(L.art(s,'선무')?10:0)+grade*3+Math.floor(u.trust/10)+(traits.includes(6)?7:0));
   v.drill=C(v.drill+(u.exercise||0)+Math.floor(u.skill/8));
   if(role!==1)v.form=[1,0,2,2,5,4,0,5,3,3][role]
  }
 }
 G.Kin.front(s,w);
};
L.type=u=>L.types[u.det7?.spec];
L.has=(u,i)=>!!u.det7?.traits.includes(i);
L.stride=u=>{
 const t=L.type(u);if(!t||u.det7.scale<1)return 0;
 return (t.mob>=180?1:t.base!==3&&t.base!==5&&t.mob>=130?1:0)+(L.has(u,4)?1:0)
};
L.range=u=>u.det7?.scale===1?L.type(u)?.range:undefined;
L.mod=(s,w,u,v,i)=>{
 const g=w.grid,x=u.det7,y=v.det7,t=L.type(u),b=L.type(v),k=G.branch53(u),o=G.branch53(v),ground=g.tiles[u.pos],at=g.tiles[v.pos];
 let a=0,d=0;
 if(x){
  a=x.grade*5+x.fit+(L.has(u,0)?6:0)+(i===2&&L.has(u,2)?10:0)+(L.has(u,5)&&k===2?10:0);
  if(t){
   a+=(t.atk-100)*.75+(i===2?t.charge*.65:0)+(ground===t.terrain?10:0);
   if([3,5].includes(k)&&o===2&&!g.units.some(z=>z!==v&&z.side===v.side&&z.size&&D(g,z.pos,v.pos)<=1))a+=16;
   if(k===2&&o===0&&D(g,u.pos,v.pos)>1)a+=9;
   if(t.id===0&&[1,2].includes(i)||t.id===9&&v.size<v.max*.5||t.id===11&&[2,3].includes(x.role)||t.id===14&&[4,5].includes(o)||t.id===18&&[1,2].includes(ground)||t.id===19&&[3,4].includes(ground)||t.id===20&&[5,6].includes(at))a+=17;
   if(t.id===12||t.id===17)a+=8
  }
  a*=x.scale
 }
 if(y){
  d=y.grade*4+(L.has(v,3)?8:0)+(L.has(v,9)&&v.size<v.max*.5?14:0);
  if(b)d+=(b.def-100)*.86+(b.terrain===at?10:0)+(b.id===4&&[3,5].includes(k)?26:0)+(b.id===3&&i!==4?13:0)+(b.id===10&&i===2?15:0)+(b.id===18&&[1,2].includes(at)?12:0)+(b.id===23?10:0);
  d*=y.scale
 }
 if(w.legion7&&v.side===0&&g.units.some(z=>z!==v&&z.size&&!z.side&&[2,5,23].includes(z.det7?.spec)&&D(g,z.pos,v.pos)<=1))d+=18;
 if(w.new7){
  if(u.player){
   const ranged=i===1&&(k===2||D(g,u.pos,v.pos)>1);
   if(i===2&&L.art(s,'돌파'))a+=22;
   if(ranged&&L.art(s,'원사'))a+=17;
   if(i===1&&!ranged&&L.art(s,'격파'))a+=12
  }
  if(!u.side&&[3,5].includes(k)&&i===2&&L.art(s,'진군'))a+=15;
  if(v.player&&L.art(s,'철옹'))d+=14
 }
 return (1+a/100)/(1+d/100)
};
L.loss=(s,v,loss)=>{
 const w=s.war,m=s.legion,records=w.legion7.filter(a=>a.slot===v.id);
 const members=records.map(r=>m.units.find(u=>u.id===r.id)),total=L.sum(members);
 const amount=Math.min(total,Math.round(loss*total/Math.max(1,v.size+loss)));
 let remain=amount,n=total;
 for(const u of members){
  const take=n?Math.min(u.size,Math.round(remain*u.size/n)):0;n-=u.size;u.size-=take;remain-=take
 }
 return amount
};
L.step=(w,u,i,v,kills=0)=>{
 const d=u.det7;if(!d)return;
 const t=L.type(u),rec=w.legion7.find(x=>x.id===d.id);
 if(i===0)rec.moves++;
 if(i===2)rec.charge++;
 if(i===8&&L.has(u,7))v.morale=C(v.morale+12);
 if(kills){
  rec.kills+=kills;
  if(t?.range>1)rec.bow++;
  if(t?.id===6&&i===2)v.confused=Math.max(v.confused,1);
  if(t?.id===16&&w.weather!=='폭우')v.morale=C(v.morale-9);
  if(!w.defending&&w.grid.wall&&[5,6].includes(w.grid.tiles[v.pos])){
   rec.siege++;w.grid.wall=C(w.grid.wall-(t?.id===20?20:0)-(L.has(u,8)?7:0),0,200)
  }
 }
 if(t?.id===21||t?.id===22){
  for(const a of w.grid.units)if(a!==u&&!a.side&&a.size&&D(w.grid,a.pos,u.pos)<=2){
   if(t.id===21)a.food=C(a.food+4);else a.fatigue=C(a.fatigue-7)
  }
 }
};
L.rations=(s,u,n)=>{
 const t=L.type(u);
 return Math.max(1,Math.round(n*(1+((t?.food??100)-100)/100*(u.det7?.scale||0)))-(u.player&&s.war.new7&&L.art(s,'절량')?1:0)-(L.has(u,10)||t?.id===1?1:0))
};
L.roleStyle=(u,style)=>style==='생존'||!u.det7?style:[0,2,3,8].includes(u.det7.role)?'공격':[4,5,6,7,9].includes(u.det7.role)?'방어':style;
})();