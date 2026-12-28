'use strict';
// Headless, single-source content export. Every ID belongs to a collection.
const fs=require('fs'),A=require('assert/strict'),G=require('../load.cjs'),D=G.Prov,V=Object.values;
fs.mkdirSync('unity',{recursive:true});
const summary={};
function emit(name,rows){
 const path='unity/'+name+'.json',data={schema:'0.9.2',rows};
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
const {N,base,sample}=require('./base.cjs');
const named=(names,prefix)=>names.map((name,i)=>({id:prefix+'/'+i,name}));
A(!G.list.some(f=>f.id===N.id));
emit('nations',[...G.list.filter(f=>!f.free).map(({id,name,ruler,color,from,end})=>({id,name,ruler,color,from,end})),{id:N.id,name:N.base.name,template:true,grades:N.grades}]);
emit('government-offices',named(N.offices,'office').map((o,i)=>({...o,stats:N.skills[i].split(' '),duty:N.jobs[i],art:'court/wear/'+i})));
emit('diplomacy',named(N.diplomacy,'diplomacy').map((o,i)=>({...o,immediate:i===8||i===12,terms:[9,10].includes(i)?[9,18,36]:[]})));
emit('national-policies',N.policies.map(([name,cost,bucket,effect],i)=>({name,id:'policy/'+i,cost,bucket:N.budget[bucket],effect})));
emit('national-plans',named(N.aims,'plan').map((o,i)=>({...o,cityIndex:N.cityPlan[i],budget:N.defaultBudget,budgetKeys:N.budget})));
emit('army-corps',[...named(D.kinds,'formation'),...named(N.orders,'command')]);
emit('founding-rules',named(N.methods,'found').map((o,i)=>({...o,minAge:18,fame:50,stat:80,consultations:N.choices,attitudes:N.stances})));
emit('succession-rules',[{id:'abdicate',name:'군주직 양위',adult:18,officeId:'office/14',requiresConsent:true},{id:'child',name:'성인 자녀 가문 계승',adult:18,officeId:'office/14',requiresConsent:true}]);
emit('nation-events',[...N.scenes.map(e=>({...e,category:N.groups[e.group]})),...N.arcs]);
emit('faction-visuals',[...named(N.shapes,'flag'),...named(N.badges,'sigil'),...named(N.colors,'palette'),...['군주 복장','군단 깃발','궁궐','군주 집무실','군사 회의','외교 사절','점령 도시'].map((name,i)=>({name,id:'royal/'+['costume','army','palace','office','council','envoy','occupied'][i]}))]);
const trials=N.methods.map((name,i)=>{
 const s=base(17,i),p=N.preview(s,i),{n,towns,cash,grain,cost,forces,why}=p;
 A(!why.length);towns.forEach(x=>check(G.cities,x));A(N.found(s,i,n));A.equal(s.fid,N.id);
 const terms=N.terms(s,'biao',0);
 if(terms){check(G.cities,terms.target);check(G.factions,terms.id)}
 return {id:'fixture/'+i,name,setup:'tests/v92/base.cjs:base',args:[17,i],method:'found/'+i,expected:{n,towns,cash,grain,cost,forces,why,relation:p.relation,faction:s.fid,envoy:terms}};
});
emit('logic-fixtures',trials);
for(const e of N.scenes){A(N.groups[e.group]&&e.effect&&e.action)}
for(const e of N.arcs){A.equal(e.end.length,2);A.equal(e.mid.length,2)}
for(const p of N.policies){check(N.budget,p[2]);A(p[1]>0)}
fs.writeFileSync('evidence/catalog92.json',JSON.stringify(Object.fromEntries(Object.entries(N).filter(([k,v])=>typeof v!=='function'))));
fs.writeFileSync('evidence/unity92.json',JSON.stringify(summary));console.log('PASS',summary)
