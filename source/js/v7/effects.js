(()=>{
const G=SG,L=G.L;
L.pos=(g,x)=>x.point??g.units[x.v].pos;
L.options=(s,i)=>{
 const list=G.H.options(s,true).filter(x=>x.i===i),g=s.war?.grid;
 if(!list.length||!s.war.new7||![19,20,24,25,26,30,32].includes(i))return list;
 const out=[...list],ally=i>=30,reach=ally?s.rank>=3&&!g.detail?3:1:4;
 for(const [point,tile] of g.tiles.entries()){
  if([5,6].includes(tile)||g.units.some(u=>u.size&&u.pos===point)||L.distance(g,g.units[0].pos,point)>reach)continue;
  const matches=list.filter(x=>L.distance(g,g.units[x.v].pos,point)<=1);
  if(matches.length)out.push({...matches[0],point,code:1000+point,name:G.terrain[tile]+' 중심 · '+matches[0].name+' 등'})
 }
 return out
};
L.find=(s,i,id)=>L.options(s,i).find(x=>(x.code??x.v)===id);
L.flag=(d,big=false)=>{
 const color=L.color[d.flag]||L.color[0],g=d.grade??L.grade(d);
 const inner='<path d="M5 32V2" stroke="#482e20" stroke-width="2"/><path d="M6 3L32 5 26 14 31 24 6 22Z" stroke="'+(g>=3?'#ffca53':'#fff5d4')+'" stroke-width="2" fill="'+color+'"/><text x="17" y="18" text-anchor="middle" fill="white" font-size="13" font-weight="900">'+(g===5?'★':g+1)+'</text>';
 return big?'<svg width="48" height="48" viewBox="0 0 34 34">'+inner+'</svg>':'<g transform="translate(0 1) scale(.82)">'+inner+'</g>'
};
L.vfx=(s,settings,coord)=>{
 const w=s.war,g=w.grid,f=g.fx7,speed=s.realm.auto.speed||1;
 if(speed>=4||s.legion?.effects==='off')return '';
 if(!f||f.turn!==w.round){const x=g.fx?.find(a=>[1,2,4,5,7].includes(a[2]));if(x)G.sound(settings,x[2]===2?'ride7':x[2]===7?'mind7':'hit');return ''}
 const t=G.H.skills[f.i],legend=t.level>=98,sec=(s.legion?.effects==='lite'?.28:legend?1.46:t.level>=85?.84:.5)/speed;
 const [x,y]=coord(f.to),[a,b]=coord(f.from),color=!f.ok?'#d9dce5':t.k===0?'#ffb631':t.k===1?'#c5a8ff':'#6bffd7';
 G.sound(settings,!f.ok?'fail7':f.i===20?'fire7':f.i===11?'chief7':t.k===1?'mind7':t.k===2?'aid7':f.i===3?'ride7':'ult');
 const fade='<animate attributeName="opacity" values="0;1;1;0" dur="'+sec+'s"/>';
 const fire='<path d="M0 26Q-45 10 -20 -21L-10 -6Q3 -20 0 -41Q48 -2 0 26" stroke="#ffdd3d" fill="#ed431c"/><circle cy="-28" r="16" opacity=".58" fill="#534c5b"><animate attributeName="cy" from="-16" to="-54" dur="'+sec+'s"/></circle>';
 const blade='<path d="M-38 29 Q-17 -21 36 -28 Q-10 -5 -38 29" fill="white" stroke="'+color+'" stroke-width="3"/>';
 const rune='<circle r="26" stroke="'+color+'" stroke-width="5" fill="none" stroke-dasharray="10 3"><animate attributeName="r" values="10;36;25" dur="'+sec+'s"/></circle>';
 const symbol=!f.ok?'×':({17:'乱',18:'↝',19:'伏',21:'−糧',25:'連',26:'囲',30:'↑',31:'盾',33:'援',35:'退'})[f.i]||'✦';
 const burst=f.points.map(k=>{const [px,py]=coord(k);
 return '<g transform="translate('+px+' '+py+')">'+rune+(f.ok&&f.i===20?fire:f.ok&&t.k===0?blade+([1,13,14].includes(f.i)?'<g transform="scale(-1 1)">'+blade+'</g>':''):'<text fill="white" stroke="#362641" paint-order="stroke" stroke-width="4" font-size="28" text-anchor="middle" y="8">'+symbol+'</text>')+'</g>'}).join('');
 const trail='<path fill="none" stroke="'+color+'" stroke-width="4" stroke-dasharray="12 4" d="M'+a+' '+b+'L'+x+' '+y+'"><animate attributeName="stroke-dashoffset" from="42" to="0" dur="'+sec+'s"/></path>';
 const title=t.name+(f.ok?'':' 실패'),tx=Math.max(75,Math.min(g.n*80-75,x)),ty=y<55?y+41:y-34;
 return '<g opacity="0">'+fade+trail+burst+'<g transform="translate('+tx+' '+ty+')"><rect x="-72" y="-16" rx="6" width="144" height="28" fill="#251d23" stroke="'+color+'" stroke-width="2"/><text text-anchor="middle" font-size="17" font-weight="bold" fill="'+color+'" y="4">'+title+'</text></g></g>'
};
})();