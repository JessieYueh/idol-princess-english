// Original Mandarin cue rendered with Kokoro v1.1 zh (Apache-2.0), brightened for this quiz.
// https://huggingface.co/onnx-community/Kokoro-82M-v1.1-zh-ONNX
const PREFERENCE='homework.gept.quiz-sound.v1';

export function setupQuizSound(container) {
 const Ctor=window.AudioContext||window.webkitAudioContext;
 if(!container||typeof Ctor!=='function')return {prepare:()=>null};
 let enabled=true, revision=0, context=null, output=null, voiceBuffer=null;
 try{enabled=localStorage.getItem(PREFERENCE)!=='off';}catch{}
 const button=document.createElement('button');
 button.type='button';button.className='quiz-sound-toggle';
 button.setAttribute('aria-label','答對音效');
 const preview=document.createElement('button');
 preview.type='button';preview.textContent='試聽新音效';
 const status=document.createElement('span');
 status.setAttribute('role','status');status.className='quiet small';
 container.classList.add('controls');
 function render() {
   button.textContent=enabled?'🔊 答對音效：開':'🔇 答對音效：關';
   button.setAttribute('aria-pressed',String(enabled));
 }
 function stopCue() {
   if(!output||!context)return;
   try{output.gain.cancelScheduledValues(context.currentTime);output.gain.setTargetAtTime(0,context.currentTime,.012);}catch{}
   output=null;
 }
 button.addEventListener('click',()=>{
   enabled=!enabled;revision++;
   if(!enabled)stopCue();
   try{localStorage.setItem(PREFERENCE,enabled?'on':'off');}catch{}
   render();
 });
 window.addEventListener('storage',event=>{
   if(event.key!==PREFERENCE&&event.key!==null)return;
   enabled=event.newValue!=='off';revision++;
   if(!enabled)stopCue();
   render();
 });
 render();container.append(button,preview,status);

 function loadVoice(ac) {
   if(!voiceBuffer)voiceBuffer=fetch(new URL('./playful-correct.mp3?v=1',import.meta.url))
     .then(response=>{if(!response.ok)throw new Error('Voice clip not available');return response.arrayBuffer();})
     .then(bytes=>ac.decodeAudioData(bytes))
     .catch(()=>{voiceBuffer=null;return null;});
   return voiceBuffer;
 }
 function playVoice(buffer) {
   stopCue();
   const clip=context.createBufferSource(), out=context.createGain(), start=context.currentTime;
   out.gain.setValueAtTime(0,start);
   out.gain.linearRampToValueAtTime(.39,start+.065);
   clip.buffer=buffer;
   clip.connect(out);out.connect(context.destination);output=out;
   clip.addEventListener('ended',()=>{
     clip.disconnect();out.disconnect();if(output===out)output=null;
   },{once:true});
   clip.start(start);
 }
 function prepare(isPreview=false) {
   if(!enabled&&!isPreview)return null;
   const preparedAt=revision;
   try {
     context??=new Ctor();
     const ready=context.state==='running'?Promise.resolve(true):
       Promise.resolve(context.resume()).then(()=>true,()=>false);
     const clip=loadVoice(context);
     // A correct answer is only audible after its save is confirmed.
     return async (stillCurrent=()=>true)=>{
       try{
         if(!await ready)return false;
         const buffer=await clip;
         if(buffer&&(enabled||isPreview)&&revision===preparedAt&&context.state==='running'&&stillCurrent()){
           playVoice(buffer);
           return true;
         }
       }catch{}
       return false;
     };
   }catch{return null;}
 }
 preview.addEventListener('click',async ()=>{
   status.textContent='';
   const play=prepare(true);
   if(!play||!await play())status.textContent='現在無法試聽，請稍後再試。';
 });
 return {prepare:()=>prepare()};
}
