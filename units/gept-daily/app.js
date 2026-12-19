import {pronunciationCard} from '../../scripts/word-kk.js?v=1';
import {words} from './words.js';
import {taipeiDate, dailyIndex, offsetDate, groupFor, optionsFor,PER_DAY} from './schedule.js';
import {setupWriting} from './writing.js?v=choice1';
import {setupQuizSound} from './quiz-sound.js?v=5';
import {watchSync,recordResult} from '../../scripts/homework-cloud.js?v=runtime-config1';

const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,action)=>{const b=make('button',text);b.type='button';b.onclick=action;return b;};
let data={},plan={},selected=NaN,today=taipeiDate(),online=false;
let authPhase=null,dispose=null,watchVersion=0;
let round=[],roundDate=null,roundVersion=0,pending=new Set(),completed=new Set();
const writing=setupWriting($('writing-practice'),$('writing-list'),$('writing-jump'));
const sound=setupQuizSound($('sound-controls')||$('quiz-heading').parentElement);
const byWord=new Map(words.map((r,i)=>[r.word,{...r,index:i}]));
const first=()=>plan.startDate;
const dayCount=()=>words.length/PER_DAY;
const table=()=>words.filter(row=>data[row.word]);
const review=()=>table().filter(row=>!data[row.word].correct);
const number=(v)=>Intl.NumberFormat('zh-TW').format(v);
const dateLabel=d=>d.replace(/^\d{4}-/, '').replace('-','/');
function pronunciation(text) {
  if (!('speechSynthesis' in window)) return;
  const u=new SpeechSynthesisUtterance(text);
  u.lang='en-US';u.rate=.86;
  const voice=speechSynthesis.getVoices().find(v=>/^en[-_]US$/i.test(v.lang)&&v.localService);
  if(voice)u.voice=voice;
  speechSynthesis.cancel();speechSynthesis.speak(u);
}
function card(row) {
  const item=make('article',null,'word-card');
  const illustration=make('img',null,'word-picture');
  illustration.src='./pictures/'+encodeURIComponent(row.word)+'.webp?v=storybook1';
  illustration.alt=row.meaning+'的圖解';
  illustration.width=240;
  illustration.height=240;
  illustration.onerror=()=>illustration.remove();
  item.append(illustration);
  const word=make('h3',row.word);word.lang='en';item.append(word,make('p',row.meaning),pronunciationCard(row.word));
  const sentence=make('p',row.example);sentence.lang='en';
  item.append(sentence,make('p',row.translation,'quiet small'));
  const controls=make('div',null,'controls');
  controls.append(button('🔊 聽單字',()=>pronunciation(row.word)),button('🔊 聽例句',()=>pronunciation(row.example)));
  const state=data[row.word];
  if(state)controls.append(make('span',state.correct?'已學會':'待複習','badge'));
  item.append(controls);return item;
}
function renderHistory() {
  const practiced=table(),learned=practiced.filter(row=>data[row.word].correct);
  $('n-practiced').textContent=number(practiced.length);
  $('n-mastered').textContent=number(learned.length);
  $('n-review').textContent=number(practiced.length-learned.length);
  const mode=$('history-filter').value;
  const ordered=(mode==='mastered'?learned:mode==='review'?review():practiced).slice()
    .sort((a,b)=>data[b.word].firstDate.localeCompare(data[a.word].firstDate)||a.word.localeCompare(b.word));
  $('history-empty').hidden=ordered.length>0;
  $('history-empty').textContent=practiced.length?'這一類目前沒有單字。':'做完第一題後，紀錄會顯示在這裡。';
  $('history-list').replaceChildren(...ordered.map(row=>{
    const item=make('li');const word=make('strong',row.word);word.lang='en';
    const state=data[row.word];
    item.append(word,document.createTextNode(`　${row.meaning}　｜${state.correct?'已學會':'待複習'}　｜首次 ${state.firstDate}`));
    return item;
  }));
}
function renderDay() {
  const elapsed=dailyIndex(first(),today);
  const last=Math.min(elapsed,dayCount()-1),hasDays=Number.isFinite(last)&&last>=0;
  const box=$('study-day');
  const options=[];
  if(hasDays)for(let i=last;i>=0;i--){
    const o=make('option',`第 ${i+1} 天・${dateLabel(offsetDate(first(),i))}`);
    o.value=String(i);options.push(o);
  }
  if(!options.length){const o=make('option','尚無練習');o.value='';options.push(o);}
  if (hasDays && (!Number.isInteger(selected)||selected<0||selected>last)) selected=last;
  box.replaceChildren(...options);
  box.disabled=!hasDays;
  box.value=hasDays?String(selected):'';
  $('jump-today').disabled=!hasDays||elapsed>=dayCount();
  const group=hasDays?groupFor(words,selected):[];
  $('word-grid').replaceChildren(...group.map(card));
  $('daily-title').textContent=group.length?`第 ${selected+1} 天：${group[0].topic}`:'今日單字';
  const empty=$('daily-empty');
  empty.hidden=group.length>0&&elapsed<dayCount();
  empty.textContent=!first()?'家長啟用單字日曆後，每天會開放一組。':
    elapsed<0?`第 1 組將於 ${first()}（台灣時間）開放。`:
    elapsed>=dayCount()?`已開放本輯全部 ${dayCount()} 天。可以補做、複習或回看單字，不會重複派發。`:'';
  $('start-quiz').textContent=selected===elapsed?'開始今日小測驗':'做這一天的小測驗';
  $('start-quiz').disabled=!group.length||!online;
  $('start-review').disabled=!review().length||!online;
  updateWriting(group,hasDays?offsetDate(first(),selected):null);
}
let practiceDate;
function updateWriting(group=groupFor(words,selected),date=first()&&Number.isInteger(selected)?offsetDate(first(),selected):null) {
 $('start-spelling').disabled=authPhase!=='allowed'||!date||group.length!==PER_DAY;
 const justFinished=roundDate===date&&round.length===PER_DAY&&completed.size===PER_DAY;
 const alreadyPracticed=group.length===PER_DAY&&group.every(row=>data[row.word]);
 if(authPhase==='allowed'&&date&&(practiceDate===date||justFinished||alreadyPracticed))writing.show(group,date);
 else writing.hide();
}
function roundButtons() {
 $('quiz-questions').querySelectorAll('button[data-word]').forEach(b=>{
   b.disabled=!online||pending.has(b.dataset.word)||completed.has(b.dataset.word);
 });
}
function render() {
 $('sync-status').textContent=online?'已連線，作答紀錄會同步到 iPad 和 iPhone。':
  (authPhase==='allowed'?'正在重新連線，暫停寫入新答案。':'正在等待裝置核准…');
 renderDay();renderHistory();roundButtons();
}
async function submit(row,chosen,feedback,event) {
  if(!online||pending.has(row.word)||completed.has(row.word))return;
  const version=roundVersion;
  pending.add(row.word);roundButtons();
  const correct=chosen.word===row.word,attemptedAt=taipeiDate();
  const playOnSave=correct&&event.isTrusted?sound.prepare():null;
  try {
    await recordResult(row.word,correct,attemptedAt);
    if(version!==roundVersion)return;
    completed.add(row.word);
    updateWriting();
    void playOnSave?.(()=>version===roundVersion&&authPhase==='allowed');
    feedback.className='feedback '+(correct?'good':'retry');
    feedback.textContent=correct?'✔ 答對了，已加入學會清單。':`再試一次就會更熟！正確意思是「${row.meaning}」，已收到待複習。`;
  }catch{feedback.className='feedback retry';feedback.textContent='這題沒有儲存，請連線後再試。';}
  finally{pending.delete(row.word);roundButtons();}
}
function start(rows,label,studyDate=null) {
 if(!rows.length||!online||pending.size)return;
 roundVersion++;roundDate=studyDate;round=rows;completed=new Set();
 $('quiz-panel').hidden=false;$('quiz-heading').textContent=label;
 $('quiz-questions').replaceChildren(...round.map(row=>{
   const item=make('div',null,'question');const word=make('h3',row.word);word.lang='en';item.append(word);
   const choices=make('div',null,'choices'), feedback=make('p',null,'feedback');feedback.setAttribute('role','status');
   const part=groupFor(words,Math.floor(byWord.get(row.word).index/PER_DAY));
   for(const choice of optionsFor(part,row)){
     const b=button(choice.meaning,event=>submit(row,choice,feedback,event));
     b.dataset.word=row.word;choices.append(b);
   }
   item.append(choices,feedback);return item;
 }));
 $('quiz-heading').focus();roundButtons();
}
function stopRound(){roundVersion++;roundDate=null;round=[];completed=new Set();$('quiz-panel').hidden=true;$('quiz-questions').replaceChildren();}
$('study-day').onchange=()=>{selected=Number($('study-day').value);stopRound();renderDay();};
$('jump-today').onclick=()=>{selected=dailyIndex(first(),today);stopRound();renderDay();};
$('start-quiz').onclick=()=>start(groupFor(words,selected),'單字小測驗',offsetDate(first(),selected));
$('start-review').onclick=()=>start(review().slice(0,5),'待複習單字小測驗');
$('history-filter').onchange=renderHistory;
$('start-spelling').onclick=()=>{
 practiceDate=offsetDate(first(),selected);
 updateWriting();
 focusSpelling();
};
$('writing-jump').querySelector('a').addEventListener('click',event=>{
 event.preventDefault();
 focusSpelling();
});
function focusSpelling(){
 const heading=$('writing-title');
 heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});
}
async function onAccess(phase) {
 if(authPhase===phase)return;
 authPhase=phase;const version=++watchVersion;
 dispose?.();dispose=null;online=false;
 if(phase!=='allowed'){data={};plan={};stopRound();render();return;}
 render();
 try {
   const stop=await watchSync(state=>{
     if(version!==watchVersion)return;
     online=state.online;
     if(online){
       // A parent reset can arrive while either child device still has this quiz open.
       if(round.some(row=>Object.hasOwn(data,row.word)&&!Object.hasOwn(state.words,row.word)))stopRound();
       data=state.words;plan=state.plan;
     }
     render();
   },()=>{if(version===watchVersion){online=false;render();}});
   if(version===watchVersion)dispose=stop;else stop();
 }catch{if(version===watchVersion){online=false;render();}}
}
window.addEventListener('homework-access-change',event=>onAccess(event.detail));
if(window.homeworkAccessState)onAccess(window.homeworkAccessState);
function updateToday(){
 const current=taipeiDate();
 if(current===today)return;
 if(selected===dailyIndex(first(),today)){selected=NaN;stopRound();}
 today=current;renderDay();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateToday();});
setInterval(updateToday,60000);
