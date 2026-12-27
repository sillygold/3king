'use strict';
const fs=require('node:fs'),read=x=>fs.readFileSync(__dirname+'/'+x,'utf8');
function build(s, files, patches){
 let index=0;
 s=s.replace(/<script[^>]*>([\s\S]*?)<\/script>/g,(tag,chunk)=>{
 const i=index++;
 for(const [n,a,b] of patches)if(i===n){
 if(chunk.split(a).length!==2)throw Error(i+' pattern '+a.slice(0,65)+' matched '+(chunk.split(a).length-1));
 chunk=chunk.replace(a,()=>b)
 }
 if(i===52)chunk+='\n;\n'+files.join('\n;\n')+'\n';
 return '<script>'+chunk+'</script>'
 });
 return s.replace('</style>',files.length?'</style>':'</style>').replaceAll('V0.5.6','V0.6').replace('전투 밸런스 최종 안정화','난세의 명장');
}
const html=build(read('base.html'),["core","battle","court","fame","events","life","view"].map(k=>read(k+'.js')),JSON.parse(read('patches.json'))).replace('</style>',()=>read('hero.css')+'\n</style>');
fs.writeFileSync('SamgukjiSurvival-v0.6.html',html);
