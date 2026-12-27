'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),G=require('./load.cjs');
const sample=fs.readFileSync(__dirname+'/v041.json','utf8'),before=JSON.parse(sample).state,mem=new Map([['samgukji.life.v41.1',sample]]);
const store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const vault=G.vault(store);
const s=vault.load(1).state;
const keys=['name','age','start','fid','city','turn','phase','rank','stats','xp','cap','bonds','talent','pack','equip','guards','budget','staff','retainers','seen','moves'];
for(const k of keys){A(Object.hasOwn(before,k),k);A.deepEqual(s[k],before[k],k)}
A.equal(s.war.stage,1);A.equal(s.unit.size,1000);A.equal(s.unit.morale,100);A.equal(s.unit.food,100);
A(vault.save(1,s));A.equal(mem.get('samgukji.life.v41.1'),sample);
const init=JSON.parse(vault.backup(1));A.equal(init.version,60);A.deepEqual(init.state,s);
A(!G.command(s,'war','3',()=>.37).error);A(vault.save(1,s));
const saved=G.vault(store).load(1).state;A.deepEqual(s,saved);
for(const mutate of [x=>x.war.stage=9,x=>x.war.grid.control=-1,x=>x.war.grid.units[0].pos=99,x=>x.land.하비.garrison=-1,x=>x.realm.auto.speed=7]){
 const x=JSON.parse(JSON.stringify(s));mutate(x);A(!G.validate(x));
}
mem.set('samgukji.life.v60.1','{broken');
const recovered=G.vault(store).load(1);A(recovered.recovered);A.deepEqual(recovered.state,init.state);A.equal(mem.get('samgukji.life.v41.1'),sample);
console.log('v41 → v5',keys.length,'fields unchanged, prep, grid, invalid states, backup OK');
for(const variant of ['v02','v03','v04']){
 const text=fs.readFileSync(__dirname+'/'+variant+'.json','utf8'),obj=JSON.parse(text);
 const data=vault.restore(2,text),again=G.vault(store).load(2);
 A(again?.state&&G.validate(again.state));A.equal(again.version,60);
 console.log(variant,again.state.name,again.state.turn,again.state.fid,'OK');
}
