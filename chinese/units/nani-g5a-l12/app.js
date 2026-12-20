'use strict';
const $=id=>document.getElementById(id),KEY='chinese-nani-g5a-l12-v1';
const defaults=[{"word":"鳴","wrong":"嗚","meaning":"把「鳥＿澗」補完整。","zhuyin":"ㄇㄧㄥˊ","kind":"char"},{"word":"澗","wrong":"間","meaning":"把「山＿」補完整。","zhuyin":"ㄐㄧㄢˋ","kind":"char"},{"word":"桂","wrong":"掛","meaning":"把「＿花」補完整。","zhuyin":"ㄍㄨㄟˋ","kind":"char"},{"word":"幽","wrong":"幼","meaning":"把「＿靜」補完整。","zhuyin":"ㄧㄡ","kind":"char"},{"word":"繚","wrong":"瞭","meaning":"把「＿繞」補完整。","zhuyin":"ㄌㄧㄠˊ","kind":"char"},{"word":"詩","wrong":"時","meaning":"把「＿人」補完整。","zhuyin":"ㄕ","kind":"char"},{"word":"描","wrong":"瞄","meaning":"把「＿寫」補完整。","zhuyin":"ㄇㄧㄠˊ","kind":"char"},{"word":"煩","wrong":"頑","meaning":"把「＿惱」補完整。","zhuyin":"ㄈㄢˊ","kind":"char"},{"word":"敏","wrong":"梅","meaning":"把「＿銳」補完整。","zhuyin":"ㄇㄧㄣˇ","kind":"char"},{"word":"銳","wrong":"悅","meaning":"把「敏＿」補完整。","zhuyin":"ㄖㄨㄟˋ","kind":"char"},{"word":"城","wrong":"誠","meaning":"把「白帝＿」補完整。","zhuyin":"ㄔㄥˊ","kind":"char"},{"word":"辭","wrong":"辯","meaning":"把「告＿」補完整。","zhuyin":"ㄘˊ","kind":"char"},{"word":"猿","wrong":"袁","meaning":"把「＿聲」補完整。","zhuyin":"ㄩㄢˊ","kind":"char"},{"word":"啼","wrong":"締","meaning":"把「＿不住」補完整。","zhuyin":"ㄊㄧˊ","kind":"char"},{"word":"舟","wrong":"丹","meaning":"把「輕＿」補完整。","zhuyin":"ㄓㄡ","kind":"char"},{"word":"赦","wrong":"赫","meaning":"把「獲＿」補完整。","zhuyin":"ㄕㄜˋ","kind":"char"},{"word":"歸","wrong":"掃","meaning":"把「＿心似箭」補完整。","zhuyin":"ㄍㄨㄟ","kind":"char"},{"word":"箭","wrong":"剪","meaning":"把「歸心似＿」補完整。","zhuyin":"ㄐㄧㄢˋ","kind":"char"},{"word":"鳥鳴澗","wrong":"鳥嗚澗","meaning":"王維的五言絕句，描寫春夜山間的寧靜。","zhuyin":"ㄋㄧㄠˇ ㄇㄧㄥˊ ㄐㄧㄢˋ","kind":"vocab"},{"word":"桂花","wrong":"掛花","meaning":"桂樹開出的芳香小花。","zhuyin":"ㄍㄨㄟˋ ㄏㄨㄚ","kind":"vocab"},{"word":"幽靜","wrong":"幼靜","meaning":"清靜而少有聲響。","zhuyin":"ㄧㄡ ㄐㄧㄥˋ","kind":"vocab"},{"word":"繚繞","wrong":"瞭繞","meaning":"盤旋環繞。","zhuyin":"ㄌㄧㄠˊ ㄖㄠˋ","kind":"vocab"},{"word":"詩人","wrong":"時人","meaning":"創作詩歌的人。","zhuyin":"ㄕ ㄖㄣˊ","kind":"vocab"},{"word":"描寫","wrong":"瞄寫","meaning":"用文字等表現事物的樣貌或情景。","zhuyin":"ㄇㄧㄠˊ ㄒㄧㄝˇ","kind":"vocab"},{"word":"煩惱","wrong":"頑惱","meaning":"心情困擾、不安。","zhuyin":"ㄈㄢˊ ㄋㄠˇ","kind":"vocab"},{"word":"敏銳","wrong":"敏悅","meaning":"感受或觀察非常靈敏。","zhuyin":"ㄇㄧㄣˇ ㄖㄨㄟˋ","kind":"vocab"},{"word":"白帝城","wrong":"白帝誠","meaning":"古城名，位於今中國重慶市奉節縣。","zhuyin":"ㄅㄞˊ ㄉㄧˋ ㄔㄥˊ","kind":"vocab"},{"word":"告辭","wrong":"告辯","meaning":"向人告別。","zhuyin":"ㄍㄠˋ ㄘˊ","kind":"vocab"},{"word":"猿聲","wrong":"袁聲","meaning":"猿猴的叫聲。","zhuyin":"ㄩㄢˊ ㄕㄥ","kind":"vocab"},{"word":"輕舟","wrong":"輕丹","meaning":"輕快的小船。","zhuyin":"ㄑㄧㄥ ㄓㄡ","kind":"vocab"},{"word":"獲赦","wrong":"獲赫","meaning":"得到赦免。","zhuyin":"ㄏㄨㄛˋ ㄕㄜˋ","kind":"vocab"},{"word":"歸心似箭","wrong":"歸心似剪","meaning":"形容急切想要回家。","zhuyin":"ㄍㄨㄟ ㄒㄧㄣ ㄙˋ ㄐㄧㄢˋ","kind":"vocab"},{"word":"輕描淡寫","wrong":"輕瞄淡寫","meaning":"以簡單的方式敘述，不加重描述。","zhuyin":"ㄑㄧㄥ ㄇㄧㄠˊ ㄉㄢˋ ㄒㄧㄝˇ","kind":"vocab"},{"word":"詩佛","wrong":"時佛","meaning":"唐代詩人王維的稱號。","zhuyin":"ㄕ ㄈㄛˊ","kind":"vocab"},{"word":"詩仙","wrong":"時仙","meaning":"唐代詩人李白的稱號。","zhuyin":"ㄕ ㄒㄧㄢ","kind":"vocab"},{"word":"禪意","wrong":"蟬意","meaning":"佛教禪的意境，可指清靜、淡泊的心境。","zhuyin":"ㄔㄢˊ ㄧˋ","kind":"vocab"},{"word":"本詩","wrong":"本時","meaning":"這一首詩。","zhuyin":"ㄅㄣˇ ㄕ","kind":"vocab"},{"word":"無煩事","wrong":"無頑事","meaning":"沒有使心情煩惱的事情。","zhuyin":"ㄨˊ ㄈㄢˊ ㄕˋ","kind":"vocab"},{"word":"飄逸灑脫","wrong":"飄溢灑脫","meaning":"自然自在、超然不受拘束。","zhuyin":"ㄆㄧㄠ ㄧˋ ㄙㄚˇ ㄊㄨㄛ","kind":"vocab"},{"word":"朝辭","wrong":"朝辯","meaning":"早晨告別。","zhuyin":"ㄓㄠ ㄘˊ","kind":"vocab"},{"word":"啼不住","wrong":"締不住","meaning":"不停地啼叫。","zhuyin":"ㄊㄧˊ ㄅㄨˊ ㄓㄨˋ","kind":"vocab"},{"word":"不絕於耳","wrong":"不決於耳","meaning":"聲音接連不斷地傳入耳中。","zhuyin":"ㄅㄨˋ ㄐㄩㄝˊ ㄩˊ ㄦˇ","kind":"vocab"},{"word":"鹿柴","wrong":"鹿材","meaning":"王維的一首五言絕句；柴在詩名中指柵欄。","zhuyin":"ㄌㄨˋ ㄓㄞˋ","kind":"vocab"},{"word":"光影","wrong":"光景","meaning":"光線與影子。","zhuyin":"ㄍㄨㄤ ㄧㄥˇ","kind":"vocab"},{"word":"青苔","wrong":"青臺","meaning":"生長在潮溼處的綠色苔類植物。","zhuyin":"ㄑㄧㄥ ㄊㄞˊ","kind":"vocab"},{"word":"桂圓","wrong":"桂園","meaning":"龍眼，常指乾燥的龍眼果實。","zhuyin":"ㄍㄨㄟˋ ㄩㄢˊ","kind":"vocab"},{"word":"丹青","wrong":"單青","meaning":"原指繪畫顏料，也借指繪畫。","zhuyin":"ㄉㄢ ㄑㄧㄥ","kind":"vocab"},{"word":"箭靶","wrong":"剪靶","meaning":"射箭時瞄準的目標。","zhuyin":"ㄐㄧㄢˋ ㄅㄚˇ","kind":"vocab"},{"word":"桂冠","wrong":"桂寇","meaning":"以桂花或桂葉編成的冠，象徵榮譽。","zhuyin":"ㄍㄨㄟˋ ㄍㄨㄢ","kind":"vocab"},{"word":"氣勢恢弘","wrong":"氣勢恢紅","meaning":"形容氣勢宏大、壯闊。","zhuyin":"ㄑㄧˋ ㄕˋ ㄏㄨㄟ ㄏㄨㄥˊ","kind":"vocab"},{"word":"一盤散沙","wrong":"一盆散沙","meaning":"比喻人心不團結，力量分散。","zhuyin":"ㄧˋ ㄆㄢˊ ㄙㄢˇ ㄕㄚ","kind":"vocab"},{"word":"喧囂","wrong":"宣囂","meaning":"聲音吵雜、喧鬧。","zhuyin":"ㄒㄩㄢ ㄒㄧㄠ","kind":"vocab"},{"word":"坎坷","wrong":"坎河","meaning":"道路不平，也比喻人生遭遇挫折與困難。","zhuyin":"ㄎㄢˇ ㄎㄜˇ","kind":"vocab"}];
const lessonPronunciations={};
function pronunciationFor(w){return typeof w.zhuyin==='string'&&w.zhuyin.trim()?w.zhuyin.trim().replace(/\s+/g,' '):(Object.prototype.hasOwnProperty.call(lessonPronunciations,w.word)?lessonPronunciations[w.word]:'')}
function annotatedWord(w){const p=pronunciationFor(w);return w.word+(p?'（'+p+'）':'')}
function showCatalog(){for(const kind of ['char','vocab']){const host=$(kind+'Catalog');host.replaceChildren(...data.words.filter(w=>(w.kind||'vocab')===kind).map(w=>{const item=document.createElement('span');item.className='catalog-item';item.textContent=annotatedWord(w);return item}))}}
let data={title:'南一五上｜第十二課 漫遊詩情',words:defaults,done:{},ink:{},theme:'princess'},wi=0,mode='char',qids=[],active=null,stroke=null,redo=[],qi=0,answers=[],missedIds=[],missed=false,locked=false;
try{const current=localStorage.getItem(KEY),saved=JSON.parse(current);if(saved&&Array.isArray(saved.words)&&saved.words.length&&saved.words.every(w=>typeof w.word==='string'&&w.word.length&&w.word.length<=6&&typeof w.wrong==='string'&&typeof w.meaning==='string')){data={...data,...saved};if(!current)for(let i=0;i<data.words.length;i++)if(data.words[i].kind==='char')delete data.done[i]}}catch(e){}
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

// 第十二課獨立形近字辨認練習；不影響其他課或既有手寫測驗。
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
