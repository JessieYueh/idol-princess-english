import {attemptTime,gradeLabel,summarizeHandwriting} from '../scripts/handwriting-summary.mjs?v=family-review1';
import {listSubmissions,gradeSubmission,syncSharedReviews} from '../scripts/handwriting-cloud.js?v=review-queue1';
const section=document.getElementById('handwriting-review-panel');
const list=document.getElementById('handwriting-review-list');
const status=document.getElementById('handwriting-review-status');
const button=document.getElementById('handwriting-review-refresh');
const picker=document.getElementById('parent-lesson');
let authorized=false,revision=0,lessonRows=[],lessonStatus='',showHistory=false,pendingIndex=0;
const filter=document.getElementById('handwriting-review-filter');
const reviewState=document.getElementById('handwriting-review-queue-status');
let deviceNames=new Map(),deviceLabels=[];
function updateDeviceLabel({node,id,prefix='',suffix=''}){node.textContent=prefix+deviceName(id)+suffix;}
function deviceName(id){return deviceNames.get(id)||'未命名裝置';}
export function showHandwritingPanel(state){
 const next=state.phase==='parent';
 if(!next)deviceNames.clear();
 else if(Array.isArray(state.devices))deviceNames=new Map(state.devices.map(d=>[d.uid,typeof d.name==='string'?d.name.trim():'']));
 if(next===authorized){
  if(next){deviceLabels=deviceLabels.filter(({node})=>node.isConnected);deviceLabels.forEach(updateDeviceLabel);}
  return;
 }
 authorized=next;section.hidden=!authorized;
 if(authorized)refresh();
 else{revision++;lessonRows=[];deviceLabels=[];list.replaceChildren();status.textContent='';reviewState.textContent='';button.disabled=false;}
}
async function refresh(){
 if(!authorized)return;
 const own=++revision,lesson=picker.value,title=picker.selectedOptions[0]?.textContent||lesson;
 button.disabled=true;status.textContent='正在從雲端讀取孩子的作答…';deviceLabels=[];lessonRows=[];pendingIndex=0;reviewState.textContent='';list.replaceChildren();
 try{
  const rows=await listSubmissions(lesson);
  if(!authorized||own!==revision)return;
  lessonRows=rows;
  lessonStatus=title+'：'+(rows.length?'共 '+new Set(rows.map(row=>row.questionId||row.id)).size+' 題、'+rows.length+' 筆作答。':'尚無已同步的手寫作答。');
  status.textContent=lessonStatus;
  renderView(own);
  if(rows.some(row=>row.grade==='correct'||row.grade==='wrong')){
   const loaded=status.textContent;
   status.textContent=loaded+' 正在同步本課歷次批改…';
   try{
    await syncSharedReviews(lesson,rows);
    if(authorized&&own===revision)status.textContent=loaded+' 跨裝置錯題已同步。';
   }catch{
    if(authorized&&own===revision)status.textContent=loaded+' 本課舊錯題未能同步到其他裝置，請按「重新整理本課作答」重試。';
   }
  }
 }catch(e){if(authorized&&own===revision)status.textContent='無法讀取雲端作答。請確認家長帳號權限、連線及資料庫規則。';}
 finally{if(own===revision)button.disabled=false}
}
function renderView(own=revision,afterGrade=false){
 deviceLabels=[];list.replaceChildren();
 const pending=lessonRows.filter(row=>row.grade==='pending');
 if(showHistory){
  reviewState.textContent='全部作答紀錄 · 待批改 '+pending.length+' 筆';
  const groups=new Map();
  for(const row of lessonRows){
   const key=row.questionId||row.id;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);
  }
  for(const attempts of groups.values())list.append(makeQuestionGroup(attempts,own));
  return;
 }
 reviewState.textContent=(afterGrade?'確認結果已儲存。':'')+(pending.length?'尚有 '+pending.length+' 筆待批改。':'本課沒有待批改的作答。');
 if(!pending.length)return;
 pendingIndex=Math.min(pendingIndex,pending.length-1);
 const row=pending[pendingIndex];
 const controls=document.createElement('p');
 for(const [name,delta] of [['上一筆',-1],['下一筆',1]]){
  const b=document.createElement('button');b.type='button';b.textContent=name;b.disabled=!pending[pendingIndex+delta];
  b.onclick=()=>{pendingIndex+=delta;renderView(own)};controls.append(b,' ');
 }
 controls.append('第 '+(pendingIndex+1)+' / '+pending.length+' 筆');list.append(controls);
 const group=makeQuestionGroup([row],own,lessonRows.filter(item=>item.questionId===row.questionId),true);
 list.append(group);
}
filter.onchange=()=>{showHistory=filter.value==='history';pendingIndex=0;if(authorized)renderView();};
const timeLabel=row=>new Date(attemptTime(row)).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'});
function makeQuestionGroup(attempts,own,history=attempts,focused=false){
 const group=document.createElement(focused?'article':'details');group.className='panel';
 const heading=document.createElement(focused?'h3':'summary');group.append(heading);
 const body=document.createElement('div');group.append(body);
 let selected=Math.max(0,attempts.findIndex(row=>row.grade==='pending'));
 let saving=false;
 function caption(){
  const pending=history.filter(row=>row.grade==='pending').length;
  const total=summarizeHandwriting(history).get(attempts[0].questionId)?.wrong??0;
  heading.textContent=attempts[0].expected+'｜累積寫錯 '+total+' 次｜'+history.length+' 筆作答'+(pending?'｜'+pending+' 筆待批改':'');
 }
 caption();
 function renderAttempt(){
  if(!focused&&!group.open){body.replaceChildren();return;}
  deviceLabels=deviceLabels.filter(({node})=>node.isConnected&&!body.contains(node));
  const row=attempts[selected];
  const chooser=document.createElement('label');chooser.textContent='選擇作答 ';
  const select=document.createElement('select');
  for(const [i,attempt] of attempts.entries()){
   const option=document.createElement('option');option.value=i;
   const node=document.createTextNode('');option.append(node);
   deviceLabels.push({node,id:attempt.deviceId,prefix:timeLabel(attempt)+'｜',suffix:'｜'+(gradeLabel[attempt.grade]||gradeLabel.pending)});
   updateDeviceLabel(deviceLabels[deviceLabels.length-1]);select.append(option);
  }
  select.value=selected;select.disabled=saving;
  select.onchange=()=>{selected=Number(select.value);renderAttempt()};
  chooser.append(select);
  if(focused){chooser.hidden=true;}
  const info=document.createElement('p');
  info.textContent='題目：'+row.question+'｜正解：'+row.expected;
  if(focused){const nick=document.createTextNode('');const data={node:nick,id:row.deviceId,prefix:'｜',suffix:'｜'+timeLabel(row)};deviceLabels.push(data);updateDeviceLabel(data);info.append(nick);}
  const outcome=document.createElement('p');
  const last=summarizeHandwriting(history).get(row.questionId)?.latest;
  outcome.textContent=last?.grade==='wrong'?'最近一次批改為寫錯，手寫題列入共用錯題本。':last?.grade==='correct'?'最近一次批改為答對，移出共用手寫錯題；累積寫錯次數仍保留。':'這一題尚未有已批改的作答。';
  const img=document.createElement('img');img.alt='孩子交卷時的手寫原稿';img.style.cssText='display:block;width:min(100%,320px);height:auto;border:1px solid #cad9d5';
  if(typeof row.image==='string'&&row.image.startsWith('data:image/jpeg;base64,'))img.src=row.image;
  const result=document.createElement('p');result.setAttribute('role','status');
  body.replaceChildren(chooser,info,outcome,img,result);
  const gradeButtons=new Map();
  for(const [grade,label] of [['correct','確認答對'],['wrong','確認寫錯']]){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=saving||row.grade===grade;
   gradeButtons.set(grade,b);
   b.onclick=async()=>{
    saving=true;select.disabled=true;
    for(const control of gradeButtons.values())control.disabled=true;
    result.textContent='正在儲存確認結果…';
    try{
     const reviewedAt=await gradeSubmission(row.id,grade);
     row.grade=grade;row.reviewedAt=reviewedAt;
     saving=false;
     if(!authorized||own!==revision)return;
     if(focused&&!showHistory&&group.isConnected){renderView(own,true);return;}
     if(!group.isConnected)return;
     caption();renderAttempt();
     if(group.open)body.querySelector('[role="status"]').textContent='確認結果已儲存。';
    }catch(e){
     saving=false;
     if(!authorized||own!==revision)return;
     if(!result.isConnected&&group.open){renderAttempt();body.querySelector('[role="status"]').textContent='確認沒有存下來，請再試。';return;}
     result.textContent='確認沒有存下來，請檢查家長權限與連線後再試。';
     select.disabled=false;
     for(const [value,control] of gradeButtons)control.disabled=value===row.grade;
    }
   };
   body.append(b);
  }
 }
 group.addEventListener('toggle',()=>{
  if(group.open)for(const other of list.querySelectorAll('details[open]')){if(other!==group)other.open=false;}
  renderAttempt();
 });
 if(focused)renderAttempt();
 return group;
}
button.onclick=refresh;
window.addEventListener('parent-course-change',refresh);
export {refresh as refreshHandwritingReview};
