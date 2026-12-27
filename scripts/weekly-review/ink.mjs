// Match the Chinese lesson canvas: CSS-pixel width, pressure, DPR, round joins.
export function pointWidth(p){return 2.5+Math.max(0,Math.min(1,Number.isFinite(p)?p:.5))*2}
export function paintInk(canvas,paths,rect=canvas.getBoundingClientRect()){
 const width=rect.width,height=rect.height;
 if(!(width>0&&height>0))return;
 const dpr=window.devicePixelRatio||1,w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 const ctx=canvas.getContext('2d');ctx.setTransform(w/width,0,0,h/height,0,0);
 ctx.clearRect(0,0,width,height);ctx.strokeStyle='#243456';ctx.fillStyle=ctx.strokeStyle;ctx.lineCap='round';ctx.lineJoin='round';
 for(const path of paths){
  if(!path.length)continue;
  if(path.length===1){const [x,y,p]=path[0];ctx.beginPath();ctx.arc(x*width,y*height,pointWidth(p)/2,0,Math.PI*2);ctx.fill();continue}
  for(let i=1;i<path.length;i++){const [x,y,p]=path[i],a=path[i-1];ctx.lineWidth=pointWidth(p);ctx.beginPath();ctx.moveTo(a[0]*width,a[1]*height);ctx.lineTo(x*width,y*height);ctx.stroke()}
 }
}
