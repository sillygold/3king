(()=>{
const G=SG,E=G.endings;
const rules={};
for(const k of ['assassin','turncoat','lubu','zhuge','yellow','zan'])rules[k]=s=>s.flags[k];
function add(k,title,hint,rule,desc){
 E[k]=[title,desc||hint+'의 기록을 남겼다.',hint];
 if(rule)rules[k]=rule;
}
add('sick','병상의 가을','병으로 생을 마침',null,'마지막 약탕이 식어 갈 때, 벗들이 뜰에 모여 그대의 이야기를 나눴다.');
add('natural','바람에 실린 이름','자연사',null,'한 생의 인연을 하나씩 헤아리며 마지막 숨을 내쉬었다.');
for(const [k,title,hint] of [
 ['lu','백문루의 기적','하비에서 여포 구출'],['shao','관도의 반전','오소 방어'],['court','장안에 걸린 한의 깃발','한 조정의 독립 유지'],['yiling','이릉의 비','이릉에서 화계 저지'],['gaoping','고평릉을 막은 사람','조상의 반격'],['jianSaved','강동의 수호신','손견의 피습 저지'],['fleet','잠든 동남풍','적벽에서 연환선 해방'],['shu','마지막 검각','성도 구원'],['north','가정의 샘','북벌의 돌파구 확보'],['wu','건업의 성문','오나라 수호'],['dong','닫힌 미앙궁','동탁 암살 저지'],['jing','청룡의 귀환','맥성의 관우 구출'],['stars','꺼지지 않은 등불','오장원에서 진격'],['dian','쌍철극의 은인','완성에서 전위 구출']
])add(k,title,hint,s=>s.flags[k],'그대가 이룬 '+hint+'. 후세의 사관들은 그날을 역사의 갈림길이라 불렀다.');
const count=(k,title,field,n,hint)=>add(k,title,hint+' '+n+'회 이상',s=>s.count[field]>=n,'평생 '+hint+'에 힘쓴 그대를 기리며 후학들이 작은 비석을 세웠다.');
count('champion','전장의 전설','field',20,'실전 일기토 승리');
count('tongue','천하제일 책사','debates',30,'설전 승리');
count('oaths','의형제의 전설','oaths',4,'결의');
count('mentor','명장들의 스승','pupils',5,'제자 영입');
count('collector','천하의 인재를 모은 자','recruits',12,'인재 영입');
count('foe','적장의 마음을 얻은 자','enemies',5,'타 세력 장수 영입');
count('release','칼을 거둔 손','captives',3,'포로 등용');
count('traitor','배신의 달인','moves',5,'다른 진영으로 이적');
count('student','청출어람','lessons',40,'스승의 가르침');
count('knots','서른 갈래의 인연','completed',25,'연속 사건 완결');
count('wander','천하의 발길','visits',60,'방문 및 선물');
add('unbeaten','백전백승의 장군','장군급 · 실전 10승 · 무패',s=>s.rank>=4&&s.count.field>=10&&!s.count.losses,'한 번도 깃발을 땅에 떨구지 않고 마지막 전장까지 병사들을 이끌었다.');
add('warrior','천하제일 무장','무력 90 · 무력 90 이상 무장에게 3승',s=>s.stats.str>=90&&s.count.giant>=3,'세 손가락으로 다 꼽지 못할 강호의 고수가 그대의 무예를 인정했다.');
add('king','왕좌지재','왕좌지재 특성 · 정치 80 · 4차 승진',s=>s.traits.includes('왕좌지재')&&s.stats.pol>=80&&s.rank>=4);
add('minister','난세의 승상','문관 최고직 승상 재임',s=>G.rankName(s)==='승상');
add('envoy','세상을 바꾼 외교가','다섯 세력과 설전으로 우호 형성',s=>Object.values(s.diplomacy).filter(v=>v>0).length>=5&&s.count.debates>=5);
add('scribe','사서를 고쳐 쓴 손','세 번 이상 역사 변경',s=>s.changes.length>=3,'묵죽처럼 뻗은 세 갈래의 길 위에 그대의 이름이 새겨졌다.');
add('old','장수한 현자','80세 · 지력 70 · 인연 10건 완결',s=>G.age(s)>=80&&s.stats.int>=70&&s.count.completed>=10);
add('home','고향으로 돌아온 영웅','공적 600 · 명성 80 이상으로 무소속 은퇴',(s,retired)=>retired&&G.factions[s.fid].free&&s.earned>=600&&s.stats.fame>=80);
add('hidden','조용한 퇴장','벼슬 없이 20년 · 명성 20 미만',(s,retired)=>retired&&s.turn>=240&&!s.count.promotions&&s.stats.fame<20);
for(const [k,title,n,cond] of [
 ['trade','천하제일 거상',2000,'gold'],['medic','난세의 명의',65,'int'],['farm','천 이랑의 주인',550,'gold'],['hunter','산맥의 추적자',65,'str'],['smith','쇠에 새긴 이름',60,'pol'],['band','난세의 의적',70,'fame'],['ronin','길 위의 검객',70,'str'],['sage','은거한 명사',70,'int'],['militia','깃발 없는 대장',60,'cmd'],['tribal','초원의 맹주',70,'cmd'],['army','금성철벽',75,'str'],['civil','청백리',75,'pol'],['strategist','군막의 등불',75,'int']
])add('job_'+k,title,G.careers[k][0]+' 활동 36회 · '+G.labels[cond]+' '+n,s=>s.labor[k]>=36&&s.stats[cond]>=n,'세월이 흘러도 사람들은 그대가 '+G.careers[k][0]+([0,8].includes((G.careers[k][0].slice(-1).charCodeAt(0)-44032)%28)?'로':'으로')+' 일하던 날들을 잊지 않았다.');
const goal=s=>s.rank===6&&s.stats.merit>=400&&s.stats.fame>=80;
function finish(s,cause){
 const ids=Object.keys(rules).filter(k=>rules[k](s,!cause));
 ids.unshift(cause||ids.shift()||'peace');
 s.end=ids.shift();s.also=ids;
}
function retire(s,found=false){if(!s.end&&!s.battle&&(!found||goal(s)))finish(s,found?'hero':null)}
const goals={
 str:['무력 90',90,s=>s.stats.str],int:['지력 90',90,s=>s.stats.int],rank:['대장군 승진',6,s=>G.career(s)==='army'?s.rank:0],
 kin:['의형제 결의',1,s=>s.count.oaths],hire:['적장 다섯 명 등용',5,s=>s.count.enemies],fight:['일기토 20승',20,s=>s.count.duels],history:['역사 변경',1,s=>s.changes.length],
 gold:['재산 천 냥',1000,s=>s.stats.gold],minor:['약소 세력 구원',1,s=>+(!!s.flags.minorSaved)],peace:['건강하게 환갑 맞기',60,s=>G.age(s)]
};
Object.assign(G,{goals,endingRules:rules,finish,retire,goal});
})();
