const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
const {G,X,N,D,almost,tick,db}=require('./setup.cjs');
(async()=>{
 const s=almost(7,true),{vault}=db();
 A(X.petition(s));A(X.king(s,'천왕'));A(N.dip(s,'liu',14));
 const rand=D.rand;D.rand=()=>0;while(s.crown92.envoy)tick(s);D.rand=rand;
 A(vault.save(1,s));
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:360,height:640},offline:true}),url='https://offline.invalid/',errors=[];
 page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.stack));
 await page.route('**/*',r=>r.fulfill({body:fs.readFileSync(process.env.BUILD||'dist/index.html','utf8'),contentType:'text/html; charset=utf-8'}));
 await page.goto(url);await page.evaluate(raw=>localStorage.setItem('samgukji.life.v60.1',raw),vault.backup(1));
 const click=async k=>{await page.waitForTimeout(140);await page.locator('[data-act="'+k+'"]:visible').last().click()};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state);
 const open=async()=>{await click('slots');await click('load:1');if(await page.locator('dialog[open] .time54').count())await page.locator('dialog[open] .dialog-head button').click();await click('x93:in');await click('x93:land')};
 await open();await click('x93:unify');await click('confirm');const united=await read();A(united.crown92.united);
 await page.reload();await open();await click('x93:end');A.deepEqual((await read()).crown92.united,united.crown92.united);
 await click('x93:backup:1');A.equal(await page.locator('[data-act^="x93:pull:"]').count(),2);
 await click('close');await click('time54');await click('run54:1');
 await page.waitForTimeout(1400);A.equal(G.ticks(await read()),G.ticks(united)+1);
 await page.reload();await open();await click('x93:end');await click('n92:heir');
 const keys=await page.locator('dialog[open] [data-act]').evaluateAll(a=>a.map(x=>x.dataset.act));
 const swap=keys.find(k=>k.endsWith(':1')&&/heir|give|abdicate|pass|step/.test(k));A(swap,keys.join(' '));await click(swap);await click('confirm');
 const next=await read();A.equal(next.name,'새봄');A(next.crown92.united);A.deepEqual(errors,[]);
 console.log('PASS offline, unify, reload, postgame, succession');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
