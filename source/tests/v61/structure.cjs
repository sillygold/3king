'use strict';
const fs=require('fs'),path=require('path'),A=require('assert/strict');
const root=path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const src=read('index.html'),links=Array.from(src.matchAll(/(?:href|src)="((?:data|css|js)\/[^"]+)"/g),m=>m[1]);
A.equal(links.length,new Set(links).size);
const walk=p=>fs.readdirSync(path.join(root,p),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name]);
const sources=['js','data','css'].flatMap(walk).filter(s=>/\.(js|css)$/.test(s));
A.deepEqual(links.slice().sort(),sources.sort());
const output=read('dist/index.html');
A.equal(output,read('SamgukjiSurvival-v0.6.1.html'));
A(!/<(?:link|script|img) [^>]*(?:href|src)="https?:/i.test(output));
const load=require('../hero/engine.cjs'),base=load(root+'/tests/fixtures/v060.html'),g=load(root+'/dist/index.html');
for(const [name,api,prior] of [['SG',g,base],['hero',g.H,base.H]]){
 const keys=Object.keys(prior).filter(k=>typeof prior[k]==='function');
 const missing=keys.filter(k=>typeof api[k]!=='function');A.deepEqual(missing,[]);
 console.log(name,'retained',keys.length);
}
A.equal(JSON.stringify(g.H.skills),JSON.stringify(base.H.skills));
A.equal(JSON.stringify(g.H.events),JSON.stringify(base.H.events));
A.equal(JSON.stringify(g.H.posts),JSON.stringify(base.H.posts));
A.equal(JSON.stringify(g.people),JSON.stringify(base.people));
console.log('PASS',links.length,'unique modules,',g.H.skills.length,'skills,',Object.keys(g.H.events).length,'scenes,',g.H.posts.length,'posts');
