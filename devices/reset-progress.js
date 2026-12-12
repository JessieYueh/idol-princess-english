import {words} from '../units/gept-daily/words.js';
const vocabulary=new Map(words.map(({word,meaning})=>[word,meaning]));
export function setupProgressReset(resetWordProgress,knownError) {
  const $=id=>document.getElementById(id);
  const panel=$('admin-progress-panel'), list=$('progress-list');
  const form=$('progress-form'), action=$('progress-reset'), message=$('progress-message');
  const selected=new Set();
  let available=null, uid=null, online=false, busy=false;
  function refreshControls(){
    const selectedCount=selected.size;
    action.disabled=!online||busy||!selectedCount;
    action.textContent=selectedCount?`重新練習選取的 ${selectedCount} 個單字`:'重新練習選取的單字';
    for(const field of form.querySelectorAll('input[type="checkbox"]'))field.disabled=!online||busy;
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!online||busy||!selected.size)return;
    const ids=[...selected];
    if(!window.confirm(`確定重新練習這 ${ids.length} 個單字？\n${ids.slice(0,10).join('、')}${ids.length>10?' 等':''}\n\niPad 和 iPhone 上這些單字的選擇題紀錄都會清除，無法復原。其他單字和手寫筆跡不會清除。`))return;
    const parentAtSubmit=uid;
    busy=true;message.textContent='正在清除選取的紀錄…';refreshControls();
    try{
      await resetWordProgress(ids);
      if(uid!==parentAtSubmit)return;
      for(const id of ids)selected.delete(id);
      for(const field of form.querySelectorAll('input[type="checkbox"]')) field.checked=selected.has(field.value);
      message.textContent=`已清除 ${ids.length} 個單字的選擇題紀錄，孩子可以重新練習。`;
    }catch(error){if(uid===parentAtSubmit)message.textContent=knownError(error);}
    finally{busy=false;refreshControls();}
  };
  return function show(state) {
    const parent=state.phase==='parent', nextUID=parent?state.uid:null;
    if(uid!==nextUID){uid=nextUID;available=null;selected.clear();list.replaceChildren();message.textContent='';}
    panel.hidden=!parent;
    online=parent&&state.wordsOnline===true;
    const rows=parent?state.words:null;
    if(rows!==available||!rows){
      available=rows;
      list.replaceChildren();
      const ids=rows?Object.keys(rows).filter(id=>vocabulary.has(id)).sort((a,b)=>a.localeCompare(b,'en')):[];
      for(const id of selected)if(!ids.includes(id))selected.delete(id);
      if(!ids.length)list.textContent=!rows?'正在載入練習紀錄…':'目前沒有已作答的單字。';
      else for(const id of ids){
        const label=document.createElement('label'), input=document.createElement('input');
        label.className='progress-row';input.type='checkbox';input.value=id;input.checked=selected.has(id);
        input.onchange=()=>{if(input.checked)selected.add(id);else selected.delete(id);refreshControls();};
        const english=document.createElement('strong');english.lang='en';english.textContent=id;
        const description=document.createElement('span');description.textContent=`　${vocabulary.get(id)}　｜${rows[id].correct?'已學會':'待複習'}`;
        label.append(input,english,description);list.append(label);
      }
    }
    $('progress-connection').hidden=!parent||!rows||online;
    refreshControls();
  };
}
