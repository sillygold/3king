// 카메라 중심을 SVG의 상대 좌표로 보관한다. 창 크기 변경은 턴이나 선택을 건드리지 않는다.
(()=>{
let release=()=>{};
SG.unmountMap=()=>release();
SG.camera=(el,cam,aspect,max=2)=>{
 release();
 const svg=el.querySelector('svg'),label=document.getElementById('percent52'),points=new Map();
 let ignore=false,start,base,ox,oy,w,h;
 const clamp=(x,max)=>Math.min(max,Math.max(0,x));
 const frame=()=>{
  w=el.clientWidth;h=el.clientHeight;if(!w||!h)return;
  base=Math.min(w,h*aspect);
  apply(cam.z,cam.x,cam.y);
 };
 function apply(z,x,y){
  cam.z=Math.min(max,Math.max(1,z));
  const a=Math.floor(base*cam.z),b=Math.floor(a/aspect);
  Object.assign(svg.style,{width:a+'px',height:b+'px',marginLeft:Math.max(0,(w-a)/2)+'px',marginTop:Math.max(0,(h-b)/2)+'px'});
  el.scrollLeft=clamp(x*a-w/2,Math.max(0,a-w));el.scrollTop=clamp(y*b-h/2,Math.max(0,b-h));
  ox=(a<=w?(w-a)/2:-el.scrollLeft);oy=(b<=h?(h-b)/2:-el.scrollTop);
  // Preserve the desired focus through temporary dialog sizes and integer pixel rounding.
  cam.x=clamp(x,1);cam.y=clamp(y,1);
  if(label)label.textContent=Math.round(cam.z*100)+'%';
  el.classList.toggle('magnified',cam.z>=2.3);
 }
 function read(){
  const [p,q=p]=points.values(),r=el.getBoundingClientRect();
  const x=(p.clientX+q.clientX)/2-r.left,y=(p.clientY+q.clientY)/2-r.top;
  return {x,y,d:Math.max(1,Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)),z:cam.z,ax:(x-ox)/(base*cam.z),ay:(y-oy)*aspect/(base*cam.z)};
 }
 el.onpointerdown=e=>{
  if(e.button!==0)return;
  if(!points.size)ignore=false;else ignore=true;
  points.set(e.pointerId,e);start=read();
 };
 el.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  points.set(e.pointerId,e);const p=read();
  if(!ignore&&Math.hypot(p.x-start.x,p.y-start.y)<6)return;
  ignore=true;if(el.hasPointerCapture&&!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);
  const z=Math.max(1,Math.min(max,start.z*p.d/start.d));
  apply(z,start.ax+(w/2-p.x)/(base*z),start.ay+(h/2-p.y)*aspect/(base*z));
 };
 const stop=e=>{if(points.delete(e.pointerId)&&points.size)start=read()};
 el.addEventListener('click',e=>{if(ignore&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}},true);
 window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);
 const resize=window.ResizeObserver&&new ResizeObserver(frame);
 if(resize)resize.observe(el);else window.addEventListener('resize',frame);
 release=()=>{resize?.disconnect();window.removeEventListener('resize',frame);window.removeEventListener('pointerup',stop);window.removeEventListener('pointercancel',stop);release=()=>{}};
 frame();
 return (z,x=cam.x,y=cam.y)=>apply(z,x,y);
};
})();
