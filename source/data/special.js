SG.register('특수',`
sp_lubu|방천화극의 맹세|여포|그대의 창끝을 보았다. 나와 형제의 연을 맺고 천하를 뒤집지 않겠나?|정중히 사양한다/충10지4|여포와 의형제를 맺는다/무8충-6명9///lubu
sp_zhuge|천하삼분지계|막료|그대가 그린 세 갈래의 형세를 보니 와룡선생이 따로 없구려. 조정에 이름을 남기시겠소?|그림자 참모가 된다/지6충7|직접 출사표를 올린다/지8명10심6///zhuge
tiger|흰 이마의 호랑이|약초꾼|산신이라 불리는 범이 약초꾼의 바구니에 앞발을 얹었다.|눈을 맞추고 물린다/명12무7/무57/체-23|고기를 던진다/재-5매5
tomb|닫힌 석문|석공|비가 그치자 옛 무덤의 입구가 드러났다. 안에서 금빛이 새어 나온다.|석문을 연다/재35지6/지55/체-19|흙을 덮는다/명9심-8
comet|꼬리별|천문관|북두칠성 옆에 긴 꼬리가 걸렸다. 병사들이 두려워한다.|길조라 풀이한다/통8명6/매48/충-9|함께 밤을 지킨다/체-4충9
doctor|낯선 명의|떠돌이 의원|의원이 나무 상자를 열자 침 백 개가 햇빛에 빛난다.|침술을 받는다/체35심-15재-10|처방을 배운다/지6체10심5
pearl|검은 진주|잠수부|조개 속에서 달빛 같은 검은 진주가 나왔다. 관가에 바치면 포상을 받는다.|관가로 간다/명12공14체-5|상인을 찾는다/재35/매49/재-9
edict|벼락 맞은 비석|사관|갈라진 돌에서 사라진 왕조의 이름이 드러났다. 기록을 남기겠는가?|탁본을 뜬다/지6정7심6|새 사당을 세운다/명15재-10
vow|되돌아온 은혜|옛 급사|그날 나눠 주신 죽 한 그릇을 잊지 않았습니다. 이번엔 제 밥상에 모시지요.|밥을 함께 먹는다/체17심-12|일자리를 권한다/통6명7재-4
hymn|태평도의 봄|포교사|거록에 다시 봄이 왔다. 황건의 승리를 노래할 아이들에게 무엇을 가르칠까?|글을 가르친다/지6명8심4|새 밭을 일군다/체-4재15정5
oath|적토마 곁에서|여포|그날의 대련을 본 뒤로 그대가 잊히지 않더군. 술잔을 같이 들겠나?|의형제의 맹세를 한다/무6명9충-5///lubu|창술만 배운다/무9체-5
`,{sp_lubu:{min:{str:64},once:true,notFlag:'lubu'},sp_zhuge:{min:{int:64},from:207,once:true,notFlag:'zhuge'},doctor:{max:{hp:42}},vow:{previous:'c_food:0',once:true},hymn:{ifFlag:'yellow'},oath:{flagNeeded:'duelist',once:true,notFlag:'lubu'}});
SG.register('원본',`
y_surrender|귀순|유비|포위망이 좁혀진다. 의용병을 이끄는 유비가 노란 두건을 벗고 관군에 합류하면 목숨을 보장하겠다고 한다.|황건기를 지킨다/체-8무6충12|두건을 벗고 투항한다/체8지4///turncoat
d_lubu_spar|훈련|여포|방천화극을 멘 여포가 훈련장에서 그대를 가리킨다. 덤벼라, 한 합만 버텨 봐라!|물러나 보급을 돕는다/체8지4충-4|이를 악물고 창을 든다/무9명6공8/무46/체-14/spar
d_treasure|약탈|동탁의 부장|불타는 낙양에서 금은보화를 실은 수레를 발견했다.|주군께 바친다/충11체-4공6|동료들과 나눈다/재18충-10
l_brother|인간관계|장비|장비가 커다란 술독을 안고 웃는다. 이봐 신병! 밤새 한잔 들이켜세!|야간 보초를 선다/지4충8체-4|술을 마시고 겨룬다/체5무6지-3
l_cao_invite|배신|조조의 사자|가난한 유비 곁에서 고생 말고 우리에게 오시오. 사자가 황금 주머니를 내보인다.|주군에게 보고한다/충12지4심3|정보를 판다/재23충-16|조조군으로 옮긴다/심5///cao
`,{y_surrender:{faction:'yellow',requires:['han'],once:true},d_lubu_spar:{faction:'dong'},d_treasure:{faction:'dong',date:190,once:true},l_brother:{faction:'liu'},l_cao_invite:{faction:'liu',requires:['cao'],once:true}});
// Preserve legacy keys where the event has been expanded into a full scenario.
for(const [old,id] of Object.entries({f_yellow:'y_talisman',f_liu:'l_strategy',h_dong:'d_wangyun'})){
 const e=SG.events.find(e=>e.id===old);
 e.id=id;
 if(e.faction)SG.factions[e.faction].events=[id];
}
for(const e of SG.events.filter(e=>e.group==='원본'))SG.factions[e.faction].events.push(e.id);
SG.byId=Object.fromEntries(SG.events.map(e=>[e.id,e]));
