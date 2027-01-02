import {context} from '../homework-cloud.js?v=runtime-config1';
import {banks} from './banks.mjs?v=20270101';
const col=(d,db,course)=>d.collection(db,'weeklyReview',course,'attempts');
function validate(course,q){if(!banks[course]?.questions.some(x=>x.id===q.id))throw Error('未登記題目')}
async function child(){
 if(window.homeworkAccessState!=='allowed')throw Error('裝置尚未核准');
 const ctx=await context('child');
 if(!ctx.auth.currentUser?.isAnonymous)throw Error('裝置登入失效');
 return ctx;
}
export async function watch(course,callback,error){
 if(!banks[course])throw Error('未登記單元');
 const {d,db}=await child();
 return d.onSnapshot(col(d,db,course),{includeMetadataChanges:true},s=>callback(s.metadata.fromCache?null:s.docs.filter(x=>!x.metadata.hasPendingWrites).map(x=>({id:x.id,...x.data()}))),error);
}
export async function submit(course,q,result,answer){
 validate(course,q);
 const {d,db,auth}=await child();
 const ref=d.doc(col(d,db,course));
 const batch=d.writeBatch(db);
 batch.set(ref,{question:q.id,result,grade:null,createdAt:d.serverTimestamp()});
 if(q.kind==='write'){
  if(!answer||Object.keys(answer).length!==1||!(typeof answer.ink==='string'||(!course.startsWith('zh-')&&typeof answer.response==='string'&&answer.response.trim()&&answer.response.length<=240)))throw Error('作答格式錯誤');
  batch.set(d.doc(ref,'private','answer'),{owner:auth.currentUser.uid,...answer});
 }
 await batch.commit();
 return ref.id;
}
export async function parentAttempts(course){
 if(!banks[course])throw Error('未登記單元');
 const {d,db}=await context('parent');
 const snap=await d.getDocsFromServer(col(d,db,course));
 return {d,docs:snap.docs.sort((a,b)=>b.data().createdAt.toMillis()-a.data().createdAt.toMillis())};
}
export async function grade(doc,value,d){await d.updateDoc(doc.ref,{grade:value,reviewedAt:d.serverTimestamp()})}
