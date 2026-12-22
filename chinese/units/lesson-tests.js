'use strict';
// Shared lesson tests. Saved mistakes are independent of practice resets.
(()=>{
 const key='chinese-mistakes-v1:'+location.pathname.replace(/index\.html$/,'').replace(/\/$/,''), byId=id=>document.getElementById(id);
 let records={};try{const value=JSON.parse(localStorage.getItem(key));if(value&&typeof value==='object'&&!Array.isArray(value))records=value}catch(e){}
 const homework=window.lessonHomework||[];
 const cloudURL=new URL('../../scripts/handwriting-cloud.js?v=review-queue1',document.currentScript.src);
 const cloudLesson=location.pathname.replace(/index\.html$/,'').split('/').filter(Boolean).at(-1);
 function questions(){return [...data.words,...homework]}
 const ident=w=>JSON.stringify([w.kind||'vocab',w.number||w.word]);
 // Old imports remain on this browser. Public worksheet questions carry no learner results.
 const worksheetMarks=new Set(Array.isArray(records.homeworkImported)?records.homeworkImported.filter(id=>typeof id==='string'):[]);
 let assignedMarks=new Map(),reviewStats=new Map(),assignmentModule,assignmentSyncNote='';
 const assignmentURL=new URL('../assigned-mistakes.mjs?v=1',document.currentScript.src);
 const assigned=w=>assignmentModule?.isAssignmentPending(assignedMarks,w,reviewStats.get(ident(w))?.latest);
 let cloudWorksheetMarks=new Set(),reviewMistakes=new Set();
 const reviewedWrongCount=id=>reviewStats.get(id)?.wrong??0;
 const markedFromWorksheet=w=>w.kind==='homework'&&(worksheetMarks.has(ident(w))||cloudWorksheetMarks.has(w.number));
 const inWrongBook=w=>Boolean(assigned(w))||Boolean(records[ident(w)])||reviewMistakes.has(ident(w))||(w.kind==='homework'&&cloudWorksheetMarks.has(w.number));
 const duplicateHomework=w=>w.kind==='homework'&&w.answerType==='word'&&w.answer.join('')===w.word&&
  data.words.some(row=>(row.kind||'vocab')==='vocab'&&row.word===w.word);
 function addHomeworkStar(element){
  if(element.querySelector('.homework-star'))return;
  const star=document.createElement('span');
  star.className='homework-star';
  star.setAttribute('aria-label','作業寫錯');
  star.textContent='★ ';
  element.prepend(star);
 }
 const message=document.createElement('p');message.setAttribute('role','status');
 function persist(){try{localStorage.setItem(key,JSON.stringify(records));message.textContent='';return true}catch(e){message.textContent='錯題紀錄無法保存，請確認瀏覽器允許儲存資料。';return false}}
 function remember(w,practice){const id=ident(w),old=records[id];records[id]={word:w.word,kind:w.kind||'vocab',meaning:w.meaning,wrong:w.wrong,practice:practice==='shape'||old?.practice==='shape'?'shape':practice||old?.practice||'handwrite',count:(Number(old?.count)||0)+1,last:new Date().toISOString()};return persist()}
 function isShapeMistake(w){const r=records[ident(w)];return r?.practice==='shape'||(!r?.practice&&w.kind==='char'&&/\/nani-g5a-l10\/?$/.test(location.pathname))}
 function removeMistake(w){const id=ident(w),record=records[id];if(!record)return '';delete records[id];if(persist())return '已從本課錯題紀錄移除。';records[id]=record;return '瀏覽器無法儲存，這題仍保留在錯題紀錄。'}
 window.lessonMistakes={remember,showRecords};
 const toolbar=document.createElement('div');toolbar.className='row';
 const makeButton=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b};
 toolbar.append(makeButton('生字手寫測驗',()=>begin('char')),makeButton('語詞手寫測驗',()=>begin('vocab')),makeButton('形近字選擇測驗',()=>begin('shape')),makeButton('本課錯題紀錄',showRecords));
 byId('practice').prepend(toolbar,message);
 const reviewEntry=byId('handwritingReview');
 const usesParentReview=Boolean(reviewEntry);
 const editingLesson=document.documentElement.hasAttribute('data-parent-editor');
 if(editingLesson)import(assignmentURL.href).then(module=>module.mountAssignmentEditor({
  id:cloudLesson,host:byId('lesson-parent-settings'),words:data.words,label:annotatedWord
 })).catch(()=>{
  const status=document.createElement('p');status.textContent='指定錯題功能載入失敗，請重新開啟本課。';byId('lesson-parent-settings').append(status);
 });
 const reviewStatus=document.createElement('p');
 reviewStatus.setAttribute('role','status');
 let database;
 function reviewDatabase(){
  if(!database)database=new Promise((resolve,reject)=>{
   const request=indexedDB.open('chinese-handwriting-review:'+location.pathname.replace(/index\.html$/,'').replace(/\/$/,''),1);
   request.onupgradeneeded=()=>request.result.createObjectStore('attempts',{keyPath:'id',autoIncrement:true});
   request.onsuccess=()=>{
    const db=request.result;
    db.onversionchange=()=>{db.close();database=null};
    resolve(db);
   };
   request.onerror=()=>reject(request.error);
  }).catch(error=>{database=null;throw error});
  return database;
 }
 async function accessAttempts(mode,operation){
  const db=await reviewDatabase();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('attempts',mode);
   const request=operation(tx.objectStore('attempts'));
   tx.oncomplete=()=>resolve(request.result);
   tx.onabort=()=>reject(tx.error);
  });
 }
 async function syncLocalAttempts(){
  if(window.homeworkAccessState!=='allowed')throw Error('請先連線並核准孩子的裝置。');
  const cloud=await import(cloudURL.href);
  const attempts=await accessAttempts('readonly',store=>store.getAll());
  let count=0;
  for(const attempt of attempts.filter(a=>!a.cloudId)){
   const cloudId=await cloud.uploadAttempt(cloudLesson,attempt);
   await accessAttempts('readwrite',store=>store.put({...attempt,cloudId}));
   count++;
  }
  return count;
 }
 let reviewRevision=0;
 async function showHandwritingReview(){
  const revision=++reviewRevision;
  if(!reviewDialog.open)reviewDialog.showModal();
  parentArchive.replaceChildren(reviewStatus);
  parentArchive.append(makeButton('同步這台裝置的舊作答',async e=>{const b=e.currentTarget;b.disabled=true;reviewStatus.textContent='正在同步手寫作答…';try{const n=await syncLocalAttempts();reviewStatus.textContent=n?'已同步 '+n+' 題。家長可在另一台裝置登入查看。':'作答都已同步。';}catch(error){reviewStatus.textContent='同步失敗：'+error.message;}finally{b.disabled=false}}));
  const parentLink=document.createElement('a');parentLink.href=new URL('../../../devices/#handwriting-review-panel',location.href).href;parentLink.textContent='家長跨裝置審核入口';parentLink.target='_top';parentArchive.append(parentLink);
  reviewStatus.textContent='讀取作答紀錄中…';
  try{
   const attempts=await accessAttempts('readonly',store=>store.getAll());
   if(revision!==reviewRevision)return;
   reviewStatus.textContent=attempts.length?'紀錄保存在這台裝置的同一個瀏覽器。':'目前沒有已交卷的手寫紀錄。';
   const groups=new Map();
   for(const attempt of attempts.reverse()){
    if(!groups.has(attempt.questionId))groups.set(attempt.questionId,[]);
    groups.get(attempt.questionId).push(attempt);
   }
   const {summarizeHandwriting}=await import(summaryURL.href);
   if(revision!==reviewRevision)return;
   for(const [questionId,items] of groups){
    const latest=items[0];
    const pending=items.some(item=>item.grade==='pending');
    const stats=summarizeHandwriting(items).get(questionId);
    const needsPractice=stats?.latest?.grade==='wrong';
    const group=document.createElement('details');
    const heading=document.createElement('summary');
    heading.textContent=latest.expected+' · '+(pending?'待家長確認':needsPractice?'待複習':'已確認')+' · 累積寫錯 '+(stats?.wrong??0)+' 次 · '+items.length+' 次作答';
    group.append(heading);
    group.open=false;
    const chooser=document.createElement('label');chooser.textContent='選擇作答 ';
    const select=document.createElement('select');
    for(const [i,attempt] of items.entries()){
     const option=document.createElement('option');option.value=i;
     option.textContent=new Date(attempt.time).toLocaleString('zh-TW')+' · '+(attempt.grade==='wrong'?'確認寫錯':attempt.grade==='correct'?'確認答對':'待家長確認');
     select.append(option);
    }
    select.value=Math.max(0,items.findIndex(attempt=>attempt.grade==='pending'));
    const detail=document.createElement('div');chooser.append(select);group.append(chooser,detail);
    function renderLocalAttempt(){
     detail.replaceChildren();
     if(!group.open)return;
     const attempt=items[Number(select.value)];
     const row=document.createElement('article');
     const date=new Date(attempt.time).toLocaleString('zh-TW');
     const label=document.createElement('p');
     const grades={pending:'待家長確認',correct:'家長確認答對',wrong:'家長確認寫錯'};
     label.textContent=date+' · '+grades[attempt.grade]+' · '+attempt.question+' · 正解：'+attempt.expected;
     if(attempt.recognition)label.textContent+=' · '+recognitionMessage(attempt.recognition);
     const image=document.createElement('img');
     const url=URL.createObjectURL(attempt.image);
     image.onload=image.onerror=()=>URL.revokeObjectURL(url);
     image.src=url;
     image.alt='交卷時的手寫原稿';
     image.loading='lazy';
     image.style.cssText='display:block;width:min(100%,220px);height:auto;border:1px solid #e3bbd4;margin:6px 0';
     row.append(label,image);
     for(const [grade,caption] of [['correct','確認答對'],['wrong','確認寫錯']]){
      const button=makeButton(caption,()=>updateReview(row,store=>{
       const request=store.get(attempt.id);
       request.onsuccess=()=>{
        const current=request.result;
        if(current&&current.grade!==grade)store.put({...current,grade,mastered:false,reviewedLocalAt:Date.now()});
       };
       return request;
      }));
      button.disabled=attempt.grade===grade;
      row.append(button);
     }
     detail.append(row);
    }
    select.onchange=renderLocalAttempt;
    group.addEventListener('toggle',renderLocalAttempt);
    parentArchive.append(group);
   }
  }catch(error){
   if(revision===reviewRevision)reviewStatus.textContent='無法讀取手寫作答紀錄，請確認瀏覽器允許儲存資料。';
  }
 }
 async function updateReview(container,operation){
  const buttons=Array.from(container.querySelectorAll('button:not(:disabled)'));
  buttons.forEach(button=>{button.disabled=true});
  try{
   await accessAttempts('readwrite',operation);
   await showHandwritingReview();
  }catch(error){
   buttons.forEach(button=>{button.disabled=false});
   reviewStatus.textContent='確認結果沒有存下來，請再試一次。';
  }
 }
 const parentArchive=document.createElement('div');
 const reviewDialog=document.createElement('dialog');
 if(usesParentReview&&editingLesson){
  reviewDialog.setAttribute('aria-label','手寫作答與錯題');
  reviewDialog.append(makeButton('關閉作答紀錄',()=>reviewDialog.close()),parentArchive);
  reviewDialog.addEventListener('close',()=>{reviewRevision++});
  document.body.append(reviewDialog);
  reviewEntry.append(makeButton('查看手寫作答與錯題',showHandwritingReview));
 }
 const homeworkSection=byId('homework'), homeworkButtons=[];
 if(homeworkSection&&homework.length){
  byId('homeworkStart').onclick=()=>begin('homework');
  const list=byId('homeworkList');
  for(const [offset,question] of homework.entries()){
   if(duplicateHomework(question))continue;
   const item=document.createElement('li');
   const open=makeButton(question.number+'．'+question.word,()=>begin('homework',[data.words.length+offset]));
   homeworkButtons.push([open,question]);
   if(markedFromWorksheet(question))addHomeworkStar(open);
   item.append(open);
   list.append(item);
  }
 }

 const params=new URLSearchParams(location.search);
 const queued=params.get('quiz')==='review';
 const nextLessons=[...new Set((params.get('queue')||'').split(',').filter(id=>/^nani-g5a-l(?:0[1-9]|1[0-2])$/.test(id)&&id!==cloudLesson))];
 let autoReview=queued,lastReviewSync='',syncTimer;
 let flags={};
 const countTime=()=>new Date().toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 function reviewIndices(){const unique=new Set(),bank=questions();return bank.flatMap((w,i)=>{const id=ident(w);if(!inWrongBook(w)||unique.has(id))return [];unique.add(id);return [i]}).sort((a,b)=>reviewedWrongCount(ident(bank[b]))-reviewedWrongCount(ident(bank[a]))||a-b);}
 function recordSync(key,state){
  flags[key]=state;
  const states=Object.values(flags);
  if(states.length&&states.every(x=>x==='ready')){
   clearTimeout(syncTimer);lastReviewSync=countTime();
   if(autoReview&&!archive.hidden){autoReview=false;const items=reviewIndices();if(items.length){begin('mistakes',items);return;}}
  }
  renderRecords();
 }
 function nextReviewLink(){
  if(!queued)return null;
  const link=document.createElement('a');link.href=nextLessons.length?'../'+nextLessons[0]+'/?quiz=review&queue='+encodeURIComponent(nextLessons.slice(1).join(',')):'../../#all-review';
  link.textContent=nextLessons.length?'下一課待重練 →':'回到全部待重練';return link;
 }
 const archive=document.createElement('section');archive.hidden=true;byId('practice').before(archive);
 let recordsRevision=0,stopCloudMistakes=[],reviewSyncNote='',localAttempts=[],cloudAttempts=[],sharedAttempts=[],summaryModule;
 const summaryURL=new URL('../../scripts/handwriting-summary.mjs?v=family-review1',document.currentScript.src);
 const practiceCount=document.createElement('span');
 const quizCount=document.createElement('span');
 for(const node of [practiceCount,quizCount]){node.className='hint';node.style.marginInlineStart='.55em';}
 byId('word').after(practiceCount);
 byId('question').after(quizCount);
 let displayedQuizQuestion=null;
 function updateCounts(){
  const practice=data.words[Number(byId('wordSelect').value)];
  practiceCount.textContent=practice?'累積寫錯 '+reviewedWrongCount(ident(practice))+' 次':'';
  quizCount.textContent=displayedQuizQuestion?'累積寫錯 '+reviewedWrongCount(ident(displayedQuizQuestion))+' 次':'';
 }
 new MutationObserver(updateCounts).observe(byId('word'),{childList:true,characterData:true,subtree:true});
 function updateReviewStats(){
  if(summaryModule){
   reviewStats=summaryModule.summarizeHandwriting(summaryModule.mergeSharedHandwriting(localAttempts,cloudAttempts,sharedAttempts));
   reviewMistakes=new Set([...reviewStats].filter(([,stat])=>stat.latest?.grade==='wrong').map(([id])=>id));
  }
  updateCounts();renderRecords();
 }
 function stopMistakeReview(){
  clearTimeout(syncTimer);recordsRevision++;for(const stop of stopCloudMistakes)stop();stopCloudMistakes=[];
 }
 function closeRecords(){archive.hidden=true;}
 function refreshHandwritingMistakes(){
  if(editingLesson)return;
  stopMistakeReview();
  const revision=recordsRevision,current=()=>revision===recordsRevision;
  flags={shared:'loading',own:'loading',assigned:'loading',local:'loading',worksheet:homework.length?(worksheetFresh?'ready':'loading'):'ready'};
  syncTimer=setTimeout(()=>{if(!current())return;for(const key of Object.keys(flags))if(flags[key]==='loading')flags[key]='failed';renderRecords();},11000);
  const cloudImport=import(cloudURL.href);
  Promise.all([accessAttempts('readonly',store=>store.getAll()).catch(()=>[]),import(summaryURL.href),cloudImport]).then(async ([attempts,module,cloud])=>{
   const mapped=await Promise.all(attempts.map(async row=>row.cloudId?{...row,reviewKey:await cloud.reviewKey(row.cloudId)}:row));
   if(!current())return;
   localAttempts=mapped;summaryModule=module;updateReviewStats();recordSync('local','ready');
  }).catch(()=>{if(current())recordSync('local','failed');});
  if(window.homeworkAccessState!=='allowed'){
   cloudAttempts=[];sharedAttempts=[];assignedMarks.clear();assignmentSyncNote='';
   reviewSyncNote='等候裝置連線及核准，以同步跨裝置錯題。';
   for(const key of ['shared','own','assigned','worksheet'])flags[key]='failed';
   updateReviewStats();return;
  }
  reviewSyncNote='正在同步跨裝置錯題…';
  assignmentSyncNote='正在同步家長指定錯題…';renderRecords();
  import(assignmentURL.href).then(async module=>{
   const marks=await module.readAssignments(cloudLesson,'child');
   if(!current())return;
   assignmentModule=module;assignedMarks=module.parseAssignments(marks);assignmentSyncNote='';recordSync('assigned','ready');
  }).catch(()=>{
   if(!current())return;
   assignedMarks.clear();assignmentSyncNote='無法同步家長指定錯題，請連線後重試。';recordSync('assigned','failed');
  });
  const failed=()=>{
   if(!current())return;
   reviewSyncNote='無法同步跨裝置錯題。請連線後按「重新同步錯題」。';recordSync('shared','failed');
  };
  Promise.all([cloudImport,import(summaryURL.href)]).then(([cloud,module])=>{
   if(!current())return;
   const subscribe=(promise,onError)=>promise.then(stop=>{
    if(current())stopCloudMistakes.push(stop);else stop();
   }).catch(onError);
   let ownVersion=0;
   const ownFailed=()=>{if(current())recordSync('own','failed');};
   subscribe(cloud.watchOwnSubmissions(cloudLesson,async attempts=>{
    const ticket=++ownVersion;
    if(!current()||!attempts)return;
    try{
     const mapped=await Promise.all(attempts.map(async row=>({...row,reviewKey:await cloud.reviewKey(row.id)})));
     if(!current()||ticket!==ownVersion)return;
     summaryModule=module;cloudAttempts=mapped;updateReviewStats();recordSync('own','ready');
    }catch{ownFailed();}
   },ownFailed),ownFailed);
   subscribe(cloud.watchSharedReviews(cloudLesson,attempts=>{
    if(!current())return;
    if(!attempts){reviewSyncNote='等待連線，尚未確認最新跨裝置錯題。';renderRecords();return;}
    summaryModule=module;sharedAttempts=attempts;
    reviewSyncNote=attempts.length?'跨裝置錯題已同步。':'目前沒有跨裝置批改紀錄；舊紀錄可由家長開啟本課手寫審核同步。';
    updateReviewStats();recordSync('shared','ready');
   },failed),failed);
  }).catch(failed);
 }
 function showRecords(){
  panel('practice');archive.hidden=false;refreshHandwritingMistakes();renderRecords();
 }
 window.addEventListener('homework-access-change',refreshHandwritingMistakes);
 for(const event of ['pageshow','online'])window.addEventListener(event,refreshHandwritingMistakes);
 window.addEventListener('pagehide',stopMistakeReview);
 function renderRecords(){
  if(archive.hidden)return;
  archive.replaceChildren();
  const h=document.createElement('h2');h.textContent='本課錯題紀錄';archive.append(h);
  const note=document.createElement('p');note.textContent='家長指定與確認寫錯的題目可在此重練；本機錯題熟練後可自行移除。';archive.append(note);
  const visible=new Map(Object.entries(records).filter(([,r])=>r&&typeof r.word==='string'));
  for(const question of questions()){
   const id=ident(question);
   if(!inWrongBook(question)||visible.has(id))continue;
   visible.set(id,{word:question.word,kind:question.kind||'vocab',practice:'handwrite',count:1});
  }
  const items=[...visible];
  const ready=reviewIndices(),available=ready.length>0;
  const retry=makeButton('重練本課錯題',()=>{
   autoReview=false;
   const selected=reviewIndices();if(selected.length)begin('mistakes',selected);
  });
  retry.disabled=!available;
  archive.append(retry,makeButton('重新同步錯題',()=>{refreshWorksheet();refreshHandwritingMistakes();}));
  const syncStatus=document.createElement('p');syncStatus.setAttribute('role','status');syncStatus.textContent=[assignmentSyncNote,reviewSyncNote].filter(Boolean).join(' ');archive.append(syncStatus);
  const synced=Object.values(flags).every(state=>state==='ready')&&lastReviewSync;
  const waiting=Object.values(flags).some(state=>state==='loading');
  const summary=document.createElement('p');summary.setAttribute('role','status');
  summary.textContent=(synced?'待重練 '+ready.length+' 題｜最後同步 '+lastReviewSync:
   waiting?'正在同步錯題…':'尚未同步成功'+(lastReviewSync?'｜上次同步 '+lastReviewSync:''))+'。';
  archive.append(summary);
  if(!items.length&&synced){const p=document.createElement('p');p.textContent='已同步，目前沒有可重練的錯題。';archive.append(p);}
  const onward=nextReviewLink();if(onward)archive.append(onward);
  const activeAssignments=new Set(questions().filter(assigned).map(ident));
  for(const [id,r] of items){
   const row=document.createElement('p'),label=document.createElement('span');
   label.textContent=`${r.word} · ${r.practice==='shape'?'形近字選字':r.kind==='char'?'生字手寫':r.kind==='homework'?'作業補充':'語詞手寫'} · 累積寫錯 ${reviewedWrongCount(id)} 次${records[id]?.practice==='shape'?' · 選錯 '+records[id].count+' 次':''} `;
   const worksheet=homework.find(question=>ident(question)===id);
   if(worksheet&&markedFromWorksheet(worksheet))addHomeworkStar(label);
   row.append(label);
   if(records[id])row.append(makeButton('移除本機紀錄',()=>{if(confirm('確定已熟練，要移除本機錯題紀錄嗎？')){delete records[id];persist();renderRecords()}}));
   if(activeAssignments.has(id)){const source=document.createElement('small');source.textContent='（家長指定）';row.append(source)}
   if(reviewMistakes.has(id)){const source=document.createElement('small');source.textContent='（家長確認寫錯）';row.append(source)}
   else if(worksheet&&cloudWorksheetMarks.has(worksheet.number)){const source=document.createElement('small');source.textContent='（家長標記）';row.append(source)}
   archive.append(row);
  }
  archive.append(makeButton('返回練習',closeRecords));
 }
 let ids=[],pos=0,type='char',correct=0,recorded=false,points=[],drawing=false,revealed=false,pendingCount=0;
 function recognitionMessage(result){
  if(result.status==='reviewed-conflict')return '與先前寫錯的筆跡接近，待家長核對';
  if(result.status==='reviewed-similar')return '筆跡與家長先前確認答對的作答相似';
  if(result.status==='match')return '初步辨識為「'+result.text+'」，與答案相符';
  if(result.status==='different')return '初步辨識為「'+result.text+'」，與答案不同';
  return result.status==='uncertain'?'筆跡無法確認，待家長核對':'目前沒有足夠相似的已確認筆跡';
 }
 let quizRevision=0;
 const area=document.createElement('div');byId('options').after(area);
 let quizBank=[];
 function begin(kind,selected){stopWriting();closeRecords();type=kind;quizBank=questions();ids=selected||quizBank.map((w,i)=>i).filter(i=>kind==='shape'?quizBank[i].kind==='char':(quizBank[i].kind||'vocab')===kind&&!duplicateHomework(quizBank[i]));if(!ids.length)return;pos=0;correct=0;pendingCount=0;panel('quiz');show()}
 function markWrong(w,practice){if(!recorded){remember(w,practice);recorded=true}}
 function show(){const revision=++quizRevision;const w=quizBank[ids[pos]],shapeChoice=type==='shape'||(type==='mistakes'&&!assigned(w)&&isShapeMistake(w));recorded=false;revealed=false;points=[];drawing=false;byId('options').replaceChildren();area.replaceChildren();byId('feedback').textContent='';byId('next').hidden=true;byId('quizProgress').textContent=`第 ${pos+1} / ${ids.length} 題`;
  byId('quizBadge').textContent='② '+{char:'生字測驗',vocab:'語詞測驗',shape:'形近字測驗',mistakes:'錯題重練',homework:'作業補充'}[type];
  byId('question').textContent=shapeChoice?'選出正確的字：'+w.meaning+(pronunciationFor(w)?'（'+pronunciationFor(w)+'）':''):'請手寫：'+w.meaning;
  if(!shapeChoice&&w.kind==='char'){
   const reading=pronunciationFor(w);
   if(reading)byId('question').textContent='請手寫：'+(/[_＿]/.test(w.meaning)?w.meaning.replace(/[_＿]+/g,blank=>blank+'（'+reading+'）'):w.meaning+'（注音：'+reading+'）');
  }
  if(!shapeChoice&&(w.kind||'vocab')==='vocab'){
   const reading=pronunciationFor(w);
   byId('question').textContent=reading?'看注音寫語詞：'+reading:'語詞注音尚未設定，請先由家長補上。';
   const hint=document.createElement('p');hint.className='hint';hint.textContent='語意提示：'+w.meaning;area.append(hint);
  }
  displayedQuizQuestion=w;updateCounts();
  const expected=w.answer?.join(w.answerType==='word'?'':' ')||w.word;
  const answerLength=w.answer?.length||Array.from(w.word).length;
  const recognitionWord=w.answerType==='word'?w.answer.join(''):w.kind==='homework'?'':w.word;
  if(w.kind==='homework'){
   const instructions={word:'看注音寫國字',zhuyin:'寫出引號內國字的注音'};
   byId('question').textContent=(instructions[w.answerType]?instructions[w.answerType]+'｜':'')+w.prompt;
   if(markedFromWorksheet(w))addHomeworkStar(byId('question'));
  }
  if(shapeChoice){
   let locked=false;const choices=[w.word,w.wrong].sort(()=>Math.random()-.5);
   for(const text of choices){const b=makeButton(text,()=>{if(locked)return;if(text!==w.word){markWrong(w,'shape');b.disabled=true;byId('feedback').textContent='再看看字的部件，這題已加入錯題紀錄。';return}locked=true;if(!recorded)correct++;const removal=type==='mistakes'&&!recorded?removeMistake(w):'';byId('feedback').textContent='正確：'+annotatedWord(w)+(removal?' '+removal:'');for(const c of byId('options').children)c.disabled=true;byId('next').hidden=false});byId('options').append(b)}return;
  }
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','測驗手寫區');canvas.style.cssText='width:100%;max-width:520px;aspect-ratio:1;touch-action:none;display:block;margin:12px auto;background:#fffcfe';canvas.width=520;canvas.height=520;const ctx=canvas.getContext('2d');
  function draw(){ctx.clearRect(0,0,520,520);ctx.strokeStyle='#e3bbd4';ctx.lineWidth=1;const n=answerLength,cols=n<=2?n:Math.ceil(n/2),rows=Math.ceil(n/cols),s=Math.min(520/cols,520/rows);for(let i=0;i<n;i++){const x=(i%cols)*s,y=Math.floor(i/cols)*s;ctx.strokeRect(x,y,s,s);ctx.beginPath();ctx.moveTo(x+s/2,y);ctx.lineTo(x+s/2,y+s);ctx.moveTo(x,y+s/2);ctx.lineTo(x+s,y+s/2);ctx.stroke()}ctx.strokeStyle='#6336a0';ctx.lineWidth=3.5;ctx.lineCap='round';ctx.lineJoin='round';for(const stroke of points)for(let i=1;i<stroke.length;i++){ctx.beginPath();ctx.moveTo(...stroke[i-1]);ctx.lineTo(...stroke[i]);ctx.stroke()}}
  const reveal=makeButton(usesParentReview?'交卷並對答案':'對答案',async ()=>{
   if(!points.some(stroke=>stroke.length>1)||drawing||revealed)return;
   revealed=true;
   reveal.disabled=true;
   if(usesParentReview){
    let recognition={status:'unavailable'};
    if(recognitionWord&&window.lessonHandwritingPilot){try{recognition=window.lessonHandwritingPilot.recognize(points,recognitionWord)}catch{recognition={status:'uncertain'}}}
    const question=byId('question').textContent;
    const time=new Date().toISOString();
    byId('feedback').textContent='正在儲存手寫原稿…';
    try{
     const image=await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Canvas export failed'))));
     if(recognitionWord&&window.lessonHandwritingPilot){
      try{
       const history=await accessAttempts('readonly',store=>store.getAll());
       const comparison=await window.lessonHandwritingPilot.compareReviewed(image,recognitionWord,history,ident(w));
       if(comparison&&(recognition.status!=='match'||comparison.status==='reviewed-conflict'))recognition=comparison;
      }catch{/* Save the submission even when comparison is unavailable. */}
     }
     await accessAttempts('readwrite',store=>store.add({
      questionId:ident(w),question,expected,time,image,recognition,grade:'pending',mastered:false
     }));
    }catch(error){
     if(revision!==quizRevision||byId('quiz').hidden)return;
     revealed=false;
     reveal.disabled=false;
     byId('feedback').textContent='手寫原稿沒有存下來，請再按一次交卷。';
     return;
    }
    if(revision!==quizRevision||byId('quiz').hidden)return;
    let syncNote='';try{await syncLocalAttempts();syncNote='已同步，';}catch(error){syncNote='只存在此裝置；';}
    pendingCount++;
    byId('feedback').textContent='手寫原稿'+syncNote+'已保存。'+(window.lessonHandwritingPilot?recognitionMessage(recognition)+'；':'')+'待家長確認。';
    byId('next').hidden=false;
   }else yes.hidden=no.hidden=false;
   answer.textContent='正確答案：'+(w.kind==='homework'?expected:annotatedWord(w));
   answer.hidden=false;
  });reveal.disabled=true;
  let pointer=null,rect=null;
  function point(e){return[(e.clientX-rect.left)/rect.width*520,(e.clientY-rect.top)/rect.height*520]}
  canvas.addEventListener('pointerdown',e=>{if(pointer!==null||revealed||(byId('penOnly').checked&&e.pointerType!=='pen')||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();pointer=e.pointerId;rect=canvas.getBoundingClientRect();drawing=true;points.push([point(e)]);canvas.setPointerCapture(pointer);reveal.disabled=true});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!drawing)return;e.preventDefault();const p=point(e);if(p.every(v=>v>=0&&v<=520)){points[points.length-1].push(p);draw()}});
  const finish=e=>{if(e.pointerId!==pointer)return;drawing=false;pointer=null;reveal.disabled=!points.some(s=>s.length>1)};
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,finish);
  for(const evt of ['touchstart','touchmove'])canvas.addEventListener(evt,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  const answer=document.createElement('p');answer.hidden=true;answer.style.cssText='font-family:MOEKai,serif;font-size:30px';
  let graded=false;
  function grade(ok){if(!revealed||graded)return;graded=true;let removal='';if(ok&&type==='mistakes'&&records[ident(w)])removal=removeMistake(w);if(ok){correct++;byId('reward').showModal();byId('rewardImg').src='../../../images/asset_7c3d93f72a48abe3.png';byId('voice').src='../../../media/asset_b2fbc9cc46336d05.mp3';byId('voice').play().catch(()=>{})}else markWrong(w);yes.disabled=no.disabled=true;byId('feedback').textContent=ok?(removal||'已標記答對。'):'已加入本課錯題紀錄。';byId('next').hidden=false}
  const yes=makeButton('我寫對了',()=>grade(true)),no=makeButton('需要再練習',()=>grade(false));yes.hidden=no.hidden=true;
  const clear=makeButton('清除重寫',()=>{if(revealed)return;points=[];undone.length=0;draw();reveal.disabled=true});
  const undone=[];
  const undo=makeButton('復原',()=>{if(!revealed&&!drawing&&points.length){undone.push(points.pop());draw();reveal.disabled=!points.some(s=>s.length>1)}}),redo=makeButton('重做',()=>{if(!revealed&&!drawing&&undone.length){points.push(undone.pop());draw();reveal.disabled=!points.some(s=>s.length>1)}});
  canvas.addEventListener('pointerdown',()=>{if(drawing)undone.length=0});
  const tip=document.createElement('p');tip.className='hint';tip.textContent=usesParentReview?'交卷時會先保存手寫原稿，再顯示答案。':'寫完按「對答案」，由自己或家長核對後標記；不自動判斷字形。';if(usesParentReview&&recognitionWord&&window.lessonHandwritingPilot?.supports(recognitionWord)){const badge=document.createElement('p');badge.className='badge';badge.textContent='本題支援自動辨識試用';area.append(badge)}area.append(canvas,undo,redo,clear,reveal,answer,yes,no,tip);draw();
 }
 byId('next').onclick=()=>{if(++pos<ids.length)show();else{panel('result');area.replaceChildren();byId('score').textContent=pendingCount?`本次已交卷 ${pendingCount} 題，待家長確認。`:`本次答對 ${correct} / ${ids.length} 題`;byId('review').replaceChildren(...(pendingCount?[]:[makeButton('查看本課錯題紀錄',showRecords)]));byId('retry').hidden=type==='mistakes'&&!ids.some(i=>inWrongBook(quizBank[i]));if(byId('retryWrong'))byId('retryWrong').hidden=true;const onward=nextReviewLink();if(onward)byId('review').append(onward)}};
 byId('retry').onclick=()=>{const remaining=type==='mistakes'?ids.filter(i=>inWrongBook(quizBank[i])):ids.slice();if(remaining.length)begin(type,remaining)};
 byId('back').onclick=()=>{quizRevision++;drawing=false;panel('practice');area.replaceChildren()};
 start=()=>begin(mode);byId('start').onclick=start;
 const previousProgress=progress;progress=()=>{previousProgress();byId('start').disabled=false;byId('start').textContent='直接開始'+(mode==='char'?'生字':'語詞')+'手寫測驗 →'};progress();
 let worksheetFresh=false,refreshWorksheet=()=>{};
 if(homeworkSection&&homework.length&&document.currentScript?.src){
  const lesson=location.pathname.replace(/index\.html$/,'').split('/').filter(Boolean).at(-1);
  const allowed=new Set(homework.map(row=>row.number));
  const path=new URL('../../scripts/worksheet-review.js?v=lesson12-cloud1',document.currentScript.src);
  let epoch=0, syncing=false, stop=null;
  const update=nums=>{
    cloudWorksheetMarks=new Set(nums.filter(n=>allowed.has(n)));
    for(const [button,w] of homeworkButtons)if(markedFromWorksheet(w))addHomeworkStar(button);else button.querySelector('.homework-star')?.remove();
    const active=quizBank[ids[pos]],heading=byId('question');
    if(active?.kind==='homework'){if(markedFromWorksheet(active))addHomeworkStar(heading);else heading.querySelector('.homework-star')?.remove();}
    if(!archive.hidden)renderRecords();
  };
  const stopSync=()=>{worksheetFresh=false;epoch++;syncing=false;stop?.();stop=null;if(cloudWorksheetMarks.size)update([]);};
  const sync=()=>{
    if(window.homeworkAccessState!=='allowed'){stopSync();return;}
    if(syncing)return;
    syncing=true;const myEpoch=++epoch;
    import(path.href).then(async m=>{
      if(myEpoch!==epoch||!m.worksheetLessonId.test(lesson))return;
      const disconnect=await m.watchWorksheetMarks(lesson,s=>{if(myEpoch===epoch){worksheetFresh=s.online;update(s.online?s.questions:[]);recordSync('worksheet',s.online?'ready':'loading');}},()=>{if(myEpoch===epoch){worksheetFresh=false;stopSync();recordSync('worksheet','failed');}});
      if(myEpoch===epoch)stop=disconnect;else disconnect();
    }).catch(()=>{if(myEpoch===epoch)stopSync();});
  };
  refreshWorksheet=()=>{stopSync();sync();};
  window.addEventListener('homework-access-change',sync);
  // Firestore's browser default cache is memory-only: never write cloud marks to localStorage.
  window.addEventListener('pagehide',stopSync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('online',sync);
  sync();
 }
 refreshHandwritingMistakes();
 const requested=params.get('quiz');if(['char','vocab','shape'].includes(requested))begin(requested);else if(requested==='mistakes'||queued)showRecords();else if(requested==='homework'&&homework.length)begin('homework');
})();
