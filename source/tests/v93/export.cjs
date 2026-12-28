'use strict';
// Headless, single-source content export. Every ID belongs to a collection.
const fs=require('fs'),A=require('assert/strict'),G=require('../load.cjs'),D=G.Prov,V=Object.values;
fs.mkdirSync("evidence",{recursive:true});fs.mkdirSync('unity',{recursive:true});
const summary={};
function emit(name,rows){
 const path='unity/'+name+'.json',data={schema:'1.0.1',rows};
 const text=JSON.stringify(data);A(!text.includes('�')&&/[가-힣]/.test(text));
 fs.writeFileSync(path,text+'\n','utf8');
 const check=JSON.parse(fs.readFileSync(path,'utf8')).rows;
 A(check.every(o=>typeof o.id==='string'&&o.id.length));A.equal(new Set(check.map(o=>o.id)).size,rows.length,name);summary[name]=rows.length;
}
const tagged=(a,key)=>V(a).map((v,i)=>({...v,id:key+'/'+(v.id??i)}));
const appearance=name=>{
 const p=G.look51(name),unique=['조조','유비','관우','장비','제갈량','여포','조운','손권','사마의','주유'].includes(name);
 return {helmet:'helmet/'+p[4],clothing:'robe/'+p[5],expression:G.people[name]?.personality||V(G.Kin.people).find(o=>o.name===name)?.personality||'차분',body:'body/'+p[0],face:'face/'+p[1],hair:'hair/'+p[2],beard:'beard/'+p[3],hat:'hat/'+p[4],armor:'armor/'+p[5],weapon:'weapon/'+p[6],mount:'horse/'+p[7],color:'palette/'+p[8],unique,legacy:p}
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
const {N,base,sample}=require('./setup.cjs');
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
fs.writeFileSync('evidence/catalog93.json',JSON.stringify(Object.fromEntries(Object.entries(N).filter(([k,v])=>typeof v!=='function'))));
const {X,finish,almost,multi,make,db}=require('./setup.cjs'),crypto=require('node:crypto'),V3=G.L;
const roads=V(G.cities).flatMap(a=>a.links.map(n=>({id:a.id+'>'+n,from:a.id,to:n,terrain:G.cities[n].terrain,armyTicks:G.cities[n].terrain==='산지'?3:2})));
emit('roads',roads);
emit('unit-traits',named(V3.traits,'trait'));
emit('unit-growth',named(V3.grades,'grade').map((v,i)=>({...v,xp:V3.gates[i]})));
emit('household-roles',named(G.Kin.roles,'service'));
emit('education',named(['무술','병법','지휘','정치','교섭','균형','자율'],'school').map(a=>({...a,adult:18,ages:[0,6,12,16,18]})));
emit('front-orders',named(X.states,'front'));emit('specializations',named(X.special,'city'));
emit('final-stories',[...X.events,...X.arcs]);
emit('endings',[...named(X.ends,'throne'),...named(X.paths,'life')].map(v=>({...v,rule:'js/v93/throne.js#evaluate'})));
emit('siegemaps',Object.entries(G.fronts).map(([id,v])=>({id,name:G.campaigns[id][0],rules:v})));
require('../v101/export.cjs')(G,emit);
emit('animations',named('대기 걷기 달리기 공격 방어 피격 필살기 승리 수련 독서 식사 회의 휴식 내정 경비 기마 부상 가족교류'.split(' '),'anim'));
emit('spaces',named('개인저택 가신숙소 가족거처 도시시장 대장간 객잔 의원 서원 군영 훈련장 마구간 관청 군주집무실 궁궐 군사회의실 전장'.split(' '),'scene').map((x,i)=>({...x,actionIds:['anim/0','anim/'+[12,12,17,1,1,10,16,9,14,8,15,13,13,1,11,3][i]]})));
const focus=['여포','관우','장비','조운','제갈량','조조','유비','손권','사마의','주유'];
const notes=['치켜든 깃과 긴 극','긴 수염과 큰 칼','둥근 눈과 뱀창','긴 은창과 흰 갑주','부채와 부드러운 학창의','낮은 관과 허리의 검','긴 귀와 쌍검','붉은 수염과 강동의 복식','긴 옷깃과 두루마리','붉은 비단과 지휘검'];
const artists=JSON.parse(fs.readFileSync('unity/officers.json')).rows.map(p=>{const i=focus.indexOf(p.name);return {id:p.id,name:p.name,...p.appearance,accent:i>=0?['#ab3040','#206540','#374251','#c2cfdf','#d7ece1','#204476','#387b4d','#ac4536','#404568','#ce564a'][i]:G.factions[p.faction]?.color||'#326c70',description:notes[i]||'조립형 기본형',priority:i+1}});
A.equal(artists.filter(v=>v.priority).length,10);emit('appearance',artists);
const m=multi(7);A(X.call(m,1,'jue'));
fs.mkdirSync('logs/samples',{recursive:true});
const growthSample=make(71);
growthSample.pace='fast';growthSample.stats.int=85;growthSample.xp.int=90;
G.switch54(growthSample,'hero');A.equal(growthSample.xp.int,285);
for(const [name,s] of Object.entries({march:m,found:sample(5,0),last:almost(3),ending:finish(7,true),growth: growthSample})){
 const {vault}=db();A(vault.save(1,s));const sample=JSON.parse(vault.backup(1));sample.time=0;
 const restored=JSON.parse(JSON.stringify(sample));A(G.validate(restored.state));
 fs.writeFileSync('logs/samples/'+name+'.json',JSON.stringify(sample))
}
const cases=[];
for(const method of [.9,1,1.5])for(const pace of ['hero','fast','normal','real']){
 const s=make(71);s.pace=pace;const before=JSON.parse(JSON.stringify(s)),ctx={exp:{},notes:[],practice:'int',method52:method};
 G.gain(s,'int',19,ctx);
 cases.push({id:'gain/'+method+'/'+pace,name:'지력 수련',fixture:'make(71)',input:{level:before.stats.int,points:19,method,pace},expected:{xp:s.xp.int,int:s.stats.int,ctx},random:[]})
}
const b=sample(13,4,2200),c=b.land.허창;
b.turn++;const input=JSON.parse(JSON.stringify(c));D.month(b,'허창');cases.push({id:'city/0',name:'허창 월말',fixture:'sample(13,4,2200), turn +1',input,expected:c});
const makeBattle=require('../v7/battles.cjs');
for(const id of Object.keys(G.fronts)){
 const {s,start}=makeBattle(id,0,3);const w=start(),draws=[];let seed=847;
 const r=()=>{const v=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;draws.push(v);return v};
 const input={friendly:w.friendly,hostile:w.hostile,terrain:w.terrain,style:s.realm.auto.style};G.command(s,'tactic','instant',r);A.equal(w.stage,5);
 cases.push({id:'tactic/'+id,name:w.name,fixture:"tests/v7/battles.cjs make(id,0,3).start()",input,random:draws,expected:{win:w.win,round:w.round,reason:w.reason,left:s.unit.size}})
}
for(const s of [m,almost(3),finish(7,true)]){
 const p=X.progress(s);cases.push({id:'progress/'+p.own,name:'소유권 판정',input:{own:p.own,total:p.total,independent:p.others.map(v=>v.id),march:s.realm.columns.length},expected:p.why})
}
emit('reference-vectors',cases);
for(const [k,v]of Object.entries(summary))A(v>0,k);
fs.writeFileSync('evidence/unity101.json',JSON.stringify(summary));console.log('PASS',summary)
const formulas=['# 실제 실행 함수 발췌','문맥의 상수와 지역 함수는 GameRules/Web에 있다.'];
for(const [name,obj] of Object.entries({SG:G,Province:D,Crown:N,Family:G.Kin,Legion:G.L,Hero:G.H,Final:X})){
 for(const [k,f] of Object.entries(obj))if(typeof f==='function'&&!/dialog|document\.|innerHTML|<div/.test(String(f)))formulas.push('## '+name+'.'+k,'```javascript',String(f),'```')
}
fs.writeFileSync('logs/formulas.md',formulas.join('\n\n'))
