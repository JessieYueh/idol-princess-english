import {context} from './homework-cloud.js?v=runtime-config1';
const lessonPattern=/^nani-g5a-l(0[1-9]|1[0-2])$/;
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
 if(!lessonPattern.test(lesson))throw Error('課別格式錯誤。');
 const {auth,db,d}=await context('child');const uid=auth.currentUser?.uid;
 if(!uid||!auth.currentUser.isAnonymous||window.homeworkAccessState!=='allowed')throw Error('請先核准這台裝置並連線。');
 const q=d.query(d.collection(db,'handwritingSubmissions'),d.where('deviceId','==',uid));
 const s=await d.getDocsFromServer(q);
 return s.docs.map(x=>({id:x.id,...x.data()})).filter(row=>row.lesson===lesson);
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
 const ref=d.doc(db,'handwritingSubmissions',id);
 await d.updateDoc(ref,{grade,reviewedAt:d.serverTimestamp()});
 try{return (await d.getDocFromServer(ref)).data()?.reviewedAt;}
 catch{return d.Timestamp.now();}
}
