import {loadFirebaseConfig} from './homework-web-config.js?v=1';
const config = window.HOMEWORK_CONFIG;
const version = '11.10.0';
const moduleURL = component => `https://www.gstatic.com/firebasejs/${version}/firebase-${component}.js`;
const contextPromises = new Map();
export const codePattern = /^[A-Za-z0-9_-]{20,80}$/;
export function context(role='child') {
  if (contextPromises.has(role)) return contextPromises.get(role);
  const pending = (async () => {
    if (!config?.enabled) throw new Error('家庭同步尚未啟用。');
    const [firebase,appSDK,authSDK,dbSDK]=await Promise.all([loadFirebaseConfig(),...['app','auth','firestore'].map(x=>import(moduleURL(x)))]);
    // Named apps keep the parent Google session and child device session separate.
    const app=appSDK.initializeApp(firebase,'homework-'+role);
    const auth=authSDK.getAuth(app);
    const db=dbSDK.getFirestore(app);
    await auth.authStateReady();
    return {auth,db,a:authSDK,d:dbSDK};
  })();
  contextPromises.set(role,pending);
  return pending;
}
export async function watchDevice(onState) {
  const {auth,db,a,d}=await context();
  if (!auth.currentUser) {
    await a.setPersistence(auth,a.browserLocalPersistence);
    await a.signInAnonymously(auth);
  }
  const user=auth.currentUser;
  if (!user?.isAnonymous) throw new Error('這個瀏覽器的裝置登入無效，請聯絡家長。');
  onState({phase:'checking',uid:user.uid});
  return d.onSnapshot(d.doc(db,'homeworkDevices',user.uid),{includeMetadataChanges:true},snapshot=>{
    const value=snapshot.data();
    // A revoked device must not unlock an app using a stale cached approval.
    const phase=snapshot.metadata.fromCache?'offline':value?.enabled===true?'allowed':value?'revoked':'pending';
    onState({phase,uid:user.uid});
  },()=>onState({phase:'error',uid:user.uid}));
}
export async function watchSync(onState,onError) {
  const {db,d}=await context();
  const planRef=d.doc(db,'homework','gept');
  const progressRef=d.collection(db,'homework','gept','words');
  const state={plan:null,words:null,online:false};
  let planFresh=false, wordsFresh=false;
  const emit=()=>onState({...state,online:planFresh&&wordsFresh});
  const stopPlan=d.onSnapshot(planRef,{includeMetadataChanges:true},s=>{
    planFresh=!s.metadata.fromCache;state.plan=s.data()??{};emit();
  },onError);
  const stopWords=d.onSnapshot(progressRef,{includeMetadataChanges:true},s=>{
    wordsFresh=!s.metadata.fromCache;state.words=Object.fromEntries(s.docs.map(x=>[x.id,x.data()]));emit();
  },onError);
  return ()=>{stopPlan();stopWords();};
}
export async function recordResult(word, correct, date) {
  const {db,d}=await context();
  return d.runTransaction(db,async tx=>{
    const ref=d.doc(db,'homework','gept','words',word);
    const current=(await tx.get(ref)).data();
    tx.set(ref,{tries:(current?.tries??0)+1,correct,firstDate:current?.firstDate??date,
      firstResult:current?.firstResult??correct,updatedAt:d.serverTimestamp()});
  });
}
export async function watchParent(onState,onError) {
  const {auth,db,a,d}=await context('parent');
  let stopAdmin=()=>{},stopList=()=>{},stopPlan=()=>{},stopWords=()=>{};
  return a.onAuthStateChanged(auth,user=>{
    stopAdmin();stopList();stopPlan();stopWords();
    if(!user)return onState({phase:'signed-out'});
    onState({phase:'checking',uid:user.uid});
    stopAdmin=d.onSnapshot(d.doc(db,'homeworkAdmins',user.uid),{includeMetadataChanges:true},s=>{
      stopList();stopPlan();stopWords();
      if(s.metadata.fromCache)return onState({phase:'checking',uid:user.uid});
      if(s.data()?.enabled!==true)return onState({phase:'unlisted',uid:user.uid});
      const status={phase:'parent',uid:user.uid,devices:null,plan:null,words:null,wordsOnline:false};
      const emit=()=>onState({...status});
      emit();
      stopList=d.onSnapshot(d.collection(db,'homeworkDevices'),x=>{
        status.devices=x.docs.map(device=>({uid:device.id,...device.data()}));emit();
      },onError);
      stopPlan=d.onSnapshot(d.doc(db,'homework','gept'),x=>{status.plan=x.data()??{};emit();},onError);
      stopWords=d.onSnapshot(d.collection(db,'homework','gept','words'),{includeMetadataChanges:true},x=>{
        status.words=Object.fromEntries(x.docs.map(doc=>[doc.id,doc.data()]));
        status.wordsOnline=!x.metadata.fromCache;
        emit();
      },error=>{status.wordsOnline=false;emit();onError(error);});
    },onError);
  });
}
export async function signInParent() {
  const {auth,a}=await context('parent');
  return a.signInWithPopup(auth,new a.GoogleAuthProvider());
}
export async function signOutParent() {
  const {auth,a}=await context('parent');
  return a.signOut(auth);
}
export async function approveDevice(uid,name) {
  if (!codePattern.test(uid) || !name || name.length>40) throw new Error('請確認裝置代碼和暱稱。');
  const {db,d}=await context('parent');
  return d.setDoc(d.doc(db,'homeworkDevices',uid),{name,enabled:true,updatedAt:d.serverTimestamp()});
}
export async function setDeviceEnabled(uid,enabled) {
  const {db,d}=await context('parent');
  return d.updateDoc(d.doc(db,'homeworkDevices',uid),{enabled,updatedAt:d.serverTimestamp()});
}
export async function startPlan(startDate) {
  const {db,d}=await context('parent');
  return d.runTransaction(db,async tx=>{
    const ref=d.doc(db,'homework','gept');
    if((await tx.get(ref)).exists())throw new Error('單字日曆已啟用，不會重設已有進度。');
    tx.set(ref,{startDate,createdAt:d.serverTimestamp()});
  });
}

export async function resetWordProgress(words) {
  const ids=[...new Set(words)];
  if(!ids.length||ids.length>200||ids.some(id=>typeof id!=='string'||!(/^[a-z][a-z-]{0,39}$/).test(id))) {
    throw new Error('請選擇有效的單字。');
  }
  const {db,d}=await context('parent');
  const batch=d.writeBatch(db);
  for(const id of ids)batch.delete(d.doc(db,'homework','gept','words',id));
  return batch.commit();
}
