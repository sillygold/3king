// Court appointments never replace a rank, faction or army.
(()=>{
const G=SG,H=G.H,F=G.factions,T=G.ticks,{clamp}=G;
H.posts=`군주 호위|0|상관 부대 보호|10,5
선봉장|0|전투 선봉 평가|5,4
돌격대장|0|공격 태세 출발|5,11
정예부대 지휘관|2|훈련도 +8|3,5
전선 지휘관|2|아군 사기 +6|5,2
군사 참모|1|회의 발언권|5,7
작전 참모|1|작전 채택률 상승|5,2
군사 고문|1|작전 정찰 +8|7,5
수석 책사|1|계략 경계 완화|6,7
군주 직속 군사|1|전군 사기와 군량 보강|7,5
내정 담당|3|민생 사업 강화|8,10
외교 담당|3|교섭 효과 확대|7,11
재정 담당|3|환수액 증가|9,2
인재 담당|4|인물 추천 효과 확대|6,7
군주 직속 고문|3|정책 효과 확대|8,7`.split('\n').map((r,id)=>{
 const [name,k,desc,j]=r.split('|');return {name,id,k:+k,desc,jobs:j.split(',').map(Number),pay:6+id%5*4,level:[70,75,80,85,90,75,80,85,90,95,70,75,80,80,90][id]}
});
H.post=s=>{
 const a=s.hero60?.office;
 if(!a||s.end||s.captive||s.fid!==a.fid||!G.exists(s,a.fid)||G.ruler(s)!==a.lord||!G.alive(s,a.lord))return null;
 return H.posts[a.id]
};
// A lord approves manual requests against the same record as invitations.
H.officeCheck=(s,p)=>{
 const h=H.init(s),n=h.deeds[p.k],lord=G.ruler(s);
 const merit=Math.max(0,40+(p.level-70)*2-s.stats.fame-s.favor-s.rank*6-(h.recommend?20:0)-(h.badges.length?8:0)-n*6);
 const reason=!lord||F[s.fid].free||!G.exists(s,s.fid)||!G.alive(s,lord)?'섬기는 군주 없음':
   s.end||s.captive?'활동 제한':H.post(s)?.id===p.id?'현재 보직':
   s.stats[G.K[p.k]]<p.level?'능력 부족':s.favor<12?'신임 부족':
   p.k===2&&!s.unit.size?'직속 병력 필요':p.level>=85&&!n?'해당 분야 활약 필요':
   s.stats.merit<merit?'공적 부족':'';
 return {reason,merit}
};
H.applications=s=>H.posts.filter(p=>!H.officeCheck(s,p).reason);
H.offers=s=>{
 const h=H.init(s),lord=G.ruler(s),current=H.post(s);
 if(h.alert==='off'||!lord||s.favor<12)return [];
 const seen=new Set(h.proposals.filter(x=>x.fid===s.fid&&x.lord===lord&&!['대기','자격 변경'].includes(x.choice)).map(x=>x.id));
 return H.applications(s).filter(p=>!seen.has(p.id)&&(!current||p.id%5>current.id%5||
  h.alert==='new'&&p.id%5===current.id%5&&p.level>=current.level))
  .sort((a,b)=>b.id%5-a.id%5||s.stats[G.K[b.k]]-s.stats[G.K[a.k]])
};
H.review=s=>{
 const h=H.init(s),lord=G.ruler(s),now=T(s),list=H.offers(s);
 for(const row of h.proposals)if(row.choice==='대기'&&(row.lord!==lord||row.fid!==s.fid||!list.some(p=>p.id===row.id)))row.choice='자격 변경';
 if(!list.length){delete h.review;return}
 for(const p of list)if(!h.proposals.some(x=>x.id===p.id&&x.choice==='대기'))
  h.proposals.push({id:p.id,fid:s.fid,lord,date:now,choice:'대기',renew:'새 군주 또는 새 세력'});
 h.review=true
};
H.candidates=(s,local=false)=>G.names.filter(n=>{
 if(!G.alive(s,n)||G.people[n].first>G.year(s)||G.busy(s,n)||s.npcs[n]?.prisoner||s.npcs[n]?.hurtUntil>s.turn)return false;
 const f=G.house(s,n);if(f&&!G.exists(s,f))return false;
 return !local||G.place(s,n)===s.city
});
H.neighbor=s=>{
 const ids=G.empire(s,s.fid).flatMap(x=>G.cities[x].links.map(y=>s.land[y].owner));
 return [...new Set(ids)].filter(f=>f&&s.fid!==f&&G.exists(s,f)&&!F[f].free).sort((a,b)=>G.stance(s,s.fid,a)-G.stance(s,s.fid,b))[0]
};
H.peace=(s,f,n,c)=>{
 if(!f||!G.exists(s,f)||f===s.fid)return;
 const old=G.stance(s,s.fid,f),v=clamp(old+n,-4,4);
 s.realm.pacts[[s.fid,f].sort().join('/')]=v;
 if(s.diplomacy[f])s.diplomacy[f]=v;
 c.notes.push(F[f].name+' 관계 '+old+' → '+v)
};
H.safe=s=>!s.end&&!s.war&&!s.captive&&!s.battle&&!s.trip&&!s.roadEvent&&!G.required(s)&&!s.showCard;
H.assign=(s,i,r=Math.random,direct=false)=>{
 const h=H.init(s),list=direct?H.applications(s):H.offers(s),a=list.find(x=>x.id===i);
 if(!H.safe(s)||!list.length||!a&&(direct||![-1,-2,-3].includes(i)))return {error:'지금은 인사 심사를 받을 수 없습니다.'};
 if(!direct)H.review(s);
 const friend=i===-2&&H.candidates(s,true).find(n=>n!==G.ruler(s)&&(!G.house(s,n)||G.house(s,n)===s.fid));
 if(i===-2&&!friend)return {error:'추천할 동료가 지역에 없습니다.'};
 const c=G.context(s,'군주의 특별 발탁',a?.name||(friend?friend+' 추천':i===-3?'나중에 직접 신청':'현직 유지'));
 for(const x of h.proposals)if(x.choice==='대기'){
  x.choice=x.id===i?'수락':i===-1?'현직 유지':i===-3?'직접 신청 예정':'다른 후보 선택';x.decided=T(s)
 }
 if(direct)h.proposals.push({id:i,fid:s.fid,lord:G.ruler(s),date:T(s),choice:'직접 신청 승인'});
 if(a){h.office={id:a.id,fid:s.fid,lord:G.ruler(s)};c.notes.push('보직 수락 · '+a.desc+' · 월 봉록 +'+a.pay);h.recommend=false;if(!(h.postsSeen??={})[i]){h.postsSeen[i]=true;H.deed(s,a.k,1,c.notes);G.L.give(s,G.L.gearList[[4,11,13,35,38,55,56,59,62,65,71,72,73,74,76][i]],c)}}
 if(friend){G.bond(s,friend,10,8);c.fx.fame=4;H.deed(s,4,1,c.notes)}
 delete h.review;h.last=T(s);c.ticks=0;
 return G.complete(s,c,r)
};
H.plans=['정면 공격 · 선두 훈련도 +10','기습 · 정찰 +12, 적 전위 혼란','보급 차단 · 적 군량 −22','수비 강화 · 첫 2턴 아군 피해 경감','유인 · 적 선두 피로 +28','외교 협상 · 적대 완화와 적 사기 −7','전략적 퇴각 · 후퇴 준비와 피로 경감','지원군 요청 · 기존 후위 부대 보급 및 엄호'];
H.council=s=>{
 const h=H.init(s),post=H.post(s),w=s.war;
 return !!(s.stats.int>=75&&!s.captive&&!s.end&&!s.battle&&G.ruler(s)&&(s.rank>=2||s.favor>=24||post?.k===1||h.invite===s.fid)&&!h.plan&&(w?w.stage<4&&!w.debate60:H.safe(s)&&!(h.meeting>T(s))))
};
H.chance=s=>Math.min(96,Math.round(40+(s.stats.int-60)*.75+s.favor*.25+(H.post(s)?.id===6?17:0)+(s.hero60?.invite===s.fid?10:0)));
H.propose=(s,i,r=Math.random)=>{
 if(!H.council(s)||!H.plans[i])return {error:'발언권과 출정 준비 상태를 확인하세요.'};
 const h=H.init(s),c=G.context(s,'군사 회의',H.plans[i].split(' ·')[0]),ok=r()*100<H.chance(s);
 if(s.war)s.war.debate60=true;
 if(ok){h.plan={i,fid:s.fid};H.deed(s,1,1,c.notes)}
 h.meeting=T(s)+9;delete h.invite;delete h.meetNow;h.last=T(s);c.result=ok?'채택 · 다음 교전에서 발동':'보류 · 다른 작전을 검토합니다';c.ticks=s.war?0:1;
 return G.complete(s,c,r)
};
H.deployLife=s=>{
 const h=H.init(s),w=s.war,g=w.grid,a=g.units.filter(x=>!x.side),b=g.units.filter(x=>x.side),u=a[0],p=H.post(s);
 if(p?.id===7)w.scout+=8;
 if(p?.id===8)(w.hero60??={used:{},log:[],success:[0,0,0],merit:0,alert:0}).alert=-6;
 if(p?.id===9)for(const x of a){x.morale=clamp(x.morale+5);x.food=clamp(x.food+8)}
 if(h.vanguard===s.fid){w.vanguard=true;u.morale=clamp(u.morale+6)}
 if(h.cover===s.fid)u.ward60=2;
 if(h.recon)w.scout+=8;
 delete h.vanguard;delete h.recon;delete h.cover;H.aura?.(s,a,b);
 if(!h.plan||h.plan.fid!==s.fid)return;
 const i=h.plan.i;delete h.plan;let msg=H.plans[i];
 switch(i){
  case 0:u.drill=clamp(u.drill+10);break;
  case 1:w.scout+=12;b[0].confused=2;break;
  case 2:b.forEach(x=>x.food=clamp(x.food-22));break;
  case 3:a.forEach(x=>x.ward60=2);break;
  case 4:b[0].fatigue=clamp(b[0].fatigue+28);break;
  case 5:H.peace(s,w.enemy,1,{notes:w.log});b.forEach(x=>x.morale=clamp(x.morale-7));break;
  case 6:a.forEach(x=>{x.fatigue=clamp(x.fatigue-20);x.ward60=1});w.scout+=6;break;
  case 7:{
   const rear=a[a.length-1];rear.food=clamp(rear.food+14);rear.drill=clamp(rear.drill+12);rear.morale=clamp(rear.morale+16);rear.ward60=3;msg='지원 요청 · 기존 후위 부대에 보급과 엄호';break
  }
 }
 w.log.unshift('군사 회의 · '+msg);w.plan60=msg
};
H.available=(s,i)=>{
 const h=H.init(s);
 if(!H.safe(s)||!H.learned(s,i)||i<38||h.policy>T(s))return false;
 if(i<53&&(F[s.fid].free||s.land[s.city].owner!==s.fid||!G.ruler(s)))return false;
 if([44,47,58].includes(i)&&!H.neighbor(s))return false;
 if([45,53,54,55,56,57].includes(i)&&!H.contacts(s,i).length)return false;
 return i!==56||H.contacts(s,i).length>=2
};
H.contacts=(s,i)=>H.candidates(s,true).filter(n=>i===57?!G.house(s,n)&&G.person(s,n).trust>=0:i===55?Math.max(...G.K.map(k=>G.person(s,n)[k]))>=80:i===45?n!==G.ruler(s)&&(!G.house(s,n)||G.house(s,n)===s.fid):true);
H.policy=(s,i,r=Math.random)=>{
 if(!H.available(s,i))return {error:'안전한 지역과 활동 조건을 다시 확인하세요.'};
 const h=H.init(s),a=H.skills[i],c=G.context(s,'영웅의 결단',a.name),p=H.post(s)?.id,city=s.land[s.city],v=5+H.lvl(s,i)+(p===14||p===10&&[40,42,43,48].includes(i)?4:0);
 const add=(k,n,x=city)=>{const old=x[k];x[k]=clamp(old+n,0,['rice','money'].includes(k)?9999999:100);if(x===city)c.notes.push(({order:'치안',money:'자금',rice:'군량',shop:'상업',farm:'농업',heart:'민심'})[k]+' '+old+' → '+x[k])};
 const friends=H.contacts(s,i),visit=n=>{G.bond(s,n,7+v,p===13?13:6);c.notes.push(n+' · 신뢰 형성')};
 const towns=G.empire(s,s.fid),other=H.neighbor(s);
 switch(i){
  case 38:add('order',v);add('money',20);break;
  case 39:add('money',v*(p===12?14:8));break;
  case 40:add('heart',v+4);add('order',v);break;
  case 41:add('rice',v*18);if(s.unit.size)s.unit.food=clamp(s.unit.food+10);break;
  case 42:add('shop',v);break;
  case 43:add('farm',v);break;
  case 44:case 47:H.peace(s,other,(p===11?2:1)+(i===47&&G.stance(s,s.fid,other)<0?1:0),c);break;
  case 45:visit(friends[0]);h.recommend=true;s.favor=clamp(s.favor+5);break;
  case 46:add('money',v*(p===12?12:6));add('order',v);break;
  case 48:add('heart',v);add('rice',v*11);break;
  case 49:towns.forEach(x=>add('order',v,s.land[x]));s.favor=clamp(s.favor+8);break;
  case 50:towns.slice(0,4).forEach(x=>{add('farm',4,s.land[x]);add('shop',4,s.land[x])});c.notes.push('개혁 시행 · '+towns.slice(0,4).join(' '));break;
  case 51:add('money',v*12);h.recommend=true;h.delay=0;break;
  case 52:towns.forEach(x=>{add('heart',v+3,s.land[x]);add('rice',v*10,s.land[x])});break;
  case 53:visit(friends[0]);break;
  case 54:visit(friends[friends.length-1]);add('heart',3);break;
  case 55:visit(friends[0]);h.recommend=true;break;
  case 56:friends.slice(0,2).forEach(visit);add('order',3);break;
  case 57:visit(friends[0]);h.contact=friends[0];c.notes.push('합류 의향 · 인물 방문에서 등용 절차 진행');break;
  case 58:H.peace(s,other,1,c);h.invited=other;c.notes.push(F[other].name+'의 초빙장');break;
  case 59:friends.slice(0,4).forEach(visit);add('heart',v+6);break;
 }
 if(h.badge>=13&&h.badge<16)s.favor=clamp(s.favor+2);h.policy=T(s)+6;h.last=T(s);c.fx.fame=4+(a.level>=90?3:0);if(!F[s.fid].free)c.fx.merit=8+Math.floor((a.level-60)/3);
 H.use(s,i,c);H.deed(s,a.k,1,c.notes);G.gain(s,a.key,24,c);c.ticks=1;return G.complete(s,c,r)
};
})();
