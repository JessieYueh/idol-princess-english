import {readWorksheetMarks,saveWorksheetMarks} from '../scripts/worksheet-review.js?v=lesson12-cloud1';
export function setupWorksheetReview(){
 const get=id=>document.getElementById(id);
 const panel=get('worksheet-review-panel'), form=get('worksheet-review-form'), lesson=get('worksheet-lesson');
 const status=get('worksheet-review-status'), numbers=get('worksheet-questions'), submit=get('worksheet-review-save');
 let authorized=false, sequence=0, revision=null;
 const setControls=enabled=>{numbers.disabled=!enabled;submit.disabled=!enabled;};
 const load=async()=>{
  const selected=lesson.value, own=++sequence;
  numbers.value='';setControls(false);
  if(!authorized||!selected){status.textContent='';return;}
  status.textContent='正在從 Firebase 讀取…';
  try{
    const result=await readWorksheetMarks(selected);
    if(own!==sequence||!authorized)return;
    revision=result.revision;numbers.value=result.questions.join('、');setControls(true);
    status.textContent='已讀取，可在這裡修改題號。';
  }catch(e){if(own===sequence&&authorized)status.textContent='無法讀取，請確認連線及家長權限後重新選擇課次。';}
 };
 const course=document.getElementById('parent-lesson');
 const selectCourse=()=>{
  lesson.value=Array.from(lesson.options).some(o=>o.value===course.value)?course.value:'';
  panel.hidden=!authorized||!lesson.value;
  load();
 };
 window.addEventListener('parent-course-change',selectCourse);
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!authorized||submit.disabled||!lesson.value)return;
  const raw=numbers.value.trim(),tokens=raw?raw.split(/[、,，\s]+/):[];
  if(tokens.some(t=>!/^[1-9][0-9]{0,2}$/.test(t))||tokens.length>100){status.textContent='最多輸入 100 個題號，只接受 1 至 999，以頓號或空格分隔。';return;}
  const selected=lesson.value,own=++sequence;
  setControls(false);
  status.textContent='正在儲存至 Firebase…';
  try{
   const result=await saveWorksheetMarks(selected,tokens.map(Number),revision);
   if(own!==sequence||!authorized)return;
   revision=result.revision;numbers.value=result.questions.join('、');setControls(true);
   status.textContent='已儲存，並從 Firebase 讀回確認。';
  }catch(e){
   if(own!==sequence||!authorized)return;
   // An ambiguous commit or changed revision requires an explicit fresh load.
   status.textContent=e.code==='worksheet-stale'?'其他裝置已更新。請按「重新讀取」再核對。':'沒有確認儲存成功。請按「重新讀取」檢查結果。';
  }
 });
 get('worksheet-review-reload').addEventListener('click',load);
 return state=>{
  const next=state.phase==='parent';
  if(next===authorized)return;
  authorized=next;panel.hidden=!next;
  if(next){selectCourse();return;}
  sequence++;numbers.value='';revision=null;status.textContent='';setControls(false);
 };
}
