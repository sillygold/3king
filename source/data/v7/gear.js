(()=>{
const G=SG,L=G.L;
G.rarity.push('신화');
L.powers={격파:'근접 피해 +12%',돌파:'돌격 피해 +22%',원사:'원거리 피해 +17%',철옹:'피격 피해 −12%',호신:'일기토 피해 −15%',진군:'아군 기병 돌격 +15%',절량:'직접 지휘 군량 소모 −1',교련:'부대 훈련 경험 +2',지략:'계략 성공률 +8%p',선무:'직속대 초기 사기 +10',연무:'일기토 피해 +18%',위세:'전투 첫 정찰 +8'};
L.models='검 도 창 극 대도 활 쌍검 중추 지휘검'.split(' ');
const rows=[
 '갈대검 매화도 운하창 석문극 부월대도 향나무활 여울쌍검 뇌성추 낙일지휘검 설화검 흑매도 백로창 금사극 운령대도 별무리활 해월쌍검 연환철추 평란지휘검 비연검 천룡파군창 흑염무쌍극 백호참월도 적운비룡검 현무철갑창 천명신궁',
 '솔잎경갑 북진중갑 산릉철갑 은사장군갑 먹빛친위갑 자죽책사복 청운관복 비단찰갑 청동패갑 설산전포 등불경갑 반월중갑 용골철갑 화랑장군갑 자금친위갑 명경책사복 홍련관복 창해보갑 일월금린갑 천문운포',
 '비설 옥전 추운 갈바람 석양번개 적성 은하수 흑뢰 해무리 자미비룡',
 '반격요결 봉화수첩 학익진론 사신의글 인재세칙 산록기병전 협곡도해 장수의길 연횡기록 수운목록 오행진보 군량산경 유세비결 천리독심록 무극진법',
 '동백인장 은실매듭 군령옥패 청풍관 홍익인수 유성노리개 노을비녀 백조깃 고산황옥 천명금인'
];
// Group weapons by their actual use. The command sword supports archers.
const weaponArts='격파 연무 돌파 선무 위세 원사 격파 연무 돌파 격파 위세 돌파 격파 연무 원사 선무 위세 원사 격파 연무 돌파 선무 위세 돌파 원사';
const art=[weaponArts,'철옹 호신 선무 절량','진군 절량 돌파','지략 위세 교련','선무 위세 절량 교련'];
L.gearList=[];
rows.forEach((row,t)=>row.split(' ').forEach((name,i,list)=>{
 if(Object.hasOwn(G.items,name))throw Error('장비 중복 '+name);
 const grade=i===list.length-1?5:Math.min(4,2+Math.floor(i/list.length*3));
 const key=['str',i%5===4?'pol':'cmd','cmd',['int','cmd','int','pol','cha'][i%5],'cha'][t],sub=G.K.filter(x=>x!==key)[i%4];
 const effects=art[t].split(' '),power=effects[i%effects.length];
 G.items[name]={name,t,i,grade,key,sub,power,value:grade*2+(i%2),extra:grade-1,price:[0,0,48,96,188,288][grade]+i,source:'게임 창작',new7:true};
 L.gearList.push(name)
}));
L.signature='전용 병기';
G.items[L.signature]={name:L.signature,t:0,i:1,grade:5,key:'str',value:12,price:250,custom:true,source:'장인 의뢰'};
})();