const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {doc,collection,getDocs,getDoc,setDoc,updateDoc,serverTimestamp}=require('firebase/firestore');
const fs=require('node:fs');const {test}=require('node:test');
const assert=require('node:assert/strict');
test('approval, sync row integrity, first result retention and owner-only admin',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
 try {
 const p=env.authenticatedContext('owner',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const other=env.authenticatedContext('notOwner',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const uid=i=>'abcdefghijklmno0123456789'+i;
 const anon=i=>env.authenticatedContext(uid(i),{firebase:{sign_in_provider:'anonymous'}}).firestore();
 const ipad=anon(1),iphone=anon(2),stranger=anon(3);
 const g=(db,...extra)=>doc(db,'homework','gept',...extra);
 const list=db=>collection(db,'homework','gept','words');
 const device=(db,i)=>doc(db,'homeworkDevices',uid(i));
 const admin=db=>doc(db,'homeworkAdmins','owner');
 const row=(correct,extra={})=>({correct,firstResult:correct,firstDate:'2026-12-12',tries:1,updatedAt:serverTimestamp(),...extra});
 await assertFails(setDoc(admin(p),{enabled:true}));
 await env.withSecurityRulesDisabled(ctx=>setDoc(admin(ctx.firestore()),{enabled:true}));
 await assertFails(getDoc(admin(other)));
 await assertSucceeds(getDoc(admin(p)));
 await assertFails(getDocs(list(ipad)));
 await assertSucceeds(getDoc(device(ipad,1)));
 await assertFails(getDoc(device(ipad,2)));
 await assertFails(getDocs(collection(ipad,'homeworkDevices')));
 await assertFails(setDoc(device(ipad,1),{enabled:true,name:'iPad',updatedAt:serverTimestamp()}));
 await assertFails(setDoc(device(other,1),{enabled:true,name:'iPad',updatedAt:serverTimestamp()}));
 await assertSucceeds(setDoc(device(p,1),{enabled:true,name:'iPad',updatedAt:serverTimestamp()}));
 await assertSucceeds(setDoc(device(p,2),{enabled:true,name:'iPhone',updatedAt:serverTimestamp()}));
 await assertFails(setDoc(g(ipad),{startDate:'2026-12-12',createdAt:serverTimestamp()}));
 await assertSucceeds(setDoc(g(p),{startDate:'2026-12-12',createdAt:serverTimestamp()}));
 await assertFails(updateDoc(g(p),{startDate:'2026-12-20'}));
 await assertSucceeds(getDoc(g(ipad)));
 await assertFails(getDoc(g(stranger)));
 await assertFails(setDoc(g(ipad,'words','library'),row(false,{extra:'bad field'})));
 await assertFails(setDoc(g(ipad,'words','library'),row(false,{tries:2})));
 await assertSucceeds(setDoc(g(ipad,'words','library'),row(false)));
 assert.equal((await assertSucceeds(getDoc(g(iphone,'words','library')))).data().correct,false);
 await assertFails(setDoc(g(iphone,'words','library'),row(true,{tries:2})));
 await assertSucceeds(setDoc(g(iphone,'words','library'),row(true,{tries:2,firstResult:false})));
 const shared=(await assertSucceeds(getDoc(g(ipad,'words','library')))).data();
 assert.equal(shared.correct,true);assert.equal(shared.firstResult,false);assert.equal(shared.tries,2);
 await assertSucceeds(updateDoc(device(p,1),{enabled:false,updatedAt:serverTimestamp()}));
 await assertSucceeds(getDoc(device(ipad,1)));
 await assertFails(getDocs(list(ipad)));
 await assertFails(setDoc(g(ipad,'words','teacher'),row(true)));
 await assertSucceeds(getDocs(list(iphone)));
 await assertFails(getDoc(doc(iphone,'something','else')));
 }finally{await env.cleanup();}
});

test('worksheet review is readable on approved devices and writable only in the parent role',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
 try{
  const parentUid='worksheet-fixture-parent';
  const deviceUid='worksheet-fixture-device';
  const auth=(uid,sign_in_provider)=>env.authenticatedContext(uid,{firebase:{sign_in_provider}}).firestore();
  const parent=auth(parentUid,'google.com'), child=auth(deviceUid,'anonymous'), guest=env.unauthenticatedContext().firestore();
  const review=(db,id='nani-g5a-l07')=>doc(db,'worksheetReview',id);
  await env.withSecurityRulesDisabled(async ctx=>{
   const fixture=ctx.firestore();
   await setDoc(doc(fixture,'homeworkAdmins',parentUid),{enabled:true});
   await setDoc(doc(fixture,'homeworkDevices',deviceUid),{enabled:true,name:'Fixture tablet'});
  });
  const record=(questions='101,102')=>({questions,updatedAt:serverTimestamp()});
  await assertSucceeds(setDoc(review(parent),record()));
  assert.equal((await assertSucceeds(getDoc(review(child)))).data().questions,'101,102');
  await assertFails(getDoc(review(guest)));
  await assertFails(getDocs(collection(parent,'worksheetReview')));
  await assertFails(setDoc(review(child),record()));
  await assertFails(setDoc(review(parent,'not-a-lesson'),record()));
  await assertFails(setDoc(review(parent),record('ordinary unnumbered words')));
  await assertSucceeds(setDoc(review(parent),record('')));
  assert.equal((await assertSucceeds(getDoc(review(child)))).data().questions,'');
  await assertSucceeds(setDoc(doc(parent,'homeworkDevices',deviceUid),{name:'Fixture tablet',updatedAt:serverTimestamp(),enabled:false}));
  await assertFails(getDoc(review(child)));
 }finally{await env.cleanup();}
});

test('Handwriting submission and assessment are confined to approved roles',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
 try{
  const uid='qaApprovedDevice00001234567', parent='qaParent';
  const role=(name,provider)=>env.authenticatedContext(name,{firebase:{sign_in_provider:provider}}).firestore();
  await env.withSecurityRulesDisabled(async ctx=>{
   await setDoc(doc(ctx.firestore(),'homeworkAdmins',parent),{enabled:true});
   await setDoc(doc(ctx.firestore(),'homeworkDevices',uid),{enabled:true,name:'QA tablet'});
  });
  const child=role(uid,'anonymous'), reviewer=role(parent,'google.com'), guest=env.unauthenticatedContext().firestore();
  const attempt=(db,number=1)=>doc(db,'handwritingSubmissions',uid+'_nani-g5a-l11_'+number);
  const row=()=>({deviceId:uid,lesson:'nani-g5a-l11',questionId:'qa-1',question:'複習',expected:'複',image:'data:image/jpeg;base64,/9j/2Q==',grade:'pending',createdAt:serverTimestamp()});
  await assertSucceeds(setDoc(attempt(child),row()));
  await assertSucceeds(getDoc(attempt(reviewer)));
  await assertSucceeds(updateDoc(attempt(reviewer),{grade:'correct',reviewedAt:serverTimestamp()}));
  await assertFails(getDoc(attempt(guest)));
  // The originating approved device reads its own review. A sibling device cannot.
  const sibling='qaOtherDevice0000123456789';
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'homeworkDevices',sibling),{enabled:true}));
  await assertFails(getDoc(attempt(role(sibling,'anonymous'))));
  assert.equal((await getDoc(attempt(child))).data().grade,'correct');
  await assertFails(updateDoc(attempt(child),{grade:'wrong',reviewedAt:serverTimestamp()}));
 }finally{await env.cleanup();}
});

test('registered lesson 12 enables protected lesson settings, worksheet and handwriting; lesson 13 stays denied',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
 try{
  const parentUid='qaLesson12Parent', uid='qaLesson12Device00000000001', siblingUid='qaLesson12Device00000000002', strangerUid='qaLesson12Device00000000003';
  const role=(name,provider)=>env.authenticatedContext(name,{firebase:{sign_in_provider:provider}}).firestore();
  const parent=role(parentUid,'google.com'), child=role(uid,'anonymous'), sibling=role(siblingUid,'anonymous'), stranger=role(strangerUid,'anonymous'), guest=env.unauthenticatedContext().firestore();
  await env.withSecurityRulesDisabled(async ctx=>{
   const f=ctx.firestore();
   await setDoc(doc(f,'homeworkAdmins',parentUid),{enabled:true});
   for(const device of [uid,siblingUid])await setDoc(doc(f,'homeworkDevices',device),{enabled:true,name:'Fixture'});
  });
  const lesson='nani-g5a-l12', invalid='nani-g5a-l13';
  const settings=(db,id=lesson)=>doc(db,'lessonSettings',id);
  const marks=(db,id=lesson)=>doc(db,'worksheetReview',id);
  const settingsRow=(revision=1)=>({title:'第十二課',text:'澗|間|注釋|ㄐㄧㄢˋ',revision,updatedAt:serverTimestamp()});
  const marksRow=()=>({questions:'1,2',updatedAt:serverTimestamp()});
  await assertSucceeds(setDoc(settings(parent),settingsRow()));
  await assertSucceeds(getDoc(settings(child)));
  await assertSucceeds(getDoc(settings(sibling)));
  await assertFails(getDoc(settings(guest)));
  await assertFails(getDoc(settings(stranger)));
  await assertFails(setDoc(settings(child),settingsRow(2)));
  await assertFails(setDoc(settings(parent),settingsRow(3)));
  await assertSucceeds(setDoc(settings(parent),settingsRow(2)));
  await assertFails(setDoc(settings(parent,invalid),settingsRow()));
  await assertFails(getDoc(settings(child,invalid)));
  await assertFails(setDoc(settings(parent),{...settingsRow(3),text:'x'.repeat(24001)}));
  await assertSucceeds(setDoc(marks(parent),marksRow()));
  await assertSucceeds(getDoc(marks(child)));
  await assertFails(getDoc(marks(stranger)));
  await assertFails(getDoc(marks(guest)));
  await assertFails(setDoc(marks(child),marksRow()));
  await assertFails(setDoc(marks(parent,invalid),marksRow()));
  const attempt=(db,number=1,id=lesson,owner=uid)=>doc(db,'handwritingSubmissions',owner+'_'+id+'_'+number);
  const row=(id=lesson)=>({deviceId:uid,lesson:id,questionId:'qa-l12',question:'山間的流水',expected:'澗',image:'data:image/jpeg;base64,/9j/2Q==',grade:'pending',createdAt:serverTimestamp()});
  await assertSucceeds(setDoc(attempt(child),row()));
  await assertSucceeds(getDoc(attempt(parent)));
  await assertFails(getDoc(attempt(sibling)));
  await assertFails(getDoc(attempt(guest)));
  await assertFails(setDoc(attempt(stranger,2),row()));
  await assertFails(setDoc(attempt(child,2,invalid),row(invalid)));
  await assertFails(setDoc(attempt(child,3),{...row(),grade:'correct'}));
  await assertFails(setDoc(attempt(child,4),{...row(),image:'x'.repeat(230001)}));
  await assertFails(updateDoc(attempt(child),{grade:'correct',reviewedAt:serverTimestamp()}));
  await assertFails(updateDoc(attempt(parent),{deviceId:siblingUid,grade:'correct',reviewedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(attempt(parent),{grade:'wrong',reviewedAt:serverTimestamp()}));
  assert.equal((await assertSucceeds(getDoc(attempt(child)))).data().grade,'wrong');
  await assertSucceeds(updateDoc(doc(parent,'homeworkDevices',uid),{enabled:false,name:'Fixture',updatedAt:serverTimestamp()}));
  await assertFails(getDoc(settings(child)));
  await assertFails(getDoc(marks(child)));
  await assertFails(getDoc(attempt(child)));
  await assertFails(setDoc(attempt(child,5),row()));
 }finally{await env.cleanup();}
});

test('parent-assigned mistakes sync to approved devices for every registered lesson only',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
 try{
  const parentUid='assignment-fixture-parent',deviceUid='assignment-fixture-device';
  const role=(uid,provider)=>env.authenticatedContext(uid,{firebase:{sign_in_provider:provider}}).firestore();
  const parent=role(parentUid,'google.com'),child=role(deviceUid,'anonymous');
  const unapproved=role('unapproved-fixture','anonymous'),outsider=role('outsider-fixture','google.com');
  const guest=env.unauthenticatedContext().firestore();
  const ref=(db,n=1)=>doc(db,'lessonMistakeAssignments','nani-g5a-l'+String(n).padStart(2,'0'));
  const item='c008a2d:1797710000000', items=item+',v008a2d008a08:1797710000001';
  const row=(items)=>({items,updatedAt:serverTimestamp()});
  await env.withSecurityRulesDisabled(async ctx=>{
   await setDoc(doc(ctx.firestore(),'homeworkAdmins',parentUid),{enabled:true});
   await setDoc(doc(ctx.firestore(),'homeworkDevices',deviceUid),{enabled:true});
  });
  await assertFails(setDoc(ref(child),row(items)));
  for(let n=1;n<=12;n++){
   await assertSucceeds(setDoc(ref(parent,n),row(items)));
   assert.equal((await assertSucceeds(getDoc(ref(child,n)))).data().items,items);
  }
  for(const db of [guest,unapproved,outsider])await assertFails(getDoc(ref(db)));
  await assertFails(getDocs(collection(child,'lessonMistakeAssignments')));
  await assertFails(getDoc(ref(parent,13)));
  await assertFails(setDoc(ref(parent,13),row(items)));
  await assertFails(setDoc(ref(child),row('')));
  await assertFails(setDoc(ref(parent),row(item+',oops')));
  await assertFails(setDoc(ref(parent),row(Array(101).fill(item).join(','))));
  await assertFails(setDoc(ref(parent),{...row(item),deviceId:deviceUid}));
  await assertSucceeds(setDoc(ref(parent),row('')));
  assert.equal((await getDoc(ref(child))).data().items,'');
 }finally{await env.cleanup()}
});

test('approved devices share handwriting grades across devices, never originals or writes',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-homework-qa',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
 try{
  const make=(uid,provider)=>env.authenticatedContext(uid,{firebase:{sign_in_provider:provider}}).firestore();
  const parent=make('review-parent','google.com'),deviceA='approved-device-12345',deviceB='approved-device-67890';
  const child=make(deviceA,'anonymous'),other=make(deviceB,'anonymous'),stranger=make('unapproved-device','anonymous');
  const guest=env.unauthenticatedContext().firestore(),lesson='nani-g5a-l12',token='a'.repeat(64);
  const ref=(db,l=lesson)=>doc(db,'lessonHandwritingReviews',l,'attempts',token);
  const original=db=>doc(db,'handwritingSubmissions',deviceA+'_'+lesson+'_1');
  const createdAt=new Date('2026-12-20T10:00:00Z'),reviewedAt=new Date('2026-12-20T11:00:00Z');
  const row={questionId:'["char","澗"]',grade:'wrong',createdAt,reviewedAt};
  await env.withSecurityRulesDisabled(async ctx=>{
   const db=ctx.firestore();
   await setDoc(doc(db,'homeworkAdmins','review-parent'),{enabled:true});
   for(const id of [deviceA,deviceB])await setDoc(doc(db,'homeworkDevices',id),{enabled:true});
   await setDoc(original(db),{deviceId:deviceA,...row,image:'data:image/jpeg;base64,YQ=='});
  });
  await assertFails(setDoc(ref(child),row));
  await assertFails(setDoc(ref(parent),{...row,image:'private'}));
  await assertFails(setDoc(ref(parent,'nani-g5a-l13'),row));
  await assertSucceeds(setDoc(ref(parent),row));
  for(const db of [child,other]){
   const result=await assertSucceeds(getDocs(collection(db,'lessonHandwritingReviews',lesson,'attempts')));
   assert.equal(result.docs[0].data().grade,'wrong');
   assert.deepEqual(Object.keys(result.docs[0].data()).sort(),['createdAt','grade','questionId','reviewedAt']);
  }
  await assertSucceeds(getDoc(original(child)));
  await assertFails(getDoc(original(other)));
  for(const db of [guest,stranger]){
   await assertFails(getDoc(ref(db)));
   await assertFails(getDocs(collection(db,'lessonHandwritingReviews',lesson,'attempts')));
  }
  await assertFails(updateDoc(ref(other),{grade:'correct',reviewedAt:serverTimestamp()}));
  await assertFails(updateDoc(ref(parent),{grade:'correct',reviewedAt}));
  await assertFails(updateDoc(ref(parent),{questionId:'changed',reviewedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(ref(parent),{grade:'correct',reviewedAt:serverTimestamp()}));
  assert.equal((await getDoc(ref(other))).data().grade,'correct');
 }finally{await env.cleanup()}
});
