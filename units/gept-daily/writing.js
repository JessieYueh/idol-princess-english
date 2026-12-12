const KEY='homework.gept.handwriting.v1';
const SCALE=1000, MAX_PATHS=200, MAX_POINTS=4096, MAX_BOARD_POINTS=36000;
// Ink and erasers share this logical plane, independent of canvas size or orientation.
const LOGICAL_WIDTH=400, LOGICAL_HEIGHT=140;
// Match the 3.5 CSS px default stroke in Chinese handwriting practice.
const INK_WIDTH=3.5;
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,click)=>{const b=make('button',text);b.type='button';b.onclick=click;return b;};
const savedInTab=new Map();
function read(key) {
 if(savedInTab.has(key))return savedInTab.get(key);
 try {
   const raw=JSON.parse(localStorage.getItem(key)||'[]');
   if(Array.isArray(raw))return raw.slice(0,MAX_PATHS).filter(row=>Array.isArray(row)&&
    (row[0]===0||row[0]===1)&&row.length>=3&&row.length<=MAX_POINTS*2+1&&row.length%2===1&&
    row.slice(1).every(point=>Number.isInteger(point)&&point>=0&&point<=SCALE));
 }catch{}
 return [];
}
function save(key,paths) {
 savedInTab.set(key,paths);
 try {
   if(paths.length)localStorage.setItem(key,JSON.stringify(paths));else localStorage.removeItem(key);
   return true;
 } catch {return false;}
}
export function appendWritingPoint(line,pair,pointLimit=MAX_POINTS) {
 const len=line.length;
 if(Math.hypot(pair[0]-line[len-2],pair[1]-line[len-1])<2)return true;
 if((len-1)/2>=pointLimit)return false;
 // Once erased, a corner must stay on the replayed path. Thinning an existing
 // eraser path removes coverage and can resurrect previously erased ink.
 line.push(...pair);
 return true;
}
function paint(ctx,paths,w,h,pixelWidth,pixelHeight) {
 ctx.setTransform(1,0,0,1,0,0);
 ctx.clearRect(0,0,pixelWidth,pixelHeight);
 ctx.lineCap=ctx.lineJoin='round';
 for(const path of paths){
   const erases=path[0]===1;
   ctx.globalCompositeOperation=erases?'destination-out':'source-over';
   ctx.strokeStyle=ctx.fillStyle='#113b61';
   // Keep the eraser geometry unchanged so older erased marks stay erased.
   const drawWidth=erases?LOGICAL_WIDTH:w,drawHeight=erases?LOGICAL_HEIGHT:h;
   ctx.setTransform(pixelWidth/drawWidth,0,0,pixelHeight/drawHeight,0,0);
   ctx.lineWidth=erases?23:INK_WIDTH;
   const x0=path[1]*drawWidth/SCALE,y0=path[2]*drawHeight/SCALE;
   ctx.beginPath();
   if(path.length===3){ctx.arc(x0,y0,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();continue;}
   ctx.moveTo(x0,y0);
   for(let i=3;i<path.length;i+=2)ctx.lineTo(path[i]*drawWidth/SCALE,path[i+1]*drawHeight/SCALE);
   ctx.stroke();
 }
 ctx.globalCompositeOperation='source-over';
}
function card(row,num,date) {
 const holder=make('article',null,'word-card writing-card');
 const title=make('h3',num+'．'+row.meaning);
 const area=make('div',null,'writing-sheet');area.setAttribute('aria-label','第 '+num+' 題書寫區');
 const canvas=make('canvas');canvas.setAttribute('aria-label','用筆或手指寫下中文提示對應的英文');
 area.append(canvas);
 const msg=make('p',null,'quiet small writing-status');msg.setAttribute('role','status');
 const answer=make('p',null,'writing-answer');answer.hidden=true;
 const key=KEY+'.'+date+'.'+row.word;
 let paths=read(key), active=null, eraser=false, frame=0;
 const ctx=canvas.getContext('2d');
 const answerId='writing-answer-'+num;
 answer.id=answerId;
 function reveal(show) {
   answer.hidden=!show;
   answer.replaceChildren();
   if(show){const en=make('strong',row.word);en.lang='en';answer.append('正確拼法：',en);}
   compare.textContent=show?'藏起拼法':'看正確拼法';
   compare.setAttribute('aria-expanded',String(show));
 }
 const compare=button('看正確拼法',()=>reveal(answer.hidden));
 compare.setAttribute('aria-controls',answerId);
 compare.setAttribute('aria-expanded','false');
 const eraserButton=button('橡皮擦',()=>{
   eraser=!eraser;eraserButton.setAttribute('aria-pressed',String(eraser));
   eraserButton.textContent=eraser?'切回書寫':'橡皮擦';
   canvas.classList.toggle('erasing',eraser);
   msg.textContent=eraser?'現在是橡皮擦模式。':'現在可以繼續寫。';
 });
 eraserButton.setAttribute('aria-pressed','false');
 const undo=button('復原一筆',()=>{
   if(active||!paths.length)return;
   paths=paths.slice(0,-1);store();draw();
 });
 const clear=button('清除重寫',()=>{
   if(active||!paths.length)return;
   paths=[];store();draw();reveal(false);
 });
 const controls=make('div',null,'controls');
 controls.append(undo,eraserButton,clear,compare);
 holder.append(title,area,controls,answer,msg);
 function draw(force=false) {
   if(force){if(frame)cancelAnimationFrame(frame);frame=0;}
   if(frame||!ctx)return;
   const render=()=>{
     frame=0;
     const {width:w,height:h}=canvas.getBoundingClientRect();
     if(w<1||h<1)return;
     const dpr=Math.min(window.devicePixelRatio||1,3);
     const width=Math.round(w*dpr),height=Math.round(h*dpr);
     if(canvas.width!==width)canvas.width=width;
     if(canvas.height!==height)canvas.height=height;
     paint(ctx,paths,w,h,width,height);
   };
   if(force)render();else frame=requestAnimationFrame(render);
 }
 function buttons() {
   undo.disabled=clear.disabled=!paths.length||Boolean(active);
 }
 function store(notice='') {
   const persisted=save(key,paths);
   msg.textContent=persisted?notice:'這個瀏覽器暫時無法儲存筆跡，重新載入後可能清空。';
   buttons();
 }
 function point(e) {
   const rect=canvas.getBoundingClientRect();
   const norm=(v,len)=>Math.max(0,Math.min(SCALE,Math.round(v/len*SCALE)));
   return [norm(e.clientX-rect.left,rect.width),norm(e.clientY-rect.top,rect.height)];
 }
 function extend(e) {
   const points=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
   for(const event of points.length?points:[e]){
     if(!appendWritingPoint(active.line,point(event),active.pointLimit)){
       active.full=true;
       break;
     }
   }
 }
 function finish(e) {
   if(!active||(e&&e.pointerId!==active.id))return;
   if(e?.type==='pointerup')extend(e);
   const notice=active.full?'這一筆已達長度上限，抬筆後可以繼續。':'';
   active=null;store(notice);draw();
 }
 canvas.addEventListener('pointerdown',e=>{
   if(active||e.button!==0||!ctx)return;
   const used=paths.reduce((sum,path)=>sum+(path.length-1)/2,0);
   const pointLimit=Math.min(MAX_POINTS,MAX_BOARD_POINTS-used);
   if(paths.length>=MAX_PATHS||pointLimit<2){msg.textContent='這題筆跡已滿，可先復原一筆或清除重寫。';return;}
   e.preventDefault();
   const line=[eraser?1:0,...point(e)];
   paths=[...paths,line];active={id:e.pointerId,line,pointLimit,full:false};
   try{canvas.setPointerCapture(e.pointerId);}catch{}
   buttons();draw();
 });
 canvas.addEventListener('pointermove',e=>{
   if(active?.id!==e.pointerId)return;
   extend(e);draw();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finish);
 const observer=new ResizeObserver(()=>draw());
 observer.observe(canvas);
 // Save unfinished input if a navigation or device interruption happens mid-stroke.
 const onPageHide=()=>finish();
 window.addEventListener('pagehide',onPageHide);
 buttons();
 return {
   element:holder,
   dispose(){window.removeEventListener('pagehide',onPageHide);finish();observer.disconnect();if(frame)cancelAnimationFrame(frame);}
 };
}
export function setupWriting(panel,list,jump) {
 let day=null,cards=[];
 const hide=()=>{
   for(const board of cards)board.dispose();
   cards=[];day=null;list.replaceChildren();panel.hidden=jump.hidden=true;
 };
 return {
   hide,
   show(group,date){
     if(day===date)return;
     hide();
     day=date;cards=group.map((row,i)=>card(row,i+1,date));
     list.replaceChildren(...cards.map(x=>x.element));
     panel.hidden=jump.hidden=false;
   }
 };
}
