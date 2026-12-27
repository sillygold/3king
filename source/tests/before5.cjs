const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'v041.json'),source=path.resolve(__dirname,'../../v41/tests/load.cjs');
if(!fs.existsSync(file)){console.log('SKIP before5: missing tests/v041.json');process.exit(77)}
if(fs.existsSync(source)){
const G=require(source),r=()=>.51;
const s=G.create({kind:'direct',id:'lu',era:194},r);
s.turn=58;s.rank=4;s.card='quiet';s.quest=null;
Object.assign(s.unit,{size:1000,morale:100,food:100});
G.command(s,'startwar','h_lu',r);G.command(s,'war','0',r);
console.log(s.war?.name,s.war?.stage,G.strategies[s.war?.stage],G.validate(s));
A.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(fs.readFileSync(file)).state);
for(const i of ['0','1']){const a=JSON.parse(JSON.stringify(s));const x=G.command(a,'war',i,r);console.log(i,x.error,a.war?.stage,a.unit.morale,a.unit.food)}
console.log(G.towns.length,G.edges.length,G.towns.flatMap(n=>G.cities[n].claims.filter(id=>!G.factions[id])));


}else console.log('SKIP regeneration only (optional sibling v41). Using included 0.4.1 war save.');
const raw=fs.readFileSync(file,'utf8'),original=JSON.parse(raw);A.equal(original.version,41);
const H=require('./load.cjs'),db=new Map([['samgukji.life.v41.1',raw]]);
const vault=H.vault({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)});
const restored=vault.load(1).state;A(H.validate(restored));
A.deepEqual([restored.war.id,restored.war.stage,restored.unit.food,restored.unit.morale,restored.unit.size],['h_lu',1,100,100,1000]);
for(const k of ['0','1'])A(H.command(structuredClone(restored),'war',k,()=>.51).error);
A(!H.command(restored,'war','3',()=>.51).error);A.equal(restored.war.stage,4);
A(vault.save(1,restored));A.deepEqual(vault.load(1).state,restored);A.equal(db.get('samgukji.life.v41.1'),raw);
console.log('PASS before5: 0.4.1 fixture → battle → save and reload');
