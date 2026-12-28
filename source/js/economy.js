(()=>{
const G=SG,{pick,clamp}=G;
const slots=['무기','방어구','명마','병법서','장신구'],rarity=['일반','고급','희귀','영웅','전설'];
const heirlooms={청룡언월도:'관우',장팔사모:'장비',방천화극:'여포',청강검:'조운',의천검:'조조',적토마:'여포',절영:'조조',적로:'유비',조황비전:'조조',맹덕신서:'조조',칠성보도:'왕윤',백우선:'제갈량'};
const catalog=[
'철검 장창 환도 목궁 동검 강철대도 쌍검 철극 삼첨창 등갑궁 칠성보도 용린검 벽력추 호두창 월아극 청룡언월도 장팔사모 방천화극 청강검 의천검',
'마포옷 가죽갑옷 대나무갑옷 목패 두정갑 철찰갑 등갑 쇄자갑 흑철갑 백련갑 수문갑 세린갑 홍련갑 운문갑 거북비늘갑 호심경 봉황갑 명광개 백호갑 현무전포',
'군마 노새 역마 조랑말 갈색말 서량마 백마 청총마 오환마 산악마 북방준마 강동마 눈갈기 흑풍 천리구 비운 적토마 절영 적로 조황비전',
'병법주석서 지형도 산술첩 진법도 행군록 수전요략 화공론 척후첩 역법서 기병교본 장수열전 병참록 성벽도해 전차론 진중일기 손자병법 오자병법 육도 삼략 맹덕신서',
'나무패 구리반지 비단띠 참빗 청동거울 은비녀 매듭끈 옥가락지 벼루 꽃노리개 금귀걸이 은향로 산호장식 월광옥 사자패 옥룡인 호박주 봉황비녀 비취면류 백우선'];
const items={};
catalog.forEach((row,t)=>row.split(' ').forEach((name,i)=>{
 const grade=heirlooms[name]?4:Math.floor(i/4);
 items[name]={name,t,i,grade,key:['str','cmd','cmd','int','cha'][t],value:grade+1,price:[15,42,99,220,680][grade]+i%4*3,
 source:heirlooms[name]?'연의·전승':/손자병법|오자병법|육도|삼략/.test(name)?'고전':'창작'};
}));
// A sub-stat creates real trade-offs between pieces of the same grade.
for(const a of Object.values(items)){
 const sub=[['cmd','cha','int'],['str','pol','cha'],['str','cha','int'],['pol','cmd','cha'],['int','pol','cmd']][a.t][a.i%4-1];
 if(sub&&a.grade>0){a.sub=sub;a.extra=Math.ceil(a.value/2)}
}
const goods={약재:8,예물:9,군량:5,소금:15,비단:28,차:20};
const gear=(s,t)=>Math.round(G.L.item(s,s.equip?.[t])?.value||0);
const gearBonus=(s,k)=>Math.round(Object.values(s.equip||{}).reduce((v,n)=>{const a=G.L.item(s,n);return v+(a?.key===k?a.value:a?.sub===k?a.extra:0)},0));
function stock(s,r){
 s.owners={...heirlooms};s.pack[pick(['약재','군량','예물','소금','차'],r)]=1;
}
function add(s,n){
 if(heirlooms[n]){if(s.owners[n]==='나')return false;s.owners[n]='나'}
 s.pack[n]=(s.pack[n]||0)+1;G.L.record(s,n);G.Kin.addItem(s,n);
 if(s.acquired){s.acquired[n]=++s.serial}
 return true;
}
G.gift54=(s,c,t,r)=>{
 const item=pick(Object.values(items).filter(a=>a.grade>=2&&a.grade<=3&&a.t===t&&!heirlooms[a.name]&&!s.pack[a.name]),r);
 if(!item)return loot(s,c,r,2);
 add(s,item.name);s.sources[item.name]=G.date(s)+' · '+c.title;s.foundGear++;c.notes.push(rarity[item.grade]+' 장비 · '+item.name)
};
function loot(s,c,r,grade=0,defeated=null){
 const available=Object.values(items).filter(a=>!a.custom&&(!s.war||s.war.new7||!a.new7)&&a.grade===grade&&(!heirlooms[a.name]||s.owners[a.name]!=='나'&&(!G.alive(s,s.owners[a.name])&&G.year(s)>G.people[s.owners[a.name]].until)));
 const trophy=defeated&&Object.keys(s.owners).find(n=>s.owners[n]===defeated);
 const n=trophy&&r()<.22?trophy:pick(available,r)?.name;
 if(!n||!add(s,n))return;
 s.sources[n]=G.date(s)+` · `+c.title;s.foundGear++;c.notes.push(rarity[items[n].grade]+' 장비 · '+n);
}
const families=['무술','계략','지휘','논변'],skills={};
['강타 연속찌르기 철벽방어 반격 기습공격 무쌍 회심일격 일섬 무영보 창술',
 '화계 복병 이간계 유인 혼란 허보 사기저하 군량차단 연환계 역습',
 '돌격명령 방진 일제사격 사기고양 기병돌파 후퇴엄호 방패진 일점돌파 수군지휘 장창진',
 '논리강화 명분제시 인재감별 회유 협상 민심안정 정론 간언 반론 웅변'].forEach((row,f)=>row.split(' ').forEach((n,i)=>{
 const move=[[0,1,2,3,4,5,0,5,1,3],[6,5,6,5,6,5,6,5,6,5],[0,2,4,2,3,8,2,1,0,0],[0,2,4,3,6,5,0,2,1,3]][f][i];
 skills[n]={name:n,f,move,power:12+i*2,key:['str','int','cmd','cha'][f]};
}));
function teach(s,f,c,r){
 const learn=pick(Object.values(skills).filter(x=>x.f===f&&!s.skills[x.name]),r);
 if(!learn)return;
 s.skills[learn.name]=1;s.activeSkills[f]=learn.name;
 c.notes.push('기술 습득 · '+learn.name+' 자동 장착');
}
function invoke(s,f,move,log){
 const n=s.activeSkills[f],a=skills[n];if(!a||a.move!==move)return 0;
 const level=s.skills[n];
 if(level<50){s.skills[n]++;if(level%5===4)log.unshift('기술 숙련 · '+n+' '+(level+1))}
 return a.power+Math.floor(level/2);
}
function price(s,n,sell=false){
 const t=Math.max(0,G.towns.indexOf(s.city)),a=items[n],trade=['소금','비단','차'].indexOf(n);
 const base=a?a.price:goods[n];
 const ratio=trade>=0?[.6,1,1.7][(t+trade)%3]:.9+t%5*.06;
 const demand=s.demand?.[s.city+'_'+n];
 const factor=trade>=0&&demand?.turn===s.turn?Math.max(.67,1-demand.qty*.055):1;
 const quote=Math.ceil(base*ratio*factor*(G.atWar(s,s.city)&&n==='군량'?1.6:1));
 return sell?Math.max(1,Math.floor(quote*(G.career(s)==='trade'?.83:.61))):quote;
}
function shelf(s){
 const i=G.regions.indexOf(s.location)+s.turn;
 return [...Object.values(items).filter(a=>a.grade<3&&(a.i%4===(i+a.t)%4||a.i===0)).map(a=>a.name),...Object.keys(goods)];
}
function deal(s,op,n){
 const a=items[n],owned=s.pack[n]||0;
 if(s.battle||s.end||(!a&&!goods[n]))return false;
 if(op==='buy'){
  const cost=price(s,n),k=s.city+'_'+n;
  if(cost>s.stats.gold||!shelf(s).includes(n)||s.market[k]?.turn===s.turn&&s.market[k].sold>=G.loadLimit(s))return false;
  if(s.market[k]?.turn!==s.turn)s.market[k]={turn:s.turn,sold:0};
  s.market[k].sold++;s.stats.gold-=cost;add(s,n);s.sources[n]=G.date(s)+' · '+s.city+' 시장';return true;
 }
 if(!owned||a&&!G.Kin.available(s,n))return false;
 if(op==='wear'&&a){if(s.equip[a.t]===n)delete s.equip[a.t];else s.equip[a.t]=n;return true}
 if(op!=='sell'||a?.custom||s.forge7?.fav[n]||heirlooms[n]||s.locks[n]||a&&s.equip[a.t]===n)return false;
 s.stats.gold=clamp(s.stats.gold+price(s,n,true),0,999999999);
 const key=s.city+'_'+n;if(!s.demand)s.demand={};
 if(s.demand[key]?.turn!==s.turn)s.demand[key]={turn:s.turn,qty:0};s.demand[key].qty++;
 if(!--s.pack[n]){delete s.pack[n];if(s.forge7)delete s.forge7.levels[n]}if(a)G.Kin.sold(s,n);return true;
}
function trade(s,op,n){
 if(!deal(s,op,n))return false;
 if(op==='sell'&&['소금','비단','차'].includes(n))s.tradeStudy=true;
 if(s.card==='poor'&&s.stats.gold||G.byId[s.card]&&!G.matches(s,G.byId[s.card]))s.card=G.draw(s);
 return true;
}
function progress(s,c,r){
 if(c.practice){
  const k=c.practice,f={str:0,int:1,cmd:2,pol:3,cha:3}[k];
  s.training[k]=(s.training[k]||0)+1;
  if([4,11,21,34,50,69,91,116,144,175].includes(s.training[k])||k==='int'&&gear(s,3)&&r()<.045)teach(s,f,c,r);
 }
 if(c.action==='mentor')teach(s,({str:0,int:1,cmd:2,pol:3,cha:3})[Object.keys(c.exp)[0]]??3,c,r);
 if(c.historical&&c.major)teach(s,1,c,r);
 if(c.notes.some(n=>n.startsWith('희귀 특성')))teach(s,2,c,r);
 if(c.notes.some(n=>n.startsWith('승진')))loot(s,c,r,Math.min(4,s.rank));
 if(c.action==='gift'&&s.bonds[c.choice]>=45&&r()<.28)loot(s,c,r,2);
}
Object.assign(G,{receive7:add,skills,items,heirlooms,slots,rarity,goods,stock,loot,gear,gearBonus,trade,price,shelf,teach,invoke,progress,families});
})();
