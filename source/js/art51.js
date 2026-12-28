// Cut-paper sprites, drawn in local coordinates. Only numeric parameters enter SVG.
(()=>{
const G=SG;
const parts51=[12,20,15,20,6,20,14,12,20,20,15,8];
function hash(str){let x=3851;for(const ch of str)x=Math.imul(33,x)^ch.charCodeAt(0);return x>>>0}
function look51(n){let v=hash(n);return parts51.map(m=>((v=(Math.imul(1664525,v)+1013904223)>>>0)>>>8)%m)}
const colors='c34133 29795c 244976 744487 e19726 109998 d15678 a8cad8 473e5b 7ca631 3b84b6 924329 e7e0c8 903344'.split(' ').map(c=>'#'+c);
const skin=['#ffddae','#ffce95','#efad78','#cd895c','#ffe0c4','#fdba93'];
const specs={};
// Name, silk, crown, weapon, beard, eyes, face, hair style, mood, garment
for(const row of `
여포 0 plumes 4 0 1 3 12 1 19
관우 1 scarf 3 19 10 4 1 3 14
장비 8 horns 2 14 4 7 8 4 12
조운 7 silver 2 0 7 2 6 1 16
조조 2 jade 1 7 5 1 2 5 10
유비 1 knot 1 3 9 0 3 0 4
제갈량 12 peaks 5 8 13 3 7 5 7
사마의 8 wing 6 11 10 5 2 3 3
주유 0 plume 5 0 8 1 1 1 17
마초 12 lion 2 0 1 6 5 2 6
황충 4 bow 7 18 2 8 4 0 2
곽가 5 band 6 0 6 9 15 1 3
순욱 3 wing 6 2 8 1 13 0 5
가후 13 peaks 6 10 11 10 9 5 6
방통 11 reed 5 12 3 7 17 1 9
육손 10 jade 6 0 12 2 19 5 4
여몽 5 silver 6 5 8 5 4 3 11
장료 2 horns 3 4 1 4 6 1 5
하후돈 2 patch 3 6 14 7 8 2 8
하후연 10 bow 7 1 6 3 6 4 3
허저 11 lion 8 13 0 11 10 4 13
전위 13 horns 4 15 4 10 0 2 17
서황 12 scarf 8 6 12 3 9 3 1
장합 3 plume 2 3 2 1 16 5 0
조인 2 silver 1 10 3 8 6 3 2
감녕 5 band 1 4 4 6 18 4 7
태사자 4 plume 7 2 7 3 1 1 5
황개 0 silver 8 16 14 9 3 2 13
손견 4 lion 1 9 5 7 1 1 0
손책 0 knot 2 0 4 5 17 4 18
손권 5 jade 1 6 0 2 3 5 12
원소 4 wing 1 8 8 10 5 1 14
원술 3 jade 6 1 11 11 7 6 12
동탁 13 jade 1 17 5 11 0 2 18
장각 4 scarf 6 11 8 4 2 3 7
공손찬 7 bow 2 5 7 0 4 1 9
진궁 1 peaks 6 7 2 9 3 7 13
고순 8 silver 2 2 1 5 4 3 6
초선 6 bloom 5 0 9 0 17 0 7
대교 13 bloom 5 0 12 2 4 5 2
소교 5 twins 6 0 0 1 15 4 8
`.trim().split('\n')){
 const [n,c,h,w,b,e,f,t,m,d]=row.split(' ');
 specs[n]=[+c,h,+w,+b,+e,+f,+t,+m,+d]
}
const path=(d,c='none',attr='')=>`<path d="${d}" fill="${c}" ${attr}/>`;
const oval=(x,y,r,c,v=r,stroke=0)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${v}" fill="${c}" stroke-width="${stroke}"/>`;
const at=(x,y,s,t=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${t})">${s}</g>`;
const pair=t=>t+'<g transform="translate(130) scale(-1 1)">'+t+'</g>';
const gold='#ffcb57',iv='#fff5d7',ink='#372634',slate='#647896',sun='#ff6955',gem='#53d9ca',black='#291d2c';
const weapon=(i,c=gold)=>{
 const blades=['','M-5 1L-4 -39L0 -50L4 -39L5 1Z','M0 -58L7 -40L0 -27L-7 -40Z','M-3 -19Q-15 -28 2 -60Q18 -41 5 -27L5 -19Z','M0 -66L4 -48L3 -23H-3L-4 -48ZM3 -33Q18 -36 14 -53Q29 -33 4 -25ZM-3 -33Q-18 -36 -14 -53Q-29 -33 -4 -25Z','','','', 'M-4 -42Q9 -34 13 -44L18 -21L-10 -25Z'];
 if(!i)return '';
 if(i===5)return [-42,-21,0,21,42].map(a=>at(0,2,path('M0 7Q-15 -20 0 -39Q15 -19 0 7',iv)+path('M0 6V-29','none','stroke="#bb905e" stroke-width="1"'),1,a)).join('');
 if(i===6)return path('M-6 13V-29H6V13Z',iv)+path('M-8 -30H8V-24H-8ZM-8 13H8V9H-8Z',c);
 if(i===7)return path('M-4 -40Q22 -5 -4 26L-4 19Q12 -5 -6 -34Z',c)+path('M-5 -36V24M-8 0L16 -20L10 -19');
 return path('M-2 27V-36H2V27Z','#885049')+path(blades[i],'#c5e3ee')+path(i===1?'M0 -39V-6':i===3?'M0 -30L2 -48':'M0 -27V-40','none','stroke="white"')+at(0,i===1?0:-22,path(i===1?'M-10 2L-11 -4L0 -2L11 -4L10 2Z':'M-4 3V-4H4V3Z',c)+oval(0,-1,2.6,sun));
};
function horse(c,armor=false){
 return path('M-18 13Q-30 8 -24 25L-17 22 M-12 14L-14 27H-6L-3 14H9L11 27H18L16 9',ink)+path('M-16 19Q-31 -2 6 -4L8 -16L17 -20L20 -11L28 -6L26 3L18 4Q22 22 -16 19',c)+path('M-5 -5Q-2 -26 9 -21L13 -29L18 -18Q9 -14 7 -4Z',armor?slate:ink)+oval(17,-10,2,black)+path('M-13 0Q-8 17 0 1Z',gold)+path('M22 -8L16 1L6 -4','none','stroke="#ba4134" stroke-width="2.4"');
}
const cache=new Map();
function sd(name,group='',s=G.view,mood=-1){
 const player=name==='검객'&&s,gear=player?s.equip:{},a=player?s.look.slice():look51(name),sp=player?null:specs[name],p=G.people[name];
 const age=player?G.age(s):s&&p?G.npcAge(s,name):name==='황충'||name==='황개'?64:33;
 const juvenile=player&&s.kin8?.born!=null&&age<18;
 const stage=age<20?0:age<40?1:age<60?2:3;
 const missing=!player&&s&&({관우:'청룡언월도',여포:'방천화극',장비:'장팔사모',제갈량:'백우선'})[name];
 const handed=!!(missing&&s.owners[missing]==='나');
 const key=JSON.stringify([name,stage,juvenile&&age<6,juvenile,a,gear,mood,group,G.low,!!player,handed]);
 if(cache.has(key))return cache.get(key);
 let [face,hair,eyes,beard,tone,robe,col,brow,helm,plate,hat,exp]=a;
 const woman=G.Kin?.women?.has(name)||/^(초선|왕이|채염|손상향|축융부인|신헌영|미부인|황월영|손노반|오국태|대교|소교)$|여인|어머니|소녀|아가씨/.test(name);
 let heavy=player?!!gear[1]&&gear[1]!=='마포옷':p?p.str>=72:/병|무사|장수|무장|장군|위사/.test(name);
 let head=player?'knot':woman?'bloom':heavy?'silver':p&&p.int>=70?'wing':/농|노인|어부/.test(name)?'reed':'band',w=player?weaponId(gear[0]):heavy?1+helm%4:0;
 if(sp){
  [col,head,w,beard,eyes,face,hair,exp,robe]=sp;plate=robe;
  heavy=/horns|plumes|silver|lion|bow|plume|patch/.test(head)||/관우|동탁|전위|감녕|손책/.test(name);
  tone=/관우|장비|감녕|동탁|허저|전위/.test(name)?2:woman?4:0;
 }
 if(handed)w=w===5?6:1;
 if(mood>=0)exp=mood;
 if(player&&heavy){plate=hash(gear[1])%20;head='silver';helm=plate}
 if(juvenile){beard=0;head=age<6?"twins":age<12?"band":"knot";w=0}
 if(!player&&(woman||stage===0))beard=0;
 if(!player&&!woman&&stage>1&&!beard)beard=3;
 const c=colors[col],d=colors[(col+4+robe%3)%14],sk=skin[tone],hairC=stage===3?'#e1ded0':stage===2?'#615258':name==='손권'?'#92432a':['#352631','#382d3a','#4a2f2c','#27283b'][hair%4];
 const r=34+face%4*1.4,y=86+Math.floor(face/4)*2+(stage===0?2:0),x=65-r;
 let body=path('M47 77Q38 110 16 124Q49 137 66 130Q93 136 112 120Q91 117 83 77Z',d)+pair(path('M48 122L59 125L61 141Q58 146 44 143Q40 139 48 135Z',ink))+path('M50 79H80L91 129Q65 142 39 129Z',c)+path('M51 81L76 111L80 99L57 78M78 79L48 120L50 106L73 77',iv);
 if(!G.low)body+=pair(at(0,robe%5,path('M45 120L44 126Q54 131 63 131','none','stroke="'+[gold,iv,d,gem][robe%4]+'" stroke-width="3"'))+oval(52,125,1+robe%3,gold));
 body+=pair(path('M48 86Q37 84 29 111L39 117L54 99Z',c)+path('M31 104L43 110L38 117L28 112Z',gold));
 if(heavy)body+=path('M45 91Q65 101 85 91L82 117L65 122L48 117Z',plate%2?slate:ink)+pair(path('M42 85Q29 87 28 100L46 105L52 91Z',c)+path('M28 98L45 102L45 106L27 102Z',gold))+Array.from({length:2+plate%4},(_,i)=>path('M49 '+(98+i*4)+'l16 '+(plate%5)+' 16 -'+(plate%5),'none','stroke="#adc6cd" stroke-width="2"')).join('');
 body+=path('M44 113Q65 118 86 113V120Q65 124 44 120Z',ink)+oval(65,118,6,gold,5,1)+oval(65,118,3,gear[4]?gem:c);
 if(gear[4])body+=path('M78 115L85 126L80 135L74 126Z',gem);
 if(gear[2])body+=at(66,114,horse(/白|백|적로/.test(gear[2])?iv:gear[2]==='적토마'?sun:'#be784b'),1.42);
 if(['동탁','허저','장비','전위'].includes(name))body='<g transform="translate(-9 0) scale(1.14 1)">'+body+'</g>';
 let top=pair(oval(31,67,8,sk,9,2));
 top+=path(`M${x} 56Q${x-1} 24 65 28Q${130-x+4} 24 ${130-x} 62L${130-x} 70Q${129-x} ${y} 65 ${y}Q${x+2} ${y} ${x} 71Z`,sk);
 top+=pair(oval(42,74,7,'#f69178',3)+oval(40,73,2,'#ffdcae',1));
 const h=10+eyes%5,tilt=Math.floor(eyes/5)*7,shut=exp===6||exp===4;
 let eye=shut?path('M42 67Q48 59 54 67','none','stroke-width="3.5"'):oval(49,65,5.3+eyes%3*.6,black,h*.65)+oval(49,68,3.4,'#84504b',2)+oval(47,62,2.3,'white');
 eye+=path(`M41 61Q47 ${53+eyes%4} 55 61Q48 ${57+eyes%4} 41 63Z`,ink,'stroke-width="1"');
 top+=pair(at(49,64,at(-49,-64,eye),1,tilt-7));
 const bAngle=[-6,17,24,7,-8,12,-14,-20][exp];
 top+=pair(at(49,53,path(`M-9 0Q-5 -${brow%4+1} 7 0L7 ${1+Math.floor(brow/4)}Q1 1 -9 0`,hairC),1,bAngle));
 if(stage>1)top+=pair(path('M38 67l4 2M40 71h2','none','stroke="#a87662" stroke-width="1"'));
 if(head==='patch')top+=path('M28 46L62 63Q48 84 38 64L40 57Z',ink);
 if(beard){
 const len=beard===19?34:4+(beard%7)*3+(stage===3?4:0);
 if(beard>3)top+=path(beard===14||beard===17?'M31 68Q41 85 65 79Q86 83 98 69Q106 89 93 91Q94 105 79 101Q65 114 53 102Q34 104 38 93Q25 92 31 68Z':`M${beard%2?35:44} 76Q65 91 ${beard%2?95:86} 76Q87 ${y+len-2} 71 ${y+len-4}L65 ${y+len}Q43 ${y+len-9} ${beard%2?35:44} 76`,hairC);
 top+=pair(path(`M65 74Q60 70 49 ${77+beard%5}Q55 ${82+beard%3} 65 75`,hairC,'stroke-width="1.1"'))
 }
 top+=path(['M61 78Q65 82 69 78','M61 79Q66 81 70 76','M60 80Q65 75 70 80','M62 79h6','M59 77H71Q66 89 59 77Z','M61 78Q66 80 69 78','M60 79Q65 86 70 79Z','M63 79q2 -6 5 0q-3 3 -5 0'][exp],exp===4||exp===6?'#cf4d49':'none','stroke-width="1.8"');
 top+=path(`M28 69Q17 18 65 21Q111 18 102 68L92 58L89 42Q${68+hair%5*4} 45 ${52+hair%4*3} ${50+hair%4}L55 44L39 52L36 64L33 58Z`,hairC);
 if(!G.low){
  if(hair>=15)top+=pair(path('M32 37Q17 52 23 77L32 86L30 73L37 78L32 57Z',hairC));
  if(hair>=10&&hair<15)top+=path('M95 40Q115 26 113 51L120 61Q108 58 104 50L98 45Z',hairC);
  if(hair>=5&&hair<10)top+=path('M38 41Q38 57 49 58Q45 51 53 41L51 48L63 42Z',hairC);
 }
 if(head==='knot'||head==='twins'||head==='bloom'||head==='band'){
 top+=head==='twins'?pair(oval(34,29,13,hairC,12,2)):oval(55+hair%5*4,21,10+hair%4,hairC,11+hair%3,2);
 top+=path(`M33 38Q55 27 97 35L96 40Q56 34 34 43Z`,c)+oval(65,35,4,gold,5,1)
 }else if(head==='reed')top+=path('M13 48L62 12L117 48Q66 37 13 48',gold);
 else if(['jade','peaks','wing'].includes(head)){
 const ht=9+hat%5*2;
 if(head==='wing')top+=pair(path('M42 37L9 27L12 38L45 43',ink));
 top+=path(head==='peaks'?'M39 38L41 12L51 19L65 6L78 19L89 12L91 38Z':`M39 39L${43+hat%3*3} ${ht}Q65 ${ht-6} ${87-hat%3*3} ${ht}L91 39Z`,head==='peaks'?c:ink)+pair(path('M49 34L51 20M55 34L56 19','none','stroke="'+slate+'"'))+path('M35 35Q65 29 95 35V44Q65 38 35 44Z',head==='jade'?gold:c)+oval(65,37,5,gem,6,1.5);
 }else if(head==='scarf')top+=path('M25 54Q19 20 65 20Q108 20 105 55Q65 33 25 54Z',c)+path('M31 44Q50 32 78 39','none','stroke="'+iv+'"');
 else{
 const trim=helm%3===0?iv:gold;
 top+=pair(path(`M27 42L21 72L31 75L36 51Z`,c));
 top+=path(`M24 55Q22 ${12-helm%5} 65 16Q106 ${12-helm%5} 106 55L65 39Z`,c)+pair(path(`M25 46Q42 ${33-helm%4} 65 37V43L24 56Z`,trim)+path('M39 37Q42 25 59 21','none','stroke="white" opacity=".55" stroke-width="3"'));
 if(head==='plumes')top+=pair(path('M64 29Q23 -15 3 55Q6 16 43 12L33 8Q55 6 64 29Z','#ec3135','stroke-width="1.6"'));
 else if(head==='horns'||head==='lion')top+=pair(path('M44 31Q23 34 15 9Q10 39 40 41Z',trim));
 else top+=path('M62 24Q58 2 98 6L85 11L93 14Q72 12 69 25Z',head==='bow'?d:sun);
 top+=path('M45 29L60 34L65 14L70 34L85 29L65 50Z',trim)+oval(65,37,4,head==='lion'?ink:gem,5,1.5)
 }
 if(woman)top+=at(87,34,[0,72,144,216,288].map(i=>at(0,0,oval(0,-7,5,d,6,1),1,i)).join('')+oval(0,0,4,gold));
 if(juvenile&&age<6)body='<g transform="translate(13 16) scale(.8)">'+body+"</g>";
 const sword=at(98,106,weapon(w),.87,w===5?18:14)+pair(oval(33,110,6,sk,6,2));
 let html=`<span class="portrait ${group}"><svg viewBox="0 0 130 152" aria-hidden="true" stroke="${ink}" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round">${oval(65,142,42,'#59342430',6)}${pair(path('M28 49Q26 83 16 93L42 88L44 48Z',hairC))}${body}${top}${sword}</svg></span>`;
 if(cache.size>=144)cache.delete(cache.keys().next().value);cache.set(key,html);return html
}
function weaponId(n){return !n?0:/극/.test(n)?4:/궁|활/.test(n)?7:/언월|대도|보도|환도/.test(n)?3:/창|모/.test(n)?2:/추/.test(n)?8:1}
Object.assign(G,{specs,parts51,look51,sd,colors,paint:{at,path,oval,weapon,horse,weaponId,ink,gold,iv,slate,sun,gem}});
})();
