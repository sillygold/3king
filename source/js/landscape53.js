(()=>{
 const G=SG,esc=G.escape;
 const ground=[
 '<path d="M12 28l-4 -6 7 3 5 -7 -1 10M55 66l-5 -9 7 4 6 -8 -2 12" fill="#739953"/><path d="M31 54h5m19 -30h4" stroke="#ffe6a4" stroke-width="3"/>',
 '<use href="#pine53" x="36" y="-2"/><use href="#pine53" x="2" y="12"/><use href="#pine53" x="31" y="24"/>',
 '<ellipse cx="39" cy="59" rx="37" ry="11" fill="#638454"/><path d="M2 56L21 20 35 35 49 6 77 59Z" fill="#646964"/><path d="M2 56L21 20 14 49 30 42 49 6 44 37 56 45 38 58Z" fill="#b8b49a"/><path d="M36 30L49 6 62 30 51 23 46 30 44 23Z" fill="#fff8d9"/><path d="M43 65l11 -19 13 16Z" fill="#949382" />',
 '<use href="#stream53"/>',
 '<use href="#stream53"/><path d="M14 0H66V80H14" fill="#84512b"/><path d="M17 0H63V80H17" fill="#dfac64"/><path d="M16 10h48M16 23h48M16 36h48M16 49h48M16 62h48M16 75h48" stroke="#885427" stroke-width="3"/><path d="M11 0v80M69 0v80" stroke="#f2d88c" stroke-width="5"/>',
 '<use href="#wall53"/><path d="M12 66V29H68V66H57V48Q40 23 23 48V66" fill="#ad5041"/><path d="M2 26Q12 27 25 10H55Q66 26 78 26L72 32H8Z" fill="#224950" stroke="#f9c665" stroke-width="3"/><path d="M23 67V48Q40 23 57 48V67" fill="#412e26"/>',
 '<use href="#wall53"/>',
 '<path d="M9 53H73V63H9" fill="#774b32"/><path d="M13 51q-6 -23 10 -25l-4 -8h17l-4 8q11 3 12 25M39 51q-3 -17 12 -20l-4 -8h16l-4 8q12 7 10 20" fill="#f8cf80" stroke="#996437" stroke-width="3"/><circle cx="19" cy="61" r="9" fill="#543722"/><circle cx="59" cy="61" r="9" fill="#543722"/><path d="M7 49H74" stroke="#b77440" stroke-width="7"/>',
 '<ellipse cx="40" cy="60" rx="38" ry="11" fill="#68834d"/><path d="M35 29V4l24 5 -24 9" stroke="#613820" stroke-width="3" fill="#ed7541"/><path d="M5 59L33 18 58 24 77 57 36 64Z" fill="#b17140"/><path d="M5 59L33 18 58 61Z" fill="#fff5cb"/><path d="M18 59L32 34 44 60Z" fill="#554336"/>'
 ];
 const defs=`<linearGradient id="meadow53" x2=".33" y2="1"><stop stop-color="#cacc80"/><stop offset=".4" stop-color="#dce695"/><stop offset="1" stop-color="#a9c774"/></linearGradient>
 <g id="wall53"><path d="M0 25H80V70H0Z" fill="#706457"/><path d="M0 22H80V58H0Z" fill="#a49c88"/><path d="M0 39H80M18 22V39M55 22V39M36 39V58M73 39V58" stroke="#71665a" stroke-width="3"/><path d="M0 18h15v10h10V18h15v10h10V18h15v10h15" fill="none" stroke="#e9d2a4" stroke-width="9"/></g>
 <g id="pine53"><ellipse cx="20" cy="47" rx="19" ry="6" fill="#376547" opacity=".55"/><path d="M20 46v-20" stroke="#66442f" stroke-width="6"/><path d="M0 37L12 23 6 25 20 2 35 24 29 24 41 37Q24 46 0 37" fill="#255f49"/><path d="M0 37L12 23 6 25 20 2 27 20 18 17 24 31 15 28" fill="#6ea539"/></g>
 <g id="stream53"><path d="M0 9Q20 3 40 9T80 9V72Q60 66 40 72T0 72" fill="#3a99b0" stroke="#87cfcb" stroke-width="6"/><path d="M0 26Q20 16 40 26T80 26M0 52Q20 42 40 52T80 52" stroke="#bdece0" stroke-width="3" fill="none"/></g>`;
 G.field53=(s,infantry,grid)=>{
  const w=s.war,g=w.grid,D=g.n*80,c=D/2;
  const figures=new Map();
  for(const a of g.units)if(a.size)figures.set(a.side+'-'+G.branch53(a),infantry({...a,guard:false,confused:0,order:''},false));
  const base=`<defs>${defs}${ground.map((x,i)=>`<g id="land53-${i}">${x}</g>`).join('')}${Array.from(figures,([id,v])=>`<g id="troop53-${id}">${v}</g>`).join('')}</defs><rect width="100%" height="100%" fill="url(#meadow53)"/>
  <path d="M${c} 0 Q${c+90} ${c/2} ${c} ${c}T${c} ${D}M0 ${c*.6}Q${c} ${c} ${D} ${c*1.4}" stroke="#f6d791" opacity=".72" stroke-width="23" stroke-linecap="round" fill="none"/>`;
  const tile=(v,k)=>`<rect width="80" height="80" fill="transparent" stroke="#42582c" stroke-opacity="${grid?.65:.085}" stroke-width="${grid?1.6:1}"/><use href="#land53-${v}" transform="rotate(${v?0:90*((k*7+Math.floor(k/g.n))%4)} 40 40)"/>${v===5&&!g.wall?'<path d="M24 67V49Q40 26 56 49V67" fill="#eee1a7"/>':''}`;
  const unit=a=>{
   const skin=a.side?'#ad3727':'#08635d',count=G.low?3:Math.min(6,Math.max(3,Math.ceil(a.size/900)+2)),who=a.player&&!g.detail?'검객':a.leader||'병사';
   const commander=G.sd(who,'',s).replace(/^.*?<svg /,'<svg x="15" y="-5" width="50" height="57" ').replace('</span>','');
   const id='#troop53-'+a.side+'-'+G.branch53(a);
   const minis=[[28,3],[1,21],[53,21],[5,6],[49,6],[30,24]].slice(0,count).map(([x,y])=>`<use href="${id}" transform="translate(${x} ${y}) scale(.365)"/>`).join('');
   const banner=`<path d="M7 34V2" stroke="#643428" stroke-width="2"/><path d="M7 2L30 5 26 12 30 19 7 17" fill="${skin}" stroke="#ffe8a5"/><text x="17" y="15" font-size="13" fill="#fff">${esc(Faction(a))}</text>`;
   const tag=a.confused?'亂':a.guard?'守':a.ram53?'攻':a.morale<35?'!':a.type[0];
   return `<ellipse cx="40" cy="42" rx="38" ry="10" fill="#3b3b22" opacity=".38"/>${minis}${banner}${commander}
   <circle cx="68" cy="14" r="11" fill="${a.confused?'#864e9d':skin}" stroke="${a.morale>=70?'#ffdf82':'#fff9dd'}" stroke-width="2"/><text x="68" y="19" fill="white" font-size="14">${tag}</text>
   <rect x="3" y="45" rx="7" width="74" height="31" fill="${skin}" stroke="${a.player?'#ffe274':'#fff7cf'}" stroke-width="${a.player?3:1}"/>
   <text x="40" y="57" font-size="13" fill="#fff4cd">${a.player?(g.detail?'◆ '+esc(a.call).slice(0,3):'◆ 나'):esc(a.call).slice(0,4)}</text>
   <text x="40" y="73" font-size="17" fill="#fff">${a.size}</text><rect x="6" y="75" width="68" height="4" rx="2" fill="#64433a"/><rect x="6" y="75" width="${68*a.size/a.max}" height="4" rx="2" fill="${a.morale>65?'#98f5a0':a.morale<30?'#ff6644':'#ffdd74'}"/>`;
  };
  function Faction(a){return G.factions[a.fid]?.name[0]||'軍'}
  return {base,tile,unit}
 };
})();
