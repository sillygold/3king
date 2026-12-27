const G=require('./load.cjs'), A=require('node:assert/strict');
const clone=o=>JSON.parse(JSON.stringify(o)),r=()=>.53;
for(const [name,source] of G.troops.map(n=>[n,'cao']).concat(G.specials)){
 const id=source.split(' ')[0];
 const s=G.create({id,kind:'direct',mode:'fiction',era:194},r);
 s.card='quiet';s.quest=null;s.rank=3;
 Object.assign(s.unit,{type:name,size:250,food:89,morale:90});
 const go=(x,k,v)=>{const out=G.command(x,k,v,r);A(!out.error,out.error);A(G.validate(x),name+' '+k+' '+v)};
 go(s,'startwar','border');go(s,'war','0');go(s,'war','3');
 const x=clone(s),y=clone(s);
 go(x,'tactic','instant');
 while(y.war.stage===4){go(y,'tactic','auto');A(y.war.round<=14)}
 A.deepEqual([x.war.round,x.war.reason,x.war.friendly,x.war.hostile],[y.war.round,y.war.reason,y.war.friendly,y.war.hostile]);
 const center=s.war.grid.tiles.length>>1;A(G.options(s,0).includes(center));go(s,'tactic','0|'+center+'|0');
 const pos=G.options(s,1)[0];A(pos!=null,name);
 const hp=s.war.hostile;go(s,'tactic','1|'+pos+'|1');A(s.war.hostile<hp);
 console.log(name,'move, attack, auto = instant',x.war.round,x.war.reason);
}
