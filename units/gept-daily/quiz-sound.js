// Mandarin voice rendered for this page with Piper (huayan x_low), pitch/EQ adjusted.
// Model: https://huggingface.co/rhasspy/piper-voices/tree/main/zh/zh_CN/huayan/x_low
// Keep the original retro cue as a fallback when the voice audio cannot load.
const PREFERENCE='homework.gept.quiz-sound.v1';
const CUE=[
 {at:0, hz:659.25, length:.075},
 {at:.067, hz:880, length:.061},
 {at:.13, hz:1046.5, length:.074},
 {at:.209, hz:1567.98, length:.158},
 {at:.219, hz:1318.51, length:.143, soft:true}
];

export function setupQuizSound(container) {
 const Ctor=window.AudioContext||window.webkitAudioContext;
 if(!container||typeof Ctor!=='function')return {prepare:()=>null};
 let enabled=true, revision=0, context=null, output=null, voiceBuffer=null;
 try{enabled=localStorage.getItem(PREFERENCE)!=='off';}catch{}
 const button=document.createElement('button');
 button.type='button';button.className='quiz-sound-toggle';
 button.setAttribute('aria-label','答對音效');
 function render() {
  button.textContent=enabled?'🔊 答對音效：開':'🔇 答對音效：關';
  button.setAttribute('aria-pressed',String(enabled));
 }
 function stopCue() {
  if(!output||!context)return;
  try{output.gain.setTargetAtTime(0,context.currentTime,.008);}catch{}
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
 render();container.append(button);

 function loadVoice(ac) {
   if(!voiceBuffer)voiceBuffer=fetch(new URL('./correct-voice.mp3?v=1',import.meta.url))
     .then(response=>{if(!response.ok)throw new Error('Voice clip not available');return response.arrayBuffer();})
     .then(bytes=>ac.decodeAudioData(bytes))
     .catch(()=>{voiceBuffer=null;return null;});
   return voiceBuffer;
 }
 function playVoice(buffer) {
   if(!buffer){play();return;}
   stopCue();
   const clip=context.createBufferSource(), out=context.createGain();
   out.gain.value=.78;clip.buffer=buffer;
   clip.connect(out);out.connect(context.destination);output=out;
   clip.addEventListener('ended',()=>{
     clip.disconnect();out.disconnect();if(output===out)output=null;
   },{once:true});
   clip.start();
 }
 function play() {
   stopCue();
   const ac=context,t0=ac.currentTime+.013;
   const destination=ac.createGain();
   destination.gain.value=.7;
   destination.connect(ac.destination);
   output=destination;
   let remaining=CUE.length;
   for(const {at,hz,length,soft} of CUE){
     const start=t0+at,end=start+length;
     const oscillator=ac.createOscillator(),volume=ac.createGain();
     oscillator.type=soft?'triangle':'square';
     oscillator.frequency.setValueAtTime(hz,start);
     volume.gain.setValueAtTime(.0001,start);
     volume.gain.exponentialRampToValueAtTime(soft ? .042 : .064,start+.009);
     volume.gain.exponentialRampToValueAtTime(.0001,end);
     oscillator.connect(volume);volume.connect(destination);
     oscillator.addEventListener('ended',()=>{
       oscillator.disconnect();volume.disconnect();
       if(--remaining===0){
         destination.disconnect();if(output===destination)output=null;
       }
     },{once:true});
     oscillator.start(start);oscillator.stop(end+.006);
   }
 }
 return {
   // Invoked synchronously inside a trusted answer event to unlock iOS audio.
   // The returned callback creates a sound only after the save has succeeded.
   prepare(){
     if(!enabled)return null;
     const preparedAt=revision;
     try {
       context??=new Ctor();
       const ready=context.state==='running'?Promise.resolve(true):
        Promise.resolve(context.resume()).then(()=>true,()=>false);
       const clip=loadVoice(context);
       return async (stillCurrent=()=>true)=>{
         try{
           if(!await ready)return;
           const buffer=await clip;
           if(enabled&&revision===preparedAt&&context.state==='running'&&stillCurrent())playVoice(buffer);
         }catch{}
       };
     }catch{return null;}
   }
 };
}
