(()=>{
const G=SG;
const {pick,clamp,resolve,draw,current,category,factions:F,stat,labels,people,year,month,transfer,active}=SG;
const date=s=>(s.era==='chaos'?`난세 ${year(s)-183}년 ${month(s)}월`:`${year(s)}년 ${month(s)}월`)+' '+['상순','중순','하순'][s.phase||0];
const randomName=(r=Math.random)=>pick([...'강이한장정송주유진왕황방조노양고백신서'],r)+pick('현 도윤 백 서진 연 우 자명 무진 소월 강 윤 하연 단휘 건 자운 이안 영 진운'.split(' '),r);
function adjust(s,k,n){
 s.stats[k]=clamp(s.stats[k]+n,0,['gold','merit'].includes(k)?999999999:k==='hp'&&s.conditions?G.maxHP(s):100);
}
function create(opts={},r=Math.random){
 opts={mode:'history',kind:'full',era:'random',...opts};
 if(opts.kind==='chaos'){opts.mode='fiction';opts.era='chaos'}
 const {start,fid,offset=0}=resolve(opts,r),f=F[fid],origin=opts.origin||pick(Object.keys(SG.origins),r);
 const s={pace:Object.hasOwn(G.paces,opts.pace)?opts.pace:G.defaultPace,name:opts.name?.trim().slice(0,12)||randomName(r),mode:opts.mode,era:opts.era==='chaos'?'chaos':start,start,offset:opts.xiapi?7:offset,turn:0,age:15+Math.floor(r()*8),fid,origin,
  path:opts.path||'army',rank:0,favor:0,vacancy:true,bonds:{},seen:{},choices:[],flags:{},preserved:[],lost:[],recent:[],log:[],moves:[],changes:[],milestones:[],
  earned:0,renown:0,end:null,card:null,treaty:null,stats:{hp:72,str:38,int:38,cmd:32,pol:32,cha:36,loy:55,fame:4,merit:0,gold:22,stress:7}};
 for(const k of Object.keys(labels).slice(0,6))adjust(s,k,Math.floor(r()*13)-6);
 for(const [k,n] of Object.entries(SG.effects(SG.origins[origin][0])))adjust(s,k,n);
 adjust(s,stat(f.boost),6);
 adjust(s,'gold',f.finance-5);
 adjust(s,'loy',f.stability-4);
 defaults(s,r);G.seedStats(s,r);
 const lord=SG.ruler(s);
 if(lord)s.bonds[lord]=origin==='몰락 귀족'?10:2;
 if(opts.mode==='fiction')SG.relation(s,r);
 G.init4(s,r,true);G.init41(s);G.upgrade51(s);G.initRealm(s,r);G.H.init(s);s.card=draw(s,r);
 if(G.Final){const h=G.Final.book(s);h.fromStart=true;h.start={date:date(s),age:s.age,fid:s.fid}}
 s.milestones.push(`${date(s)} · ${f.name}에서 첫발을 내딛었다.`);
 return s;
}
function targets(s,c){
 if(c.action==='work')return SG.jobs.filter(f=>s.fid!==f.id&&(s.card==='fall'||!G.canCareer(s,f.id)));
 const excluded=c.action==='exile'?current(s).choices.find(v=>v.action.startsWith('join:'))?.action.slice(5):null;
 return active(s).filter(f=>s.fid!==f.id&&f.id!==excluded);
}
function defaults(s,r){
 Object.assign(s,{npcs:{},staff:[],favorites:[],flagTime:{},labor:{},stories:{},practice:{},diplomacy:{},regents:{},offers:[],hires:[],since:s.turn,commendation:0,goal:null,also:[],exhaustions:0,battle:null,actor:null,foe:null,pending:null,
 count:Object.fromEntries('moves training visits lessons patients oaths pupils recruits enemies captives duels debates field losses giant started completed interrupted betrayals promotions'.split(' ').map(k=>[k,0]))});
 G.initGrowth(s,r);
 return s;
}
function context(s,title,choice){
 return {title,choice,notes:[],fx:{},exp:{},result:'확정',months:1,before:{...s.stats},fid:s.fid};
}
function cure(s,n){
 for(const k of Object.keys(s.conditions))if((s.conditions[k]-=n)<=0)delete s.conditions[k];
}
function preserve(s,id){
 if(id&&F[id]&&!s.preserved.includes(id)&&!s.lost.includes(id))s.preserved.push(id);
}
function changed(s,c,label){
 s.changes.push(date(s)+' · '+label);c.notes.push('역사 변경 · '+label);
}
function flag(s,k){
 s.flags[k]=true;s.flagTime[k]=s.turn;
}
function rewrite(s,c,e,k,label){
 flag(s,k);preserve(s,e.protect);changed(s,c,label);
 const extra={gaoping:'caoshuang',north:'shu',yiling:'shu',stars:'shu',fleet:'cao',dynasty:'han',pass:'ma',jianSaved:'jian'};
 if(extra[k])preserve(s,extra[k]);
 if(k==='yiling')s.regents.shu='유비';
 if(k==='gaoping'){
  s.lost.push('sima');G.patch(s,'사마의').fid=null;
  if(s.fid==='sima')transfer(s,'wei',c.notes,'정변 이후 귀순');
 }
 const followers={lu:['진궁','고순','장료'],shao:['허유','장합'],jing:['관우'],zan:['조운'],yiling:['유비'],fleet:['조조'],north:['제갈량'],gaoping:['조상']};
 for(const n of followers[k]||[])if(G.alive(s,n)&&!Object.hasOwn(s.npcs[n]||{},'fid'))G.patch(s,n).fid=({jing:'liu',yiling:'shu',north:'shu',fleet:'cao',gaoping:'caoshuang'})[k]||k;
 s.commendation=Math.max(s.commendation,s.rank+1);
}
function recordChoice(s,e,index,c,won,n){
 s.seen[e.id]=s.turn;
 const key=e.id+':'+index;
 if(!s.choices.includes(key))s.choices.push(key);
 s.recent.push(e.semanticGroup||e.tag);if(s.recent.length>20)s.recent.shift();
 if(e.arc){
  if(e.stage){delete s.stories[e.arc];s.count.completed++;c.notes.push('인연 완결 · '+e.tag)}
  else{
   const due=s.turn+4+(s.turn%5);
   s.stories[e.arc]={due,name:n||null,house:n?G.house(s,n):null,fid:s.fid,next:e.arc+'_'+(1+index)};
   s.count.started++;c.notes.push('다음 이야기 · '+(due-s.turn)+'개월 후');
  }
 }
 
 if(won&&e.group==='역사')c.historical=true;
}
G.free51=(s,c)=>{
 const log={date:date(s),choice:c.choice,title:c.title,result:'확정',growth:[],notes:c.notes,exp:{},deltas:[],months:0,ticks:0,rounds:null};
 s.log.unshift(log);if(s.log.length>300)s.log.pop();return log
};
function complete(s,c,r=Math.random){
 const p=s.stats,b=c.before,f=F[s.fid],stamp=date(s),notes=c.notes;
 if(s.tradeStudy&&c.ticks!==0){
  s.tradeStudy=false;G.gain(s,'pol',8,c);G.gain(s,'cha',7,c);c.notes.push('장시 거래 경험');
 }
 if(s.count.field>=12)G.addTrait(s,'백전불굴',notes);
 if(s.count.debates>=18)G.addTrait(s,'세 치 혀',notes);
 if(s.count.pupils>=3)G.addTrait(s,'천하의 스승',notes);
 if(s.changes.length>=4)G.addTrait(s,'타고난 군략가',notes);
 if(!Object.hasOwn(G.train,c.practice||''))s.practice={};
 for(const [k,n] of Object.entries(c.fx)){
  if(G.K.includes(k)){
   if(n>0){
    const x=c.historical&&c.major?100+n*9:c.lesson?105:c.kind==='훈련'?Math.min(45,20+n*3):c.kind==='전투'?Math.min(100,30+n*6):c.skilled?Math.min(45,n*5):Math.min(8,n);
    G.gain(s,k,x*(k===stat(f.boost)?1.12:1),c,c.historical&&c.major?'history':c.lesson?'mentor':'');
   }else if(n<0){p.stress=clamp(p.stress+Math.min(5,-n))}
  }else adjust(s,k,n);
 }
 if(p.gold>b.gold&&s.origin==='장인'&&c.ticks!==0)adjust(s,'gold',2);
 if(p.merit>b.merit&&c.card)adjust(s,'merit',f.major?1:2);
 if(!f.free&&c.fid===s.fid)s.favor=clamp(s.favor+(p.loy<b.loy?-3:p.merit>b.merit?3:p.loy>b.loy?1:0));
 if(c.promoted)s.vacancy=false;
 else if(!s.vacancy&&r()<(.35-f.promotion*.04))s.vacancy=true;
 s.earned+=Math.max(0,p.merit-b.merit);s.renown+=Math.max(0,p.fame-b.fame);
 const old=year(s);
 const ticks=c.ticks??(c.months>1?c.months*3:1);
 s.streak=c.action==='rest'?s.streak+1:0;
 let months=0;
 for(let i=0;i<ticks;i++){
  s.phase=(s.phase+1)%3;
  const rollover=!s.phase;
  if(rollover){s.turn++;months++}
  if(s.war?.ordered)for(const j of [s.quest,s.contract])if(j)j.due++;
  G.tickRealm(s,c);if(s.kin8)G.Kin.tick(s,c);
  if(rollover)G.payroll(s,c);
  if(rollover&&!c.cause&&p.hp>0)G.healthTick(s,c,r);
  if(rollover&&G.age(s)===32&&G.month(s)===1&&s.talent==='대기만성')G.addTrait(s,'늦게 핀 꽃',notes);
  p.hp=clamp(p.hp,c.safe?1:0,G.maxHP(s));
  if(c.safe)c.cause=null;
  if(!c.cause&&!c.safe&&(!s.death54||s.death54==='hero')&&!s.war&&!s.captive){
   if(!i&&((p.hp<=35&&b.hp>35)||(p.stress>=72&&b.stress<72)))notes.push('피로 경고 · 휴식하고 병이나 중상은 치료하세요.');
   if(!p.hp&&!c.card&&!c.rounds&&c.kind!=='전투'&&(!s.rescue55||G.ticks(s)>=s.rescue55)){
    p.hp=7;s.rescue55=G.ticks(s)+9;G.afflict(s,'중상',c);notes.push('과로로 쓰러졌습니다. 응급 처치 후 진료가 필요합니다.')
   }
  }
  if(!p.hp&&!c.cause)c.cause=c.death||((s.conditions.전염병||s.conditions.노환||s.conditions.만성질환)?'sick':'dead_hp');
  if(c.cause)break;
  if(G.expired(s)&&F[s.fid].heir)transfer(s,F[s.fid].heir,notes,'계승');
  if(rollover&&s.staff.length)G.staffTick(s,c,r);
 }
 if(s.mode==='fiction'&&(old!==year(s)||s.card==='treaty'))G.relation(s,r);
 G.risk54(s,c,r);
 if(c.cause)G.finish(s,c.cause);
 G.afterAction?.(s,c,r);G.honors54(s,c);
 const deltas=Object.keys(labels).filter(k=>p[k]!==b[k]).map(key=>({key,n:p[key]-b[key]}));
 const growth=Object.keys(c.exp).map(k=>({k,xp:s.xp[k],need:G.need(p[k],s)}));
 const log={growth,...(c.detail52?{detail52:c.detail52}:{}),date:stamp,title:c.title,choice:c.choice,result:c.result,deltas,notes,exp:c.exp,months,ticks,rounds:c.rounds||null};
 s.log.unshift(log);if(s.log.length>300)s.log.length=300;
 if(c.historical||notes.some(v=>/승진|특별|완결|등용 성공|배신|역사 변경|희귀 특성/.test(v)))s.milestones.push([stamp,c.title,c.choice,c.result,...notes].join(' · '));
 if(!s.end&&(ticks||s.card==='poor'&&s.stats.gold||G.byId[s.card]&&!G.matches(s,G.byId[s.card]))){
  s.showCard=false;
  s.activity=c.kind||({visit:'인연',search:'인연',work:'직업',rest:'일상',explore:'돌발'})[c.action]||(c.practice?'훈련':'');
  s.card=draw(s,r,!c.card);
  s.showCard=G.required(s)||!!G.catalog54[s.card]||(!s.war&&(G.current(s).group==='돌발'||G.current(s).group==='특수')&&r()<.48);
 }
 G.H.after(s,c,ticks);G.L.after(s,c,ticks);G.Kin.after(s,c,ticks);return log;
}
function duration(e,o){
 if(o.months>1)return o.months*3;
 if(o.action==='charity')return 3;
 if(o.action==='clinic')return 2;
 if(['fight','argue','sparring'].includes(o.action)||e.group==='상황'||e.group==='역사')return 1;
 return ['보급','훈련','경제','전투','정치'].includes(e.kind)?3:2;
}
function choiceIssue(s,o){
 if(!o)return '선택지가 없습니다.';
 if((o.cost||(o.action==='approve'?-o.fx.gold:0))>s.stats.gold)return '재산이 부족합니다.';
 if(['fight','sparring'].includes(o.action)&&(s.conditions.중상||s.stats.hp<18))return '중상 또는 건강 18 미만';
 return '';
}
function apply(s,index,target,r=Math.random,token){
 if(s.end||s.battle)return;
 if(s.war)return {error:'군영에서 작전을 계속하세요.'};
 const e=current(s),o=e.choices[index],issue=choiceIssue(s,o);
 if(issue)return {error:issue};
 if(token&&token!==G.token52(s,e)||G.byId[s.card]&&(!G.matches(s,G.byId[s.card])||e.local&&s.actor&&!G.local52(s,s.actor))||e.group==='역사'&&(s.trip||s.captive||!G.exists(s,s.fid)))return {error:'소속이나 현장 상황이 달라졌습니다. 사건을 다시 확인하세요.'};
 if(G.catalog54[e.id])return G.resolve54(s,e,index,r);
 const a=o.action,needs=['offer','work','exile','desert52'].includes(a),n=e.remote||e.group==='역사'&&!people[e.speaker]?null:people[e.speaker]?e.speaker:s.actor;
 if(needs&&!targets(s,o).some(f=>f.id===target))return {error:'유효한 소속을 선택하세요.'};
 if(['fight','argue','sparring'].includes(a))return G.openBattle(s,n,a==='fight'?'battle':a==='argue'?'debate':'duel',{id:e.id,index},r);
 const c=context(s,e.tag,o.label),notes=c.notes,p=s.stats,f=F[s.fid];
 c.card=e.id;c.months=o.months;c.ticks=duration(e,o);c.kind=e.kind;c.skilled=['세력','인연','직업'].includes(e.category)&&!['일상생활','군영생활','경제','질병'].includes(e.kind);
 const rate=G.chance(s,o),v=r()*100,key=!o.test?'x':v<rate*.14?'g':v<rate?'s':v<Math.min(97,rate+17)?'p':'f';
 const win='xsg'.includes(key),great=key==='g';
 c.result=({x:'확정',g:'대성공',s:'성공',p:'부분 성공',f:'실패'})[key];
 const outcome=o.results?.[key]||(great?o.results?.s:null)||(win?o:null);
 const fx=c.fx=outcome?{...outcome.fx}:key==='f'?{...o.loss}:{[o.test]:3,hp:-5,stress:3};
 if(outcome?.months&&outcome.months>1){c.months=outcome.months;c.ticks=3*outcome.months}
 if(outcome?.demote&&s.rank>0){s.rank--;s.since=s.turn;s.staff=s.staff.slice(0,Math.max(0,s.rank-1));notes.push('강등 · '+G.rankName(s))}
 if(outcome?.inj)G.afflict(s,fx.hp<=-20?'중상':'가벼운부상',c);
 if(outcome?.line)notes.push(G.format(s,outcome.line));
 if(great&&!o.results?.g){fx.fame=(fx.fame||0)+4;fx[o.test]=(fx[o.test]||0)+2}
 if(key==='f'){
  if(fx.hp<=-9)G.afflict(s,fx.hp<=-20?'중상':'가벼운부상',c);
  fx.hp=(fx.hp||0)-Math.max(0,f.survival-2);
 }
 if(e.plague&&index===0)G.afflict(s,'전염병',c);
 if(n&&people[n]){
  const prev=s.bonds[n]||0;
  G.bond(s,n,outcome?.bond??(win?(o.fx.loy<0?-4:great?12:6):-2),win?3:-1);
  const d=(s.bonds[n]||0)-prev;
  if(d)notes.push(n+' 친밀도 '+(d>0?'+':'')+d);
 }
 recordChoice(s,e,index,c,win,e.arc&&s.actor?s.actor:n);
 if(e.id==='rescue')G.jailResult(s,c,e,a,win,r);
 if(outcome?.flag)flag(s,outcome.flag);
 if(outcome?.diplomacy&&s.foe)s.diplomacy[s.foe]=(s.diplomacy[s.foe]||0)+outcome.diplomacy;
 if(win&&(a==='if'||outcome?.flag==='jianSaved')){
  c.major=true;rewrite(s,c,e,e.flag||outcome.flag,o.label);
 }
 if(win&&['assassin','zhuge','lubu','turncoat'].includes(a)){flag(s,a);notes.push('특별 기록 · '+G.endings[a][0])}
 if(a==='assassin'&&win){G.patch(s,'동탁').dead=true;if(!s.lost.includes('dong'))s.lost.push('dong')}
 if(a==='spar'&&great)flag(s,'duelist');
 if(a==='lubu'||a==='kin'){
  const x=G.patch(s,n);if(!x.oath&&G.Kin.oathOK(s,n))G.Kin.swear(s,n);else if(!x.oath)c.notes.push('결의 대신 우정을 이어갑니다.')
  if(n==='여포')flag(s,'lubu');
 }
 if(['clinic','charity'].includes(a)){c.ticks=a==='clinic'?2:3;G.cure(s,8);s.medicine++;notes.push('진료 완료')}
 if(a==='heal'){cure(s,4);s.medicine++}
 if(a==='learn')c.lesson=true;
 if(a==='asylum')G.enlist(s,n,c,'family');
 if(a==='trial'){
  if(key==='f')c.cause='dead_loyalty';
  if(key==='p'){fx.loy=18;notes.push('감형 · 근신 처분')}
 }
 if(!win&&o.test&&G.K.includes(o.test)&&!fx[o.test])G.gain(s,o.test,4,c);
 if(c.historical&&!Object.keys(c.fx).some(k=>G.K.includes(k)))G.gain(s,o.test||'cmd',c.major?108:20,c,'history');
 if(fx.hp<0)c.death=a==='defend'?'loyal':o.test==='str'?'dead_might':o.test==='int'?'dead_wit':null;
 if(a==='promote'&&s.card==='promote'&&G.eligible(s)){
  s.rank++;s.since=s.turn;s.count.promotions++;notes.push('승진 · '+G.rankName(s),'해금 · '+G.rankPerk(s));
 }
 c.promoted=['promote','decline'].includes(a);
 if(s.card==='fall'){
  if(a==='defend'&&win&&!s.lost.includes(s.fid)){
   preserve(s,s.fid);changed(s,c,f.name+' 존속');
   if(!f.major)flag(s,'minorSaved');
  }else{
   if(!s.lost.includes(s.fid))s.lost.push(s.fid);
   const id=a==='defend'?'ronin':a==='independent'?(win?'militia':'band'):a.startsWith('join:')?a.slice(5):target;
   transfer(s,id,notes,a==='exile'?'망명':'귀순');
  }
 }else if(a==='scout'){
  const post=G.officerPost(s,s.pending.target,s.pending.type==='counter'?s.pending.n:null);
  if(!post)return {error:'유효하지 않은 초빙입니다.'};
  const next=post.index;
  if(transfer(s,s.pending.target,notes,'초빙')){s.rank=next;notes.push('임명 · '+G.rankName(s))}
 }else if(a==='approve')G.enlist(s,s.pending.n,c,s.pending.method);
 else if(a==='desert52'){if(win){c.stay52=true;transfer(s,target,notes,'탈영 후 귀순')}else notes.push('탈영 실패 · 원대 복귀')}
 else if(needs)transfer(s,target,notes);
 else if(a==='turncoat')transfer(s,'han',notes);
 else if(a==='cao')transfer(s,'cao',notes);
 else if(a==='dismiss')transfer(s,'ronin',notes);
 else if(outcome?.join)transfer(s,outcome.join,notes);
 return complete(s,c,r);
}
Object.assign(G,{date,randomName,create,apply,targets,context,recordChoice,complete,cure,rewrite,defaults,duration,choiceIssue});
})();
