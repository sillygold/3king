const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',headless:true});
 try{
 const page=await browser.newPage({deviceScaleFactor:1}),errors=[],data=[];
 page.on('pageerror',e=>errors.push(e.stack));
 const html=fs.readFileSync('dist/index.html','utf8'),idx=html.lastIndexOf('render();');
 const inject=`
 window.stage8=(id)=>{
  const K=G.Kin;slot=1;locked=0;
  s=G.create({kind:'direct',id:'cao',era:194},()=>.32);
  Object.assign(s,{name:'양현',age:21,rank:4,favor:89,budget:80,quest:null,card:'quiet',showCard:false});
  Object.assign(s.stats,{fame:76,merit:285,str:94,int:85,cmd:91,gold:235});
  s.unit.size=700;G.L.sync(s);const k=K.init(s);
  for(const [i,n] of ['p0','p14','p28','p48','p1','p5'].entries()){
   K.bond(s,n,94-i*2,91-i);K.tie(s,n).travel=3200;
   if(i<4){if(!K.join(s,n))throw Error('join'+n);K.role(s,n,[4,3,2,10][i],1)}
  }
  K.propose(s,'p5');K.wed(s,'p5',0);
  K.birth(s,1);k.baby=true;const h=K.welcome(s,'양하연');
  s.turn=id==='heir'?216:0;k.kids[h].values=[67,89,78,94,76];
  const D=G.Prov,N=G.Crown;
  s.turn=id==='heir'?216:0;s.favor=97;s.stats.merit=540;s.wonWars=4;s.realm.order=null;
  if(!D.appoint(s,3,'허창')||!D.register(s,'허창','p0')||!D.form(s,'허창',3,3600,['p0']))throw Error('form');
  N.consult(s,4);
  const views={prep:'prep:4:허창',will:'will:4:허창',setup:'setup:4:허창',flag:'setup:4:허창',confirm:'setup:4:허창'};
  if(!views[id]){
   if(!N.found(s,4,'허창',{name:'청연',shape:3,badge:0,color:1,mark:'靑'}))throw Error('found');
   N.dip(s,'biao',12);
   if(id==='heir')N.appoint(s,14,h);
   if(id==='capture'){
    s.land.완.garrison=130;s.land.양양.garrison=500;
    if(!N.command(s,s.gov91.forces[0].id,7,'완',{style:'공격'}))throw Error('march');
    for(let j=0;j<6;j++){s.phase=(s.phase+1)%3;if(!s.phase)s.turn++;G.tickRealm(s,{notes:[]})}
    if(s.land.완.owner!==N.id)throw Error('capture');
   }
  }
  render();
  if(id==='map')return act('map:허창');
  act('n92:'+(views[id]||({march:'march:'+s.gov91?.forces[0]?.id+':완',foreign:'foreign:biao',capture:'history',read:'read:crown/2'})[id]||id));
  if(['confirm','flag'].includes(id)){if(id==='flag')document.getElementById('shape').value=2;act('n92:confirm:4:허창')}
 };
 window.state8=()=>s;
 `;
 await page.context().setOffline(true);
 await page.route('**/*',r=>r.fulfill({body:html.slice(0,idx)+inject+html.slice(idx),contentType:'text/html; charset=utf-8'}));
 await page.goto('https://offline.invalid/game');if(errors.length)throw Error(errors[0]);
 const sizes=[[360,560],[360,640],[360,800],[412,915],[600,800],[800,600],[915,412],[1280,720],[1920,1080]];
 const views='prep will setup flag confirm founded home map staff plan foreign march army capture council heir cities read'.split(' ');
 fs.mkdirSync('screenshots',{recursive:true});
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  for(const id of views){
   await page.evaluate(k=>stage8(k),id).catch(e=>{console.log(id);throw e});await page.waitForTimeout(width===412||width===800||height===560?350:35);
   const row=await page.evaluate(()=>{
    const d=document.querySelector('dialog[open]'),body=d?.querySelector('.dialog-body');
    if(!d)throw Error('closed');if([...d.querySelectorAll('.seat92')].some(x=>x.scrollHeight>x.clientHeight+2))throw Error('banner');if([...d.querySelectorAll('.mast8')].some(x=>x.offsetHeight&&x.scrollHeight>x.clientHeight+1))throw Error('clipped banner');
    const small=[...d.querySelectorAll('button,select,input')].filter(x=>x.offsetWidth&&x.offsetHeight&&((x.closest('label')&&x.type==='checkbox'?x.closest('label'):x).offsetHeight<44||(x.closest('label')&&x.type==='checkbox'?x.closest('label'):x).offsetWidth<44)).map(x=>[x.dataset.act||x.id,x.offsetWidth,x.offsetHeight]);
    const title=d.querySelector('h2')?.innerText;
    return {title,small,over:body.scrollWidth-body.clientWidth,cut:d.getBoundingClientRect().bottom>innerHeight+1,invalid:/undefined|NaN|null/.test(d.innerText)}
   });
   if(row.invalid||row.over>2||row.cut||row.small.length)console.log(width,height,id,JSON.stringify(row).slice(0,170));
   if(width===412||width===800&&['map','staff','march','council'].includes(id)||width===360&&height===560&&id==='home')await page.screenshot({path:'screenshots/'+id+'-'+width+'.png'});
   data.push({width,height,id,...row})
  }
 }
 fs.writeFileSync('evidence/layout92.json',JSON.stringify(data));A.deepEqual(errors,[]);A.equal(data.filter(r=>r.small.length||r.invalid||r.cut||r.over>2).length,0);console.log('PASS',data.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
