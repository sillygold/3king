/* Local build tests only. Same boundary as tests/load.cjs, directly from the shipped HTML. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=file=>{
 const html=fs.readFileSync(file,'utf8');
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,65);
 assert(scripts[53][1].includes('SG.music='));
 for (let i=0;i<53;i++)vm.runInThisContext(scripts[i][1],{filename:'engine-'+i+'.js'});
 assert(global.SG?.Final?.unify);
 return global.SG;
};
