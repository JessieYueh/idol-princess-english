'use strict';
const $=id=>document.getElementById(id),KEY='chinese-nani-g5a-l10-v1';
const defaults=[{"word":"閒","wrong":"間","meaning":"把「＿事」補完整。","zhuyin":"ㄒㄧㄢˊ","kind":"char"},{"word":"罵","wrong":"駕","meaning":"把「責＿」補完整。","zhuyin":"ㄇㄚˋ","kind":"char"},{"word":"究","wrong":"窮","meaning":"把「＿竟」補完整。","zhuyin":"ㄐㄧㄡˋ","kind":"char"},{"word":"營","wrong":"螢","meaning":"把「陣＿」補完整。","zhuyin":"ㄧㄥˊ","kind":"char"},{"word":"擔","wrong":"膽","meaning":"把「＿心」補完整。","zhuyin":"ㄉㄢ","kind":"char"},{"word":"彆","wrong":"別","meaning":"把「鬧＿扭」補完整。","zhuyin":"ㄅㄧㄝˋ","kind":"char"},{"word":"扭","wrong":"紐","meaning":"把「彆＿」補完整。","zhuyin":"ㄋㄧㄡˇ","kind":"char"},{"word":"規","wrong":"歸","meaning":"把「＿勸」補完整。","zhuyin":"ㄍㄨㄟ","kind":"char"},{"word":"勸","wrong":"歡","meaning":"把「規＿」補完整。","zhuyin":"ㄑㄩㄢˋ","kind":"char"},{"word":"仇","wrong":"九","meaning":"把「記＿」補完整。","zhuyin":"ㄔㄡˊ","kind":"char"},{"word":"討","wrong":"村","meaning":"把「＿論」補完整。","zhuyin":"ㄊㄠˇ","kind":"char"},{"word":"鍋","wrong":"渦","meaning":"把「火＿」補完整。","zhuyin":"ㄍㄨㄛ","kind":"char"},{"word":"繫","wrong":"係","meaning":"把「＿鞋帶」補完整。","zhuyin":"ㄐㄧˋ","kind":"char"},{"word":"互","wrong":"五","meaning":"把「＿相」補完整。","zhuyin":"ㄏㄨˋ","kind":"char"},{"word":"誼","wrong":"議","meaning":"把「情＿」補完整。","zhuyin":"ㄧˋ","kind":"char"},{"word":"畢","wrong":"華","meaning":"把「＿恭畢敬」補完整。","zhuyin":"ㄅㄧˋ","kind":"char"},{"word":"訊","wrong":"迅","meaning":"把「音＿」補完整。","zhuyin":"ㄒㄩㄣˋ","kind":"char"},{"word":"磊","wrong":"壘","meaning":"把「光明＿落」補完整。","zhuyin":"ㄌㄟˇ","kind":"char"},{"word":"閒事","wrong":"間事","meaning":"與自己無關的事情。","zhuyin":"ㄒㄧㄢˊ ㄕˋ","kind":"vocab"},{"word":"責罵","wrong":"責駕","meaning":"用嚴厲的話指責。","zhuyin":"ㄗㄜˊ ㄇㄚˋ","kind":"vocab"},{"word":"究竟","wrong":"窮竟","meaning":"到底、最後的結果。","zhuyin":"ㄐㄧㄡˋ ㄐㄧㄥˋ","kind":"vocab"},{"word":"陣營","wrong":"陣螢","meaning":"因相同立場或目標而結合的一群人。","zhuyin":"ㄓㄣˋ ㄧㄥˊ","kind":"vocab"},{"word":"擔心","wrong":"膽心","meaning":"掛念、放心不下。","zhuyin":"ㄉㄢ ㄒㄧㄣ","kind":"vocab"},{"word":"鬧彆扭","wrong":"鬧別扭","meaning":"因意見不合或心裡不高興，故意和對方過不去。","zhuyin":"ㄋㄠˋ ㄅㄧㄝˋ ㄋㄧㄡˇ","kind":"vocab"},{"word":"規勸","wrong":"規歡","meaning":"用道理勸人改正錯誤。","zhuyin":"ㄍㄨㄟ ㄑㄩㄢˋ","kind":"vocab"},{"word":"記仇","wrong":"記九","meaning":"把別人對自己的傷害記在心裡。","zhuyin":"ㄐㄧˋ ㄔㄡˊ","kind":"vocab"},{"word":"討論","wrong":"村論","meaning":"交換意見，一起探討問題。","zhuyin":"ㄊㄠˇ ㄌㄨㄣˋ","kind":"vocab"},{"word":"郊遊","wrong":"較遊","meaning":"到郊外遊玩。","zhuyin":"ㄐㄧㄠ ㄧㄡˊ","kind":"vocab"},{"word":"火鍋","wrong":"火渦","meaning":"把食材放進熱湯裡煮來吃的料理。","zhuyin":"ㄏㄨㄛˇ ㄍㄨㄛ","kind":"vocab"},{"word":"互相","wrong":"五相","meaning":"彼此對待或彼此作用。","zhuyin":"ㄏㄨˋ ㄒㄧㄤ","kind":"vocab"},{"word":"情誼","wrong":"情議","meaning":"人與人之間的情感和交情。","zhuyin":"ㄑㄧㄥˊ ㄧˋ","kind":"vocab"},{"word":"畢竟","wrong":"華竟","meaning":"終究、到底。","zhuyin":"ㄅㄧˋ ㄐㄧㄥˋ","kind":"vocab"},{"word":"音訊","wrong":"音迅","meaning":"消息或音信。","zhuyin":"ㄧㄣ ㄒㄩㄣˋ","kind":"vocab"},{"word":"光明磊落","wrong":"光明壘落","meaning":"做人坦蕩正直，沒有不可告人的事。","zhuyin":"ㄍㄨㄤ ㄇㄧㄥˊ ㄌㄟˇ ㄌㄨㄛˋ","kind":"vocab"},{"word":"聯繫","wrong":"聯係","meaning":"互相聯絡、保持聯繫。","zhuyin":"ㄌㄧㄢˊ ㄒㄧˋ","kind":"vocab"},{"word":"慰問","wrong":"蔚問","meaning":"表達關心，問候對方。","zhuyin":"ㄨㄟˋ ㄨㄣˋ","kind":"vocab"},{"word":"褒義","wrong":"保義","meaning":"帶有讚美、肯定意思的語意。","zhuyin":"ㄅㄠ ㄧˋ","kind":"vocab"},{"word":"貶義","wrong":"扁義","meaning":"帶有批評、否定意思的語意。","zhuyin":"ㄅㄧㄢˇ ㄧˋ","kind":"vocab"},{"word":"重擔","wrong":"重膽","meaning":"沉重的責任或負擔。","zhuyin":"ㄓㄨㄥˋ ㄉㄢˋ","kind":"vocab"},{"word":"繫鞋帶","wrong":"係鞋帶","meaning":"把鞋帶綁緊。","zhuyin":"ㄐㄧˋ ㄒㄧㄝˊ ㄉㄞˋ","kind":"vocab"},{"word":"晶瑩剔透","wrong":"晶營剔透","meaning":"形容物品明亮、透明而有光澤。","zhuyin":"ㄐㄧㄥ ㄧㄥˊ ㄊㄧ ㄊㄡˋ","kind":"vocab"},{"word":"螢幕","wrong":"營幕","meaning":"顯示影像或文字的顯示器表面。","zhuyin":"ㄧㄥˊ ㄇㄨˋ","kind":"vocab"},{"word":"瞻前顧後","wrong":"詹前顧後","meaning":"做事前考慮前後情況；也指顧慮太多而猶豫。","zhuyin":"ㄓㄢ ㄑㄧㄢˊ ㄍㄨˋ ㄏㄡˋ","kind":"vocab"},{"word":"畢恭畢敬","wrong":"華恭畢敬","meaning":"態度非常恭敬、有禮。","zhuyin":"ㄅㄧˋ ㄍㄨㄥ ㄅㄧˋ ㄐㄧㄥˋ","kind":"vocab"},{"word":"指桑罵槐","wrong":"指桑罵懷","meaning":"表面上罵某人，實際上藉此責備另一人。","zhuyin":"ㄓˇ ㄙㄤ ㄇㄚˋ ㄏㄨㄞˊ","kind":"vocab"},{"word":"直言不諱","wrong":"直言不偉","meaning":"有話直接說出來，不加隱瞞或迴避。","zhuyin":"ㄓˊ ㄧㄢˊ ㄅㄨˊ ㄏㄨㄟˋ","kind":"vocab"},{"word":"循規蹈矩","wrong":"循規導矩","meaning":"遵守規則，不輕易越出常規。","zhuyin":"ㄒㄩㄣˊ ㄍㄨㄟ ㄉㄠˋ ㄐㄩˇ","kind":"vocab"},{"word":"同仇敵愾","wrong":"同仇敵概","meaning":"大家懷著相同的敵愾心，一起對抗敵人。","zhuyin":"ㄊㄨㄥˊ ㄔㄡˊ ㄉㄧˊ ㄎㄞˋ","kind":"vocab"},{"word":"瑕瑜互見","wrong":"瑕瑜互現","meaning":"優點和缺點同時存在。","zhuyin":"ㄒㄧㄚˊ ㄩˊ ㄏㄨˋ ㄐㄧㄢˋ","kind":"vocab"},{"word":"喧嘩","wrong":"宣嘩","meaning":"聲音吵鬧、嘈雜。","zhuyin":"ㄒㄩㄢ ㄏㄨㄚˊ","kind":"vocab"}];
const lessonPronunciations={};
function pronunciationFor(w){return typeof w.zhuyin==='string'&&w.zhuyin.trim()?w.zhuyin.trim().replace(/\s+/g,' '):(Object.prototype.hasOwnProperty.call(lessonPronunciations,w.word)?lessonPronunciations[w.word]:'')}
function annotatedWord(w){const p=pronunciationFor(w);return w.word+(p?'（'+p+'）':'')}
function showCatalog(){for(const kind of ['char','vocab']){const host=$(kind+'Catalog');host.replaceChildren(...data.words.filter(w=>(w.kind||'vocab')===kind).map(w=>{const item=document.createElement('span');item.className='catalog-item';item.textContent=annotatedWord(w);return item}))}}
let data={title:'南一五上｜第十課 男生說，女生說',words:defaults,done:{},ink:{},theme:'princess'},wi=0,mode='char',qids=[],active=null,stroke=null,redo=[],qi=0,answers=[],missedIds=[],missed=false,locked=false;
try{const current=localStorage.getItem(KEY),saved=JSON.parse(current||localStorage.getItem('chinese-nani-g5a-l10-v0'));if(saved&&Array.isArray(saved.words)&&saved.words.length&&saved.words.every(w=>typeof w.word==='string'&&w.word.length&&w.word.length<=6&&typeof w.wrong==='string'&&typeof w.meaning==='string')){data={...data,...saved};if(!current)for(let i=0;i<data.words.length;i++)if(data.words[i].kind==='char')delete data.done[i]}}catch(e){}
function cloudVocabulary(raw){
 const rows=raw.trim().split('\n');
 if(!raw.trim()||rows.length>80||raw.length>24000)return null;
 const words=rows.map(line=>{const [word,wrong,meaning,zhuyin='',...extra]=line.split('|').map(part=>part.trim());return {word,wrong,meaning,zhuyin,extra,kind:'vocab'}});
 if(words.some(w=>!w.word||Array.from(w.word).length>6||!w.wrong||w.wrong.length>24||w.word===w.wrong||!w.meaning||w.meaning.length>100||w.extra.length||(w.zhuyin&&(!/^[ㄅ-ㄩˊˇˋ˙\s]+$/.test(w.zhuyin)||w.zhuyin.split(/\s+/).length!==Array.from(w.word).length))))return null;
 return words.map(({extra,...w})=>w);
}
function applyCloudWords(title,words){
 const previous=data.words,previousDone=data.done,previousInk=data.ink;
 const wordsNow=[...defaults.filter(w=>w.kind==='char'),...words], done={},ink={};
 wordsNow.forEach((w,i)=>{
  const j=previous.findIndex(old=>old.word===w.word&&(old.kind||'vocab')===w.kind);
  if(j>=0){if(previousDone[j])done[i]=true;if(previousInk[j])ink[i]=previousInk[j]}
 });
 data={...data,title,words:wordsNow,done,ink};
}
const publishedLesson=window.lessonCloud?.row;
if(publishedLesson){
 const words=cloudVocabulary(publishedLesson.text);
 if(words)applyCloudWords(publishedLesson.title,words);
}
data.ink={};data.done={};
let glyphs=null;
let fontReady=false,fontLoadVersion=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));$('writeStatus').textContent=''}catch(e){$('writeStatus').textContent=''}}
function indices(){return data.words.map((w,i)=>i).filter(i=>(data.words[i].kind||'vocab')===mode)}
function sync(){document.body.classList.toggle('forest',data.theme==='forest');$('theme').value=data.theme;$('title').textContent=data.title;$('lessonTitle').value=data.title;$('editor').value=data.words.filter(w=>w.kind!=='char').map(w=>[w.word,w.wrong,w.meaning,pronunciationFor(w)].join(' | ')).join('\n');showCatalog();updateSelector();showWord()}
function updateSelector(){const ids=indices();if(!ids.includes(wi))wi=ids[0];$('wordSelect').replaceChildren(...ids.map(i=>{const o=document.createElement('option');o.value=i;o.textContent=annotatedWord(data.words[i]);if(mode==='char'){const first=indices().find(j=>!data.done[j]);o.disabled=first!==undefined&&i>first}return o}));$('charMode').setAttribute('aria-pressed',String(mode==='char'));$('vocabMode').setAttribute('aria-pressed',String(mode==='vocab'))}
$('charMode').onclick=()=>{mode='char';updateSelector();showWord()};$('vocabMode').onclick=()=>{mode='vocab';updateSelector();showWord()};
function ink(){return data.ink[wi]||(data.ink[wi]=[])}
function progress(){const ids=indices(),count=ids.filter(i=>data.done[i]).length;$('progress').textContent=`${mode==='char'?'生字':'語詞'}練習 ${count} / ${ids.length}`;$('start').disabled=count!==ids.length;$('start').textContent=`② ${mode==='char'?'生字':'語詞'}練完，開始測驗 →`;$('done').disabled=!practiceReady()||active!==null||!ink().length;$('done').textContent=mode==='char'?'已對照範字，完成並下一字 →':'已對照範字，完成並下一詞 →'}
const c=$('board'),ctx=c.getContext('2d');
let strokeRect=null;
function render(){const r=strokeRect||c.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);const W=r.width,H=r.height,n=Array.from(data.words[wi].word).length,cols=n<=2?n:Math.ceil(n/2),rows=Math.ceil(n/cols),size=Math.min(W/cols,H/rows),ox=(W-cols*size)/2,oy=(H-rows*size)/2;ctx.strokeStyle='#e3bbd4';ctx.lineWidth=1;Array.from(data.words[wi].word).forEach((ch,i)=>{const x=ox+(i%cols)*size,y=oy+Math.floor(i/cols)*size;ctx.setLineDash([]);ctx.strokeRect(x,y,size,size);ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x+size/2,y);ctx.lineTo(x+size/2,y+size);ctx.moveTo(x,y+size/2);ctx.lineTo(x+size,y+size/2);ctx.stroke();if(fontReady&&$('trace').checked){ctx.fillStyle='#d6c9db';ctx.font=`${size*.72}px "MOEKai"`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ch,x+size/2,y+size*.53)}else if(glyphs&&$('trace').checked&&glyphs.paths[ch]){const fsize=size*.72,scale=fsize/glyphs.units;ctx.save();ctx.fillStyle='#d6c9db';ctx.translate(x+(size-fsize)/2,y+size*.53+(glyphs.ascent+glyphs.descent)/glyphs.units*fsize/2);ctx.scale(scale,-scale);ctx.fill(new Path2D(glyphs.paths[ch]));ctx.restore()}});ctx.setLineDash([]);ctx.strokeStyle='#6336a0';ctx.fillStyle='#6336a0';ctx.lineCap='round';ctx.lineJoin='round';for(const s of [...ink(),...(stroke?[stroke]:[])]){for(let i=1;i<s.length;i++){const p=s[i],a=s[i-1];if(!validInkPoint(p)||!validInkPoint(a))continue;const pressure=Number.isFinite(p[2])?Math.max(0,Math.min(1,p[2])):.5;ctx.lineWidth=2.5+pressure*2;ctx.beginPath();ctx.moveTo(a[0]*W,a[1]*H);ctx.lineTo(p[0]*W,p[1]*H);ctx.stroke()}}$('undo').disabled=!ink().length;$('redo').disabled=!redo.length}
function showWord(){if(active!==null)finish({pointerId:active});unlockWritingScroll();active=null;stroke=null;redo=[];$('wordSelect').value=wi;$('word').textContent=data.words[wi].word;showFallbackWord();$('pronunciation').textContent=pronunciationFor(data.words[wi])||'注音待家長補充';$('meaning').textContent=data.words[wi].meaning;$('writeStatus').textContent='';progress();render()}
function point(e){const r=strokeRect||c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,e.pressure||.5]}
function validInkPoint(p){return Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1}
function appendInkPoint(e){const p=point(e);if(validInkPoint(p)){const previous=stroke[stroke.length-1];if(!previous||Math.hypot(p[0]-previous[0],p[1]-previous[1])>.0001)stroke.push(p)}else if(stroke[stroke.length-1]!==null)stroke.push(null)}
let scrollLock=null,strokeWord=null;
function lockWritingScroll(){
 if(scrollLock)return;
 // Touch listeners block native scrolling without moving/reflowing the body.
 scrollLock={x:window.scrollX||0,y:window.scrollY||0};
}
function unlockWritingScroll(){
 if(!scrollLock)return;const saved=scrollLock;scrollLock=null;
 window.scrollTo(saved.x,saved.y);
}
function beginStroke(id,p){const r=c.getBoundingClientRect();strokeRect={left:r.left,top:r.top,width:r.width,height:r.height};data.done[wi]=false;strokeWord=wi;active=id;lockWritingScroll();stroke=[];appendInkPoint(p);progress();updateSelector();render()}
c.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||!practiceReady()||active!==null||($('penOnly').checked&&e.pointerType!=='pen')||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();beginStroke(e.pointerId,e);try{c.setPointerCapture(active)}catch(error){}},{passive:false});
c.addEventListener('pointermove',e=>{if(active!==e.pointerId)return;e.preventDefault();const samples=e.getCoalescedEvents?.();for(const p of (samples?.length?samples:[e]))appendInkPoint(p);render()});
function finish(e){if(active===null||active!==e.pointerId)return;data.done[strokeWord]=false;if(stroke.some(validInkPoint))(data.ink[strokeWord]||(data.ink[strokeWord]=[])).push(stroke);stroke=null;strokeRect=null;strokeWord=null;active=null;unlockWritingScroll();redo=[];save();progress();updateSelector();render()}
for(const evt of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(evt,finish);
// Handle finger writing directly so iOS cannot turn a stroke into a page pan.
const blockTouchScroll=e=>{if(e.cancelable)e.preventDefault()};
const touchPoint=t=>({clientX:t.clientX,clientY:t.clientY,pressure:t.force||.5});
c.addEventListener('touchstart',e=>{
 blockTouchScroll(e);
 if(!practiceReady()||active!==null)return;
 const t=e.changedTouches[0];if(!t||($('penOnly').checked&&t.touchType!=='stylus'))return;
 beginStroke('touch:'+t.identifier,touchPoint(t));
},{passive:false});
c.addEventListener('touchmove',e=>{
 blockTouchScroll(e);if(typeof active!=='string')return;
 const t=Array.from(e.changedTouches).find(t=>'touch:'+t.identifier===active);
 if(t){appendInkPoint(touchPoint(t));render()}
},{passive:false});
document.addEventListener('touchmove',e=>{if(active!==null)blockTouchScroll(e)},{passive:false});
function endTouch(e){
 if(typeof active!=='string')return;
 const t=Array.from(e.changedTouches).find(t=>'touch:'+t.identifier===active);
 if(t)finish({pointerId:active});
}
for(const evt of ['touchend','touchcancel'])document.addEventListener(evt,endTouch,{passive:false});
for(const evt of ['pointerup','pointercancel'])document.addEventListener(evt,finish);
const stopWriting=()=>{if(active!==null)finish({pointerId:active});else unlockWritingScroll()};
window.addEventListener('blur',stopWriting);window.addEventListener('pagehide',stopWriting);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWriting()});
new ResizeObserver(()=>{if(!$('practice').hidden)render()}).observe(c);
$('undo').onclick=()=>{data.done[wi]=false;if(ink().length)redo.push(ink().pop());save();progress();updateSelector();render()};$('redo').onclick=()=>{data.done[wi]=false;if(redo.length)ink().push(redo.pop());save();progress();updateSelector();render()};$('clear').onclick=()=>{redo.push(...ink().reverse());data.ink[wi]=[];data.done[wi]=false;save();progress();updateSelector();render()};$('trace').onchange=render;$('wordSelect').onchange=()=>{const wanted=Number($('wordSelect').value),first=indices().find(i=>!data.done[i]);if(mode==='char'&&first!==undefined&&wanted>first){$('wordSelect').value=wi;return}wi=wanted;showWord()};
$('done').onclick=()=>{if(!practiceReady()||active!==null)return;if(!ink().length){$('writeStatus').textContent='先在田字格寫一遍，再完成喔。';return}data.done[wi]=true;save();updateSelector();const next=indices().find(i=>!data.done[i]);if(next!==undefined)wi=next;showWord()};
$('theme').onchange=()=>{data.theme=$('theme').value;save();document.body.classList.toggle('forest',data.theme==='forest')};
$('apply').onclick=async()=>{
 const cloud=window.lessonCloud,status=$('editStatus'),button=$('apply');
 const title=$('lessonTitle').value.trim(),text=$('editor').value.trim(),words=cloudVocabulary(text);
 if(!title||title.length>50||!words){status.textContent='請填好課名及每列三欄，注音選填；每課最多 80 詞。';return}
 if(!cloud?.ready||!cloud.parentMode){status.textContent='無法連線儲存，請重新開啟本課後再試。';return}
 button.disabled=true;status.textContent='正在儲存至雲端…';
 try{await cloud.save(title,text);status.textContent='已儲存。孩子重新開啟本課即可讀到新版。'}
 catch(error){status.textContent='儲存未完成：'+(error.code==='permission-denied'?'請確認家長權限與雲端規則。':error.message)}
 finally{button.disabled=false}
};
function panel(id){for(const p of ['practice','quiz','result'])$(p).hidden=p!==id;if(id==='practice')requestAnimationFrame(render)}
function start(){if(indices().some(i=>!data.done[i]))return;qids=indices();qi=0;answers=[];missedIds=[];panel('quiz');question()}
function question(){locked=false;missed=false;$('next').hidden=true;$('feedback').textContent='';$('quizProgress').textContent=`第 ${qi+1} / ${qids.length} 題 · ⭐ ${answers.filter(Boolean).length}`;$('question').textContent=`選出正確的字詞：${data.words[qids[qi]].meaning}`;const w=data.words[qids[qi]];const opts=[w.word,w.wrong];if(Math.random()<.5)opts.reverse();$('options').replaceChildren(...opts.map(v=>{const b=document.createElement('button');b.textContent=v;b.onclick=()=>{if(locked)return;if(v!==w.word){missed=true;b.disabled=true;$('feedback').textContent='差一點點！仔細看看字的部件，再試一次。';return}locked=true;answers.push(!missed);for(const o of $('options').children)o.disabled=true;$('feedback').textContent=`正確：${annotatedWord(w)}。${missed?'重試成功！這一詞再複習一次就更熟了。':'第一次就答對了！'}`;$('next').hidden=false;$('rewardImg').src=qi%2?'../../../images/asset_315fa71af096deba.jpg':'../../../images/asset_7c3d93f72a48abe3.png';$('voice').src=qi%2?'../../../media/asset_7980039ab3fb6d4d.mp3':'../../../media/asset_b2fbc9cc46336d05.mp3';$('reward').showModal();$('voice').play().catch(()=>{});};return b}))}
$('closeReward').onclick=()=>{$('reward').close();$('voice').pause()};$('reward').addEventListener('close',()=>$('voice').pause());
$('next').onclick=()=>{qi++;if(qi<qids.length)question();else{panel('result');missedIds=qids.filter((_,i)=>!answers[i]);$('retryWrong').hidden=!missedIds.length;$('score').textContent=`首次答對 ${answers.filter(Boolean).length} / ${qids.length} 題；本組字詞都已完成訂正！`;$('review').replaceChildren(...qids.filter((_,i)=>!answers[i]).map(i=>data.words[i]).map(w=>{const p=document.createElement('p');p.textContent=`再複習：${annotatedWord(w)} — ${w.meaning}`;return p}));if(answers.every(Boolean))$('review').textContent='全部首次答對，太棒了！'}};
$('retryWrong').onclick=()=>{qids=missedIds.slice();qi=0;answers=[];missedIds=[];panel('quiz');question()};$('start').onclick=start;$('retry').onclick=()=>{qids=indices();qi=0;answers=[];missedIds=[];panel('quiz');question()};$('back').onclick=$('practiceAgain').onclick=()=>panel('practice');sync();
async function loadPracticeFont(){
 const ticket=++fontLoadVersion;
 fontReady=false;document.body.classList.add('font-pending');progress();
 $('reloadFont').disabled=true;
 $('fontStatus').textContent='正在載入教育部標準楷書，載入完成後開放書寫…';
 let timer;
 try{
  if(!document.fonts||typeof FontFace==='undefined')throw Error('Font loading unavailable');
  // A fresh FontFace makes retry possible after a failed download.
  const url='../nani-g5a-l05/fonts/moe-kai-5.1.woff2'+(ticket>1?'?retry='+Date.now():'');
  const face=new FontFace('MOEKai','url("'+url+'") format("woff2")');
  await Promise.race([face.load(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Font loading timeout')),45000)})]);
  if(ticket!==fontLoadVersion)return;
  for(const old of [...document.fonts])if(old.family==='MOEKai')document.fonts.delete(old);
  document.fonts.add(face);
  fontReady=true;document.body.classList.remove('font-pending');$('fontStatus').textContent='教育部標準楷書已載入。';render();
 }catch(e){if(ticket===fontLoadVersion){fontReady=false;document.body.classList.add('font-pending');$('fontStatus').textContent='教育部標準楷書載入失敗，請確認網路後按「重新載入字型」。';}}
 finally{clearTimeout(timer);if(ticket===fontLoadVersion){$('reloadFont').disabled=false;showFallbackWord();progress();render();updateFontStatus();}}
}
$('reloadFont').onclick=()=>{loadPracticeFont();if(!glyphs)loadFallbackGlyphs();};
loadPracticeFont();loadFallbackGlyphs();

function practiceReady(){return fontReady||!!(glyphs&&Array.from(data.words[wi].word).every(ch=>glyphs.paths[ch]));}
function updateFontStatus(){
 if(fontReady)return;
 if(practiceReady())$('fontStatus').textContent=$('reloadFont').disabled?'已顯示教育部標準楷書範字，可以書寫；完整字型在背景載入。':'完整字型未載入，已改用同字型範字顯示，可以正常書寫。';
}
function showFallbackWord(){
 const heading=$('word'),word=data.words[wi].word;
 heading.replaceChildren();heading.setAttribute('aria-label',word);
 const text=document.createElement('span');text.className='fontText';text.textContent=word;heading.appendChild(text);
 if(!glyphs||!Array.from(word).every(ch=>glyphs.paths[ch]))return;
 for(const ch of Array.from(word)){
  if(!glyphs.paths[ch])continue;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('fallbackGlyph');svg.setAttribute('viewBox',`0 0 ${glyphs.units} ${glyphs.ascent-glyphs.descent}`);svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',glyphs.paths[ch]);path.setAttribute('transform',`translate(0 ${glyphs.ascent}) scale(1 -1)`);svg.appendChild(path);heading.appendChild(svg);
 }
}
async function loadFallbackGlyphs(){
 try{
  const r=await fetch('../nani-g5a-l06/fonts/moe-kai-glyphs.json');if(!r.ok)throw Error('Glyph download failed');
  const d=await r.json();if(!d.paths||!Number.isFinite(d.units)||d.units<=0)throw Error('Invalid glyph data');
  glyphs=d;showFallbackWord();progress();render();updateFontStatus();
 }catch(e){if(!fontReady)$('fontStatus').textContent='範字尚未載入，請按「重新載入字型」再試一次。';}
}

// 第十課獨立形近字辨認練習；不影響其他課或既有手寫測驗。
(()=>{
 const pairs=defaults.filter(w=>w.kind==='char');
 const progress=$('shapeProgress'),prompt=$('shapePrompt'),choices=$('shapeChoices'),feedback=$('shapeFeedback'),next=$('shapeNext'),restart=$('shapeRestart'),mistakes=$('shapeMistakes');
 let order=[],position=0,firstTry=0,tried=false,solved=false;
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function show(){
  if(position>=order.length){progress.textContent='完成 18 組！首次選對 '+firstTry+' / '+order.length+' 組';prompt.textContent='容易混淆的字可以再練一次，或繼續做形近字選擇測驗。';choices.replaceChildren();feedback.textContent='';next.hidden=true;restart.hidden=false;return}
  const w=pairs[order[position]];tried=false;solved=false;next.hidden=true;restart.hidden=true;
  progress.textContent='第 '+(position+1)+' / '+order.length+' 組 · 首次選對 '+firstTry+' 組';
  prompt.textContent='請選正確字：'+w.meaning+'（'+w.zhuyin+'）';feedback.textContent='';choices.replaceChildren();
  for(const value of shuffle([w.word,w.wrong])){
   const button=document.createElement('button');button.type='button';button.textContent=value;
   button.onclick=()=>{if(solved)return;if(value!==w.word){tried=true;button.disabled=true;const saved=window.lessonMistakes?.remember(w,'shape');feedback.textContent=(saved?'已加入本課錯題紀錄。':'錯題無法保存，請確認瀏覽器允許儲存資料。')+' 再看看字形：「'+w.word+'」用在「'+w.meaning.replace(/^把「|」補完整。$/g,'')+'」；再試一次。';return}
    solved=true;if(!tried)firstTry++;for(const b of choices.children)b.disabled=true;
    feedback.textContent='答對了！「'+w.word+'」讀 '+w.zhuyin+'；「'+w.wrong+'」字形相近，但不能填在這個詞裡。';next.hidden=false;
   };choices.append(button)
  }
 }
 function reset(){order=shuffle(pairs.map((_,i)=>i));position=0;firstTry=0;show()}
 next.onclick=()=>{position++;show()};restart.onclick=reset;mistakes.onclick=()=>window.lessonMistakes?.showRecords();reset();
 if(new URLSearchParams(location.search).get('quiz')==='shape-drill')$('shapeDrill').scrollIntoView({block:'start'});
})();
