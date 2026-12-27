const A=require('node:assert/strict'),G=require('./load.cjs');
const r=()=>.51;
function mobilize(id,side){
 const s=G.create({kind:'direct',id:G.fronts[id][side],era:G.byId[id].date},r);
 s.turn=G.byId[id].at-1;s.rank=4;s.phase=0;s.quest=null;s.card='quiet';
 Object.assign(s.unit,{size:1000,morale:100,food:100,drill:70,arms:70});
 for(const [a,k] of [['startwar',id],['war','0'],['war','3']])A(!G.command(s,a,k,r).error);
 return s
}
A.equal(Object.keys(G.profiles56).length,8);
for(const id of Object.keys(G.fronts))for(const side of [0,1]){
 const s=mobilize(id,side),w=s.war,p=G.profiles56[id],g=w.grid;
 A(G.validate(s));A.equal(!!w.defending,!!side);
 A.equal(g.limit,side?p.hold:p.assault);
 A.equal(!!g.wall,!!p.wall);A.equal(g.tiles.includes(5),!!p.wall);A.equal(g.tiles.includes(6),!!p.wall);
 if(p.wall)A.equal(g.tiles[g.point56],5);
 const v=structuredClone(s);v.war.grid.point56=g.tiles.length;A(!G.validate(v));
 const one=structuredClone(s),many=structuredClone(s);
 G.command(one,'tactic','instant',r);
 while(many.war.stage===4){A(G.validFront(many));A(!G.command(many,'tactic','auto',r).error)}
 for(const k of ['round','win','hostile','friendly','reason','grade55'])A.equal(one.war[k],many.war[k]);
}
function verdict(own,foe){
 const w=mobilize('h_gate',1).war,g=w.grid;
 const a={size:own,max:100,morale:70,food:65,pos:g.point56},b={...a,size:foe,pos:g.n+1};
 w.friendly=own;w.hostile=foe;w.first=w.second=100;w.round=g.limit;g.wall=100;
 const result=G.finish56(w,[a],[b]);
 return {won:result[0],draw:!!w.draw55,strategic:!!w.strategic55}
}
A(!verdict(12,80).won);A(verdict(86,35).won);
A.deepEqual(verdict(54,40),{won:false,draw:true,strategic:true});
const s=mobilize('h_lu',0);
for(const n of G.towns)if(s.land[n].owner===s.fid)G.conquer(s,n,s.war.enemy,10,true);
A(s.realm.exiles[s.fid]);A(G.validate(s));A(G.validFront(s));
console.log('PASS 16 deployment, takeover, gate, draw and automated resolution checks')
