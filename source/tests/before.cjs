const G=require('../../v4/tests/load.cjs'),fs=require('fs');
const start=()=>G.create({mode:'history',era:208,kind:'direct',id:'cao'},()=>.51)
let s=start();s.xp.str=71;
fs.writeFileSync(__dirname+'/v04.json',JSON.stringify({version:4,state:s,time:40}));
let n=0;
for(let i=0;i<100;i++){
 s=start();G.openBattle(s,'사마의','duel',null,()=>i/100);
 if(s.battle.intent===6){n++;G.fight(s,0,()=>.99);if(n===1)console.log('사마의',s.log[0]?.rounds,G.validate(s))}
}
console.log('Invalid enemy intent',n,'/ 100');
s=start();s.era=s.start=194;console.log('허소',G.person(s,'허소')?.fid);
const c=G.context(s,'회유','허소');let roll=[.9999,0];G.recruit(s,'허소','visit',c,()=>roll.shift()??0);s.turn=2;s.card=G.nextPending(s,()=>.5);console.log('actual pending',s.pending);
console.log(G.current(s).text);G.apply(s,0,null,()=>.4);console.log(s.fid,G.rankName(s),G.validate(s));
let bad=false,notice='',data=new Map(),v=G.vault({getItem:k=>data.get(k)??null,setItem:(k,t)=>{if(bad)throw Error('quota');data.set(k,t)}},x=>notice=x);
s=start();v.save(1,s);bad=true;v.save(1,s);bad=false;console.log('save recovered?',v.save(1,s),'notice',notice);
let a=start();a.age=16;a.stats.int=35;a.cap.int=80;a.talent='평범한 재능';a.traits=['자립심'];for(let i=0;i<252;i++){a.turn=Math.floor(i/3);if(i%24===0)G.gain(a,'int',8,G.context(a,'회고','사건'))}
console.log('11 minor int activities in 7 years',a.stats.int,a.xp.int)
