// Recognition is separate from basic ratings and from army rank.
(()=>{
const G=SG,H=G.H;
H.names=['북방의 맹장','백전의 용장','전장의 귀신','천하무쌍','무신','난세의 책사','신산귀모','천하의 지략가','군신의 참모','철벽의 지휘관','백전불패','병사들의 영웅','군신','민생의 수호자','난세의 현신','왕좌지재','인재들의 벗','백성의 영웅','천하의 인덕'];
H.badge=i=>i<5?0:i<9?1:i<13?2:i<16?3:4;
H.aura=(s,a,b)=>{
 const h=H.init(s),i=h.badge;
 for(const x of b){
  const rel=h.rivals[x.leader];
  if(rel?.reaction==='경계')x.guard=true;
  if(rel?.reaction==='질투')x.morale=G.clamp(x.morale+4)
 }
 for(const x of a)if(h.rivals[x.leader]?.reaction==='존경')x.morale=G.clamp(x.morale+5);
 if(i==null)return;
 const k=H.badge(i);
 if(k===0)for(const v of b)v.morale=G.clamp(v.morale-5);
 if(k===1)s.war.scout+=5;
 if(k===2)for(const v of a)v.morale=G.clamp(v.morale+6)
};
H.rival=(s,n,k,win=0)=>{
 if(!G.people[n]||!G.alive(s,n)||G.people[n].first>G.year(s))return;
 const h=H.init(s),a=h.rivals[n]??={wins:0,losses:0,meets:0};
 a.meets++;if(win>0)a.wins++;if(win<0)a.losses++;a.k=k;
 const p=G.person(s,n),hostile=p.fid&&G.stance(s,s.fid,p.fid)<0;
 a.type=hostile&&a.meets>=2?'숙명의 적수':p.bond>=36?'함께 성장하는 동료':a.losses>a.wins&&p.bond>0?'존경하는 선배':['무술 라이벌','지략 라이벌','지휘 경쟁자','정치적 경쟁자','함께 성장하는 동료'][k];
 a.reaction=hostile?'경계':p.rival>40||p.ambition>=80&&a.wins?'질투':p.bond>30?'존경':'경쟁';
 h.lastRival=n;
 if(a.meets>=2&&a.wins>0&&!a.reward){a.reward=true;H.deed(s,k);h.recommend=true}
};
H.honours=(s,c)=>{
 const h=H.init(s),p=s.stats,d=h.deeds,b=h.corps;
 const good=[p.str>=75&&h.north&&d[0],p.str>=80&&s.wonWars>=3,p.str>=90&&d[0]>=4,p.str>=98&&d[0]>=5,p.str===100&&d[0]>=8&&s.wonWars>=2,p.int>=75&&d[1]>=2,p.int>=90&&d[1]>=4,p.int>=95&&d[1]>=6,p.int===100&&d[1]>=8&&b.wins,p.cmd>=80&&d[2]>=2,p.cmd>=90&&b.wars>=3&&b.wins===b.wars,p.cmd>=85&&b.trust>=30,p.cmd===100&&b.wins>=3,p.pol>=70&&d[3]>=2,p.pol>=88&&d[3]>=4,p.pol>=95&&d[3]>=6,p.cha>=75&&d[4]>=2,p.cha>=85&&d[4]>=4,p.cha===100&&d[4]>=6];
 good.forEach((x,i)=>{if(x&&!h.badges.includes(i)){
  h.badges.push(i);h.badge??=i;c.notes.push('위명 획득 · '+H.names[i]);
  if([4,8,12,15,18].includes(i))h.legend=i
 }});
 if(h.office&&!s.captive&&!H.post(s)){delete h.office;H.notify(s,'군주 또는 소속 변경 · 특별 보직 해제');c.notes.push('군주 또는 소속 변경 · 특별 보직 해제')}
 if(s.war||s.battle||s.captive||s.end)return;
 if(h.nextBoard>G.ticks(s))return;
 h.nextBoard=G.ticks(s)+9;h.board??={};
 for(const key of [...G.K,'fame','glory']){
  const v=key==='glory'?s.realm.glory:p[key];if(v<67&&key!=='fame'||key==='fame'&&v<40)continue;
  const row=G.list54(s,key,false).filter(x=>!x.n||G.people[x.n].first<=G.year(s)),pos=row.findIndex(x=>!x.n)+1;
  if(pos<1)continue;
  const mark=[1,10,20].find(n=>pos<=n);
  if(mark&&(h.board[key]||999)>mark){h.board[key]=mark;h.rankNews=(G.labels[key]||'전공')+' '+pos+'위';c.notes.push('천하 순위 · '+h.rankNews)}
 }
 if(!h.multi&&Object.keys(h.board).length>=2){h.multi=true;h.rankNews='두 분야 상위 20위'}
 if(s.realm.passed54&&h.passed!==s.realm.passed54){h.passed=s.realm.passed54;h.rankNews=h.passed+' 추월'}
};
})();
