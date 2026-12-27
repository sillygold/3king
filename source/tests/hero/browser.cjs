// Real rendered app, with deterministic save fixtures. No layout alterations.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',headless:true});
const page=await browser.newPage(),logs=[],errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
fs.mkdirSync('screenshots',{recursive:true});
const file=path.resolve('dist/index.html');
const html=fs.readFileSync(file,'utf8'),idx=html.lastIndexOf('render();');
const injection=`
window.scenario60=(id)=>{
 const make=(function factory(G){
function make(id='h_lu',side=1,i=0,level=95,advanced=true,rank=4){
 let seed=(i+38+G.byId[id].date)*143387;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const s=G.create({kind:'direct',id:G.fronts[id][side],era:G.byId[id].date},r);
 s.turn=G.byId[id].at-1;s.rank=rank;s.phase=0;s.quest=null;s.card='quiet';
 for(let k of G.K)s.stats[k]=typeof level==='object'?level[k]||55:level;
 if(advanced&&G.H)G.H.init(s).deeds.fill(4);
 Object.assign(s.unit,{size:rank===0?0:rank===1?10:rank===2?100:1000,morale:100,food:100,drill:70,arms:70,type:G.troops[Math.floor(i/4)%7]});
 s.realm.auto.style=['공격','균형','방어','생존'][i%4];
 const go=(a,b)=>{let q=G.command(s,a,b,r);if(q?.error)throw Error(id+' '+a+' '+b+' '+q.error);return q};
 go('startwar',id);go('war','0');go('war','3');
 return {s,w:s.war,r,go}
}
return make})(G);
 const H=G.H;
 s=G.create({kind:'direct',id:'cao',era:194},()=>.32);slot=0;
 s.quest=null;s.card='quiet';s.showCard=false;s.favor=68;s.stats.merit=160;
 for(let k of G.K)s.stats[k]=96;
 s.hero60.deeds.fill(5);s.rank=4;s.unit.size=1000;
 const c=G.context(s,'검사','기록');H.honours(s,c);
 if(id==='news'){H.notify(s,'위명 획득 · 북방의 맹장');H.review(s)}
 if(id==='story'||id==='rival'){
  const n=H.candidates(s,true)[0];H.rival(s,n,1,-1);
  s.hero60.pending=H.eligible(s,H.events[id==='story'?'A11_0':'E87']);
  if(!s.hero60.pending)throw Error('missing scene '+id)
 }
 if(['fight','skills','horizontal','target'].includes(id))s=make('h_lu',1,2,100).s;
 if(id==='auto'){
  const p={task:'int',limit:3};s.run55=G.begin55(s,p);
  while(!s.run55.finished)G.step55(s,s.run55,()=>.51);
 }
 render();locked=0;
 if(id==='news')return;
 if(id==='auto')return batchEnd55();
 const actions={apply:'h60:apply',target:'army',home:'h60:home',martial:'h60:book:0',advisor:'h60:book:1',book:'h60:book:2',titles:'h60:titles',office:'h60:court',meeting:'h60:council',ranks:'ranks54',rival:'h60:scene',story:'h60:scene',skills:'h60:field',training:'study',fight:'army',horizontal:'army'};
 act(actions[id]);
 if(id==='target'){
   const o=H.options(s,true).find(x=>H.manual(x.i));locked=0;act('heroAim:'+o.i+':'+s.war.round);
   locked=0;act('tile:'+s.war.grid.units[o.v].pos)
 }
 if(id==='fight'){
  const o=H.options(s)[0];locked=0;if(H.manual(o.i)){act('heroAim:'+o.i+':'+s.war.round);locked=0;act('tile:'+s.war.grid.units[o.v].pos);locked=0;}act('heroCast:'+o.i+':'+o.v+':'+s.war.round);
  if(!s.war.hero60?.log.length)throw Error('action not committed')
 }
};
`;
await page.context().setOffline(true);
await page.route('**/*',route=>route.request().url()==='https://offline.invalid/game'?
 route.fulfill({contentType:'text/html; charset=utf-8',body:html.slice(0,idx)+injection+html.slice(idx)}):route.abort());
await page.goto('https://offline.invalid/game');
const sizes=[[360,560],[360,640],[360,800],[412,915],[600,800],[800,600],[915,412],[1280,720],[1920,1080]];
for(let [width,height] of sizes){
 await page.setViewportSize({width,height});
 for(let id of ['news','apply','target','home','martial','advisor','book','titles','office','meeting','ranks','rival','story','skills','auto','training','fight','horizontal']){
 await page.evaluate(id=>window.scenario60(id),id);
 await page.waitForTimeout(id==='fight'?200:45);
 if(id==='news'){
   const box=await page.locator('.ribbon60').boundingBox();
   if(!box||box.height<44||box.width<44||box.x<0||box.x+box.width>width+1)throw Error('ribbon '+JSON.stringify(box));
   logs.push({width,height,id,box,tiny:[]});continue
 }
 let result=await page.evaluate(id=>{
 const modal=document.querySelector('dialog[open]');
 if(!modal)throw Error('dialog closed');
 if(id==='target'){
   const x=modal.querySelector('[data-act^="heroCast:"]')?.getBoundingClientRect();
   if(!x||x.height<44||x.bottom>innerHeight+1||x.x<0||x.right>innerWidth+1)throw Error('target '+innerWidth+' '+JSON.stringify(x));
 }
 const b=modal.getBoundingClientRect(),controls=[...modal.querySelectorAll('.hero60 button, .orders5 button[data-act="h60:field"]')];
 return {title:modal.querySelector('h2')?.textContent,clip:b.width>innerWidth+1||b.height>innerHeight+1||modal.scrollWidth>modal.clientWidth+2,missing:/undefined|NaN|null/.test(modal.innerText),tiny:controls.filter(x=>x.offsetHeight<44||x.offsetWidth<44).map(x=>x.innerText.slice(0,10))}
 },id);
 logs.push({width,height,id,...result});
 if(id==='skills'&&width===360&&height===800){
   const before=await page.evaluate(()=>SG.view.war.round);
   const pick=async()=>{
    await page.locator('[data-act^="heroAim:"]').first().click();
    await page.waitForTimeout(260);
    await page.locator('[data-target61="yes"]').first().click();
    await page.waitForTimeout(260);
   };
   await pick();await page.locator('[data-act="cancel5"]').first().click();
   if(await page.evaluate(()=>SG.view.war.round)!==before)throw Error('cancel used a turn');
   await page.evaluate(()=>window.scenario60('skills'));await page.waitForTimeout(250);
   await pick();await page.locator('[data-act^="heroCast:"]').first().click();
   const after=await page.evaluate(()=>SG.view.war.round);
   if(after!==before+1)throw Error('hero button did not consume one turn');
   await page.evaluate(()=>window.scenario60('skills'));
 }
 if(width===360&&height===800||id==='horizontal'&&width===915||id==='skills'&&width===600)await page.screenshot({path:'screenshots/'+id+'-'+width+'x'+height+'.png'});
 }
}
const issues=logs.filter(x=>x.clip||x.missing||x.tiny.length);console.log(JSON.stringify({count:logs.length,errors,issues}));
fs.writeFileSync('screenshots/results.json',JSON.stringify({logs,errors},null,1));
await browser.close();if(issues.length||errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
