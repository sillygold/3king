(()=>{
const G=SG,{ticks:T,factions:F,catalog54:C,clamp}=G;
const records=Object.values(C),names=Object.keys(G.people);
const state=s=>s.realm.saga54??={trail:{},past:{},next:3,actor:'',last:'',rare:0,chain:0};
function contact(s,e,track){
 if(e.rival)return s.realm.passed54||'';
 if(e.npc)return e.npc;
 if(!e.actor)return '';
 if(track)return track.actor;
 return Object.keys(e.actor==='exile'?G.people:s.bonds).find(n=>G.local52(s,n)&&
 (e.actor==='exile'?!G.house(s,n)&&s.realm.stats.eliminated>0:e.actor==='friend'?s.bonds[n]>=30:s.npcs[n]?.teacher))||''
}
function eligible(s,e){
 if(s.trip||s.captive||s.war||s.end||!s.realm||s.battle)return false;
 const t=T(s),q=s.realm,y=G.year(s),z=state(s),last=z.past[e.id],track=z.trail[e.arc];
 if(y<e.from||y>e.to||last&&(last.n>=e.limit||t-last.at<e.cool))return false;
 if(e.north)return q.north54?.wait===e.id&&['liuyu','zan'].includes(s.fid)&&(G.historical54(s)||s.card===e.id);
 if(e.arc&&(track?track.next!==e.id||track.due>t||track.fid!==s.fid:e.step!==1))return false;
 if(e.region&&G.cities[s.city].region!==e.region||e.city&&s.city!==e.city||e.fid&&s.fid!==e.fid||e.off&&F[s.fid].free||s.rank<e.minRank||s.stats.merit<(e.merit||0)||e.stat&&s.stats[e.stat]<e.min)return false;
 if(e.alias&&!q.titles.includes(e.alias))return false;
 if(e.warStory&&(!track?!q.reports.length&&!q.columns.some(a=>[a.fid,a.target].includes(s.fid)&&!a.relief):e.step===3&&!q.reports.length))return false;
 if(e.previous.length&&!e.previous.some(id=>z.past[id]))return false;
 const n=contact(s,e,track);
 if(!n)return !(e.actor||e.npc||e.rival);
 if(!G.people[n]||!G.local52(s,n)||(s.bonds[n]||0)+(s.realm.titles.length?4:0)<e.bond)return false;
 const p=G.person(s,n);
 if(e.actor==='exile'&&p.fid||e.actor==='teacher'&&!p.teacher)return false;
 if(e.guide&&(p.hurt||p.trust<0||p.fid&&G.stance(s,s.fid,p.fid)<-1||n!=='화타'&&!e.choices.some(o=>p[o.key]>=70&&p[o.key]>s.stats[o.key])))return false;
 return true
}
G.eligible54=eligible;
G.held61=(s,id)=>{
 const z=state(s),e=C[id],rec=z.hold61?.[id];
 return !!(z.later55?.includes(id)&&e&&(G.optional55(e)||rec?.inbox93&&!e.north)&&eligible(s,e)&&
 (!rec||rec.city===s.city&&rec.fid===s.fid&&rec.until>=T(s)&&rec.actor===contact(s,e,z.trail[e.arc])))
};
G.openHeld61=(s,id)=>{
 if(!G.H.safe(s)||!G.held61(s,id))return false;
 const z=state(s),e=C[id];
 s.card=id;s.showCard=true;z.actor=contact(s,e,z.trail[e.arc]);return true
};
G.pick54=(s,r)=>{
 if(!s.realm||s.trip||s.war||s.captive||s.end)return;
 const t=T(s),q=s.realm,z=state(s),north=C[q.north54?.wait];
 z.actor='';
 if(north&&eligible(s,north))return north.id;
 if(t<z.next||t<3)return;
 if(q.order?.column||q.order?.urgent)return;
 for(const a of Object.values(z.trail)){
  if(a.next&&(a.fid!==s.fid||a.actor&&!G.alive(s,a.actor)||t>a.due+108)){
   a.next='';a.closed='상황 변화';
  }
 }
 const options=[];
 for(const e of records){
  if(z.skip93?.[e.id]>=t||e.north||e.arc&&e.step===1&&t<z.chain||e.guide&&t<z.rare||!eligible(s,e))continue;
  if(e.chance<1&&r()>e.chance&&t<z.next+4)continue;
  const n=contact(s,e,z.trail[e.arc]);
  const score=(e.rival?18:e.alias?16:e.arc&&e.step>1?15:e.guide?14:e.kind==='발탁'?10:e.npc||e.actor?9:e.arc?7:e.kind==='지역'?6:e.stop?4:1)
   +r()*5-(z.past[e.id]?3:0)-(n&&n===z.last?5:0)+(s.activity==='돌발'&&e.kind==='보물'?6:0);
  options.push({e,n,score})
 }
 // The player opens a deferred choice from the inbox. Do not draw it again.
 if(z.later55?.length){
  z.later55=z.later55.filter(id=>G.held61(s,id));
  for(let i=options.length-1;i>=0;i--)if(z.later55.includes(options[i].e.id))options.splice(i,1)
 }
 const selected=options.sort((a,b)=>b.score-a.score)[0];
 if(!selected){z.next=t+3;return}
 z.actor=selected.n;return selected.e.id
};
const tips={탐:'정찰',위:'성벽',민:'민심',경:'경쟁',친:'친밀',병:'훈련',의:'회복',신:'신임',책:'계략',공:'공적',구:'구원',련:'집중',기:'무구',무:'무술',망:'명성',학:'기술',서:'병법서',화:'교섭',식:'군량',발:'발탁',약:'약재',인:'인연',초:'초빙',합:'합동',검:'무기',갑:'방어구',비:'기연',치:'내정',마:'명마',상:'상업',승:'비전'};
G.read54=(s,e)=>{
 const a=e.arc?G.chapters54[e.arc]+' · '+e.step+'막':e.kind;
 const n=e.npc||s.realm.saga54?.actor;
 const ending=e.id==='northEnd'?s.realm.north54.outcome+' · ':e.guide?'특별 지도 · ':e.alias?e.alias+'의 이름을 듣고 찾아왔다. ':'';
 const card=G.system(e.id,e.tag,G.people[n]?n:e.north?'유주 전령':s.city,ending+e.text,...e.choices.map(o=>o.label));
 card.kind54=a;
 card.choices.forEach((o,i)=>{
  const d=e.choices[i];o.period='10일';o.tip54=G.labels[d.key]+' EXP · '+tips[d.prize];
  if(e.kind==='발탁'||e.kind==='군사'||e.kind==='구원'){o.test=d.key;o.dc=Math.max(38,(e.min||55)-10)}
 });
 return card
};
G.boon54=(s,c,k,v)=>{
 if(s.pace&&s.pace!=='fast'){G.gain(s,k,20,c);return}
 const p=s.stats,amount=Math.min(100-p[k],p[k]>=90?1:v);
 if(amount<=0)return;
 p[k]+=amount;if(p[k]===100)s.xp[k]=0;
 if(s.fractions54)delete s.fractions54[k];
 c.notes.push('특별 성장 · '+G.labels[k]+' +'+amount)
};
function reward(s,e,o,c,n,r){
 const q=s.realm,{prize:d,key:k}=o,p=s.stats,L=s.land[s.city],u=s.unit;
 const plus=v=>G.boon54(s,c,k,v);
 const troop=s.unit.size>0;
 const officer=!F[s.fid].free;
 const bond=m=>{if(n)G.bond(s,n,m,3);else c.fx.fame+=3};
 const merit=m=>{if(officer)c.fx.merit+=m;else c.fx.fame+=Math.ceil(m/3)};
 const rep=m=>{if(officer)s.favor=clamp(s.favor+m);else c.fx.fame+=m};
 const gear='검갑마서'.indexOf(d);
 if(gear>=0)G.gift54(s,c,gear,r);
 if(e.guide){if(G.K.includes(k))G.H.deed(s,G.K.indexOf(k),1,c.notes);if(n==='화타'||G.npcStats(s,n)[k]>p[k])plus(2+Math.floor(r()*4));else G.gain(s,k,16,c);G.patch(s,n).teacher=true;c.notes.push(n+'의 특별 지도');}
 switch(d){
  case '위':L.wall=Math.min(100,L.wall+9);L.order=clamp(L.order+6);merit(4);break;
  case '민':L.heart=clamp(L.heart+8);c.fx.fame+=5;break;
  case '친':bond(14);break;
  case '경':if(n)G.bond(s,n,4,3,22);plus(1);break;
  case '병':if(troop)u.drill=clamp(u.drill+9);G.teach(s,2,c,r);break;
  case '의':c.fx.hp=15;c.fx.stress=-8;s.medicine=Math.min(100,s.medicine+1);break;
  case '탐':q.recon53=s.city;q.intel=T(s)+18;merit(5);break;
  case '신':rep(7);merit(3);break;
  case '책':G.teach(s,1,c,r);q.plans54=(q.plans54||0)+1;break;
  case '공':merit(14);break;
  case '구':plus(3);merit(21);rep(14);q.rescue54=true;break;
  case '련':G.gain(s,k,10,c);break;
  case '기':if(troop)u.arms=clamp(u.arms+12);else G.gift54(s,c,0,r);break;
  case '무':G.teach(s,0,c,r);break;
  case '망':bond(7);c.fx.fame+=6;break;
  case '학':G.teach(s,3,c,r);break;
  case '화':{
   const other=G.cities[s.city].links.map(a=>s.land[a].owner).find(id=>id&&id!==s.fid&&s.nations[id]);
   if(officer&&other&&!e.north){
    const v=Math.min(4,G.stance(s,s.fid,other)+1);
    s.diplomacy[other]=q.pacts[[other,s.fid].sort().join('/')]=v;
    c.notes.push(F[other].name+' 관계 개선')
   }else rep(5);
   break
  }
  case '식':L.rice+=36;if(troop)u.food=clamp(u.food+12);G.gain(s,'pol',5,c);break;
  case '발':merit(15);rep(8);break;
  case '약':s.pack.약재=Math.min(99,(s.pack.약재||0)+2);c.notes.push('약재 보충');break;
  case '인':{
   const local=names.find(a=>!G.house(s,a)&&G.local52(s,a)&&!s.bonds[a]);
   if(local){G.bond(s,local,22,9);c.notes.push(local+' 발굴')}
   else bond(12);
   if(e.step===3||e.min>=90)plus(2);
   break
  }
  case '초':{
   const a=names.find(a=>G.alive(s,a)&&!G.person(s,a).lord&&G.officerPost(s,G.house(s,a),a));
   if(a){s.offers.push({type:'counter',target:G.house(s,a),n:a,fid:s.fid,due:s.turn+1,method:'visit'});c.notes.push(a+'에게 초빙 문의')}
   else c.notes.push('응할 사람이 없어 지금의 자리를 지켰다');
   break
  }
  case '합':case '승':case '비':case '치':if(!e.guide)plus(2+Math.floor(r()*2));break;
  case '상':L.shop+=3;c.fx.gold=18;break;
 }
 if(['구','발'].includes(d))G.distinguish54?.(s,c,e.tag);
}
G.resolve54=(s,card,i,r)=>{
 const e=C[card.id],o=e.choices[i],z=state(s),t=T(s),n=contact(s,e,z.trail[e.arc]);
 if(!o||!eligible(s,e)||n!==z.actor)return {error:'인연이나 지역 조건이 달라졌습니다. 본진에서 다시 확인하세요.'};
 const c=G.context(s,e.tag,o.label),win=!card.choices[i].test||r()*100<G.chance(s,card.choices[i]);
 c.card=true;c.ticks=1;c.result=win?'성공':'아쉬운 결과';c.fx={merit:0,fame:win?2:0};
 s.seen[e.id]=s.turn;
 if(z.later55)z.later55=z.later55.filter(id=>id!==e.id);
 if(z.hold61)delete z.hold61[e.id];
 z.past[e.id]={at:t,n:1+(z.past[e.id]?.n||0),i,win};z.next=t+(G.histMode54(s)==='heroic'?2:3)+Math.floor(r()*5);
 if(n){G.bond(s,n,(win?6:2)+(s.realm.titles.length?3:0),2);z.last=n}
 if(e.guide)z.rare=t+10;
 if(e.arc){
  const old=z.trail[e.arc],next=e.next[i]||e.next[0]||'';
  z.trail[e.arc]={next,due:t+6+Math.floor(r()*12),actor:n,fid:s.fid,step:e.step,reports:s.realm.reports.length,last:s.realm.reports[0]?.name||'',city:s.city,closed:next?'':'완결'};
  if(e.step===1){z.chain=t+7+Math.floor(r()*10);s.count.started++}
  if(e.step===3){c.notes.push(G.chapters54[e.arc]+' 완결');s.count.completed++;
    const before=z.past[old?e.previous.find(id=>z.past[id]):''];
    if(before?.i===i)c.fx.fame+=5;else G.teach(s,o.key==='str'?0:o.key==='cmd'?2:1,c,r)
  }
 }
 if(e.rival)delete s.realm.passed54;
 if(e.arc==='split54'&&e.step===3){
   const towns=G.empire(s,s.fid);
   for(const site of towns){
    const a=s.land[site];a.order=clamp(a.order+(i?2:7));a.heart=clamp(a.heart+(i?6:-3))
   }
   c.notes.push(i?'내분 중재 · 각지 민심 회복':'엄정한 판결 · 치안 상승, 민심 하락')
 }
 if(e.arc==='tide54'&&e.step===3&&s.realm.reports.length){
  const w=s.realm.reports[0];c.notes.push(w.name+' · '+(w.won?'승전 전례를 군영에 전했다':'패전의 교훈으로 새 방비책을 올렸다'));
  if(!w.won){s.realm.intel=t+24;s.realm.recon53=w.site||s.city}
 }
 if(e.north){
  const x=s.realm.north54;x.wait='';
  if(!x.outcome){
   if(i===1){x.envoy++;c.notes.push('화해의 실마리 '+x.envoy+' / 2')}
   else{x.prep++;s.nations[s.fid].grain+=60;c.notes.push('전선 군량 +60 · 전비 '+x.prep)}
  }
 }
 if(win)reward(s,e,o,c,n,r);
 else{c.fx.stress=3;c.notes.push('실패에서 배웠다')}
 G.gain(s,o.key,!win?8:e.stop?20:12,c,e.north?'history':'');
 return G.complete(s,c,r)
};
})();
