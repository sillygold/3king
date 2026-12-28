(()=>{
const G=SG,{factions:F,empire,exists,dice,ticks:T,say,clamp}=G;
const L='liuyu',Z='zan',north='you54',involved=s=>[L,Z].includes(s.fid);
G.histMode54=s=>s.history54||(s.mode==='history'?'classic':'open');
G.historical54=s=>s.mode==='history'&&G.histMode54(s)!=='open';
const named=(s,n,id)=>G.alive(s,n)&&!s.npcs[n]?.prisoner&&!s.realm.npcPrison[n]&&G.house(s,n)===id;
const pair=(a,b)=>[a,b].sort().join('/');
function relate(s,a,b,num){
 s.realm.pacts[pair(a,b)]=num;
 if(s.fid===a||s.fid===b)s.diplomacy[s.fid===a?b:a]=num;
}
const regional=[
 [191,4,'하북의 기근','shao','hanfu','업'],[191,8,'양양의 화살','jian','biao','양양'],
 [192,4,'계교의 두 깃발','shao',Z,'역경'],[193,9,'서주 원정','cao','tao','하비'],
 [194,7,'연주의 주인','lu','cao','진류'],[195,6,'강동의 첫 물결','ce','yao','단양'],
 [196,6,'서주를 지켜라','shuY','liu','소패'],[197,8,'수춘의 황제','cao','shuY','수춘'],
 [198,3,'서량의 불화','teng','sui','금성'],[199,5,'강동의 뱃길','ce','lang','회계'],
 [201,6,'신야의 방패','cao','liu','신야'],[208,8,'형주 남하','cao','biao','양양'],
 [212,11,'부수관의 결별','liu','zhang','재동'],[215,3,'양평관 진격','cao','luZ','한중'],
 [219,2,'정군산의 함성','liu','cao','한중'],[227,12,'기산으로 가는 길','shu','wei','천수']
];
G.seasons54=regional;
G.battleNames54=Object.fromEntries(regional.map(([y,m,title])=>['r'+y+'_'+m,title]));G.battleNames54[north]='유주 내전';
function launch(s,id,a,b,n,from){
 const q=s.realm,src=s.land[from],dst=s.land[n],nat=s.nations[a];
 if(!dst||dst.owner!==b||!src||src.owner!==a||q.columns.some(x=>x.to===n||x.fid===a&&!x.relief)||s.war&&(s.war.site===n||[a,b].includes(s.fid)))return false;
 if(nat.cash<30||nat.grain<70||nat.total<900)return false;
 const levy=id===north?.76:.6,boost=id===north?1.6+(s.fid===L?q.north54.prep*.07:0):1.3;
 const wanted=Math.floor(Math.min(nat.total*levy,Math.max(1200,dst.garrison*boost)));
 const extra=Math.min(G.reserve(s,a),Math.max(0,wanted+250-src.garrison));
 src.garrison+=extra;
 const amt=Math.min(src.garrison-180,wanted,55*nat.grain,nat.cash*90);
 if(amt<Math.max(400,dst.garrison*.45))return false;
 const col=G.send(s,a,from,n,amt,{story:id,eta:T(s)+6});
 if(!col)return false;
 q.history[id]={at:G.time(s),status:'진군',site:n,column:col.uid};
 if(q.order?.column===col.uid)q.order.text=G.battleNames54[id]+' · '+n+' 전선에 집결하라';
 say(s,G.battleNames54[id]+' · '+from+'에서 '+n+' 방면으로 출정');
 return true;
}
G.finishNorth54=(s,text,save)=>{
 const q=s.realm,x=q.north54;if(!x||x.outcome)return;
 x.outcome=text;x.phase=6;x.end=T(s);x.wait=involved(s)?'northEnd':'';
 if(save&&G.exists(s,L)&&G.alive(s,'유우')){if(!s.preserved.includes(L))s.preserved.push(L);s.flags.you54=true}
 if(save){s.changes.push(G.date(s)+' · 유주 '+text)}
 q.history[north]={at:G.time(s),end:G.time(s),site:x.site||'계',status:text};
 say(s,'유주의 결말 · '+text)
};
G.regionResult54=(s,col,won,c)=>{
 const id=col.story,victor=won?col.fid:col.target;
 if(id===north){
  G.finishNorth54(s,F[victor].name+' 승리',victor===L);
  relate(s,L,Z,-3);
  if(c&&s.fid===victor){s.realm.north54.service=true;s.favor=clamp(s.favor+10);c.notes.push('유주 전공 · 주군 신임 상승');G.distinguish54?.(s,c,'유주 승전')}
 }else{
  G.closeStory(s,id,F[victor].name+' 승리');
  if(c&&victor===s.fid){c.notes.push(G.battleNames54[id]+' 전공');s.realm.regionalWin54=id}
 }
};
G.truce54=(s,a,b)=>{
 if(G.Crown?.blocked(s,a,b))return true;
 if(!G.historical54(s)||!G.exists(s,L)||!G.alive(s,'유우'))return false;
 const x=s.realm.north54;
 if([a,b].includes(L)&&G.year(s)<=193&&!x?.outcome){
  const other=a===L?b:a;
  return other===Z||['xian','huan'].includes(other)&&G.stance(s,a,b)>=0;
 }
 return false;
};
G.advanceNorth54=s=>{
 const t=G.time(s),q=s.realm;
 if(t<190*12+1||t>194*12||!G.historical54(s)||s.start>193)return;
 if(!q.north54&&!exists(s,L))return;
 const x=q.north54??={phase:0,envoy:0,prep:0,wait:'',outcome:''};
 if(x.outcome)return;
 if(x.phase===5){
  if(s.war?.story===north||q.columns.some(d=>d.story===north))return;
  G.finishNorth54(s,'제3세력 개입',false);return
 }
 if(!exists(s,L)||!exists(s,Z)||!named(s,'유우',L)||!named(s,'공손찬',Z)||!empire(s,L).length||!empire(s,Z).length){
   G.finishNorth54(s,'전선 해체',false);return
 }
 const third=q.columns.find(a=>!a.relief&&[L,Z].includes(a.target)&&![L,Z].includes(a.fid));
 const phase=t>=193*12+2?4:t>=192*12+6?3:t>=191*12+4?2:1;
 if(x.phase<phase){
  x.phase=phase;
  if(involved(s))x.wait='north'+phase;
  const p=G.stance(s,L,Z);
  if(p<3)relate(s,L,Z,Math.max(-4,Math.min(p,-phase)+Math.min(2,x.envoy)));
  say(s,'유주 · '+['','유목민과 교역을 둘러싼 이견','기병의 월경과 변경 정찰','계와 북평의 군량 징발','유주 군사 회의'][phase]);
 }
 if(t<193*12+4)return;
 if(x.envoy>=2||G.stance(s,L,Z)>=3){
  relate(s,L,Z,3);G.finishNorth54(s,'양군 화해',true);return
 }
 if(third&&t>=193*12+6){G.finishNorth54(s,'제3세력 개입',false);return}
 if(t>=193*12+10){G.finishNorth54(s,'장기 대치',true);return}
 if(third)return;
 const from=empire(s,L).sort((a,b)=>s.land[b].garrison-s.land[a].garrison)[0];
 const n=empire(s,Z).find(k=>G.cities[from].links.includes(k))||G.home(s,Z);
 if(launch(s,north,L,Z,n,from)){x.phase=5;x.site=n;x.wait='';relate(s,L,Z,-4)}
};
G.regionTick54=s=>{
 if(!G.historical54(s))return;
 G.advanceNorth54(s);
 const q=s.realm,t=G.time(s);
 for(const [y,m,title,a,b,city] of regional){
  const at=y*12+m,d=t-at,id='r'+y+'_'+m;
  if(t<s.start*12+1+s.offset||at<s.start*12+1+s.offset||d< -2||d>3||q.history[id]?.end||q.history[id]?.column||q.history[id]?.status==='참전')continue;
  if(!exists(s,a)||!exists(s,b)||![a,b].every(k=>named(s,F[k].ruler,k))||G.stance(s,a,b)>=3||!empire(s,a).length||!empire(s,b).length){
   if(d>=0)q.history[id]={at:t,end:t,status:'조건 불충족'};continue
  }
  if(!q.history[id]){
   q.history[id]={status:'군비 점검',at:t,site:city};relate(s,a,b,-2);
   say(s,title+' · '+F[a].name+'과 '+F[b].name+'의 긴장 고조');
   if([a,b].includes(s.fid)&&!q.order&&!s.war)G.issueOrder(s,true,null,5,s.city,title+'에 앞서 동향을 살펴라');
  }
  if(d<0)continue;
  const dest=s.land[city].owner===b?city:empire(s,b).find(n=>G.cities[n].region===G.cities[city].region);
  if(dest&&launch(s,id,a,b,dest,G.home(s,a)))continue;
  if(d===3)G.closeStory(s,id,'전선 변경')
 }
};
})();
