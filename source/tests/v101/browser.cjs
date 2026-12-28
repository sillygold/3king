const fs=require('node:fs'),A=require('node:assert/strict'),{chromium}=require('playwright-core');
const V=require('../hero/engine.cjs')('tests/fixtures/v100.html');
const file='SamgukjiSurvival-v1.0.1-WebFinal.html';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',headless:true});
 try{
 const errors=[],rows=[];
 for(const [width,height,old] of [[360,560,'fast'],[412,915,'normal'],[915,412,'real']]){
 const page=await browser.newPage({viewport:{width,height},offline:true});
 page.setDefaultTimeout(4000);page.on('pageerror',e=>errors.push(e.stack));
 await page.route('**/*',r=>r.fulfill({body:fs.readFileSync(file,'utf8'),contentType:'text/html; charset=utf-8'}));
 await page.goto('https://offline.invalid/');
 const click=async k=>{await page.waitForTimeout(165);await page.locator('[data-act="'+k+'"]:visible').last().click()};
 await click('new');
 const menu=page.locator('#pace53');
 A.equal(await menu.inputValue(),'hero');A.equal(await menu.locator('option').count(),3);
 const s=V.create({kind:'direct',era:194,id:'cao'},()=>.32);
 Object.assign(s,{age:20,pace:old,card:'quiet',quest:null,showCard:false});
 s.stats.int=85;s.xp.int=V.need(85,s)/2;
 const raw=new Map(),vault=V.vault({getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v)});A(vault.save(1,s));
 await page.evaluate(raw=>localStorage.setItem('samgukji.life.v60.1',raw),vault.backup(1));
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state);
 const open=async()=>{await page.reload();await click('slots');await click('load:1');if(await page.locator('dialog[open] .time54').count())await page.locator('dialog[open] .dialog-head button').click();await click('settings')};
 await open();A.equal(await menu.inputValue(),old);
 await menu.selectOption('hero');const b=await read();A.equal(b.stats.int,85);A.equal(b.xp.int,285);A.equal(b.pace,'hero');
 await open();A.equal(await menu.inputValue(),'hero');
 const rect=await menu.boundingBox();A(rect.x>=0&&rect.x+rect.width<=width);
 await menu.selectOption(old);const c=await read();A.equal(c.xp.int,s.xp.int);A.equal(c.pace,old);
 rows.push({width,height,old,before:s.xp.int,changed:b.xp.int,restored:c.xp.int,rect});
 await page.close()
 }
 A.deepEqual(errors,[]);console.log('PASS',rows);
 fs.writeFileSync('evidence/browser101.json',JSON.stringify({version:browser.version(),rows,errors},null,1))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
