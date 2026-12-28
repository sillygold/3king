(()=>{
const G=SG,D=G.Prov,K=G.Kin,T=G.ticks,C=G.cities;
D.init=s=>s.gov91??={schema:1,seq:0,post:null,declined:{},months:0,cities:{},reports:[],history:[],staff:{},forces:[],transit:[],stories:{},seen:{},seed:(s.start*77+T(s)+317)>>>0,notBefore:0};
D.rand=s=>{const d=s.gov91;return (d.seed=(Math.imul(d.seed,1664525)+1013904223)>>>0)/4294967296};
D.city=(s,n)=>D.init(s).cities[n]??={policy:0,auto:[true,true,true,true,true,true,true,true],keep:75,limit:48,levels:Array(15).fill(0),drill:40,works:null,last:s.turn,paid:0,terms:0,levied:0,earned:0,spent:0,crops:0,plans:0};
D.report=(s,group,msg,n='',critical=false)=>{
 const d=D.init(s);
 d.reports.unshift({id:++d.seq,date:G.date(s),at:T(s),group,msg,n,critical});d.reports.length=Math.min(90,d.reports.length)
};
D.river=n=>D.ports.includes(n)||['나루','항구'].includes(C[n]?.terrain);
D.specialty=n=>D.special[n]||(C[n].region==='서량'?'기병':D.river(n)?'포구':C[n].terrain==='산지'?'산길':'평지');
D.neighbors=(s,n)=>C[n].links.filter(x=>s.land[x].owner&&s.land[x].owner!==s.land[n].owner&&G.stance(s,s.land[n].owner,s.land[x].owner)<1);
D.danger=(s,n)=>s.realm.columns.filter(x=>!x.relief&&x.to===n&&x.target===s.fid&&x.fid!==s.fid);
D.radius=(s,n,limit=6)=>{
 const list=s.land[n]?.owner===s.fid?[n]:[];
 for(let i=0;i<list.length&&list.length<limit;i++)for(const k of C[list[i]].links){
  if(!list.includes(k)&&s.land[k].owner===s.fid)list.push(k);
  if(list.length>=limit)break
 }
 return list
};
D.domain=s=>{
 const p=s.gov91?.post;
 return p&&p.fid===s.fid&&G.exists(s,s.fid)?p.towns.filter(n=>s.land[n]?.owner===p.fid):[]
};
D.power=(s,n,l=1)=>{
 if(s.end||s.captive||s.war||s.battle||!D.domain(s).includes(n)||s.gov91.post.level<l||s.favor<20&&!G.Crown?.is(s))return false;
 D.update(s);return true
};
D.scope=(s,n,l)=>D.radius(s,n,l===4?6:l===3?(s.favor>=90?4:3):1);
D.qualifies=(s,l)=>{
 const m=s.stats;
 if(G.Crown?.is(s)||!D.titles[l]||!l||G.age(s)<18||!G.exists(s,s.fid)||!G.ruler(s)||G.factions[s.fid].free||!G.empire(s,s.fid).length)return false;
 const best=Math.max(m.pol,m.cmd),war=Math.max(m.int,m.cmd),exp=s.gov91?.months||0;
 if(l===1)return best>=60&&m.merit>=60&&m.fame>=20&&s.favor>=45;
 if(l===2)return best>=75&&s.favor>=65&&m.fame>=40&&m.merit>=(best>=95||s.wonWars>=3?105:150);
 return war>=(l===4?92:85)&&s.favor>=(l===4?92:80)&&m.merit>=(l===4?480:250)&&(exp>=(l===4?18:6)||s.wonWars>=(l===4?5:2))
};
D.seats=(s,l)=>D.qualifies(s,l)?G.empire(s,s.fid).filter(n=>D.scope(s,n,l).length>=Math.max(1,l-1)):[];
D.key=(s,l)=>[s.fid,G.ruler(s),l].join('/');
D.offer=s=>{
 if(s.end||s.captive||s.trip||s.war||s.battle||s.roadEvent||s.stats.merit<60||s.favor<45||s.hero60?.alert==='off')return 0;
 for(let l=4;l>(s.gov91?.post?.level||0);l--)if(D.seats(s,l).length&&!s.gov91?.declined[D.key(s,l)])return l;
 return 0
};
D.record=(s,l,choice,n)=>{
 const d=D.init(s);d.declined[D.key(s,l)]=T(s)+1;
 d.history.unshift({l,choice,n,date:G.date(s),fid:s.fid,lord:G.ruler(s)});d.history.length=Math.min(100,d.history.length);
 D.report(s,3,n+' '+D.titles[l]+' · '+choice,n)
};
D.appoint=(s,l,n,action='accept',candidate='')=>{
 if(!K.open(s)||!Number.isInteger(l)||!D.seats(s,l).includes(n)||l<=(s.gov91?.post?.level||0))return false;
 if(action!=='accept'&&D.offer(s)!==l)return false;
 const d=D.init(s);
 if(action==='keep'||action==='recommend'){
  if(action==='recommend'){
   if(!D.hireable(s,n,candidate)||D.score(s,candidate,14)<65)return false;
   s.land[n].nomination91={candidate,fid:s.fid};s.land[n].governor=candidate;G.patch(s,candidate).merit=(s.npcs[candidate].merit||0)+5;s.favor=G.clamp(s.favor+1)
  }
  D.record(s,l,action==='keep'?'현직 유지':candidate+' 추천',n);
  for(let i=1;i<l;i++)d.declined[D.key(s,i)]=T(s)+1;
  return true
 }
 if(action!=='accept')return false;
 const towns=D.scope(s,n,l),prev=d.post;
 d.post={fid:s.fid,level:l,towns,base:n,at:T(s),issuer:G.ruler(s),powers:{}};
 if(prev)D.release(s,prev.towns.filter(c=>!towns.includes(c)));
 for(const c of towns){
  D.city(s,c).last=s.turn;
  if(l===2&&s.land[c].governor){delete s.land[c].nomination91;D.report(s,3,c+' 전임 태수 '+s.land[c].governor+' · 관내 근무로 전환',c);s.land[c].governor=null}
 }
 D.update(s);d.next=T(s)+10;D.record(s,l,'임명 수락',n);
 for(let i=1;i<l;i++)d.declined[D.key(s,i)]=T(s)+1;
 return true
};
D.update=s=>{
 const d=s.gov91,p=d?.post;if(!p)return;
 if(G.Crown?.is(s)){p.powers={duty:true,recruit:true,corps:true,nominate:true,ship:true,govern:true,attack:true};return}
 p.powers={duty:true,recruit:p.level>=2&&s.favor>=45,corps:p.level>=2&&s.favor>=55,nominate:s.favor>=(d.charter?.fid===s.fid&&d.charter.kind===0?55:65),ship:p.level>=3&&s.favor>=65,govern:p.level>=3&&s.favor>=80,attack:p.level>=3&&s.favor>=(d.charter?.fid===s.fid&&d.charter.kind===1?80:85)};
};
D.remove=(s,reason='자진 사임')=>{
 const d=s.gov91,p=d?.post;if(!p)return false;
 if(G.Crown?.is(s))return false;
 D.release(s,p.towns);d.post=null;d.event=null;d.pending=null;d.crisis=null;
 D.report(s,3,D.titles[p.level]+' 해제 · '+reason,'',true);return true
};
D.reconcile=s=>{
 const d=s.gov91,p=d?.post;if(!p)return;
 if(G.Crown?.is(s))return G.Crown.sync(s);
 const owns=D.domain(s);
 if(!owns.length||s.favor<20||!G.ruler(s))return D.remove(s,owns.length?'군주 소환':'관할 상실');
 const towns=[owns[0]];
 for(let i=0;i<towns.length;i++)for(const c of C[towns[i]].links)if(owns.includes(c)&&!towns.includes(c))towns.push(c);
 if(towns.length<p.towns.length){
  D.release(s,p.towns.filter(c=>!towns.includes(c)));p.towns=towns;p.base=towns[0];
  p.level=Math.min(p.level,towns.length+1);D.report(s,0,'전선 변동 · '+towns.join('·')+' 관할로 조정',p.base,true)
 }
 if(d.event&&!towns.includes(d.event.n))d.event=null;
 if(d.crisis&&!towns.includes(d.crisis))d.crisis=null;
 D.update(s);D.cleanStaff(s)
};
D.expand=(s,n)=>{
 const p=s.gov91?.post;
 if(!p||!D.power(s,p.base,3)||!p.powers.govern||s.land[n]?.owner!==s.fid||p.towns.includes(n)||p.towns.length>=(p.level===4?6:4)||!p.towns.some(x=>C[x].links.includes(n)))return false;
 p.towns.push(n);D.city(s,n).last=s.turn;D.report(s,3,n+' 추가 관할 승인',n);return true
};
D.governor=(s,n)=>{
 const a=s.land[n],d=s.gov91;
 if(!D.domain(s).includes(n))return a.governor;
 if(d.post.level===2)return s.name;
 return D.name(s,D.worker(s,n,15))||a.governor
};
})();
