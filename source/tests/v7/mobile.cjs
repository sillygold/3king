const fs=require('fs'),A=require('assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',headless:true});
 try{
 const page=await browser.newPage({deviceScaleFactor:1}),errors=[],data=[];
 page.on('pageerror',e=>errors.push(e.stack));
 const html=fs.readFileSync('dist/index.html','utf8'),idx=html.lastIndexOf('render();');
 const make=require('./battles.cjs');
 const inject=`
 window.stage7=(id)=>{
  const A=(ok,msg)=>{if(!ok)throw Error(msg)},make=${make.toString()},L=G.L;slot=1;locked=0;
  const d=make("h_lu",1,2,'F');s=d.s;s.name="양현";s.stats.str=100;s.stats.int=100;s.hero60.deeds.fill(9);
  d.u.name="흑호친위대";s.budget=85;s.stats.gold=225;s.stats.fame=35;s.stats.merit=161;s.showCard=false;
  d.u.traits=[0,2,3];d.u.wars=13;d.u.wins=11;d.u.merit=691;d.u.title='군주의 방패';
  const key=L.gearList[24];G.receive7(s,key);
  if(id==="tournament"){s.city="허창";s.location=G.cities[s.city].region;s.land[s.city].owner=s.fid;s.realm.columns=[];if(!L.startCup(s,0))throw Error('no tournament '+L.qualify(s,0))}
  if(id==="story"){const b=L.chronicle(s);b.pending={arc:true,id:0,uid:++b.serial,fid:s.fid,city:s.city}}
  if(['skill','area','legend','result'].includes(id)){
   const w=d.start();
   if(id==='result'){d.go('tactic','instant');d.go('war','0');d.go('war','0')}
  }
  render();
  const view={types:'v7:types:1',detail:'v7:detail:1',form:'v7:form:1',camp:'v7:camp',gear:'compare:'+key,upgrade:'v7:item:'+key,shop:'v7:shop',craft:'v7:craft',tournament:'v7:cup',story:'v7:story',area:'army',legend:'army',skill:'h60:field',result:'reports',auto:'v7:auto'};
  act(view[id]);
  if(id==='area'||id==='legend'){
   const i=id==='area'?20:14,w=s.war,o=L.options(s,i).find(x=>id==='area'?x.code:true);
   if(!o)throw Error('no target');
   locked=0;act('heroAim:'+i+':'+w.round);locked=0;act('tile:'+L.pos(w.grid,o));
   if(id==='legend'){locked=0;act('heroCast:'+i+':'+o.v+':'+w.round);if(!w.grid.fx7)throw Error('skill failed')}
  }
 };
 window.game7=()=>s;
 `;
 await page.context().setOffline(true);
 await page.route('**/*',r=>r.fulfill({body:html.slice(0,idx)+inject+html.slice(idx),contentType:'text/html; charset=utf-8'}));
 await page.goto('https://offline.invalid/game');
 const sizes=[[360,560],[360,640],[360,800],[412,915],[600,800],[800,600],[915,412],[1280,720],[1920,1080]];
 const views=['camp','detail','form','types','gear','upgrade','craft','shop','tournament','story','auto','skill','area','legend','result'];
 fs.mkdirSync('screenshots',{recursive:true});
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  for(const id of views){
   await page.evaluate(k=>stage7(k),id);await page.waitForTimeout(id==='legend'?240:220);
   const row=await page.evaluate(()=>{
    const d=document.querySelector('dialog[open]'),body=d?.querySelector('.dialog-body');
    if(!d)throw Error('closed');
    const small=[...d.querySelectorAll('button,select')].filter(x=>x.offsetWidth&&x.offsetHeight&&(x.offsetHeight<44||x.offsetWidth<44)).map(x=>[x.dataset.act||x.id,x.offsetWidth,x.offsetHeight]);
    const title=d.querySelector('h2')?.innerText;
    return {title,small,over:body.scrollWidth-body.clientWidth,cut:d.getBoundingClientRect().bottom>innerHeight+1,invalid:/undefined|NaN|null/.test(d.innerText)}
   });
   if(row.invalid||row.over>2||row.cut||row.small.length)console.log(width,height,id,JSON.stringify(row).slice(0,170));
   if([412,800].includes(width)||width===360&&height===560&&['area','form','camp'].includes(id))await page.screenshot({path:'screenshots/'+id+'-'+width+'.png'});
   if(id==='area')A(await page.locator('[data-act^="heroCast:20:1"]').count());
   data.push({id,width,height,...row})
  }
 }
 await page.evaluate(()=>stage7('form'));
 await page.locator('#qty7').fill('420');await page.locator('[data-act="v7:do:1:split"]').click();
 A.deepEqual(await page.evaluate(()=>game7().legion.units.map(x=>x.size)),[580,420]);
 await page.evaluate(()=>stage7('upgrade'));await page.locator('[data-act^="v7:up:"]').click();
 A.equal(await page.evaluate(()=>game7().forge7.levels['천명신궁']),1);
 await page.evaluate(()=>stage7('craft'));await page.locator('[data-act="v7:make"]').click();await page.waitForTimeout(400);await page.locator('[data-act="confirm"]').click();A.equal(await page.evaluate(()=>game7().pack['전용 병기']),1);
 await page.evaluate(()=>stage7('area'));await page.locator('[data-act^="heroCast:20:"]').click();A.equal(await page.evaluate(()=>game7().war.round),1);
 fs.writeFileSync('evidence/layout.json',JSON.stringify(data));A.deepEqual(errors,[]);console.log('OK',data.length);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
