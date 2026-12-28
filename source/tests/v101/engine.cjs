// Load the release lazily. before5 can initialize the optional v41 engine first.
const load=require('../v93/inline.cjs'),path=require.resolve('../load.cjs');
let game;
require.cache[path]={id:path,filename:path,loaded:true,get exports(){return game??=load(process.env.BUILD)}};
