import {context} from './homework-cloud.js?v=runtime-config1';
const lessonPattern=/^nani-g5a-l(0[1-9]|1[0-2])$/;
// The shared document ID does not expose the original device ID.
export async function reviewKey(sourceId){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sourceId));
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}
const sharedCollection=(d,db,lesson)=>d.collection(db,'lessonHandwritingReviews',lesson,'attempts');
const sharedRow=(row,grade,reviewedAt)=>({questionId:row.questionId,grade,createdAt:row.createdAt,reviewedAt});
const time=value=>value?.toMillis?.()??0;
export async function watchSharedReviews(lesson,onRows,onError){
 if(!lessonPattern.test(lesson))throw Error('課別格式錯誤。');
 const {auth,db,d}=await context('child');
 if(!auth.currentUser?.isAnonymous||window.homeworkAccessState!=='allowed')throw Error('請先核准這台裝置並連線。');
 return d.onSnapshot(sharedCollection(d,db,lesson),{includeMetadataChanges:true},snap=>{
  onRows(snap.metadata.fromCache?null:snap.docs.map(x=>({id:x.id,...x.data()})));
 },onError);
}
// Idempotent migration from reviewed submissions. A concurrent new grade wins.
export async function syncSharedReviews(lesson,rows){
 if(!lessonPattern.test(lesson))throw Error('課別格式錯誤。');
 const {auth,db,d}=await context('parent');
 if(!auth.currentUser)throw Error('請先以家長帳號登入。');
 const collection=sharedCollection(d,db,lesson);
 const reviewed=rows.filter(row=>row.lesson===lesson&&['correct','wrong'].includes(row.grade)&&time(row.reviewedAt)&&row.questionId);
 if(!reviewed.length)return;
 const current=await d.getDocsFromServer(collection);
 const known=new Map(current.docs.map(item=>[item.id,time(item.data().reviewedAt)]));
 const sources=await Promise.all(reviewed.map(async row=>({row,key:await reviewKey(row.id)})));
 const work=sources.filter(({row,key})=>(known.get(key)??0)<time(row.reviewedAt));
 for(let i=0;i<work.length;i+=5){
  await Promise.all(work.slice(i,i+5).map(({row,key})=>d.runTransaction(db,async tx=>{
   const ref=d.doc(collection,key),previous=(await tx.get(ref)).data();
   if(time(previous?.reviewedAt)>=time(row.reviewedAt))return;
   tx.set(ref,sharedRow(row,row.grade,row.reviewedAt));
  })));
 }
}
async function imageText(blob){
 const url=URL.createObjectURL(blob);
 try{
  const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url});
  const canvas=document.createElement('canvas');canvas.width=400;canvas.height=400;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,400,400);ctx.drawImage(img,0,0,400,400);
  const result=canvas.toDataURL('image/jpeg',.67);
  if(result.length>230000)throw Error('手寫圖檔過大，無法同步。');
  return result;
 }finally{URL.revokeObjectURL(url)}
}
export async function uploadAttempt(lesson,attempt){
 if(!lessonPattern.test(lesson)||!Number.isInteger(attempt.id)||attempt.id<1)throw Error('作答紀錄格式錯誤。');
 const {auth,db,d}=await context('child');const uid=auth.currentUser?.uid;
 if(!uid||!auth.currentUser.isAnonymous||window.homeworkAccessState!=='allowed')throw Error('請先核准這台裝置並連線。');
 const id=uid+'_'+lesson+'_'+attempt.id;
 const ref=d.doc(db,'handwritingSubmissions',id);
 const image=await imageText(attempt.image);
 const row={deviceId:uid,lesson,questionId:String(attempt.questionId).slice(0,120),
  question:String(attempt.question).slice(0,240),expected:String(attempt.expected).slice(0,80),
  image,grade:'pending',createdAt:d.serverTimestamp()};
 await d.setDoc(ref,row);
 return id;
}
export async function listOwnSubmissions(lesson){
 if(lesson!==undefined&&!lessonPattern.test(lesson))throw Error('課別格式錯誤。');
 const {auth,db,d}=await context('child');const uid=auth.currentUser?.uid;
 if(!uid||!auth.currentUser.isAnonymous||window.homeworkAccessState!=='allowed')throw Error('請先核准這台裝置並連線。');
 const q=d.query(d.collection(db,'handwritingSubmissions'),d.where('deviceId','==',uid));
 const s=await d.getDocsFromServer(q);
 return s.docs.map(x=>({id:x.id,...x.data()})).filter(row=>lesson===undefined||row.lesson===lesson);
}
export async function watchOwnSubmissions(lesson,onRows,onError){
 if(!lessonPattern.test(lesson))throw Error('課別格式錯誤。');
 const {auth,db,d}=await context('child');const uid=auth.currentUser?.uid;
 if(!uid||!auth.currentUser.isAnonymous||window.homeworkAccessState!=='allowed')throw Error('請先核准這台裝置並連線。');
 const q=d.query(d.collection(db,'handwritingSubmissions'),d.where('deviceId','==',uid));
 return d.onSnapshot(q,{includeMetadataChanges:true},snap=>{
  onRows(snap.metadata.fromCache?null:snap.docs.map(x=>({id:x.id,...x.data()})).filter(row=>row.lesson===lesson));
 },onError);
}
export async function listSubmissions(lesson){
 if(lesson!==undefined&&!/^nani-g5a-l(?:0[1-9]|1[012])$/.test(lesson))throw Error('課次不正確。');
 const {auth,db,d}=await context('parent');
 if(!auth.currentUser)throw Error('請先以家長帳號登入。');
 const items=d.collection(db,'handwritingSubmissions');
 const s=await d.getDocsFromServer(lesson?d.query(items,d.where('lesson','==',lesson)):items);
 return s.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0));
}
export async function gradeSubmission(id,grade){
 if(!/^[A-Za-z0-9_-]{20,80}_nani-g5a-l(0[1-9]|1[0-2])_[1-9][0-9]{0,8}$/.test(id)||!['correct','wrong'].includes(grade))throw Error('審核資料格式錯誤。');
 const {db,d}=await context('parent');
 const ref=d.doc(db,'handwritingSubmissions',id),key=await reviewKey(id);
 await d.runTransaction(db,async tx=>{
  const row=(await tx.get(ref)).data();
  if(!row||!lessonPattern.test(row.lesson)||!row.questionId)throw Error('找不到作答題目。');
  const reviewedAt=d.serverTimestamp();
  tx.update(ref,{grade,reviewedAt});
  tx.set(d.doc(sharedCollection(d,db,row.lesson),key),sharedRow(row,grade,reviewedAt));
 });
 try{return (await d.getDocFromServer(ref)).data()?.reviewedAt;}
 catch{return d.Timestamp.now();}
}
