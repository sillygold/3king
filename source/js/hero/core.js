// 난세의 명장 · 0.6. Growth, survival and the original skill families stay independent.
(()=>{
const G=SG,H=G.H={},K=G.K;
H.fields=['무장','책사','지휘관','문관','인덕'];
H.grade=x=>['초보','일반','숙련','유망 인재','일류 인재','명장','천하의 명장','전설'][[40,60,70,80,90,95,100].filter(n=>x>=n).length];
const rows=`강타 60 적 선두에 큰 타격
연격 65 첫 타격 후 잔존 병력에 추가 타격
투지 70 사기 회복과 근접 타격
선봉 돌격 75 전위 타격 후 빈칸으로 돌진
무장 호위 75 아군 지휘관의 피해 경감과 피로 회복
위압 80 주변 적군의 사기 저하
적장 도전 80 적장과 단판 무예 대결 · 패하면 사기 손실
분전 82 병력 열세에 비례해 반격 강화
파진 85 방어 해제와 진형 교란
일기당천 88 소수 부대에 강한 타격
용맹무쌍 90 돌격과 추가 전공
적장 격파 92 지휘 부대 타격 및 혼란
전장의 귀신 95 인근 적진의 사기와 전의 저하
천하무쌍 98 개인 결투 강화 및 연속 돌파
무신강림 100 전위 강타와 주변 사기 붕괴
정세 분석 60 적 배치와 병참 파악 · 정찰 증가
허실 간파 65 상대 방어 해제 및 약점 노출
교란 70 행동 효율 감소 및 피로 누적
유인책 75 적을 아군 쪽으로 한 칸 끌어냄
복병 75 숲·산지·안개에서 기습
화공 80 화염 피해와 사기 저하 · 폭우에 불리
보급 차단 80 적 부대의 군량 소진
이간책 82 지휘력과 사기 약화
허위 정보 85 혼란과 허위 후퇴 명령
반간계 88 인접 부대 사이의 불신 유발
연환계 90 밀집한 적군에 연쇄 피해
포위 계책 92 인근 적군 이동 봉쇄
신산귀모 95 사기·군량 타격과 혼란
천하의 지략 98 전군 피로 경감과 적군 전의 저하
군신의 계책 100 적진 연쇄 타격과 아군 사기 진작
사기 고양 60 인근 아군 사기와 훈련 효율 향상
철벽 방어 70 방어 태세 및 피해 감소
전선 재정비 75 혼란 해제와 피로 회복
부대 구원 80 위기 부대 보호 및 사기 회복
협동 돌격 85 아군과 협공하여 적 전열 타격
질서 있는 퇴각 90 후방으로 이동하며 추격 피해 경감
예비대 투입 95 후방 부대를 전선으로 이동 · 병력 추가 없음
정예병 집중 운용 100 전열 보호 및 협동 공격
행정 정리 60 관청 장부 정비로 치안과 자금 회복
재정 관리 65 지출 심사로 도시 자금 확보
민생 안정 70 민심과 치안 개선
군량 확보 70 비축미 정비와 직속 부대 보급
상업 진흥 75 장시 운송로 개방
농업 진흥 75 수로 정비와 농업 개선
외교 교섭 80 인접 세력과 관계 강화
인재 추천 80 지역 장수를 군주에게 추천하고 신뢰 형성
부패 조사 82 횡령 재산 환수 및 치안 개선
세력 중재 85 인접 세력의 적대 완화
재난 대응 88 구호소 설치로 민심과 식량 회복
국정 자문 90 직할 도시의 치안과 군주 신임 향상
개혁 추진 92 여러 도시의 농업과 상업 개선
왕좌지재 95 재정 확충과 고위 보직 심사
난세의 재상 100 거점 구휼과 민심 안정
경청 60 현지 인물과 교류할 때 친밀도 증가
향리의 평판 70 인재와 만남 · 지역 신뢰 형성
명사의 초대 80 유명 장수와 교분 심화
화해의 잔 85 두 인물 사이를 중재해 신뢰 회복
초야의 벗 90 재야 인재에게 동행 제안을 받아 등용 상담
제후의 손님 95 인접 세력과 초빙 교섭
만인의 신망 100 백성의 지지와 인재들의 신뢰 확보`;
H.skills=rows.split('\n').map((line,id)=>{
 const [,name,n,desc]=line.match(/^(.+?) (\d+) (.+)$/),k=+(id>=15)+(id>=30)+(id>=38)+(id>=53),level=+n;
 return {id,k,key:K[k],level,name,desc,limit:level===100?1:level>=90?2:3,cd:level>=90?4:2}
});
H.init=s=>{
 const h=s.hero60??={v:1,master:{},deeds:[0,0,0,0,0],seen:{},arcs:{},badges:[],rivals:{},corps:{wars:0,wins:0,skill:0,trust:0,honours:[]},start:G.ticks(s),last:G.ticks(s),next:G.ticks(s)+2};
 const migrating=!h.inbox;
 h.alert??='upper';h.proposals??=[];h.inbox??=[];h.waiting??=[];h.lastBase??=K.map(k=>s.stats[k]);
 if(migrating){
  if(h.unlock)h.inbox.push('영웅 기술 습득 · '+h.unlock);
  if(h.legend!=null&&H.names[h.legend])h.inbox.push('위명 획득 · '+H.names[h.legend]);
  delete h.unlock;delete h.legend
 }
 return h
};
H.notify=(s,text)=>{
 const h=H.init(s);
 if(!h.inbox.includes(text))h.inbox.push(text);
 if(h.inbox.length>60)h.inbox.shift()
};
H.lvl=(s,i)=>[1,3,6].filter(n=>(s.hero60?.master[i]||0)>=n).length;
H.learned=(s,i)=>{
 const a=H.skills[i],h=s.hero60;
 return !!a&&s.stats[a.key]>=a.level&&(a.level<90||(h?.deeds[a.k]||0)>=H.cost(a))
};
H.cost=a=>a.level===100?3:a.level>=95?2:a.level>=90?1:0;
H.deed=(s,k,n=1,notes=[])=>{
 const h=H.init(s),old=h.deeds[k];h.deeds[k]+=n;
 const a=H.skills.filter(a=>a.k===k&&H.cost(a)>old&&H.learned(s,a.id));
 if(a.length){h.unlock=a.map(x=>x.name).join(' · ');notes.push('영웅 기술 습득 · '+h.unlock)}
};
H.use=(s,i,c)=>{
 const h=H.init(s),n=H.lvl(s,i);
 h.master[i]=Math.min(6,(h.master[i]||0)+1);
 if(n!==H.lvl(s,i))c.notes.push('숙련 · '+H.skills[i].name+' '+H.stages[n+1])
};
H.stages=['초급','숙련','달인','극의'];
H.valid=s=>{
 const h=s?.hero60;
 if(!h)return true;
 const clean=x=>x==null||typeof x==='number'&&Number.isFinite(x)||typeof x==='boolean'||typeof x==='string'&&!/[<>]/.test(x)&&x.length<512||typeof x==='object'&&Object.entries(x).every(([k,v])=>!['constructor','prototype','__proto__'].includes(k)&&!/[<>]/.test(k)&&clean(v));
 if(h.alert!==undefined&&!['upper','new','off'].includes(h.alert)||
    h.proposals!==undefined&&(!Array.isArray(h.proposals)||!h.proposals.every(x=>Number.isInteger(x?.id)&&H.posts[x.id]&&Number.isInteger(x.date)&&typeof x.choice==='string'))||
    h.inbox!==undefined&&(!Array.isArray(h.inbox)||!h.inbox.every(x=>typeof x==='string'))||
    h.waiting!==undefined&&(!Array.isArray(h.waiting)||h.waiting.length>6||!h.waiting.every(x=>Object.hasOwn(H.events,x?.id)&&Number.isSafeInteger(x.until))))return false;
 if(!clean(h)||!Array.isArray(h.badges)||!h.badges.every(i=>Number.isInteger(i)&&H.names[i])||h.badge!=null&&!h.badges.includes(h.badge))return false;
 if(h.plan&&(!Number.isInteger(h.plan.i)||!H.plans[h.plan.i]||!G.factions[h.plan.fid]))return false;
 if(!h.arcs||!Object.entries(h.arcs).every(([k,a])=>Object.hasOwn(H.arcs,k)&&Number.isInteger(a?.step)&&a.step>=1&&a.step<=3&&Array.isArray(a.choices)&&a.choices.length===a.step&&a.choices.every(n=>[0,1].includes(n))))return false;
 if(!h.rivals||Object.keys(h.rivals).some(n=>!Object.hasOwn(G.people,n)))return false;
 if(h.pending&&!Object.hasOwn(H.events,h.pending.id))return false;
 const war=s.war?.hero60;
 if(war&&(!war.used||!Object.entries(war.used).every(([i,u])=>Number.isInteger(+i)&&+i>=0&&+i<38&&Number.isInteger(u?.count)&&u.count>0&&u.count<=H.skills[i].limit&&Number.isInteger(u.next))||!Array.isArray(war.success)||war.success.length!==3||!war.success.every(n=>Number.isInteger(n)&&n>=0)||!Number.isInteger(war.merit)||war.merit<0||war.merit>22))return false;
 return h.v===1&&h.deeds?.length===5&&Array.isArray(h.deeds)&&h.deeds.every(x=>Number.isSafeInteger(x)&&x>=0)&&
 ['master','seen','arcs','rivals','corps'].every(k=>h[k]&&typeof h[k]==='object'&&!Array.isArray(h[k]))&&Array.isArray(h.badges)&&Array.isArray(h.corps.honours)&&
 Object.entries(h.master).every(([i,x])=>H.skills[i]&&Number.isInteger(x)&&x>=0&&x<=6)&&(!h.pending||!!H.events?.[h.pending.id])&&(!h.office||!!H.posts?.[h.office.id])&&
 (!s.war?.hero60||Array.isArray(s.war.hero60.log)&&!!s.war.hero60.used)
};
})();
