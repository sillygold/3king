(()=>{
const G=SG;
for(const [id,name,trait,boost,color] of [['medic','의원','약초와 진맥','지','#417f70'],['hunter','사냥꾼','추적과 활쏘기','무','#915e39'],['smith','장인','제철과 제작','정','#966943']]){
 G.newFactions.push({...G.factions.farm,id,name,trait,boost,color,events:['f_'+id]});
}
for(const f of G.newFactions){G.list.push(f);G.factions[f.id]=f}
Object.assign(G.people,G.newPeople);
// Additional officers, civil servants and scholars. Zero means the dates are unknown.
const rows=`
조식 자건 192 232 208 cao 자유 칠보시
조창 자문 0 223 210 cao 과감 황수아
조휴 문열 0 228 200 cao 과감 호표기
조앙 자수 0 197 192 cao 충직 헌마
조순 자화 170 210 193 cao 엄격 정예기병
하후상 백인 0 226 207 cao 신중 형주도독
하후패 중권 0 0 230 wei 용맹 서량전법
하후현 태초 209 254 230 wei 고고 명사
하후위 계권 0 0 225 wei 호방 유협
장기 덕용 0 223 202 cao 유연 관중안무
이전 만성 0 0 196 cao 학자 독서
모개 효선 0 216 192 cao 청렴 전선
최염 계규 0 216 197 shao 강직 청의
왕창 문서 0 259 220 wei 침착 결단
진군 장문 0 237 194 liu 엄격 구품관인법
왕숙 자옹 195 256 218 wei 학자 주석
화흠 자어 157 232 190 han 노련 정치
동소 공인 156 236 190 shao 노련 헌책
유엽 자양 0 234 197 cao 냉철 벽력거
장제(위) 자통 0 249 208 cao 신중 수비
온회 만기 0 0 204 cao 신중 군량예측
가규 양도 174 228 200 cao 강직 운하
서질 － 0 254 247 wei 용맹 철추
왕기 백여 190 261 229 wei 침착 신속
진태 현백 0 260 245 wei 신중 서방방어
문흠 중약 0 258 238 wei 오만 역습
문앙 차건 238 291 255 wei 용맹 단기돌파
왕릉 언운 172 251 207 cao 야심 합비수비
관구검 중공 0 255 233 wei 과감 요동원정
순의 경천 0 274 238 wei 온화 예법
순찬 봉천 209 238 228 wei 자유 현학
종요 원상 151 230 184 han 학자 서법
진교 계필 0 237 198 cao 침착 문서
장굉 자강 153 212 194 ce 신중 외교
고옹 원탄 168 243 199 ce 침착 재상
보즐 자산 0 247 200 quan 온화 교주통치
여범 자형 0 228 193 ce 엄격 재정
여대 정공 161 256 200 quan 강직 장수
능통 공적 189 0 203 quan 의리 돌파
능조 － 0 203 195 ce 용맹 수전
서성 문향 0 0 205 quan 신중 의성
반장 문규 0 234 200 quan 탐욕 매복
주연 의봉 182 249 200 quan 침착 강릉수비
주환 휴목 177 238 200 quan 오만 유수방어
주치 군리 156 224 188 jian 충직 회유
장흠 공혁 0 220 195 ce 성실 수군
동습 원대 0 217 196 ce 충직 참삭
진무 자열 178 215 195 ce 용맹 돌격
반준 승명 0 239 205 biao 엄격 진압
제갈교 백송 204 228 222 shu 성실 운송
제갈첨 사원 227 263 244 shu 충직 면죽항전
제갈상 － 0 263 260 shu 과감 결사
제갈정 원손 0 0 260 wu 충직 강변방어
제갈융 숙장 0 253 241 wu 호방 접객
손환 숙무 195 0 219 quan 침착 이릉수비
손소 장서 163 225 190 kong 신중 내정
손등 자고 209 241 221 quan 온화 인망
손노반 대호 0 0 225 wu 야심 궁정정치
오국태 － 0 0 194 ce 의리 가문
대교 － 0 0 199 ce 온화 예악
소교 － 0 0 199 ce 자유 음률
조광 － 0 263 250 shu 충직 호위
간옹 헌화 0 0 184 liu 자유 담판
진진 효기 0 235 207 liu 온화 사절
동윤 휴소 0 246 214 liu 강직 간언
동화 유재 0 0 200 zhang 청렴 절약
향총 － 0 240 222 shu 성실 숙위
오반 원웅 0 0 215 liu 과감 수군
풍습 휴원 0 222 213 liu 용맹 선봉
장남(촉) 문진 0 222 213 liu 충직 공성
유봉 － 0 220 207 liu 오만 산악
맹달 자도 0 228 211 zhang 야심 이탈
진도 숙지 0 0 196 liu 충직 백이병
왕련 문산 0 0 207 zhang 성실 염철
이엄 정방 0 234 202 biao 야심 군량
장익 백공 0 264 214 liu 엄격 법도
장억 백기 0 254 213 zhang 의리 남중안무
나헌 영칙 218 270 250 shu 충직 영안수비
마충(촉) 덕신 0 249 222 shu 온화 남중통치
마충(오) － 0 0 219 quan 과감 포박
황호 － 0 0 246 shu 탐욕 전횡
곽유지 연장 0 0 225 shu 온화 자문
비시 공거 0 0 210 zhang 강직 직언
봉기 원도 0 202 190 shao 야심 모략
신평 중치 0 204 191 shao 신중 정무
신비 좌치 0 0 191 shao 강직 설득
순심 우약 0 0 191 shao 학자 회유
고람 － 0 0 198 shao 용맹 강습
원희 현혁 0 207 196 shao 신중 수성
진림 공장 0 217 189 he 학자 격문
심영 － 0 280 277 wu 충직 단양병
장임 － 0 213 205 zhang 충직 낙성
엄여 － 0 0 194 hu 호전 산악
이숙 － 0 192 189 dong 야심 권유
`;
for(const line of rows.trim().split('\n')){
 const [name,courtesy,b,d,first,faction,personality,trait]=line.split(' ');
 if(G.people[name]||G.newPeople[name])throw Error(name);
 G.people[name]={name,courtesy,birth:+b||null,death:+d||null,first:+first,faction,face:['대교','소교','오국태','손노반'].includes(name)?15:G.rates[name].str>=70?14:13,personality,trait};
}
for(const p of Object.values(G.people)){
 p.id=p.name;
 if(!G.rates[p.name])throw Error(p.name);
 Object.assign(p,G.rates[p.name]);
 p.houses??=[p.faction];
 p.until=p.death||Math.min(p.first+38,(p.birth||p.first-19)+76);
 p.loyalty=/충|의리/.test(p.personality)?94:/야심|탐욕|변덕/.test(p.personality)?33:50+p.cmd%27;
 p.ambition=/야심|탐욕/.test(p.personality)?89:20+p.cha%44;
 p.post=p.str>=75?'무장':p.int>=80?'책사':p.pol>=65?'문관':'종사';
}
G.people.관우.loyalty=99;
G.people.공손연.first=224;
G.names=Object.keys(G.people);
G.events.push(...G.imported);
G.register('세력',`
medic|다른 두 맥|약동|같은 물을 마신 두 형제의 맥이 다르다. 남은 약은 한 첩뿐이다.|형제의 식사를 묻는다/지5명6/지38/심6|약을 더 사 온다/재-6명5
hunter|빈 올무|숲지기|잘라 낸 밧줄 옆에 새끼 사슴 발자국이 남았다. 칼자국이 보인다.|밀렵꾼을 뒤쫓는다/무4재12/무44/체-6|올무를 거둔다/매3심-8
smith|푸른 불꽃|제자|구리 찌꺼기가 쇳물에 섞였다. 납품할 창날에 금이 간다.|쟁기로 다시 붓는다/정4재8심3|기한을 늦춘다/명6재-3
`);
})();
