'use strict';
const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
const prior=require('../hero/engine.cjs')(__dirname+'/../fixtures/v091.html');
const s=prior.create({kind:'direct',era:194,id:'cao'},()=>.32);
Object.assign(s,{age:21,rank:4,budget:80,quest:null,card:'quiet',showCard:false,favor:85});
Object.assign(s.stats,{fame:95,str:94,int:96,cha:96,gold:330,cmd:92,merit:180});
s.realm.order=null;s.unit.size=800;prior.L.sync(s);prior.receive7(s,'철검');prior.receive7(s,'철검');prior.trade(s,'wear','철검');
s.stats.merit=520;s.favor=97;s.wonWars=4;
prior.Kin.init(s);prior.Kin.bond(s,'p0',96,91);prior.Kin.tie(s,'p0').travel=500;A(prior.Kin.join(s,'p0'));A(prior.Prov.appoint(s,3,'허창'));A(prior.Prov.register(s,'허창','p0'));A(prior.Prov.form(s,'허창',3,1024,['p0']));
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
 await click('slots');await click('load:1');await click('hall');await click('n92:home');
 await page.selectOption('#method92','4');await click('n92:switch');await click('n92:will:4:허창');await click('n92:consult:4:4:허창');await click('n92:prep:4:허창');await click('n92:setup:4:허창');
 await page.fill('#country','천월');await click('n92:confirm:4:허창');A(!(await read()).crown92);await click('confirm');
 const a=await read();A.equal(a.crown92.name,'천월');A.equal(a.pack.철검,2);A.equal(a.gov91.forces[0].units[0].size,512);
 await click('n92:staff');await click('n92:post:0:순유');await click('confirm');A.equal((await read()).crown92.posts[0],'순유');
 await click('n92:home');await click('n92:plan');await page.locator('#pp1').check();await click('n92:apply');A.deepEqual((await read()).crown92.policies,[1]);
 await click('n92:foreign');await page.selectOption('#target92','biao');await click('n92:switchDip');await click('n92:dip:biao:12');await click('confirm');
 await click('n92:home');await click('n92:army');const uid=a.gov91.forces[0].id;
 await click('n92:march:'+uid);await click('n92:order:'+uid+'::완');await click('confirm');
 const v=await read();A(v.gov91.forces[0].column);
 await page.reload();await click('slots');await click('load:1');await click('n92:home');const b=await read();A.deepEqual(v.crown92,b.crown92);A.deepEqual(v.gov91,b.gov91);A.equal(b.pack.철검,2);
 A.deepEqual(errors,[]);console.log('PASS 091 slot, confirmation, realm, post, policy, war, expedition, reload')
 }finally{console.log(errors);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
