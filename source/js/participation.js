// 사건마다 현장과 대체 역사의 수혜 진영을 따로 정한다. 전령은 현장 인물이 아니다.
(()=>{
const G=SG, spec={
 h_league:'낙양 shao cao shuY jian zan liu hanfu dai guang bao qiao mo kong',
 h_dian:'완 cao',h_gaoping:'낙양 caoshuang wei',h_wu:'건업 wu',h_zan:'역경 zan',
 c3_h190_luoyang:'낙양 dong niu han',h_yellow:'광종 yellow',h_gate:'낙양 dong',
 h_north:'천수 shu',d_wangyun:'장안 dong',h_border:'업 hanfu',h_city:'성도 zhang',
 h_yiling:'강릉 shu',c3_h257_shouchun:'수춘 wu',h_tribes:'건녕 meng yong gao zhou',
 c3_h234_wuzhang2:'진창 wei',h_eunuch:'낙양 he han shao',h_land:'하비 tao liu',
 h_court:'허창 han yang white',h_pass:'관중서영 ma sui',h_temple:'한중 luZ',
 h_stars:'진창 shu',h_fort:'양평 yuanG',c3_h219_fan:'양양 liu',
 h_throne:'낙양 han',h_xu:'하비 tao liu kong',h_shao:'관도 shao liu',h_bridge:'강릉 liu',
 h_dynasty:'허창 han',h_shu:'성도 shu',c3_h184_guangzong2:'광종 han he liu',
 c3_h219_baiyi:'강릉 quan',h_lu:'하비 lu',h_cottage:'양양 liu',h_fleet:'시상 cao',
 h_jing:'강릉 liu',c3_h191_sunjian:'양양 jian',c3_h195_emperor:'하동 han white yang'
};
const cases=Object.fromEntries(Object.entries(spec).map(([id,line])=>[id,line.split(' ')]));
G.site52=id=>cases[id]?.[0];
G.depart52=(s,arg)=>{
 const e=G.byId[s.card],site=G.site52(s.card);
 return !!(site&&s.mode==='history'&&site!==s.city&&!s.trip&&!s.war&&!s.captive&&arg?.split('|')[0]===site&&G.matches(s,e));
};
const local=(s,n)=>!G.people[n]||G.alive(s,n)&&G.place(s,n)===s.city&&!G.busy(s,n)&&!s.npcs[n]?.prisoner&&!s.realm?.npcPrison[n];
const opt=(label,fx,test=null,action='')=>({label,fx,test,action,dc:test?43:0,loss:test?{hp:-4,stress:3,[test]:2}:{},months:1});
const scout=label=>opt(label,{int:4,merit:9,hp:-2},'int');
const guard=label=>opt(label,{hp:-2,loy:4,merit:5,cmd:2});
const help=label=>opt(label,{cha:3,fame:2,hp:-2});
const join=opt('탈영을 시도해 다른 세력으로 간다',{loy:-5,stress:9},'int','desert52');
const roles=['상관의 방어 명령을 따른다','분대를 이끌고 성문을 지킨다','백인대를 나눠 길목을 지킨다','독립 부대로 적의 측면을 살핀다','전선의 방어선을 재편한다','방어 작전을 건의하고 전선을 지휘한다'];
const civil=['군량 장부를 정리한다','수송대에 보급표를 전달한다','정찰 보고를 분석한다','보급로를 다시 설계한다','적의 허를 찌를 계책을 올린다','상관에게 장기 방어책을 건의한다'];
function history(s,e){
 const [site,...side]=cases[e.id],party=e.parties.includes(s.fid),home=side.includes(s.fid);
 const onSite=s.city===site&&!s.trip&&!s.war&&!s.captive,rank=Math.min(5,s.rank);
 const foe=G.fronts[e.id]?.slice(0,2).find(x=>x!==s.fid&&side.includes(x)!==home)||
  e.parties.find(x=>side.includes(x)!==home&&G.exists(s,x));
 const treaty=foe&&G.ally(s,foe);
 const ready=onSite&&party&&!treaty,scholar=G.career(s)!=='army',proposal=scholar&&rank>=4||rank>=5;
 const common=guard((scholar?civil:roles)[rank]),supply=opt('군량 수송대를 호위한다',{pol:3,cmd:1,merit:6,hp:-3});
 let choices=[common,scout('주변 길목의 동향을 정찰한다'),supply,help('피란민을 안전한 곳으로 안내한다')];
 const league=e.id==='h_league';
 if(treaty){
  choices=[guard('상관에게 동맹 관계를 보고한다'),help('전란을 피해 온 가족을 돕는다'),supply];
 }else if(league&&s.fid==='dong'){
  choices=[common,scout('연합군의 동향을 정찰한다'),supply,join];
 }else if(league&&home){
  choices=[scholar?common:guard(ready?'선봉 부대에 합류한다':'현지 출정 부대의 집결을 돕는다'),opt('군량 수송을 지원한다',supply.fx),scout(ready?'적군의 방어 상황을 정찰한다':'전령에게서 적의 방어 정보를 모은다'),guard('상관의 출정 명령을 따른다')];
  if(proposal&&ready)choices[3]=opt('연합군의 보급 통합안을 건의한다',e.choices[0].fx,'pol','if');
 }else if(ready){
  const audience=local(s,e.speaker)&&e.requiredCharacters?.every(n=>local(s,n))!==false;
  if(home&&e.flag){
   const first=e.choices[0],personal=/전위|하진|동탁|조상|마초|관우|유비|여포/.test(first.label);
   if(proposal&&(!personal||audience)&&!['h_court','h_dynasty','h_city','h_border','h_land','h_tribes','h_xu'].includes(e.id))choices[0]={...first,label:'상관에게 작전 건의 · '+first.label};
   else if(proposal&&['h_court','h_dynasty','h_city','h_border','h_land','h_tribes','h_xu'].includes(e.id))choices[0]={...first,label:'주군에게 건의 · '+first.label};
   else if(['yellow','lu','shao','fleet','zan','yiling','shu','north'].includes(e.flag)){
    const mission={yellow:'포위망의 빈틈을 찾아 보고한다',lu:'주군의 탈출로를 지킨다',shao:'오소의 불씨를 찾아 경보를 울린다',fleet:'선박의 쇠사슬을 풀라는 명을 따른다',zan:'백마대의 돌파를 돕는다',yiling:'매복한 화공대를 찾아 알린다',shu:'검각으로 가는 구원 요청서를 나른다',north:'가정의 식수 길을 지킨다'};
    choices[0]={...first,label:mission[e.flag]};
   }else if(e.id==='d_wangyun')choices[0]={...first,label:'호위대에 자객의 접근을 알린다'};
   else if(e.flag==='gaoping')choices[0]={...first,label:'조상 진영에 급보를 전한다'};
   if(e.id==='h_fleet'||e.id==='h_yellow'||e.id==='h_lu')choices[3]=e.choices[2];
  }
  if(e.id==='d_wangyun'&&audience&&s.fid==='han')choices[1]=e.choices[1];
  if(e.id.startsWith('c3_')&&home&&(audience||e.id==='c3_h190_luoyang')){
   choices=e.choices.slice();
   if(!proposal&&e.id==='c3_h191_sunjian')choices[2]=guard('본대의 후미를 지킨다');
   if(!proposal&&['c3_h234_wuzhang2','c3_h195_emperor','c3_h219_baiyi'].includes(e.id))choices[1]=common;
  }
 }
 const speaker=ready&&local(s,e.speaker)&&(!G.people[e.speaker]||G.ally(s,G.house(s,e.speaker)))?e.speaker:'군영 전령';
 const how=!party?'천하 소식':treaty?'동맹 소식':ready?'현장':'후방 보고';
 return {...e,site,how,speaker,choices:party?choices:[],text:`${site} · ${how}　${e.text}${ready||!party?'':' '+s.city+'에서 할 일을 고르자.'}`};
}
G.card52=(s,e)=>{
 if(cases[e.id])return history(s,e);
 const remote=!local(s,e.speaker)||s.actor&&!local(s,s.actor);
 const authority=s.rank>=5||s.rank>=4&&G.career(s)==='strategist';
 const choices=e.choices.map(c=>{
  if(remote&&['fight','argue','sparring','kin','lubu','learn','asylum'].includes(c.action))return help('전령을 통해 안부를 전한다');
  if(/동맹을 (청|맺|잇|체결)|외교를 편|외교 통로|선전포고/.test(c.label))return authority?{...c,label:'주군에게 건의 · '+c.label}:guard('상관에게 외교 문서를 전달한다');
  if(!authority&&/전군[을으]|전체를 지휘|출병을 명|군령을 내린|서주군을 훈련/.test(c.label))return guard('상관에게 상황을 보고한다');
  return c;
 });
 return {...e,choices,...(remote?{speaker:'파발꾼',text:'전해 온 소식 · '+e.text,remote:true}:{})};
};
G.token52=(s,e)=>JSON.stringify([s.card,e.how,e.site,s.fid,s.rank,s.city,s.path,s.actor,G.ticks(s),e.speaker,e.choices.map(c=>c.label)]);
G.local52=local;
})();
