'use strict';
const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
const prior=require('../hero/engine.cjs')(__dirname+'/../fixtures/v07.html');
const s=prior.create({kind:'direct',era:194,id:'cao'},()=>.32);
Object.assign(s,{age:21,rank:4,budget:80,quest:null,card:'quiet',showCard:false,favor:85});
Object.assign(s.stats,{fame:95,str:94,int:96,cha:96,gold:330,cmd:92,merit:90});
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
 const load=async()=>{await click('slots');await click('load:1');await click('social');await click('k8:home')};
 await page.goto(url);await page.evaluate(d=>{for(const [k,v] of Object.entries(d))localStorage.setItem(k,v)},db);
 await load();await click('k8:detail:p0');await click('k8:join:p0');await click('k8:take:p0');
 let a=await read();A(a.kin8.ties.p0.swornIn);const ids=a.armory8.list.filter(x=>x.name==='철검');A.equal(ids.length,2);
 await click('k8:detail:p0');await click('k8:gear:p0');await click('k8:item:'+ids[1].id+':give:p0:0');
 await page.reload();await load();a=await read();A.equal(a.armory8.list.find(x=>x.id===ids[1].id).owner,'p0');
 await click('k8:team');await click('k8:detail:p0');await click('k8:role:p0');
 await page.selectOption('#role8','4');await click('k8:set:p0');
 await click('k8:mission:p0');await click('k8:send:p0:0');a=await read();A.equal(a.kin8.ties.p0.job.i,0);A.equal(a.budget,78);
 await page.reload();await load();await click('k8:clan');await page.fill('#clan8','새봄');await click('k8:establish');
 await click('k8:estate');await click('k8:expand:0');await click('confirm');await page.reload();await load();
 a=await read();A.equal(a.kin8.clan.name,'새봄');A.equal(a.kin8.home,1);A.equal(a.kin8.ties.p0.role,4);A.equal(a.stats.gold,312);A.equal(a.pack.철검,2);A.equal(a.equip[0],'철검');
 A.deepEqual(errors,[]);console.log('PASS original V07 test save → V08, recruit, equipment, role, delegation, clan, home, three reloads, offline')
}finally{console.log(errors);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
