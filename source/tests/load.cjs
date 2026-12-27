const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="(.+?)"/g)){
 if(file==='js/audio-manager.js')break;
 require(path.join(root,file));
}
module.exports=SG;
