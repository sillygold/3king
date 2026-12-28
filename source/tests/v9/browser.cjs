'use strict';
const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
const prior=require('../hero/engine.cjs')(__dirname+'/../fixtures/v08.html');
const s=prior.create({kind:'direct',era:194,id:'cao'},()=>.32);
Object.assign(s,{age:21,rank:4,budget:80,quest:null,card:'quiet',showCard:false,favor:85});
Object.assign(s.stats,{fame:95,str:94,int:96,cha:96,gold:330,cmd:92,merit:180});
s.realm.order=null;s.unit.size=800;prior.L.sync(s);prior.receive7(s,'철검');prior.receive7(s,'철검');prior.trade(s,'wear','철검');
const db={};A(prior.vault({getItem:k=>db[k]||null,setItem:(k,v)=>db[k]=v}).save(1,s));
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:360,height:640},offline:true});
 page.on('pageerror',x=>errors.push(x.stack));
 const url='https://offline.invalid/';
 await page.route('**/*',r=>{A.equal(r.request().url(),url);return r.fulfill({body:fs.readFileSync('dist/index.html','utf8'),contentType:'text/html; charset=utf-8'})});
 page.setDefaultTimeout(5500);
 const click=async k=>{await page.waitForTimeout(315);await page.locator('[data-act="'+k+'"]:visible').last().click()};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('samgukji.life.v60.1')).state);
 const load=async()=>{await click('slots');await click('load:1');await click('hall');await click('p9:office')};
 await page.goto(url);await page.evaluate(d=>{for(const [k,v] of Object.entries(d))localStorage.setItem(k,v)},db);
 await load();await click('p9:seat:2');await click('p9:take:허창:2');await click('confirm');
 const initial=await read();A.equal(initial.gov91.post.level,2);
 await click('p9:policy:허창');await page.selectOption('#policy9','4');await page.fill('#limit9','23');await click('p9:config:허창');
 await click('p9:works:허창');await click('p9:build:허창:0:1');await click('confirm');await click('p9:home:허창');
 await click('p9:army:허창');await page.selectOption('#chief9','조인');await page.fill('#count9','603');await click('p9:form:허창');await click('confirm');
 await click('p9:home:허창');await click('p9:staff:허창');await click('p9:preview:허창');await click('p9:apply:허창');
 const a=await read();A.equal(a.gov91.forces.length,1);A.equal(a.gov91.forces[0].units[0].size,302);A.equal(a.gov91.cities['허창'].limit,23);A.equal(a.gov91.cities['허창'].policy,4);
 A.equal(a.land['허창'].garrison+603,initial.land['허창'].garrison);A.equal(a.land['허창'].money+12,initial.land['허창'].money);
 A(Object.keys(a.gov91.staff).length>=3);
 await page.reload();await load();const b=await read();A.deepEqual(a.gov91,b.gov91);A.deepEqual(a.land,b.land);A.equal(b.pack.철검,2);
 A.deepEqual(errors,[]);console.log('PASS V08 slot to governor, policy, build, form, auto assignments and reload')
 }finally{console.log(errors);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
