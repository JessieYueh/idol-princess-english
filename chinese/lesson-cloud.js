'use strict';
(async()=>{
 const id=location.pathname.match(/\/(nani-g5a-l(?:0[1-9]|1[012]))\/(?:index\.html)?$/)?.[1];
 const parentMode=document.documentElement.hasAttribute('data-parent-editor');
 const state=window.lessonCloud={row:null,ready:false,parentMode};
 const status=document.getElementById('lessonCloudStatus');
 const bounded=(promise,ms=7000)=>new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('連線逾時')),ms);
  promise.then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)});
 });
 try{
  if(!id)throw Error('課次無效');
  if(!parentMode&&document.documentElement.hasAttribute('data-homework-check')&&window.homeworkAccessState!=='allowed'){
   await new Promise(resolve=>{
    function onAccess(event){if(event.detail==='allowed'||event.detail==='disabled'){window.removeEventListener('homework-access-change',onAccess);resolve()}}
    window.addEventListener('homework-access-change',onAccess);
    if(['allowed','disabled'].includes(window.homeworkAccessState))onAccess({detail:window.homeworkAccessState});
   });
  }
  const {context}=await import('../scripts/homework-cloud.js?v=runtime-config1');
  const {db,d,auth}=await bounded(context(parentMode?'parent':'child'));
  if(!auth.currentUser)throw Error('請先登入');
  const ref=d.doc(db,'lessonSettings',id);
  const snap=await bounded(d.getDocFromServer(ref));
  state.row=snap.data()??null;
  if(state.row&&(!Number.isInteger(state.row.revision)||typeof state.row.text!=='string'||typeof state.row.title!=='string'))throw Error('設定格式錯誤');
  state.ready=true;
  state.save=async(title,text)=>{
   if(!parentMode||!state.ready)throw Error('目前無法儲存雲端設定。');
   const expected=state.row?.revision??0;
   await d.runTransaction(db,async tx=>{
    const current=(await tx.get(ref)).data();
    if((current?.revision??0)!==expected)throw Error('另一台裝置已先儲存。請先複製目前的編輯內容，再重新開啟本課核對。');
    tx.set(ref,{title,text,revision:expected+1,updatedAt:d.serverTimestamp()});
   });
   state.row={title,text,revision:expected+1};
  };
  if(parentMode)status.textContent=state.row?'已載入雲端設定。':'尚未設定雲端版本；可確認畫面上的原有字詞後儲存。';
 }catch{
  if(parentMode)status.textContent='目前無法讀取雲端設定。請確認家長登入及連線，再重新開啟本課。';
 }
 try{
  for(const entry of document.querySelectorAll('script[data-lesson-src]')){
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=entry.dataset.lessonSrc;
    script.onload=resolve;script.onerror=reject;entry.after(script);
   });
  }
 }catch{
  const error=document.createElement('p');error.setAttribute('role','alert');
  error.textContent='本課載入不完整，請重新整理。';document.querySelector('main').prepend(error);
 }
})();