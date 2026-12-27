// No harness injected into game source. Use a V0.6.1 slot on an offline browser origin.
'use strict';
const {chromium}=require('playwright-core'),fs=require('node:fs'),A=require('node:assert/strict');
const prior=require('../hero/engine.cjs')(__dirname+'/../fixtures/v061.html');
const s=prior.create({kind:'direct',id:'cao',era:194,path:'army'},()=>.31);
Object.assign(s,{rank:4,quest:null,showCard:false,card:'quiet',budget:85});
Object.assign(s.unit,{size:1000,drill:70,food:90,morale:75,xp:185});
Object.assign(s.stats,{str:95,gold:200,merit:55,fame:38});
const pair={},db={setItem:(k,v)=>pair[k]=v,getItem:k=>pair[k]??null};
A(prior.vault(db).save(1,s));A(!s.legion);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',headless:true});
 try{
  const entry='https://game.invalid/index.html';
  const html=fs.readFileSync('dist/index.html','utf8');
  const context=await browser.newContext({viewport:{width:360,height:640},offline:true});
  const errors=[],requests=[];
  await context.route('**/*',route=>{
   const url=route.request().url();
   if(url===entry)return route.fulfill({body:html,contentType:'text/html;charset=utf-8'});
   requests.push(url);return route.abort()
  });
  let page;
  const open=async()=>{
   page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(5500);await page.goto(entry)
  };
  const click=async act=>{await page.waitForTimeout(285);await page.locator('[data-act="'+act+'"]:visible').last().click()};
  const load=async()=>{await click('slots');await click('load:1')};
  const camp=async()=>{await click('tent5');await click('v7:camp');await click('v7:form:1')};
  const state=async()=>page.evaluate(()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state);
  const reload=async()=>{await page.close();await open();await load()};
  await open();await page.evaluate(a=>{for(const [k,v] of Object.entries(a))localStorage.setItem(k,v)},pair);
  await load();await camp();await page.locator('#qty7').fill('420');await click('v7:do:1:split');
  const next=await state();
  A.deepEqual(next.legion.units.map(u=>u.size),[580,420]);A.equal(next.legion.units.reduce((n,u)=>n+u.xp,0),185);
  await page.locator('#name7').fill('비호대');await click('v7:do:1:name');
  await reload();await camp();A.equal(await page.locator('#name7').inputValue(),'비호대');
  await page.setViewportSize({width:800,height:600});A.equal(await page.locator('#name7').inputValue(),'비호대');
  await click('close');await click('gear');await click('v7:shop');await click('v7:craft');await click('v7:make');await click('confirm');
  const made=await state();A.equal(made.stats.gold,135);A.equal(made.pack['전용 병기'],1);
  await reload();await click('gear');await click('v7:shop');await click('v7:craft');
  await click('v7:up:전용 병기:0');const improved=await state();A(improved.stats.gold<135);
  await reload();const result=await state();
  A.equal(result.forge7.levels['전용 병기'],1);A.equal(result.pack['전용 병기'],1);A.equal(result.stats.gold,improved.stats.gold);
  A.deepEqual(result.legion,improved.legion);A.deepEqual(result.xp,{...s.xp});A.equal(result.turn,s.turn);
  A.deepEqual(requests,[]);A.deepEqual(errors,[]);
  console.log('PASS offline V061 → V07, 3 tab restarts, split, rename, viewport, craft, upgrade, no external requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
