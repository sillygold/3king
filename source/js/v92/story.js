(()=>{
const G=SG,N=G.Crown,D=G.Prov,K=G.Kin,T=G.ticks;
N.facts=s=>{
 const c=s.crown92,t=c&&s.nations[N.id],p=N.is(s),k=s.kin8,d=s.gov91,people=p?N.people(s):[],army=d?.forces.filter(f=>!f.trip&&!f.column&&!f.due)||[],friend=p&&Object.keys(c.deals).find(x=>G.exists(s,x)&&!c.deals[x].war),kids=Object.keys(k?.kids||{}),staff=people.find(n=>!D.reserved(s,n)?.trip&&!D.reserved(s,n)?.force&&c?.envoy?.n!==n);
 const ace=people.find(n=>G.people[n]&&G.K.some(x=>G.npcStats(s,n)[x]>=85)),b=p&&s.land[c.capital],family=k?.pairs[k?.id]||kids.length,war=p&&Object.values(c.deals).some(v=>v.war);
 return {people,staff,ace,army,friend,groups:[!c&&s.stats.fame>=25,p,p,staff,friend,army.length,family,p&&(b.order<70||b.wall<60||t.cash<150||b.heart<70),ace],
 arcs:[!c&&K.list(s).length,!c&&G.ruler(s),p,staff,p,p,ace,war,p&&c.posts[0],p&&Object.values(c.deals).some(v=>v.ally),p&&G.exists(s,c.old)&&c.deals[c.old]&&!c.deals[c.old].war,army.some(f=>k?.ties[f.crew[0]]?.swornIn),army.some(f=>f.units.some(u=>G.L.grade(u)>=3)),ace&&people.length>=2,army.length&&p&&c.battles.length,p&&D.domain(s).length<=2,p&&family,p&&c.posts[14],p&&c.prestige>=20,p&&c.prestige>=60]}
};
N.list=s=>{
 if(!K.open(s)||G.age(s)<18||G.required(s)||s.crown92&&!N.is(s)||s.tales92?.next>T(s))return [];
 const a=N.facts(s),u=s.tales92||{},avail=[],seen=u.seen||{};
 for(const [i,e] of N.arcs.entries())if(a.arcs[i]&&(!s.crown92?i<2:i>=2)&&!seen[e.id])avail.push(e);
 for(const [i,e] of N.scenes.entries())if(a.groups[e.group]&&!seen[e.id]&&(!s.crown92?i<15:i>=15)&&
  (i!==0||K.list(s).length)&&(i!==6||K.spouse(s))&&(i!==7||s.kin8?.oaths[s.kin8.id]?.length)&&
  (!['포상','격려'].includes(e.effect)||a.staff)&&(!['연무','사기','숙련','기동'].includes(e.effect)||a.army.length))avail.push(e);
 return avail
};
N.fx=(s,e,a)=>{
 const c=s.crown92,k=K.init(s),p=s.stats;
 const ix=['가신','의형','가족','설득','협상','친선','출자','군량'].indexOf(e);
 if(ix>=0){(s.prep92??={})[ix]=true;k.glory+=1;return}
 if(e==='공적'){p.merit+=8;return}
 if(e==='명성'){p.fame=G.clamp(p.fame+3);return}
 if(e==='자금'){p.gold+=10;return}
 if(e==='구휼'){p.gold-=8;p.fame=G.clamp(p.fame+5);return}
 const b=s.land[c.capital],t=s.nations[N.id],f=a.army[0],up=(key,v)=>b[key]=G.clamp(b[key]+v);
 const map={민심:['heart',6],질서:['order',7],성벽:['wall',6],상업:['shop',5],농업:['farm',6]};
 if(map[e])up(...map[e]);
 else switch(e){
 case '위신':c.prestige+=6;break;
 case '치안':up('order',4);up('heart',2);break;
 case '국고':t.cash+=36;break;
 case '비축':t.grain+=100;break;
 case '곡물':b.rice+=150;break;
 case '조달':b.rice+=80;t.grain+=55;break;
 case '구제':b.rice=Math.max(0,b.rice-20);up('heart',9);break;
 case '인구':b.pop+=210;break;
 case '시장':up('shop',3);b.money+=18;break;
 case '축제':up('heart',4);c.prestige+=2;break;
 case '복구':up('order',3);up('wall',5);break;
 case '훈련':{const r=s.gov91.cities[c.capital];r.drill=G.clamp(r.drill+8);break}
 case '포상':D.credit(s,a.staff,1,12);break;
 case '격려':K.bond(s,a.staff,5,6,4);break;
 case '개간':up('farm',3);b.pop+=115;break;
 case '교역':t.cash+=16;up('shop',2);break;
 case '화해':case '우호':case '친교':{const d=c.deals[a.friend];d.score=Math.min(100,d.score+({화해:12,우호:9,친교:6}[e]));if(e==='친교')d.honored++;break}
 case '기동':case '연무':case '숙련':case '사기':for(const u of f.units){if(e==='숙련')u.xp+=32;if(e==='기동')u.rice+=18;if(e==='연무')u.drill=G.clamp(u.drill+9);if(e==='사기')u.morale=G.clamp(u.morale+11)}break;
 case '계보':K.note(s,'개국 족보 편찬',9);break;
 case '가풍':k.glory+=5;up('heart',3);break;
 default:throw Error('미등록 결과 '+e)
 }
 c.prestige++
};
N.storyTick=s=>{
 const c=s.crown92;
 if(c.tale&&!N.list(s).some(e=>e.id===c.tale)){delete c.urgent;delete c.tale}
 if(c.urgent||c.next>T(s))return;
 const e=N.list(s).find(x=>x.mid);if(e){c.urgent=e.title;c.tale=e.id}
};
N.choose=(s,id,branch,step=0)=>{
 const e=N.list(s).find(x=>x.id===id);if(!e||![0,1].includes(branch))return false;
 const c=s.crown92,a=N.facts(s),u=s.tales92??={seen:{},paths:{}},path=u.paths[id]??=[];
 if(path.length!==step||step>2||e.effect==='구휼'&&!branch&&s.stats.gold<8)return false;
 path.push(branch);let line=e.title+' · ';
 if(e.mid&&path.length<3){
  line+=path.length===1?e.open[branch]:branch?'공개 논의':'소수 협의';
  if(c)c.prestige++;else s.stats.merit++
 }else{
  const [label,fx]=e.mid?e.end[branch]:branch?['기록으로 남긴다',c?'위신':'공적']:[e.action,e.effect];
  N.fx(s,fx,a);line+=label+' · '+fx;u.seen[id]=branch+1;
  if(id==='crown/19')c.goal93=branch?'공존':'통일'
 }
 if(c){N.log(s,line,4);if(c.tale===id){delete c.tale;delete c.urgent}c.next=T(s)+12}else K.note(s,line);
 u.next=T(s)+(e.mid?2:3);return true
};
})();
