// Family-selected success audio stays in the current browser; no upload or sync.
const PREFERENCE='homework.gept.quiz-sound.v1';
const DB='homework.gept.local-sound.v1', STORE='clips', KEY='correct';
const MAX_BYTES=10*1024*1024, MAX_SECONDS=30;
let database;
function openDatabase() {
 if(!database)database=new Promise((resolve,reject)=>{
   const request=indexedDB.open(DB,1);
   request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
 }).catch(error=>{database=null;throw error;});
 return database;
}
async function transaction(mode,action) {
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,mode), req=action(tx.objectStore(STORE));
   tx.oncomplete=()=>resolve(req.result);
   tx.onerror=tx.onabort=()=>reject(tx.error||req.error);
 });
}
export function setupQuizSound(container) {
 const Ctor=window.AudioContext||window.webkitAudioContext;
 if(!container||typeof Ctor!=='function')return {prepare:()=>null};
 let enabled=true, revision=0, context=null, output=null, clip=null, decoded=null, busy=false;
 try{enabled=localStorage.getItem(PREFERENCE)!=='off';}catch{}
 const element=(tag,txt)=>{const node=document.createElement(tag);if(txt)node.textContent=txt;if(tag==='button')node.type='button';return node;};
 const toggle=element('button');toggle.className='quiz-sound-toggle';toggle.setAttribute('aria-label','答對音效');
 const preview=element('button','試聽音效');
 const remove=element('button','移除音效');
 const chooser=element('input');chooser.type='file';chooser.accept='audio/*,.mp3,.m4a,.wav,.aac,.caf,.ogg,.oga,.flac,.mp4';chooser.id='gept-local-cue';
 const label=element('label','選擇本機音效');label.htmlFor=chooser.id;
 const status=element('p');status.className='quiet small';status.setAttribute('role','status');
 const section=element('details'), summary=element('summary','設定本機答對音效');
 const controls=element('div');controls.className='controls';controls.append(toggle,preview,remove);
 section.append(summary,element('p','音檔只留在這個瀏覽器，不上傳、不跨裝置同步。'),label,chooser,controls,status);
 const openSection=element('button','設定本機答對音效');
 // The settings are available outside the quiz so parents can set up without answering.
 const target=document.getElementById('local-sound-settings');
 (target||container).append(section);
 if(target){container.append(openSection);openSection.onclick=()=>{section.open=true;chooser.focus();};}
 function render(note) {
   toggle.textContent=enabled?'🔊 答對音效：開':'🔇 答對音效：關';
   toggle.setAttribute('aria-pressed',String(enabled));
   chooser.disabled=busy;remove.disabled=preview.disabled=busy||!clip;
   status.textContent=note||(clip?'已設定：'+clip.name:'尚未選擇音檔，答對時先保持安靜。');
 }
 function stopCue() {
   if(!output||!context)return;
   try{output.stop();}catch{}
   output=null;
 }
 toggle.addEventListener('click',()=>{
   enabled=!enabled;revision++;if(!enabled)stopCue();
   try{localStorage.setItem(PREFERENCE,enabled?'on':'off');}catch{}
   render();
 });
 const available=transaction('readonly',store=>store.get(KEY)).then(value=>{
   if(value?.blob instanceof Blob)clip=value;
 }).catch(()=>{}).finally(()=>render());
 chooser.addEventListener('change',async ()=>{
   const file=chooser.files[0];chooser.value='';
   if(!file||busy)return;
   if(!file.size||file.size>MAX_BYTES){render('請選擇 10 MB 以內的音檔。');return;}
   busy=true;revision++;stopCue();render('正在確認音檔…');
   await available;
   try {
     context??=new Ctor();
     const buffer=await context.decodeAudioData(await file.arrayBuffer());
     if(buffer.duration>MAX_SECONDS){render('請選擇 30 秒以內的音效。');return;}
     const next={blob:file,name:file.name};
     await transaction('readwrite',store=>store.put(next,KEY));
     clip=next;decoded=Promise.resolve(buffer);render();
   }catch{render('這段音檔無法播放或儲存，請改選 MP3、M4A 或 WAV 檔。');}
   finally {busy=false;chooser.disabled=false;preview.disabled=remove.disabled=!clip;}
 });
 remove.onclick=async ()=>{
   if(busy||!clip)return;
   busy=true;revision++;stopCue();render();
   try{await transaction('readwrite',store=>store.delete(KEY));clip=null;decoded=null;render();}
   catch{render('目前無法移除音效，請再試一次。');}
   finally{busy=false;chooser.disabled=false;preview.disabled=remove.disabled=!clip;}
 };
 function play(buffer) {
   stopCue();
   const ac=context,node=ac.createBufferSource(),out=ac.createGain(),now=ac.currentTime;
   node.buffer=buffer;out.gain.setValueAtTime(0,now);out.gain.linearRampToValueAtTime(.62,now+.045);
   node.connect(out);out.connect(ac.destination);output=node;
   node.addEventListener('ended',()=>{node.disconnect();out.disconnect();if(output===node)output=null;},{once:true});
   node.start(now);
 }
 function arm(test=false) {
   if((!test&&!enabled)||busy)return null;
   const current=revision;
   try{
     context??=new Ctor();
     const ready=context.state==='running'?Promise.resolve(true):Promise.resolve(context.resume()).then(()=>true,()=>false);
     return async (stillCurrent=()=>true)=>{
       try{
         await available;
         if(!clip||!await ready||current!==revision)return false;
         decoded??=clip.blob.arrayBuffer().then(bytes=>context.decodeAudioData(bytes)).catch(()=>{decoded=null;return null;});
         const buffer=await decoded;
         if(buffer&&current===revision&&(enabled||test)&&stillCurrent()&&context.state==='running'){
           play(buffer);return true;
         }
       }catch{}
       return false;
     };
   }catch{return null;}
 }
 preview.addEventListener('click',async ()=>{
   const previewOnly=arm(true);
   if(!previewOnly||!await previewOnly())render('現在無法試聽，請再試一次。');
 });
 render();
 return {prepare:()=>arm()};
}
