import {context} from '../scripts/homework-cloud.js?v=runtime-config1';
import {listOwnSubmissions,reviewKey} from '../scripts/handwriting-cloud.js?v=review-queue1';
import {mergeSharedHandwriting,summarizeHandwriting} from '../scripts/handwriting-summary.mjs?v=family-review1';
import {parseAssignments} from './assigned-mistakes.mjs?v=1';
import {decodeWorksheetQuestions} from '../scripts/worksheet-review.js?v=lesson12-cloud1';
import {queueItems,reviewURL,countMessage} from './review-queue.mjs?v=1';
const byId=id=>document.getElementById(id),list=byId('all-review-lessons'),status=byId('all-review-status'),start=byId('all-review-start');
const base=new URL('./',import.meta.url);
const clock=()=>new Date().toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const getJSON=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
const withTimeout=(task,ms=9000)=>new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('同步逾時')),ms);
 task.then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)});
});
const catalog=()=>fetch(new URL('review-catalog.json?v=1',base)).then(response=>{if(!response.ok)throw Error('課次讀取失敗');return response.json()});
const lessons=Array.from(document.querySelectorAll('[data-lesson-jump] option')).flatMap(o=>{
 const id=o.value.match(/^units\/(nani-g5a-l\d{2})\/$/)?.[1];
 if(!id)return [];
 const row=document.createElement('li');list.append(row);return [{id,title:o.textContent,row}];
});
function readLocalAttempts(path){
 return new Promise(resolve=>{
  const request=indexedDB.open('chinese-handwriting-review:'+path,1);
  request.onupgradeneeded=()=>request.transaction.abort();
  request.onerror=()=>resolve([]);
  request.onsuccess=()=>{
   const db=request.result;
   try{
    const tx=db.transaction('attempts','readonly'),rows=tx.objectStore('attempts').getAll();
    tx.oncomplete=()=>{db.close();resolve(rows.result)};
    tx.onabort=()=>{db.close();resolve([])};
   }catch{db.close();resolve([]);}
  };
 });
}
const attachKeys=rows=>Promise.all(rows.map(async row=>({...row,reviewKey:await reviewKey(row.cloudId||row.id)})));
function wordsFor(unit,settings){
 const chars=unit.chars.map(word=>({kind:'char',word}));
 const vocab=typeof settings?.text==='string'?settings.text.trim().split('\n').map(line=>line.split('|')[0].trim()).filter(Boolean):null;
 const local=getJSON(unit.key)?.words;
 const words=vocab?[...chars,...vocab.map(word=>({kind:'vocab',word}))]:
  Array.isArray(local)&&local.length&&local.every(w=>typeof w?.word==='string'&&w.word.length)?local:[...chars,...unit.vocab.map(word=>({kind:'vocab',word}))];
 return [...words,...unit.numbers.map(number=>({kind:'homework',number}))];
}
let version=0;
async function sync(){
 const generation=++version;
 const active=()=>generation===version;
 start.hidden=true;
 const state=window.homeworkAccessState;
 if(state!=='allowed'){
  status.textContent='裝置核准並連線後，這裡會顯示各課待重練題數。';
  for(const {row} of lessons)row.replaceChildren();
  return;
 }
 status.textContent='正在同步各課錯題…';
 for(const l of lessons)l.row.textContent=countMessage(l.title,'loading');
 try{
  const [index,{db,d}]=await withTimeout(Promise.all([catalog(),context('child')]));
  const own=withTimeout(listOwnSubmissions().then(attachKeys));
  const loadLesson=async l=>{
   const unit=index[l.id],localPath=new URL('units/'+l.id+'/',base).pathname.replace(/\/$/,'');
   const doc=name=>d.getDocFromServer(d.doc(db,name,l.id)).then(s=>s.data());
   const [settings,assigned,worksheet,shared,local,ownRows]=await withTimeout(Promise.all([
    doc('lessonSettings'),doc('lessonMistakeAssignments'),unit.numbers.length?doc('worksheetReview'):null,
    d.getDocsFromServer(d.collection(db,'lessonHandwritingReviews',l.id,'attempts')),
    readLocalAttempts(localPath).then(async rows=>[...await attachKeys(rows.filter(row=>row.cloudId)),...rows.filter(row=>!row.cloudId)]),
    own
   ]));
   const rows=shared.docs.map(x=>({id:x.id,...x.data()}));
   const stats=summarizeHandwriting(mergeSharedHandwriting(local,ownRows.filter(x=>x.lesson===l.id),rows));
   const items=queueItems(wordsFor(unit,settings),{records:getJSON('chinese-mistakes-v1:'+localPath)??{},stats,
    assignments:parseAssignments(assigned?.items??''),worksheet:decodeWorksheetQuestions(worksheet?.questions??'')});
   return {count:items.length,priority:items[0]?.wrong??0};
  };
  const results=await Promise.all(lessons.map(async l=>{
   try{
    const result=await loadLesson(l);
    if(active()){
     l.last=clock();l.row.textContent=countMessage(l.title,'synced',l.last,result.count);
     if(result.count){
      const link=document.createElement('a');link.href=reviewURL(l.id,[],base);link.textContent='開始本課重練';l.row.append(' ',link);
     }
    }
    return {...l,...result};
   }catch{if(active())l.row.textContent=countMessage(l.title,'offline',l.last);return null;}
  }));
  if(!active())return;
  const ready=results.filter(x=>x?.count>0).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
  const count=ready.reduce((total,l)=>total+l.count,0),failed=results.filter(x=>!x).length;
  status.textContent=(failed?'已同步的課次：':'各課已同步：')+'待重練 '+count+' 題。'+(failed?'另有 '+failed+' 課同步未成功，請重試。':'');
  if(ready.length){start.href=reviewURL(ready[0].id,ready.slice(1).map(l=>l.id),base);start.hidden=false;}
 }catch{
  if(active()){status.textContent='尚未同步成功，請連線後重試。';for(const l of lessons)l.row.textContent=countMessage(l.title,'offline',l.last);}
 }
}
byId('all-review-refresh').onclick=sync;
window.addEventListener('homework-access-change',sync);
window.addEventListener('pageshow',event=>{if(event.persisted)sync()});
sync();
