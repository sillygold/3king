'use strict';
// Headless, single-source content export. Every ID belongs to a collection.
const fs=require('fs'),A=require('assert/strict'),G=require('../load.cjs'),D=G.Prov,V=Object.values;
fs.mkdirSync('unity',{recursive:true});
const summary={};
function emit(name,rows){
 const path='unity/'+name+'.json',data={schema:'0.9.1',rows};
 const text=JSON.stringify(data);A(!text.includes('�')&&/[가-힣]/.test(text));
 fs.writeFileSync(path,text+'\n','utf8');
 const check=JSON.parse(fs.readFileSync(path,'utf8')).rows;
 A(check.every(o=>typeof o.id==='string'&&o.id.length));A.equal(new Set(check.map(o=>o.id)).size,rows.length,name);summary[name]=rows.length;
}
const tagged=(a,key)=>V(a).map((v,i)=>({...v,id:key+'/'+(v.id??i)}));
const appearance=name=>{
 const p=G.look51(name),unique=['조조','유비','관우','장비','제갈량','여포','조운','손권'].includes(name);
 return {body:'body/'+p[0],face:'face/'+p[1],hair:'hair/'+p[2],beard:'beard/'+p[3],hat:'hat/'+p[4],armor:'armor/'+p[5],weapon:'weapon/'+p[6],mount:'horse/'+p[7],color:'palette/'+p[8],unique,legacy:p}
};
emit('officers',[...V(G.people).map(o=>({...o,origin:o.novel?'문학 전승':'기존 장수',appearance:appearance(o.name)})),...Object.entries(G.Kin.people).map(([id,o])=>({...o,id,origin:'게임 창작',appearance:appearance(o.name)}))]);
emit('factions',G.list);
emit('cities',V(G.cities).map(c=>({...c,special:D.specialty(c.id),port:D.river(c.id),facilities:D.facilities.filter(f=>f.slot!==14||D.river(c.id)).map(f=>({facilityId:f.id,cityId:c.id,slot:f.slot,level:0,state:'미건설',art:f.art}))})));
emit('offices',[...tagged(G.H.posts,'special'),...D.titles.slice(1).map((name,i)=>({id:'local/'+(i+1),name,level:i+1})),...D.jobs.map(([name,stats,effect],i)=>({id:'duty/'+i,name,stats:stats.split(' '),effect}))]);
emit('skills',[...tagged(G.H.skills,'hero'),...Object.entries(G.skills).map(([id,o])=>({id:'personal/'+id,definition:o}))]);
emit('troop-types',[...G.troops.map((name,i)=>({id:'base/'+i,name})),...tagged(G.L.types,'elite').map(v=>({...v,baseId:'base/'+v.base,early:v.early.filter(n=>n!=='-')}))]);
emit('equipment',V(G.items).map(e=>({...e,id:e.name,slot:G.slots[e.t]})));
emit('events',[...tagged(G.events,'original'),...tagged(G.catalog54,'saga'),...tagged(G.H.events,'hero'),...tagged(G.L.scenes,'army'),...tagged(G.Kin.scenes,'family'),...tagged(D.scenes,'province')]);
emit('event-chains',[...Object.entries(G.chapters54).map(([id,title])=>({id:'saga/'+id,title,stages:V(G.catalog54).filter(x=>x.arc===id).map(x=>'saga/'+x.id)})),...G.H.arcs.map((title,i)=>({id:'hero/'+i,title,stages:V(G.H.events).filter(x=>x.arc===i).map(x=>'hero/'+x.id)})),...tagged(G.L.arcs,'army'),...tagged(G.Kin.arcs,'family'),...tagged(D.arcs,'province')]);
emit('facilities',D.facilities);
emit('action-states',D.visual.map((name,i)=>({name,id:'visual/'+i})));
const check=(obj,k)=>A(Object.hasOwn(obj,k),String(k));
for(const p of V(G.people))for(const f of [p.faction,...p.houses])if(f)check(G.factions,f);
for(const f of G.list){
 if(f.ruler!=='-')check(G.people,f.ruler);
 for(const id of f.events)check(G.byId,id);
}
for(const p of V(G.Kin.people)){check(G.cities,p.city);if(p.friend)check(G.Kin.people,p.friend)}
for(const c of V(G.cities)){for(const x of c.links){check(G.cities,x);A(G.cities[x].links.includes(c.id))}for(const f of c.claims)check(G.factions,f)}
for(const a of G.L.types){check(G.troops,a.base);for(const f of a.early)if(f!=='-')check(G.factions,f)}
for(const e of V(G.items))check(G.slots,e.t);
for(const item of G.L.gearList)check(G.items,item);
for(const e of V(G.catalog54)){if(e.arc)check(G.chapters54,e.arc);if(e.npc)check(G.people,e.npc);if(e.fid)check(G.factions,e.fid);if(e.city)check(G.cities,e.city)}
for(const e of G.events)for(const fid of e.fids||[])check(G.factions,fid);
for(const e of D.scenes.concat(D.arcs)){
 for(const [label,effects] of e.routes||e.open.concat(e.turn,e.end)){A(label);for(const [k,v] of Object.entries(effects)){check(D.effects,k);A(Number.isFinite(v))}}
}
fs.writeFileSync('evidence/unity91.json',JSON.stringify(summary));console.log('PASS',summary)
