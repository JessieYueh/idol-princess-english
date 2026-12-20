'use strict';
// 第十二課語詞解釋手寫練習；錯題只儲存在本裝置的瀏覽器。
(()=>{
 const items=[{"word":"澗","zhuyin":"ㄐㄧㄢˋ","meaning":"山間的流水。（時鳴春澗中）"},{"word":"空","zhuyin":"ㄎㄨㄥ","meaning":"空寂、寂靜，沒有喧鬧聲。（夜靜春山空）"},{"word":"朝","zhuyin":"ㄓㄠ","meaning":"早晨。（朝辭白帝彩雲間）"}];
 const terms=items.map(w=>w.word);
 const section=document.getElementById('explanationDrill');
 if(!section||items.length!==terms.length)return;
 const byId=id=>document.getElementById(id),canvas=byId('explanationBoard'),ctx=canvas.getContext('2d');
 const key='chinese-explanation-mistakes-v1:'+location.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
 let wrong=[];try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))wrong=saved.filter(x=>terms.includes(x))}catch(e){}
 let sequence=items.slice(),position=0,correct=0,strokes=[],undone=[],active=null,current=null,graded=false,revealed=false,missed=false;
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(wrong));return true}catch(e){byId('explanationFeedback').textContent='錯題無法保存，請確認瀏覽器允許儲存資料。';return false}};
 function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='#eadce7';ctx.lineWidth=1;
  for(let y=84;y<canvas.height;y+=84){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(canvas.width,y);ctx.stroke()}
  ctx.strokeStyle='#6336a0';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';
  for(const stroke of [...strokes,...(current?[current]:[])])for(let i=1;i<stroke.length;i++){ctx.beginPath();ctx.moveTo(stroke[i-1][0],stroke[i-1][1]);ctx.lineTo(stroke[i][0],stroke[i][1]);ctx.stroke()}
  byId('explanationUndo').disabled=!strokes.length;byId('explanationRedo').disabled=!undone.length;
  byId('explanationReveal').disabled=revealed||!strokes.some(s=>s.length>1);
 }
 // Lock the canvas geometry for each stroke. iOS can resize or scroll the viewport mid-gesture.
 let strokeRect=null;
 function point(e){const r=strokeRect;return[(e.clientX-r.left)/r.width*canvas.width,(e.clientY-r.top)/r.height*canvas.height]}
 const inBounds=p=>p[0]>=0&&p[0]<=canvas.width&&p[1]>=0&&p[1]<=canvas.height;
 const stopNativeGesture=e=>{if(active!==null&&e.cancelable)e.preventDefault()};
 document.addEventListener('touchmove',stopNativeGesture,{passive:false});
 document.addEventListener('selectstart',stopNativeGesture,{passive:false});
 document.addEventListener('dragstart',stopNativeGesture,{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  if(active!==null||revealed||(byId('penOnly').checked&&e.pointerType!=='pen')||(e.pointerType==='mouse'&&e.button!==0))return;
  e.preventDefault();const r=canvas.getBoundingClientRect();
  strokeRect={left:r.left,top:r.top,width:r.width,height:r.height};
  if(!r.width||!r.height)return;
  const p=point(e);if(!inBounds(p)){strokeRect=null;return}
  active=e.pointerId;current=[p];undone=[];try{canvas.setPointerCapture(active)}catch(error){}draw()
 });
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==active||!current)return;e.preventDefault();
  const samples=e.getCoalescedEvents?.();let changed=false;
  for(const sample of samples?.length?samples:[e]){
   const p=point(sample);if(inBounds(p)){current.push(p);changed=true}
  }
  if(changed)draw()
 });
 const finish=e=>{if(e.pointerId!==active)return;e.preventDefault();if(current?.length>1)strokes.push(current);current=null;active=null;strokeRect=null;draw()};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finish);
 for(const event of ['pointerup','pointercancel'])document.addEventListener(event,finish);
 canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 window.addEventListener('blur',()=>{if(active!==null)finish({pointerId:active,preventDefault(){}})});
 byId('explanationUndo').onclick=()=>{if(strokes.length&&!revealed){undone.push(strokes.pop());draw()}};
 byId('explanationRedo').onclick=()=>{if(undone.length&&!revealed){strokes.push(undone.pop());draw()}};
 byId('explanationClear').onclick=()=>{if(revealed)return;strokes=[];undone=[];draw()};
 byId('explanationReveal').onclick=()=>{if(revealed||!strokes.some(s=>s.length>1))return;revealed=true;byId('explanationAnswer').hidden=false;byId('explanationGrade').hidden=false;draw()};
 byId('explanationCorrect').onclick=()=>grade(true);
 byId('explanationWrong').onclick=()=>grade(false);
 function grade(ok){
  if(!revealed||graded)return;graded=true;missed=!ok;if(ok){correct++;wrong=wrong.filter(x=>x!==sequence[position].word)}else if(!wrong.includes(sequence[position].word))wrong.push(sequence[position].word);
  const saved=save();byId('explanationFeedback').textContent=(ok?'已標記答對。':'已加入解釋錯題。')+(saved?'':' 錯題未能保存。');
  byId('explanationNext').hidden=false;byId('explanationGrade').hidden=true;
 }
 function show(){
  if(position>=sequence.length){byId('explanationQuestion').textContent='本輪完成！';byId('explanationProgress').textContent='答對 '+correct+' / '+sequence.length+' 題 · 待複習 '+wrong.length+' 題';byId('explanationWriting').hidden=true;byId('explanationFeedback').textContent='';byId('explanationNext').hidden=true;byId('explanationRestart').hidden=false;byId('explanationRetryWrong').hidden=!wrong.length;return}
  const w=sequence[position];strokes=[];undone=[];current=null;active=null;graded=false;revealed=false;missed=false;
  byId('explanationWriting').hidden=false;byId('explanationQuestion').textContent='請解釋「'+w.word+'」（'+w.zhuyin+'）在詩中的意思';byId('explanationProgress').textContent='第 '+(position+1)+' / '+sequence.length+' 題 · 待複習 '+wrong.length+' 題';
  byId('explanationAnswer').textContent='參考答案：'+w.meaning;byId('explanationAnswer').hidden=true;byId('explanationGrade').hidden=true;byId('explanationFeedback').textContent='';
  byId('explanationNext').hidden=true;byId('explanationRestart').hidden=true;byId('explanationRetryWrong').hidden=!wrong.length;draw()
 }
 function begin(list){sequence=list.slice();position=0;correct=0;show()}
 byId('explanationNext').onclick=()=>{position++;show()};
 byId('explanationRestart').onclick=()=>begin(items);
 byId('explanationRetryWrong').onclick=()=>begin(items.filter(w=>wrong.includes(w.word)));
 begin(items);
 if(new URLSearchParams(location.search).get('quiz')==='explanation')section.scrollIntoView({block:'start'});
})();