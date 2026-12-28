const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',headless:true});
 try{
 const page=await browser.newPage({deviceScaleFactor:1}),errors=[],data=[];
 page.on('pageerror',e=>errors.push(e.stack));
 const html=fs.readFileSync(process.env.BUILD||'dist/index.html','utf8'),idx=html.lastIndexOf('render();');
 const {G,X,N,finish,multi,almost,tick,A:a,db}=require('./setup.cjs');
 const m=multi(0);a(X.call(m,1,'jue'));
 const p=finish(7,true),r=finish(0),q=almost(3);a(X.petition(q));a(X.king(q,'중원왕'));
 const cases={in:[p,'x93:in'],front:[m,'x93:front'],march:[m,'x93:plan:3'],allies:[m,'x93:allies'],capture:[r,'x93:allies'],works:[q,'x93:works'],king:[q,'x93:land'],land:[m,'x93:land'],emperor:[p,'x93:land'],life:[p,'x93:life'],end:[p,'x93:end'],post:[p,'n92:home'],heir:[p,'n92:heir'],backup:[p,'x93:backup:1'],story:[p,'x93:read:epic8'],auto:[m,'time54']};
 const inject=`window.stage8=([data,raw])=>{s=data;slot=1;locked=0;vault.save(1,s);if(s.crown92.united)vault.moment(1,'post',s);render();act(raw)};`;
 await page.context().setOffline(true);
 await page.route('**/*',r=>r.fulfill({body:html.slice(0,idx)+inject+html.slice(idx),contentType:'text/html; charset=utf-8'}));
 await page.goto('https://offline.invalid/game');if(errors.length)throw Error(errors[0]);
 const sizes=[[360,560],[360,640],[360,800],[412,915],[600,800],[800,600],[915,412],[1280,720],[1920,1080]];
 const views=Object.keys(cases);
 fs.mkdirSync('screenshots',{recursive:true});
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  for(const id of views){
   await page.evaluate(k=>stage8(k),cases[id]).catch(e=>{console.log(id);throw e});await page.waitForTimeout(width===412?90:10);
   const row=await page.evaluate(()=>{
    const d=document.querySelector('dialog[open]'),body=d?.querySelector('.dialog-body');
    if(!d)throw Error('closed');if([...d.querySelectorAll('.seat92')].some(x=>x.scrollHeight>x.clientHeight+2))throw Error('banner');if([...d.querySelectorAll('.mast8')].some(x=>x.offsetHeight&&x.scrollHeight>x.clientHeight+1))throw Error('clipped banner');
    const small=[...d.querySelectorAll('button,select,input')].filter(x=>x.offsetWidth&&x.offsetHeight&&((x.closest('label')&&x.type==='checkbox'?x.closest('label'):x).offsetHeight<44||(x.closest('label')&&x.type==='checkbox'?x.closest('label'):x).offsetWidth<44)).map(x=>[x.dataset.act||x.id,x.offsetWidth,x.offsetHeight]);
    const title=d.querySelector('h2')?.innerText;
    return {title,small,over:body.scrollWidth-body.clientWidth,cut:d.getBoundingClientRect().bottom>innerHeight+1,invalid:/undefined|NaN|null/.test(d.innerText)}
   });
   if(row.invalid||row.over>2||row.cut||row.small.length)console.log(width,height,id,JSON.stringify(row).slice(0,170));
   if(width===412||width===800&&['front','end','works','allies'].includes(id)||width===360&&height===560&&id==='in')await page.screenshot({path:'screenshots/'+id+'-'+width+'.png'});
   data.push({width,height,id,...row})
  }
 }
 fs.writeFileSync('evidence/layout93.json',JSON.stringify(data));A.deepEqual(errors,[]);A.equal(data.filter(r=>r.small.length||r.invalid||r.cut||r.over>2).length,0);console.log('PASS',data.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
