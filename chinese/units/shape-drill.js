'use strict';
// Shared shape recognition drill for lessons 1–9.
(()=>{
 const words=data.words.filter(w=>w.kind==='char'&&Array.from(w.word).length===1&&Array.from(w.wrong).length===1&&w.word!==w.wrong);
 const anchor=document.querySelector('.steps');
 if(!anchor||!words.length)return;
 const section=document.createElement('section');section.id='shapeDrill';section.className='shape-drill';
 section.innerHTML='<h2>形近字辨認 · '+words.length+' 組 🔎</h2><p class="hint">看注音和語境選出正確的字；選錯會加入本課錯題紀錄。</p><p id="shapeProgress"></p><p id="shapePrompt"></p><div id="shapeChoices" style="display:inline-grid;grid-template-columns:max-content max-content;gap:8px;max-width:100%"></div><p id="shapeFeedback" role="status"></p><button id="shapeNext" type="button" class="primary" hidden>下一組 →</button><button id="shapeRestart" type="button" hidden>重新練習</button><button id="shapeMistakes" type="button">查看本課錯題紀錄</button>';
 anchor.before(section);
 const progress=document.getElementById('shapeProgress'),prompt=document.getElementById('shapePrompt'),choices=document.getElementById('shapeChoices'),feedback=document.getElementById('shapeFeedback'),next=document.getElementById('shapeNext'),restart=document.getElementById('shapeRestart'),mistakes=document.getElementById('shapeMistakes');
 let order=[],position=0,firstTry=0,tried=false,solved=false;
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function show(){
  if(position>=order.length){progress.textContent='完成 '+order.length+' 組！首次選對 '+firstTry+' / '+order.length+' 組';prompt.textContent='容易混淆的字可以再練一次。';choices.replaceChildren();feedback.textContent='';next.hidden=true;restart.hidden=false;return}
  const w=words[order[position]],reading=pronunciationFor(w);tried=false;solved=false;next.hidden=true;restart.hidden=true;
  progress.textContent='第 '+(position+1)+' / '+order.length+' 組 · 首次選對 '+firstTry+' 組';
  prompt.textContent='請選正確字：'+w.meaning+(reading?'（'+reading+'）':'');feedback.textContent='';choices.replaceChildren();
  for(const value of shuffle([w.word,w.wrong])){
   const button=document.createElement('button');button.type='button';button.textContent=value;
   button.onclick=()=>{if(solved)return;if(value!==w.word){tried=true;button.disabled=true;const saved=window.lessonMistakes?.remember(w,'shape');feedback.textContent=(saved?'已加入本課錯題紀錄。':'錯題無法保存，請確認瀏覽器允許儲存資料。')+' 再看看字形並試一次。';return}
    solved=true;if(!tried)firstTry++;for(const b of choices.children)b.disabled=true;
    feedback.textContent='答對了！「'+w.word+'」'+(reading?'讀 '+reading+'；':'；')+'「'+w.wrong+'」字形相近，但不適合這個語境。';next.hidden=false;
   };choices.append(button)
  }
 }
 function reset(){order=shuffle(words.map((_,i)=>i));position=0;firstTry=0;show()}
 next.onclick=()=>{position++;show()};restart.onclick=reset;
 mistakes.onclick=()=>{window.lessonMistakes?.showRecords();document.getElementById('practice').previousElementSibling?.scrollIntoView({block:'start'})};
 reset();
 if(new URLSearchParams(location.search).get('quiz')==='shape-drill')section.scrollIntoView({block:'start'});
})();