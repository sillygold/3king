(()=>{
const G=SG,{at,path:p,oval:o,weapon,horse,weaponId,ink,gold,iv,slate,sun,gem}=G.paint;
const teal='#37757a',red='#cc5036',leaf='#8abc60',sand='#daa069',dark='#634039';
const rect=(x,y,w,h,c,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const roof=(c=teal)=>p('M-31 1Q-13 -1 -10 -13H10Q14 -1 31 1L19 7H-19Z',c)+p('M-26 2Q0 -1 26 2M-6 -11L-13 2M6 -11L13 2','none','stroke="#ffffff66"')+p('M-13 -14Q0 -9 13 -14M-29 4Q0 8 29 4','none','stroke="'+gold+'" stroke-width="2.3"');
function house(c=teal,gate=false){
 return rect(-21,0,42,22,gate?sand:iv)+rect(-18,2,4,20,red)+rect(14,2,4,20,red)+rect(-8,9,16,13,ink,3)+rect(-13,7,26,3,red)+roof(c)
}
const tree=(c=leaf)=>rect(-2,0,4,20,dark)+o(0,-3,13,c,13,1.3)+o(-9,4,9,c,8,1)+o(7,3,10,c,9)+o(-3,-8,6,'#fff8a965',4);
const banner=c=>p('M0 12V-29M1 -28L28 -21L22 -13L28 -6L1 -9Z',c)+o(10,-17,4,gold);
const walls=rect(-42,6,84,18,'#d7b28b')+[-40,-28,-16,9,21,33].map(x=>rect(x,0,7,7,'#e8c49f')).join('')+house(teal,true);
const mountain=p('M-30 27L-6 -18Q0 -28 6 -18L31 27Z','#74ada0')+p('M0 -20L8 23L28 25L7 -16Z','#53908c','stroke="none"')+p('M-13 -5L-4 -21Q0 -26 4 -21L13 -6L3 -11L-1 -8L-7 -13Z',iv,'stroke="none"');
const boat=p('M-32 4Q0 13 32 2L18 15H-19ZM-6 3V-37','#b05d3b')+p('M-4 1V-33Q14 -24 18 -2Z',iv)+p('M-8 -22L-23 -2H-8Z',sun);
const clouds=p('M-70 6Q-70 -2 -36 0C-45 -18 -22 -26 -15 -18C-15 -50 29 -46 31 -12Q55 -21 56 1Q74 0 77 6Z','#fffbed');
const hill=p('M0 130Q120 76 275 118Q360 141 445 111Q581 63 900 121V295H0Z','#bad477');
function vista(s){
 const city=s?.city||'낙양',c=G.cities[city],h=s?.land[city],flag=G.factions[h?.owner]?.color||red;
 const kind=/운남|건녕|월수|장가|교지/.test(city)?8:({'도성':0,'평야':h?.farm>h?.shop?3:1,'관문':2,'나루':4,'항구':4,'군영':2,'산지':5,'사막':6,'초원':7})[c.terrain],left=G.towns.indexOf(city)%5;
 const tent=p('M-30 17L0 -24L30 17Z',iv)+p('M-8 17L0 -6L8 17Z',dark)+p('M-20 4H20','none','stroke="'+flag+'" stroke-width="4"');
 const site=kind===7?tent:kind===8?house(sand):house(teal,true);
 return `<svg class="vista" viewBox="0 0 900 280" preserveAspectRatio="xMidYMid slice" aria-label="${city} · ${['대도시','도시','요새','농촌','항구','산성','사막','북방','남방'][kind]}" stroke-linejoin="round">
 <defs><linearGradient id="sky51" x2="0" y2="1"><stop stop-color="${kind===6?'#fac794':'#82d7e8'}"/><stop offset=".56" stop-color="#fff4cc"/></linearGradient></defs>
 ${rect(0,0,900,280,'url(#sky51)')}${o(571+left*18,63,35,'#ffe690')+o(571+left*18,63,30,'#fff5bd')}
 <g opacity=".87">${[73,320,520,700,854].map((x,j)=>at(x,32+j%3*11,clouds,.55+j%2*.35)).join('')}</g>
 <g opacity=".62">${Array.from({length:13},(_,j)=>at(j*77,101+(j*7)%13,mountain,kind===5?4:1.7+(j+left)%4*.56)).join('')}</g>
 ${hill}${kind===6?rect(0,123,900,187,'#f6ce88'):''}
 <g stroke="#6d5341" stroke-width="1.25">
 ${Array.from({length:G.low?6:14},(_,j)=>at(j*(G.low?155:70),129+(j*23)%24,j%3?site:tree(),.86+(j%4)*.12)).join('')}
 ${[270,372,540,675].map((x,j)=>at(x,136+12*(j%2),kind===7?tent:house([red,teal,slate,sand][(j+left)%4]),1.42)).join('')}
 ${kind===0||h?.shop>55?at(464,72,house(red),1.35):''}
 ${at(464,96,site,1.75)}${at(464,134,walls,2.3)}${at(469,96,banner(flag),1.6)}
 ${at(340,154,kind===7?tent:house(red),1.68)}${at(619,154,kind===2?walls:tent,1.36)}
 ${p('M445 185C428 228 538 193 380 290H578C613 215 481 203 480 185','#ffe2aa','stroke="none"')}
 ${kind===4?p('M0 203Q559 251 900 177V290H0Z','#69c4cb','stroke="none"')+at(586,236,boat,1.33)+at(321,244,boat,1.8):''}
 ${kind===3?Array.from({length:6},(_,i)=>at(185+i*24,196,p('M0 0L-61 83H-42L16 0Z',gold))).join(''):''}
 ${[0,150,254,380,579,690,733,864].map((x,i)=>at(x,192+(i%3)*15,tree(['#598e5b','#efa859',leaf,'#eb856b'][(i+left)%4]),1.4+i%4*.55)).join('')}
 </g></svg>`
}
function mapHouse(c,count){return at(0,1,house(c,true),count>95000?.49:count>55000?.4:.31)+at(1,-6,banner(c),.46)}
function badge(k){
 const items={case:house(red,true),sword:at(0,8,weapon(1),.62,43)+at(1,8,weapon(1),.62,-43),bag:p('M-10 -14L-6 -7Q-30 19 0 19Q28 19 6 -7L10 -14Z',gold)+o(0,5,8,sun,8,1.6)+rect(-3,2,6,6,iv),tent:rect(-12,-18,24,35,sun,9)+rect(-9,-19,18,5,ink)+rect(-8,14,16,5,gold)+p('M-9 -5H9M-10 5H10M0 -13V13'),bow:at(0,2,weapon(7),.81,-25),heart:house(teal),map:mountain+at(0,7,banner(red),.72),find:o(-4,-4,13,gem,13,3)+p('M5 5L17 17','none','stroke-width="7"')+o(-8,-8,4,iv),social:o(6,-7,8,gold,9,2)+rect(-5,2,25,14,sun,7)+o(-9,-4,9,iv,10,2)+rect(-19,5,22,14,teal,7),faction:at(-10,3,banner(red),1.13)};
 return `<svg class="badge51" viewBox="-25 -25 50 50" stroke="${dark}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${at(0,k==='heart'||k==='case'?-2:0,items[k],['heart','map','case'].includes(k)?.74:1)}</svg>`
}
function itemIcon(n,t){
 const a=G.items[n],i=a?.t??t,craft=a?.custom&&G.view?.forge7?.special,kind=weaponId(craft?.model||n),c=craft?G.L.color[craft.color]:[slate,teal,'#2878bf','#9a56c7','#cb7b12','#a33976'][a?.grade||0],unique=G.heirlooms[n];
 let art=[at(-7,12,weapon(n?kind:1,c),.65,40),p('M-9 -17L-19 -10L-14 0L-11 -3L-13 16H13L11 -3L14 0L19 -10L9 -17L0 -10Z',c)+p('M-9 -15L0 0L9 -15M-10 6H10M-11 10H11','none','stroke="'+gold+'"'),at(-1,0,horse(/白|백|적로/.test(n)?iv:n==='적토마'?red:c),.72),at(0,0,rect(-13,-17,26,34,c)+rect(-8,-14,9,18,iv)+p('M6 12H11M6 6H11M6 -3H11M6 -9H11'),1,14),n==='백우선'?at(0,12,weapon(5),.73,20):p('M-13 -18L0 0L13 -18M0 16L-11 3L0 -7L11 3Z',gem)+o(0,3,5,c)][i]||p('M-7 -17H7L4 -10Q27 16 0 17Q-27 16 -4 -10Z',n==='약재'?leaf:n==='군량'?gold:red);
 if(unique){
  const j=Object.keys(G.heirlooms).indexOf(n),tint=G.colors[j%G.colors.length];
  art+=at(11,12,p(j%2?'M0 0L-6 9L1 6L5 10L6 0Z':'M-7 0H7L0 9Z',tint)+o(0,0,5,tint,5,1.5)+o(0,0,2,iv),.85);
 }
 return `<svg class="stamp41 artitem" viewBox="-23 -23 46 46" style="border-color:${c};background:${c}18" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round">${art}${unique?at(-14,-13,p('M0 -8L3 -2L9 0L3 2L0 8L-2 2L-8 0L-2 -2Z',gold),.75):''}</svg>`
}
Object.assign(G,{badge,vista,mapHouse,itemIcon});
})();
