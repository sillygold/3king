(()=>{
const G=SG,L=G.L,custom=L.signature;
L.work=s=>s.forge7??={levels:{},fav:{},seen:{},owned:{},fame:0,craft:0};
L.checkGear=s=>{
 const f=s.forge7;
 if(!f)return !s.pack[custom];
 const c=f.special;
 return f.fav&&f.seen&&f.owned&&Number.isSafeInteger(f.fame)&&f.fame>=0&&Number.isInteger(f.craft)&&f.craft>=0&&f.craft<=5&&
 Object.entries(f.levels).every(([n,v])=>Object.hasOwn(G.items,n)&&Number.isInteger(v)&&v>=0&&v<=5)&&
 (!c?!s.pack[custom]:s.pack[custom]===1&&L.clean(c.name,14)&&L.clean(c.desc,60)&&L.models.includes(c.model)&&G.K.includes(c.key)&&Object.hasOwn(L.powers,c.power)&&L.color[c.color])
};
L.item=(s,n)=>{
 const raw=G.items[n];if(!raw)return;
 const a=raw.custom?s.forge7?.special:null,l=s.forge7?.levels[n]||0;
 const value=x=>Math.round(x*[100,105,110,116,123,130][l])/100;
 return {...raw,key:a?.key||raw.key,power:a?.power||raw.power,level:l,value:value(raw.value),extra:value(raw.extra||0),
 display:a?((s.forge7.fame>=8?'전설의 ':s.forge7.fame>=4?'천하의 ':s.forge7.fame?'백전의 ':'무명의 ')+a.name):n}
};
L.art=(s,k)=>Object.values(s.equip).some(n=>(n===custom?s.forge7?.special:G.items[n])?.power===k);
L.record=(s,n)=>{if(!G.items[n])return;const f=L.work(s);f.owned[n]=f.seen[n]=true};
L.give=(s,n,c)=>{
 if(!G.items[n]||s.pack[n]||n===custom||!G.receive7(s,n))return false;
 s.sources[n]=G.date(s)+' · '+c.title;s.foundGear++;c.notes.push(G.rarity[G.items[n].grade]+' · '+n);return true
};
L.price=(s,n,level)=>{
 const a=L.item(s,n),smith=Math.min(5,(s.forge7?.craft||0)+(s.location==='관중'||s.location==='익주'?1:0));
 return Math.max(2,Math.ceil((a.grade+2)*((level??a.level)+1)*(s.stats.gold<60?.7:1)*(1-smith*.08)))
};
L.temper=(s,n,prev)=>{
 if(!G.Kin.available(s,n)||!G.H.safe(s)||!s.pack[n]||!Object.hasOwn(G.items,n))return false;
 const a=L.item(s,n),cost=L.price(s,n);
 if(a.level!==prev||prev>=5||s.stats.gold<cost)return false;
 s.stats.gold-=cost;L.work(s).levels[n]=prev+1;s.locks[n]=true;G.Kin.capture(s,n);return true
};
L.craftable=s=>G.H.safe(s)&&!s.pack[custom]&&Math.max(...G.K.map(k=>s.stats[k]))>=85&&s.stats.fame>=15&&s.stats.merit>=30&&s.stats.gold>=65;
L.make=(s,c)=>{
 if(!L.craftable(s)||!L.clean(c.name,14)||!L.clean(c.desc,60)||!G.K.includes(c.key)||!L.models.includes(c.model)||!Object.hasOwn(L.powers,c.power)||!Number.isInteger(c.color)||!L.color[c.color])return false;
 const f=L.work(s);f.special={...c};s.stats.gold-=65;G.receive7(s,custom);s.locks[custom]=true;s.sources[custom]=G.date(s)+' · '+s.city+' 공방';return true
};
L.warLoot=(s,w,c)=>{
 if(!w.new7)return;
 if(w.damage>0)for(const x of G.Kin.inventory(s).list)if(G.Kin.worn(s,x))x.credit++;
 if(s.kin8)G.Kin.battle(s,w,c);
 if(s.equip[0]===custom&&w.damage>0)L.work(s).fame++;
 if(w.win&&w.heroics>=3){
  const options=L.gearList.filter(n=>!s.pack[n]&&G.items[n].grade<=(w.heroics>=10?4:3));
  if(options.length)L.give(s,options[(s.turn+w.round)%options.length],c)
 }
};
})();