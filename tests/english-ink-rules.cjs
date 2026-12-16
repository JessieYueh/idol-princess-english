const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {doc,collection,getDocs,getDoc,setDoc,updateDoc,serverTimestamp,runTransaction}=require('firebase/firestore');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const assert=require('node:assert/strict');

test('English ink is private, retry-safe and only parents can grade',async()=>{
  const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:readFileSync('firestore.rules','utf8')}});
  try {
    const id='child123456789012345678901';
    const client=(uid,provider='anonymous')=>env.authenticatedContext(uid,{firebase:{sign_in_provider:provider}}).firestore();
    const child=client(id),other=client('otherDevice'),parent=client('englishParent','google.com');
    const unknown=client('unknown');
    await env.withSecurityRulesDisabled(async ctx=>{
      for(const path of ['homeworkAdmins/englishParent','homeworkDevices/'+id,'homeworkDevices/otherDevice']){
        await setDoc(doc(ctx.firestore(),path),{enabled:true});
      }
    });
    const daily='englishDailyInk/'+id+'_'+'a'.repeat(64);
    const row={owner:id,date:'2026-12-16',word:'classroom',image:'data:image/png;base64,AAAA',grade:null,createdAt:serverTimestamp()};
    await assertFails(setDoc(doc(other,daily),row));
    await assertSucceeds(setDoc(doc(child,daily),row));
    await assertFails(getDocs(collection(child,'englishDailyInk')));
    await assertSucceeds(getDocs(collection(parent,'englishDailyInk')));
    const grade={grade:false,reviewedAt:serverTimestamp()};
    for(const lesson of ['l3','l4']){
      const path='schoolEnglish/'+lesson+'/results/abcdefghijklmno12345';
      const submit=()=>runTransaction(child,async tx=>{
        const ref=doc(child,path);
        if((await tx.get(ref)).exists())return;
        tx.set(ref,{question:'e1',result:null,grade:null,createdAt:serverTimestamp()});
        tx.set(doc(child,path+'/private/answer'),{owner:id,response:'',ink:'[[[0.1,0.2]]]'});
      });
      await assertSucceeds(submit());
      await assertFails(updateDoc(doc(child,path),grade));
      await assertSucceeds(updateDoc(doc(parent,path),grade));
      await assertSucceeds(submit());
      assert.equal((await getDoc(doc(child,path))).data().grade,false);
      for(const db of [unknown,other])await assertFails(getDoc(doc(db,path+'/private/answer')));
      await assertSucceeds(getDoc(doc(parent,path+'/private/answer')));
    }
    for(const db of [unknown,other])await assertFails(getDoc(doc(db,daily)));
    await assertFails(updateDoc(doc(child,daily),grade));
    await assertFails(updateDoc(doc(parent,daily),{...grade,word:'cheese'}));
    await assertSucceeds(updateDoc(doc(parent,daily),grade));
    await assertSucceeds(updateDoc(doc(parent,daily),{grade:true,reviewedAt:serverTimestamp()}));
    assert.equal((await getDoc(doc(child,daily))).data().grade,true);
    await env.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),'homeworkDevices',id),{enabled:false}));
    await assertFails(getDoc(doc(child,daily)));
  } finally {await env.cleanup();}
});
