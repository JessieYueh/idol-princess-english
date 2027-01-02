const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {doc,collection,getDocs,getDoc,setDoc,updateDoc,deleteDoc,writeBatch,serverTimestamp}=require('firebase/firestore');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
test('registered review units: private ink, exact questions, family grades and independent progress',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:readFileSync('firestore.rules','utf8')}});
 try{
 await env.clearFirestore();
 const user='deviceA01234567890123456',otherId='deviceB01234567890123456',parentId='parent01234567890123456';
 const device=(uid,provider='anonymous')=>env.authenticatedContext(uid,{firebase:{sign_in_provider:provider}}).firestore();
 const child=device(user),other=device(otherId),parent=device(parentId,'google.com'),unknown=device('unapproved'),publicDb=env.unauthenticatedContext().firestore();
 await env.withSecurityRulesDisabled(async ctx=>{for(const path of ['homeworkDevices/'+user,'homeworkDevices/'+otherId,'homeworkAdmins/'+parentId])await setDoc(doc(ctx.firestore(),path),{enabled:true})});
 const {stats,wrongIds}=await import('../scripts/weekly-review/stats.mjs');
 const cid=i=>'1234567890123456789'+i, ink='[[[0.1,0.2],[0.2,0.4]]]';
 const path=(course,i)=>'weeklyReview/'+course+'/attempts/'+cid(i);
 const write=(db,course,i,question,result=null,owner=user,extra={})=>{const batch=writeBatch(db);batch.set(doc(db,path(course,i)),{question,result,grade:null,createdAt:serverTimestamp(),...extra});batch.set(doc(db,path(course,i)+'/private/answer'),{owner,ink});return batch.commit()};
 const rows=async(db,course)=>(await getDocs(collection(db,'weeklyReview/'+course+'/attempts'))).docs.map(x=>({id:x.id,...x.data()}));
 for(const [course,q] of [['zh-20261225','q01'],['en-20261225','q13'],['zh-20270101','q01'],['en-20270101','q09']]){
  await assertFails(write(unknown,course,1,q));await assertFails(write(child,course,1,'q99'));
  await assertFails(write(child,course,1,q,null,otherId));await assertFails(write(child,course,1,q,null,user,{extra:true}));
  await assertFails(setDoc(doc(child,path(course,1)),{question:q,result:null,grade:null,createdAt:serverTimestamp()}));
  await assertSucceeds(write(child,course,1,q));
  for(const db of [publicDb,unknown])await assertFails(getDocs(collection(db,'weeklyReview/'+course+'/attempts')));
  await assertFails(getDoc(doc(other,path(course,1)+'/private/answer')));
  await assertSucceeds(getDoc(doc(child,path(course,1)+'/private/answer')));await assertSucceeds(getDoc(doc(parent,path(course,1)+'/private/answer')));
  await assertFails(updateDoc(doc(child,path(course,1)),{grade:false,reviewedAt:serverTimestamp()}));
  await assertFails(updateDoc(doc(parent,path(course,1)),{question:'q99',grade:false,reviewedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(parent,path(course,1)),{grade:false,reviewedAt:serverTimestamp()}));
  assert.deepEqual(wrongIds(await rows(other,course)),[q]);assert.equal(stats(await rows(other,course)).get(q).wrong,1);
  await assertSucceeds(write(child,course,2,q));
  assert.deepEqual(wrongIds(await rows(other,course)),[q]);assert.equal(stats(await rows(other,course)).get(q).wrong,1);
  await assertSucceeds(updateDoc(doc(parent,path(course,2)),{grade:true,reviewedAt:serverTimestamp()}));
  const reread=await rows(other,course);assert.deepEqual(wrongIds(reread),[]);assert.equal(stats([...reread,...reread]).get(q).wrong,1);
  await assertFails(deleteDoc(doc(child,path(course,1))));
  await assertFails(updateDoc(doc(parent,path(course,1)+'/private/answer'),{owner:otherId}));
 }
 await assertSucceeds(write(child,'school-spelling',1,'w01',false));
 assert.deepEqual(wrongIds(await rows(other,'school-spelling')),['w01']);
 await assertSucceeds(write(child,'school-spelling',2,'w01',true));
 assert.deepEqual(wrongIds(await rows(other,'school-spelling')),[]);
 assert.equal((await rows(other,'zh-20261225')).length,2);assert.equal((await rows(other,'en-20261225')).length,2);
 const typed=(db,course,i,question,result,answer,owner=user,meta={})=>{const batch=writeBatch(db);batch.set(doc(db,path(course,i)),{question,result,grade:null,createdAt:serverTimestamp(),...meta});batch.set(doc(db,path(course,i)+'/private/answer'),{owner,...answer});return batch.commit()};
 for(const [course,q,result] of [['en-20261225','q13',null],['en-20270101','q09',null],['school-spelling','w02',false]]){
  const data={response:'sunny'};
  for(const bad of [{response:''},{response:'   \n '},{response:123},{response:'a'.repeat(241)},{response:'sunny',ink},{response:'sunny',extra:true},{}])await assertFails(typed(child,course,3,q,result,bad));
  await assertFails(typed(unknown,course,3,q,result,data));await assertFails(typed(child,course,3,q,result,data,otherId));await assertFails(typed(child,course,3,q,result,data,user,{response:'leak'}));
  await assertSucceeds(typed(child,course,3,q,result,data));
  const privateRef=db=>doc(db,path(course,3)+'/private/answer');
  for(const db of [other,unknown,publicDb])await assertFails(getDoc(privateRef(db)));
  assert.equal((await getDoc(privateRef(child))).data().response,'sunny');assert.equal((await getDoc(privateRef(parent))).data().response,'sunny');
  assert.equal((await rows(other,course)).find(r=>r.id===cid(3)).response,undefined);
  await assertFails(updateDoc(privateRef(child),{response:'different'}));await assertFails(updateDoc(privateRef(parent),{owner:otherId}));await assertFails(deleteDoc(privateRef(child)));
  await assertFails(updateDoc(doc(child,path(course,3)),{grade:true,reviewedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(parent,path(course,3)),{grade:false,reviewedAt:serverTimestamp()}));
  assert.ok(wrongIds(await rows(other,course)).includes(q));
  await assertSucceeds(typed(child,course,4,q,course==='school-spelling'?true:null,{response:'It is sunny.\nI like music.'}));
  await assertSucceeds(updateDoc(doc(parent,path(course,4)),{grade:true,reviewedAt:serverTimestamp()}));
  assert.ok(!wrongIds(await rows(other,course)).includes(q));
 }
 await assertFails(typed(child,'zh-20261225',3,'q01',null,{response:'sunny'}));
 await assertFails(typed(child,'en-20261225',5,'q01',true,{response:'sunny'}));
 await assertFails(write(child,'zh-20270101',5,'q25'));
 await assertFails(write(child,'en-20270101',5,'q21'));
 await assertFails(write(child,'zh-20270108',1,'q01'));
 await assertFails(typed(child,'zh-20270101',3,'q01',null,{response:'generic'}));
 for(const [course,choice,writing] of [['zh-20270101','q04','q01'],['en-20270101','q11','q09']]){
   await assertSucceeds(setDoc(doc(child,path(course,6)),{question:choice,result:true,grade:null,createdAt:serverTimestamp()}));
   await assertFails(setDoc(doc(child,path(course,7)),{question:choice,result:null,grade:null,createdAt:serverTimestamp()}));
   await assertFails(setDoc(doc(child,path(course,7)),{question:writing,result:true,grade:null,createdAt:serverTimestamp()}));
   await assertFails(updateDoc(doc(parent,path(course,6)),{grade:false,reviewedAt:serverTimestamp()}));
 }
 assert.equal((await rows(other,'zh-20261225')).length,2);
 assert.equal((await rows(other,'en-20261225')).length,4);
 await assertFails(setDoc(doc(child,'homework/gept/words/sunny'),{tries:1,correct:true,firstResult:true,firstDate:'2026-12-25',updatedAt:serverTimestamp(),extra:true}));
 }finally{await env.cleanup()}
});
