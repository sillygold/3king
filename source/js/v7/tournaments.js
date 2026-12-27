(()=>{
const G=SG,L=G.L;
L.cups=['지역 무술 대회','세력 내부 대회','군주 주최 대회','천하 명장 대회','책사 전략 대회','모의 전투','지휘 경쟁','외교 교섭전','인재 추천전'];
L.contacts=s=>G.H.candidates(s,true).filter(n=>!G.house(s,n)||G.house(s,n)===s.fid||G.stance(s,s.fid,G.house(s,n))>=2);
L.qualify=(s,i)=>{
 if(!G.H.safe(s)||G.atWar(s,s.city))return '평화로운 도시에서 참가';
 if(L.cupActive(s))return '이전 대회 진행 중';
 if(s.cup7?.next>G.ticks(s))return (s.cup7.next-G.ticks(s))*10+'일 후 다음 회차';
 if([1,2].includes(i)&&(!G.ruler(s)||G.factions[s.fid].free))return '정식 소속 필요';
 if(i===2&&s.favor<20||i===3&&s.stats.fame<25)return i===2?'신임 20 필요':'명성 25 필요';
 return ''
};
L.startCup=(s,i,r=Math.random)=>{
 if(L.cupActive(s)||!Number.isInteger(i)||!L.cups[i]||L.qualify(s,i))return false;
 const key=['str','str','str','str','int','int','cmd','pol','cha'][i];
 const guests=L.contacts(s).filter(n=>![1,2].includes(i)||G.house(s,n)===s.fid).sort((a,b)=>G.person(s,b)[key]-G.person(s,a)[key]).slice(0,7);
 const entries=guests.map(n=>({n,p:G.person(s,n)[key],real:true}));
 const labels=['붉은깃','백로','금우','현산','솔바람','청해','비연'];
 while(entries.length<7)entries.push({n:labels[entries.length]+' 대표',p:Math.min(95,40+5*(i%4)+Math.floor(38*r()))});
 s.cup7={next:G.ticks(s)+24,city:s.city,fid:s.fid,key,i,round:0,entries,results:[],past:s.cup7?.past||[]};
 return true
};
L.cupActive=s=>s.cup7&&!s.cup7.done;
L.cupRound=(s,tactic,r=Math.random)=>{
 const z=s.cup7;
 if(!L.cupActive(s)||!G.H.safe(s)||![0,1,2,3].includes(tactic))return {error:'현재 진행할 대회가 없습니다.'};
 const c=G.context(s,L.cups[z.i],['정공','기습','반격','기권'][tactic]);c.ticks=1;
 const live=L.contacts(s);
 const check=x=>!x.real||live.includes(x.n)&&(![1,2].includes(z.i)||G.house(s,x.n)===s.fid);
 z.entries=z.entries.filter(check);
 if(tactic===3||s.fid!==z.fid||s.city!==z.city||G.atWar(s,z.city)){
  z.done='기권';c.result='기권';return G.complete(s,c,r)
 }
 const foe=z.entries[0];
 if(foe?.real&&(z.i<5)){
  const res=G.openBattle(s,foe.n,z.i===4?'debate':'duel',null,r);
  if(s.battle){s.battle.cup7=true;s.battle.me.energy+=tactic===0?12:4;s.battle.enemy.energy-=tactic===1?12:0;if(tactic===2)s.battle.enemy.status=1}
  return res
 }
 const match=(tactic+(z.round+z.i)%3)%3;
 const bonus=[0,9,-5][match]+(z.i<=3?G.gear(s,0)+G.gear(s,1)+(G.H.learned(s,13)?8:0):G.H.post(s)?5:0);
 const roll=G.effective(s,z.key)+bonus+r()*34;
 const win=!!foe&&roll>foe.p+r()*34;
 c.notes.push(foe?foe.n+' · '+G.labels[z.key]+' '+foe.p+' · 전술 보정 '+bonus:'다른 참가자 전원 불참');
 c.result=win?'승리':'탈락';L.nextCup(s,win,c,r);G.gain(s,z.key,win?32:14,c);
 return G.complete(s,c,r)
};
L.nextCup=(s,won,c,r)=>{
 const z=s.cup7;if(!z||z.done)return;
 const list=z.entries,enemy=list.shift();
 z.results.push((enemy?.n||'대진 취소')+' · '+(won?'승':'패'));z.round++;
 const next=[];
 for(let j=0;j<list.length;j+=2){
  const a=list[j],b=list[j+1];next.push(!b||a.p+r()*40>b.p+r()*40?a:b)
 }
 z.entries=next;
 if(won&&next.length){c.notes.push('다음 상대 · '+next[0].n+' · 군영에서 속행');return}
 z.done=won?'우승':'탈락';z.past.unshift(G.date(s)+' · '+L.cups[z.i]+' '+z.done);z.past.length=Math.min(z.past.length,10);
 if(!won)return;
 c.fx.fame=(c.fx.fame||0)+9;c.fx.merit=(c.fx.merit||0)+22;
 const candidates=L.gearList.filter(n=>!s.pack[n]&&G.items[n].grade===(z.i===3?5:4));
 if(candidates.length)L.give(s,G.pick(candidates,r),c);
 G.teach(s,z.i<4?0:z.i===4?1:z.i<7?2:3,c,r);
 const title=z.i===3?'천하제일':z.i<4?'무예의 달인':z.i<7?'병가의 기린':'명중재자';
 z.title=title;c.notes.push(L.cups[z.i]+' 우승 · '+title);s.favor=G.clamp(s.favor+6);
 if(s.equip[0]===L.signature)L.work(s).fame+=2
};
L.checkCup=s=>{
 const q=s.cup7;
 return (!s.battle?.cup7||q&&!q.done&&q.entries[0]?.n===s.battle.name)&&(!q||Number.isInteger(q.i)&&L.cups[q.i]&&G.K.includes(q.key)&&q.entries.length<=7&&q.entries.every(e=>L.clean(e.n)&&Number.isInteger(e.p)&&e.p>=0&&e.p<=150&&(!e.real||Object.hasOwn(G.people,e.n)))&&q.past.every(x=>typeof x==='string')&&q.results.every(x=>typeof x==='string'))
};
})();