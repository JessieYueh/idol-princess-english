export function createSpeechController({synth,Utterance,setStatus,setTimer=setTimeout,clearTimer=clearTimeout,timeoutMs=6000}){
 let serial=0,timer=null;
 function clear(){if(timer!==null){clearTimer(timer);timer=null}}
 function cancel(){serial++;clear();try{synth?.cancel()}catch{}}
 function say(text,rate=1){
  cancel();const token=serial;
  if(!synth||!Utterance){setStatus('此裝置不支援語音朗讀。');return}
  try{
   const u=new Utterance(text);u.lang='en-US';u.rate=rate;
   const voices=synth.getVoices();
   u.voice=voices.find(x=>x.lang.toLowerCase()==='en-us'&&/natural|premium|enhanced/i.test(x.name))||voices.find(x=>x.lang.toLowerCase()==='en-us')||null;
   setStatus('等待裝置語音啟動…');
   u.onstart=()=>{if(token===serial){clear();setStatus('裝置美式語音播放中…')}};
   u.onend=()=>{if(token===serial){clear();serial++;setStatus('播放完成')}};
   u.onerror=()=>{if(token===serial){clear();serial++;setStatus('播放失敗，請確認裝置英文語音設定再重試。')}};
   timer=setTimer(()=>{if(token===serial){cancel();setStatus('語音尚未啟動，請再按一次播放。')}},timeoutMs);
   synth.speak(u);
  }catch{if(token===serial){cancel();setStatus('播放失敗，請重試。')}}
 }
 return {say,cancel};
}
