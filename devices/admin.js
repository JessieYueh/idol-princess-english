import {watchParent,signInParent,signOutParent,approveDevice,setDeviceEnabled,startPlan,codePattern,resetWordProgress} from '../scripts/homework-cloud.js?v=runtime-config1';
import {showHandwritingPanel} from './handwriting-review-admin.js?v=review-queue1';
import {setupWorksheetReview} from './worksheet-review-admin.js?v=lesson12-cloud1';
import {setupProgressReset} from './reset-progress.js?v=1';
import {taipeiDate,indexOfDate,offsetDate} from '../units/gept-daily/schedule.js';
import {showWeeklyReview} from './weekly-review-admin.mjs?v=20261228a';
import {showEnglishReview} from './english-review.js';
const $=id=>document.getElementById(id);
const status=$('admin-status'), deviceMsg=$('device-message'), planStatus=$('plan-status');
let current=null;
const knownError=e=>({
 'auth/popup-blocked':'瀏覽器擋住登入視窗。請允許彈出式視窗，再按一次登入。',
 'auth/popup-closed-by-user':'登入視窗已關閉，可重新嘗試。',
 'auth/unauthorized-domain':'這個網站還沒有加入 Firebase 授權網域，請聯絡網站管理者。',
 'permission-denied':'目前沒有操作權限。請核對家長帳號和 Firebase 設定。',
 'unavailable':'目前連線失敗，請稍後再試。'
})[e.code]||'操作沒有完成，請核對設定或稍後再試。';
const showWorksheetReview=setupWorksheetReview();
const showProgress=setupProgressReset(resetWordProgress,knownError);
function show(s){
 current=s;
 showProgress(s);
 showHandwritingPanel(s);
 showEnglishReview(s);
 showWeeklyReview(s);
 showWorksheetReview(s);
 $('admin-in').hidden=s.phase!=='signed-out';
 $('admin-out').hidden=!s.uid;
 $('admin-bootstrap').hidden=s.phase!=='unlisted';
 $('admin-uid').textContent=s.phase==='unlisted'?s.uid:'';
 const parent=s.phase==='parent';
 $('parent-lesson-panel').hidden=$('admin-device-panel').hidden=$('admin-plan-panel').hidden=!parent;
 status.textContent=({'signed-out':'請使用已授權的家長 Google 帳號登入。',checking:'正在核對家長權限…',unlisted:'這個帳號還未取得家長權限。',parent:'已登入家長管理。'})[s.phase];
 if(!parent)return;
 const list=$('device-list');list.replaceChildren();
 if(!s.devices)list.textContent='正在載入…';
 else if(!s.devices.length)list.textContent='還沒有已核准的裝置。';
 else for(const d of s.devices.sort((a,b)=>a.name.localeCompare(b.name,'zh-TW'))){
   const row=document.createElement('div');row.className='device-item';
   const name=document.createElement('span');name.textContent=`${d.name}（${d.enabled?'已核准':'已停用'}）`;
   const action=document.createElement('button');action.type='button';action.textContent=d.enabled?'停用':'重新啟用';
   action.setAttribute('aria-label',action.textContent+' '+d.name);
   action.onclick=async()=>{action.disabled=true;try{
     await setDeviceEnabled(d.uid,!d.enabled);deviceMsg.textContent=d.enabled?'已停用裝置。':'已重新啟用裝置。';
   }catch(e){deviceMsg.textContent=knownError(e);action.disabled=false;}};
   row.append(name,action);list.append(row);
 }
 $('plan-form').hidden=!s.plan||Boolean(s.plan.startDate);
 planStatus.textContent=s.plan?.startDate?`單字日曆已啟用，開始日期：${s.plan.startDate}。`:!s.plan?'正在核對日曆狀態…':'設定後，以此日期作為第 1 天。';
}
$('admin-in').onclick=async e=>{
 const b=e.currentTarget;b.disabled=true;
 try{await signInParent();}catch(error){status.textContent=knownError(error);}
 finally{b.disabled=false;}
};
$('admin-out').onclick=async()=>{try{await signOutParent();}catch(error){status.textContent=knownError(error);}};
$('device-form').onsubmit=async e=>{
 e.preventDefault();
 const b=e.target.querySelector('button');
 const uid=$('device-uid').value.trim(),name=$('device-name').value.trim();
 if(!codePattern.test(uid)||!name){deviceMsg.textContent='請貼上完整的裝置代碼，並填寫暱稱。';return;}
 if(current?.devices?.some(d=>d.uid===uid&&d.enabled)){deviceMsg.textContent='這個裝置已核准。';return;}
 b.disabled=true;
 try {await approveDevice(uid,name);e.target.reset();deviceMsg.textContent='已核准。孩子的瀏覽器連線後會自行開啟。';}
 catch(error){deviceMsg.textContent=knownError(error);}
 finally{b.disabled=false;}
};
const today=taipeiDate();
$('plan-date').min=today;$('plan-date').max=offsetDate(today,30);$('plan-date').value=today;
$('plan-form').onsubmit=async e=>{
 e.preventDefault();const b=e.target.querySelector('button'),date=$('plan-date').value;
 if(!Number.isFinite(indexOfDate(date))||date<today||date>offsetDate(today,30)){
  planStatus.textContent='請選擇今天或 30 天內的日期。';return;
 }
 b.disabled=true;
 try{await startPlan(date);}
 catch(error){planStatus.textContent=knownError(error);}
 finally{b.disabled=false;}
};
if(!window.HOMEWORK_CONFIG?.enabled)status.textContent='家庭同步尚未啟用。';
else watchParent(show,error=>{status.textContent=knownError(error);}).catch(error=>{status.textContent=knownError(error);});
