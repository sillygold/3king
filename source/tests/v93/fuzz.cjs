const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
const {G,X,N,almost,finish,multi,db}=require('./setup.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true});
 try{
 const page=await browser.newPage({offline:true}),url='https://offline.invalid/',errors=[],data=[];
 page.on('pageerror',e=>errors.push(e.stack));
 const html=fs.readFileSync(process.env.BUILD||'dist/index.html','utf8');
 await page.route('**/*',r=>r.fulfill({body:html,contentType:'text/html; charset=utf-8'}));
 await page.goto(url);
 const fixtures=[finish(7,true),multi(1),finish(0),almost(3)].map(s=>{const {vault}=db();A(vault.save(1,s));return vault.backup(1)});
 for(let j=0;j<50;j++){
  if(j%5===0){
   await page.evaluate(raw=>localStorage.setItem('samgukji.life.v60.1',raw),fixtures[(j/5)%4]);
   await page.reload();await page.evaluate(()=>{for(const x of ['slots','load:1'])document.querySelector('[data-act="'+x+'"]').click()})
  }
  await page.setViewportSize(j%2?{width:800,height:480}:{width:360,height:640});
  const v=await page.evaluate(i=>{
   let seed=(i+1)*447293;const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),r=[];
   for(let k=0;k<100;k++){
    const d=document.querySelector('dialog[open]')||document;
    const ready=[...d.querySelectorAll('button[data-act]:not(:disabled)')].filter(x=>/^(close|hall|time54|settings|slots|load:1|x93:(in|land|front|life|guide|backup:1|story|works|end|allies|mark|read:.+|plan:.+)|n92:(home|army|cities|history|heir|council|foreign|policy)|h60:go)$/.test(x.dataset.act)&&!x.closest('details:not([open])'));
    if(!ready.length)throw Error('blocked '+d.innerText.slice(0,80));
    const b=ready[Math.floor(next()*ready.length)];r.push(b.dataset.act);b.click();
   }
   return r
  },j);data.push(...v);
  if(errors.length)throw Error(errors[0]);if(j%10===9)console.log(j+1)
 }
 fs.writeFileSync('evidence/fuzz93.json',JSON.stringify(data));A.equal(data.length,5000);console.log('PASS',data.length,new Set(data).size)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
