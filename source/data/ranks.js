(()=>{
const G=SG,F=G.factions;
const careers={
 army:['무관','str','무예 시범',8],civil:['문관','pol','호적 정비',10],strategist:['책사','int','작전 입안',9],tribal:['부족 지도자','cmd','부락 회의',10],
 trade:['상인','cha','행상 교역',19],medic:['의원','int','마을 왕진',13],farm:['농민','cmd','밭갈이',11],hunter:['사냥꾼','str','산짐승 추적',14],smith:['장인','pol','농기구 수리',16],band:['산적','str','산길 습격',18],ronin:['방랑 무사','str','표국 호위',12],sage:['재야 명사','int','서당 강론',9],militia:['의용군','cmd','마을 방비',7]
};
const career=s=>F[s.fid].free?s.fid:F[s.fid].type==='부족'&&s.path==='army'?'tribal':s.path;
function ranks(s){
 const f=F[s.fid],civil=s.path==='civil',strategist=s.path==='strategist';
 if(f.free)return [f.name];
 if(['부족','봉기군'].includes(f.type))return civil?['기록원','전령','교섭관','참사','원로']:strategist?['서생','기록관','책사','군사','대참모']:['졸병','조장','두목','선봉장','총대장'];
 const titles=civil?['하급 관리','주부','참군','종사','군사','상급 문관','승상']:strategist?['서생','서기','참모','책사','군사','대군사','군사제주']:['일반 병사','십장','백인장','교위','편장군','장군','대장군'];
 if(f.type==='국가'||f.type==='조정'){
  if(civil&&f.id==='han'&&G.year(s)<208)titles[6]='사도';
  return titles;
 }
 if(civil)titles[4]='장사';
 return titles.slice(0,f.major?6:5);
}
function criteria(s){
 const i=s.rank,l=i+1,p=s.stats,f=F[s.fid],key=careers[career(s)][1];
 const rival=Object.entries(s.npcs).some(([n,a])=>a.rival>=45&&G.house(s,n)===s.fid);
 const competition=(f.major?4:0)+(rival?7:0)+Math.floor(f.troops/40000);
 const special=s.commendation>=l;
 return [
 ['재임 개월',s.turn-s.since,special?Math.max(2,[3,9,15,24,30,36][i]-5):[3,9,15,24,30,36][i]],
 ['공적',p.merit,[22,60,118,205,315,440][i]+l*(f.promotion+competition)],
 [G.labels[key],p[key],[32,38,43,49,57,65][i]],['충성',p.loy,34+4*l],['명성',p.fame,l*6],
 ['주군 신임',Math.max(s.favor,s.bonds[G.ruler(s)]||0),l*6],['임무·전공',Object.keys(s.done).length+s.wonWars+(s.realm?.ordersWon||0)+s.jobsDone,s.realm&&(!s.realm.legacy||s.realm.legacyRank!==s.rank)?i+1:0],['공석',+s.vacancy,1]];
}
function eligible(s){
 if(s.rank+1>=ranks(s).length||s.turn-s.since<2||!s.vacancy||s.stats.merit<22)return false;
 return criteria(s).every(([,v,n])=>v>=n);
}
Object.assign(G,{careers,career,ranks,criteria,eligible,rankName:s=>ranks(s)[s.rank]});
})();
