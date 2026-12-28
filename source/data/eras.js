'use strict';
globalThis.SG = {
 eras:{184:'황건의 난',190:'반동탁 연합',194:'군웅할거',200:'관도대전',208:'적벽대전',219:'형주 공방전',234:'오장원 전투',249:'고평릉의 변'},
 labels:{hp:'건강',str:'무력',int:'지력',cmd:'통솔',pol:'정치',cha:'매력',loy:'충성',fame:'명성',merit:'공적',gold:'재산',stress:'스트레스'},
 keys:'체무지통정매충명공재심',
 pick:(list,r=Math.random)=>list[Math.floor(r()*list.length)],
 clamp:(n,min=0,max=100)=>Math.max(min,Math.min(n,max)),
 year:s=>s.start+Math.floor((s.turn+(s.offset||0))/12),
 month:s=>(s.turn+(s.offset||0))%12+1,
 age:s=>s.kin8?.born!=null?Math.floor((SG.ticks(s)-s.kin8.born)/36):s.age+Math.floor(s.turn/12)
};
