'use strict';
const fs=require('node:fs'),vm=require('node:vm');
module.exports=file=>{
 const html=fs.readFileSync(file,'utf8'), box=vm.createContext({console});
 const scripts=Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g),m=>m[1]);
 if(scripts.length!==65)throw Error('Unexpected script count');
 for(let i=0;i<53;i++)vm.runInContext(scripts[i],box,{filename:'inline-'+i+'.js'});
 return box.SG;
};
