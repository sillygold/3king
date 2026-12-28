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
  K.establish(s,'홍련 양씨',3);k.home=3;k.glory=86;k.credit=5;
  G.receive7(s,'철검');G.receive7(s,'철검');G.receive7(s,'진법도');K.inventory(s);
  const first=s.armory8.list.find(x=>x.name==='철검');K.gear(s,'temper',first.id,0);
  if(!K.propose(s,'p5'))throw Error('promise');
  if(id!=='wedding'){
   if(!K.wed(s,'p5',0))throw Error('marriage');
   K.birth(s,1);k.baby=true;const child=K.welcome(s,'양하연');
   s.turn+=id==='heirs'?216:108;K.birth(s,1);k.baby=true;K.welcome(s,'양서진')
  }
  if(id!=='heirs')K.dispatch(s,'p14',4);
  K.queue(s,'arc','p0',0);
  render();
  const view={team:'team',home:'home',join:'join:p1',detail:'detail:p0',role:'role:p0',mission:'mission:p0',oath:'pledge:p28',family:'family',wedding:'wedding',education:'child:c1',clan:'clan',estate:'estate',heirs:'heirs',gear:'gear:p0',story:'story',tree:'tree',auto:'auto'};
  act('k8:'+view[id]);
 };
 window.state8=()=>s;
 `;
 await page.context().setOffline(true);
 await page.route('**/*',r=>r.fulfill({body:html.slice(0,idx)+inject+html.slice(idx),contentType:'text/html; charset=utf-8'}));
 await page.goto('https://offline.invalid/game');if(errors.length)throw Error(errors[0]);
 const sizes=[[360,560],[360,640],[360,800],[412,915],[600,800],[800,600],[915,412],[1280,720],[1920,1080]];
 const views='home team detail role mission oath family wedding education clan estate heirs gear story join tree auto'.split(' ');
 fs.mkdirSync('screenshots',{recursive:true});
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  for(const id of views){
   await page.evaluate(k=>stage8(k),id);await page.waitForTimeout(width===412||width===800||height===560?350:35);
   const row=await page.evaluate(()=>{
    const d=document.querySelector('dialog[open]'),body=d?.querySelector('.dialog-body');
    if(!d)throw Error('closed');if([...d.querySelectorAll('.mast8')].some(x=>x.offsetHeight&&x.scrollHeight>x.clientHeight+1))throw Error('clipped banner');
    const small=[...d.querySelectorAll('button,select,input')].filter(x=>x.offsetWidth&&x.offsetHeight&&(x.offsetHeight<44||x.offsetWidth<44)).map(x=>[x.dataset.act||x.id,x.offsetWidth,x.offsetHeight]);
    const title=d.querySelector('h2')?.innerText;
    return {title,small,over:body.scrollWidth-body.clientWidth,cut:d.getBoundingClientRect().bottom>innerHeight+1,invalid:/undefined|NaN|null/.test(d.innerText)}
   });
   if(row.invalid||row.over>2||row.cut||row.small.length)console.log(width,height,id,JSON.stringify(row).slice(0,170));
   if(width===412||width===800&&['role','team','family','mission','detail'].includes(id)||width===360&&height===560&&id==='team')await page.screenshot({path:'screenshots/'+id+'-'+width+'.png'});
   data.push({width,height,id,...row})
  }
 }
 fs.writeFileSync('evidence/layout.json',JSON.stringify(data));A.deepEqual(errors,[]);A.equal(data.filter(r=>r.small.length||r.invalid||r.cut||r.over>2).length,0);console.log('PASS',data.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
