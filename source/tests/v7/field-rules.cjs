// Unit-level scenarios for unlock thresholds and the actual combat hooks.
// Use the same 7x7 battlefield and isolate a single opponent for range and movement.
'use strict';
const make=require('./battles.cjs'),A=require('node:assert/strict'),G=SG,L=G.L;
const rows=[];
for(const t of L.types){
 const {s,r,u}=make('h_lu',0,123,'B');
 s.budget=80;s.unit.size=900;L.sync(s);
 s.stats.cmd=15;s.stats.str=15;s.stats.int=15;
 const need=L.require(s,t);
 s.stats.cmd=need-1;
 A(!L.open(s,t));const when=G.ticks(s);
 A(L.manage(s,'convert',1,t.id,0,r).error);A.equal(s.budget,80);A.equal(G.ticks(s),when);
 s.stats.cmd=need;A(L.open(s,t));A(!L.manage(s,'convert',1,t.id,0,r).error);
 A.equal(G.ticks(s),when+1);A.equal(s.budget,80-t.cost);A.equal(u.spec,t.id);
 s.quest=null;s.card='quiet';s.showCard=false;
 A(!L.manage(s,'recruit',1,0,0,r).error);A.equal(s.unit.size,1000);
 A.equal(u.size,1000);A.equal(u.spec,t.id);A(L.valid(s));
 const b=make('h_lu',0,123,'B');
 b.u.spec=t.id;b.s.legion.known=[t.id];
 const w=b.start(),g=w.grid,m=g.units[0],e=g.units.find(x=>x.side),friend=g.units[1];
 A.equal(g.n,7);A.equal(L.type(m),t);
 const scout=w.scout;
 g.tiles.fill(0);g.units=[m,e];m.pos=24;m.form=0;e.pos=0;
 const steps=G.options(b.s,0,m),mob=Math.max(...steps.map(p=>L.distance(g,p,m.pos)));
 A.equal(mob,[7,9,11,22].includes(t.id)?3:[6,8,10,15,18].includes(t.id)?2:1,t.name);
 for(let d=1;d<=4;d++){e.pos=24-d*7;if(d===4){m.pos=3;e.pos=31}
   A.equal(G.options(b.s,1,m).includes(e.pos),d<=t.range,t.name+' '+d)}
 m.pos=24;e.pos=17;e.type='보병';e.morale=68;e.confused=0;
 const mod=(attacker=m,defender=e,i=1)=>L.mod(b.s,w,attacker,defender,i);
 const charge=mod(m,e,2),against=mod(e,m,1);
 const plain=t.terrain===0?8:0;
 g.tiles[m.pos]=plain;
 const neutral=mod();
 g.tiles[m.pos]=t.terrain;
 const own=mod();
 A(own>neutral,t.name+' terrain');
 const den=mod(e,m);
 A(den>0&&den<2&&own>1&&charge>1&&against>0);
 g.tiles[m.pos]=plain;
 A(mod(e,m)>den,t.name+' defence');
 const food=L.rations(b.s,m,6);
 A.equal(food,Math.round(6*t.food/100)-(t.id===1?1:0));
 if(t.id===4){e.type='기병';const p=mod(e,m,2);e.type='보병';A(mod(e,m,2)>p)}
 if(t.id===9){A(scout>0);e.size=Math.floor(e.max*.3);A(mod()>neutral)}
 if(t.id===11){m.det7.role=2;A(mod()>neutral)}
 if(t.id===14){e.type='중보병';A(mod()>neutral)}
 if([2,5,21,22,23].includes(t.id)){
   A(!friend.side);friend.pos=25;friend.food=40;friend.fatigue=50;
   const basic=mod(e,friend);g.units.push(friend);
   if([2,5,23].includes(t.id)){
    m.pos=3;const far=mod(e,friend);m.pos=24;A(mod(e,friend)<far);A.equal(basic,mod(e,friend))
   }
 }
 g.tiles[e.pos]=5;g.wall=90;w.weather='맑음';
 L.step(w,m,2,e,10);
 if(t.id===6)A(e.confused>0);
 if(t.id===16){A.equal(e.morale,59);w.weather='폭우';L.step(w,m,1,e,5);A.equal(e.morale,59)}
 if(t.id===20){A.equal(g.wall,70);A(m.ram53)}
 if(t.id===21)A.equal(friend.food,44);
 if(t.id===22)A.equal(friend.fatigue,43);
 rows.push({name:t.name,need,mob,range:t.range,food,own,neutral,den,charge})
}
A.equal(rows.length,24);
require('fs').writeFileSync('evidence/field-rules.json',JSON.stringify(rows));
console.log('PASS 24 troop unlock boundaries, recruitment, movement, actual range, attack and defence terrain, rations and tactical effects');
// Distinguish bow shots including a mounted archer from a close attack and a charge.
for(const [id,weapon,dist,action,gain] of [
 [15,'천명신궁',2,1,17],[15,'천명신궁',1,1,0],[15,'천명신궁',1,2,0],
 [7,'향나무활',2,1,17],[13,'별무리활',3,1,17],[17,'평란지휘검',2,1,17],
 [8,'현무철갑창',1,2,22],[8,'백로창',1,2,22],[2,'갈대검',1,1,12],
 [7,'갈대검',2,1,0]
]){
 const b=make('h_lu',0,123,'B'),s=b.s;
 b.u.spec=id;s.legion.known=[id];
 const w=b.start(),g=w.grid,m=g.units[0],e=g.units.find(x=>x.side);
 g.units=[m,e];m.pos=24;e.pos=24-dist*7;
 const diff=()=>L.mod(s,w,m,e,action);
 s.equip={};
 const before=diff();s.equip[0]=weapon;
 A(Math.abs((diff()-before)*100-gain)<1e-7,[weapon,dist,action,gain])
}
console.log('PASS 10 weapon distance and action cases');
