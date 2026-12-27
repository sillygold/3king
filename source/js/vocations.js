(()=>{
const G=SG,F=G.factions;
const trades={
 army:['군기 점검','부대 훈련도와 사기 상승',3],
 civil:['구휼미 배분','명성·신임 상승, 상위 관직에서 공적 추가',5],
 strategist:['정찰망 구축','교전 전 정찰 전력과 군량 강화',4],
 tribal:['부족 회합','주군 신임과 부대 사기 상승',3],
 trade:['짐꾼 고용','고용할 때마다 월 구매 한도 +2, 짐 운송비 절감',22],
 farm:['곳간 열기','군량을 얻고 나머지를 이웃과 나눔',2],
 medic:['무료 진료소','명성과 의술 성장, 치료 물품 확보',4],
 hunter:['산길 답사','군량 또는 사냥한 전리품을 획득',2],
 smith:['담금질','부대 장비 수준 상승, 작업 부산물은 판매',6],
 band:['은신처 구축','스트레스를 낮추고 동전 주머니를 챙김',0],
 ronin:['표국 호송','교역품과 평판 획득, 습격 시 부상 위험',3],
 sage:['공개 강론','인재와의 친밀도, 정치 경험 상승',3],
 militia:['마을 야경','주민을 지키고 약재와 명성을 획득',1]
};
const standing=s=>F[s.fid].free?G.level(s):s.rank;
const loadLimit=s=>G.career(s)==='trade'?6+2*(s.porters||0):6;
function tradeIssue(s){
 const job=G.career(s);
 if(!standing(s))return F[s.fid].free?'직업 활동 6회로 해금':'첫 승진 후 해금';
 if(job==='trade'&&(s.porters||0)>=G.level(s))return '현재 상단 규모에서 고용 한도 도달';
 if(job==='strategist'&&(!s.war||s.war.stage>=4))return '참전 후 교전 전에 가능';
 if(['army','strategist','tribal'].includes(job))return s.budget<trades[job][2]?'부대 관리에서 군비 지원을 요청하세요.':'';
 if(s.stats.gold<trades[job][2])return '재산 부족';
 return '';
}
function profession(s,r){
 const reason=tradeIssue(s);
 if(reason)return {error:reason};
 const job=G.career(s),n=standing(s),u=s.unit,a=G.careers[job];
 const c=G.context(s,a[0],trades[job][0]);c.action='profession';c.kind='직업';
 if(['army','strategist','tribal'].includes(job)){s.budget-=trades[job][2];c.notes.push('군비 −'+trades[job][2])}else c.fx.gold=-trades[job][2];c.fx.stress=2;
 G.gain(s,a[1],12+n,c);
 const bundle=(k,v=1)=>{s.acquired[k]=++s.serial;s.sources[k]=G.date(s)+' · '+c.choice;s.pack[k]=(s.pack[k]||0)+v;c.notes.push(k+' ×'+v)};
 const increase=(k,v,label)=>{const old=u[k];u[k]=G.clamp(old+v);c.notes.push(label+' +'+(u[k]-old))};
 switch(job){
 case 'army':increase('drill',6+n,'훈련도');increase('morale',8,'사기');break;
 case 'civil':c.fx.fame=3;c.fx.merit=n>=3?12:5;s.favor=G.clamp(s.favor+4);break;
 case 'strategist':s.war.scout=Math.min(45,s.war.scout+4+n);{const stock=s.nations[s.fid],amt=Math.min(stock.grain,8+n,100-u.food);stock.grain-=amt;increase('food',amt,'군량')}c.notes.push('정찰 전력 '+s.war.scout);break;
 case 'tribal':increase('morale',18+n,'사기');s.favor=G.clamp(s.favor+6);break;
 case 'trade':s.porters=(s.porters||0)+1;c.notes.push('짐꾼 '+s.porters+'명 · 월 구매 한도 '+loadLimit(s));break;
 case 'farm':bundle('군량',1+Math.floor(n/2));c.fx.fame=2;break;
 case 'medic':s.count.patients+=2;s.medicine++;c.fx.fame=4;bundle('약재');break;
 case 'hunter':if(r()<.15+n*.04)G.loot(s,c,r,Math.min(3,n));else bundle('군량',2);c.fx.hp=-2;break;
 case 'smith':increase('arms',9+n*2,'장비');c.fx.gold+=11+n;break;
 case 'band':c.fx.stress=-9;c.fx.gold=5+n;c.fx.fame=-1;break;
 case 'ronin':bundle(r()<.6?'소금':'비단');c.fx.fame=3;if(r()<.16)G.afflict(s,'가벼운부상',c);break;
 case 'sage':{const who=G.findActor(s,{local:true},r);if(who){G.bond(s,who,8,4);s.lastFound=who;c.notes.push(who+' 방문')}G.gain(s,'pol',18,c);break}
 case 'militia':bundle('약재');c.fx.fame=2+n;c.fx.hp=-2;break;
 }
 return G.complete(s,c,r);
}
function rankPerk(s,i=s.rank){
 if(F[s.fid].free)return trades[s.fid][0]+' · 직업 활동 6회';
 const perks=['기본 의뢰 · 소속 부대 참전','소부대 지휘 · '+trades[G.career(s)][0],'병력 모집 · 정예 작전 준비','독립 작전 · 직속 부하와 부관 임명','직접 등용 · 상급 관직 제안','독자 작전 · 대규모 전투','1만 병력 한도 · 전쟁 정책'];
 return perks[i]||'';
}
Object.assign(G,{standing,loadLimit,trades,tradeIssue,profession,rankPerk});
})();
