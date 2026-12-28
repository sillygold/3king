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
  s.turn=216;k.kids[h].values=[67,89,78,94,76];
  const D=G.Prov,N=s.city;
  s.realm.order=null;s.wonWars=id==='governor'?0:3;
  if(!['governor','viceroy','office'].includes(id)){
   if(!D.appoint(s,id==='home'?2:3,N))throw Error('post');
   if(!D.register(s,N,h)||!D.assign(s,N,h,0))throw Error('child');
   if(!D.register(s,N,'p0')||!D.form(s,N,1,1200,['p0']))throw Error('force');
   if(!D.assign(s,N,'순유',12))throw Error('role');
   const d=s.gov91;s.land[N].order=57;
   if(id==='ledger'){s.turn++;D.month(s,N)}
   if(id==='story'||id==='council'){d.event={arc:0,n:N,token:++d.seq,fid:s.fid}}
   if(!G.validate(s))throw Error('invalid province')
  }
  render();
  const view={governor:'seat:2',viceroy:'seat:3',force:'force:'+N+':'+s.gov91?.forces[0]?.id};
  act('p9:'+(view[id]||id+':'+N));
 };
 window.state8=()=>s;
 `;
 await page.context().setOffline(true);
 await page.route('**/*',r=>r.fulfill({body:html.slice(0,idx)+inject+html.slice(idx),contentType:'text/html; charset=utf-8'}));
 await page.goto('https://offline.invalid/game');if(errors.length)throw Error(errors[0]);
 const sizes=[[360,560],[360,640],[360,800],[412,915],[600,800],[800,600],[915,412],[1280,720],[1920,1080]];
 const views='home governor viceroy office staff invite preview army force region policy ship works council reports ledger story'.split(' ');
 fs.mkdirSync('screenshots',{recursive:true});
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  for(const id of views){
   await page.evaluate(k=>stage8(k),id);await page.waitForTimeout(width===412||width===800||height===560?350:35);
   const row=await page.evaluate(()=>{
    const d=document.querySelector('dialog[open]'),body=d?.querySelector('.dialog-body');
    if(!d)throw Error('closed');if([...d.querySelectorAll('.mast8')].some(x=>x.offsetHeight&&x.scrollHeight>x.clientHeight+1))throw Error('clipped banner');
    const small=[...d.querySelectorAll('button,select,input')].filter(x=>x.offsetWidth&&x.offsetHeight&&((x.closest('label')&&x.type==='checkbox'?x.closest('label'):x).offsetHeight<44||(x.closest('label')&&x.type==='checkbox'?x.closest('label'):x).offsetWidth<44)).map(x=>[x.dataset.act||x.id,x.offsetWidth,x.offsetHeight]);
    const title=d.querySelector('h2')?.innerText;
    return {title,small,over:body.scrollWidth-body.clientWidth,cut:d.getBoundingClientRect().bottom>innerHeight+1,invalid:/undefined|NaN|null/.test(d.innerText)}
   });
   if(row.invalid||row.over>2||row.cut||row.small.length)console.log(width,height,id,JSON.stringify(row).slice(0,170));
   if(width===412||width===800&&['region','staff','ship','council'].includes(id)||width===360&&height===560&&id==='home')await page.screenshot({path:'screenshots/'+id+'-'+width+'.png'});
   data.push({width,height,id,...row})
  }
 }
 fs.writeFileSync('evidence/layout91.json',JSON.stringify(data));A.deepEqual(errors,[]);A.equal(data.filter(r=>r.small.length||r.invalid||r.cut||r.over>2).length,0);console.log('PASS',data.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
