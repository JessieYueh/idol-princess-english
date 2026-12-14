'use strict';
const $=id=>document.getElementById(id),KEY='chinese-nani-g5a-l11-v1';
const defaults=[{"word":"瀑","wrong":"爆","meaning":"把「＿布」補完整。","zhuyin":"ㄆㄨˋ","kind":"char"},{"word":"垂","wrong":"捶","meaning":"把「＿到」補完整。","zhuyin":"ㄔㄨㄟˊ","kind":"char"},{"word":"財","wrong":"材","meaning":"把「＿富」補完整。","zhuyin":"ㄘㄞˊ","kind":"char"},{"word":"炫","wrong":"眩","meaning":"把「＿耀」補完整。","zhuyin":"ㄒㄩㄢˋ","kind":"char"},{"word":"黯","wrong":"暗","meaning":"把「＿然失色」補完整。","zhuyin":"ㄢˋ","kind":"char"},{"word":"錶","wrong":"表","meaning":"把「金＿」補完整。","zhuyin":"ㄅㄧㄠˇ","kind":"char"},{"word":"衛","wrong":"偉","meaning":"把「守＿」補完整。","zhuyin":"ㄨㄟˋ","kind":"char"},{"word":"鬍","wrong":"湖","meaning":"把「＿子」補完整。","zhuyin":"ㄏㄨˊ","kind":"char"},{"word":"盈","wrong":"盆","meaning":"把「輕＿」補完整。","zhuyin":"ㄧㄥˊ","kind":"char"},{"word":"逝","wrong":"浙","meaning":"把「飛＿」補完整。","zhuyin":"ㄕˋ","kind":"char"},{"word":"貨","wrong":"貸","meaning":"把「百＿公司」補完整。","zhuyin":"ㄏㄨㄛˋ","kind":"char"},{"word":"司","wrong":"伺","meaning":"把「公＿」補完整。","zhuyin":"ㄙ","kind":"char"},{"word":"禱","wrong":"濤","meaning":"把「＿告」補完整。","zhuyin":"ㄉㄠˇ","kind":"char"},{"word":"帝","wrong":"蒂","meaning":"把「上＿」補完整。","zhuyin":"ㄉㄧˋ","kind":"char"},{"word":"訝","wrong":"迓","meaning":"把「驚＿」補完整。","zhuyin":"ㄧㄚˋ","kind":"char"},{"word":"恍","wrong":"晃","meaning":"把「＿然大悟」補完整。","zhuyin":"ㄏㄨㄤˇ","kind":"char"},{"word":"悟","wrong":"晤","meaning":"把「恍然大＿」補完整。","zhuyin":"ㄨˋ","kind":"char"},{"word":"昂","wrong":"昴","meaning":"把「＿貴」補完整。","zhuyin":"ㄤˊ","kind":"char"},{"word":"瀑布","wrong":"爆布","meaning":"水從高處垂直落下形成的水流。","zhuyin":"ㄆㄨˋ ㄅㄨˋ","kind":"vocab"},{"word":"垂放","wrong":"捶放","meaning":"向下放著或懸掛著。","zhuyin":"ㄔㄨㄟˊ ㄈㄤˋ","kind":"vocab"},{"word":"財富","wrong":"材富","meaning":"有價值的金錢、物品或其他資源。","zhuyin":"ㄘㄞˊ ㄈㄨˋ","kind":"vocab"},{"word":"炫耀","wrong":"眩耀","meaning":"誇耀自己的東西，想讓別人注意。","zhuyin":"ㄒㄩㄢˋ ㄧㄠˋ","kind":"vocab"},{"word":"黯然失色","wrong":"暗然失色","meaning":"原指失去光彩；也比喻相比之下顯得遜色。","zhuyin":"ㄢˋ ㄖㄢˊ ㄕ ㄙㄜˋ","kind":"vocab"},{"word":"金錶","wrong":"金表","meaning":"金製或金色的手錶。","zhuyin":"ㄐㄧㄣ ㄅㄧㄠˇ","kind":"vocab"},{"word":"守衛","wrong":"守偉","meaning":"看守並保護。","zhuyin":"ㄕㄡˇ ㄨㄟˋ","kind":"vocab"},{"word":"鬍子","wrong":"湖子","meaning":"長在嘴邊或下巴的毛。","zhuyin":"ㄏㄨˊ ˙ㄗ","kind":"vocab"},{"word":"輕盈","wrong":"輕盆","meaning":"輕快柔美的樣子。","zhuyin":"ㄑㄧㄥ ㄧㄥˊ","kind":"vocab"},{"word":"飛逝","wrong":"飛浙","meaning":"很快地過去，常用來形容時間。","zhuyin":"ㄈㄟ ㄕˋ","kind":"vocab"},{"word":"百貨公司","wrong":"百貸公司","meaning":"集中販賣各類商品的大型商店。","zhuyin":"ㄅㄞˇ ㄏㄨㄛˋ ㄍㄨㄥ ㄙ","kind":"vocab"},{"word":"禱告","wrong":"濤告","meaning":"向神明或上帝祈求、訴說心願。","zhuyin":"ㄉㄠˇ ㄍㄠˋ","kind":"vocab"},{"word":"上帝","wrong":"上蒂","meaning":"基督宗教所信仰的神。","zhuyin":"ㄕㄤˋ ㄉㄧˋ","kind":"vocab"},{"word":"驚訝","wrong":"驚迓","meaning":"對意想不到的事感到吃驚。","zhuyin":"ㄐㄧㄥ ㄧㄚˋ","kind":"vocab"},{"word":"恍然大悟","wrong":"晃然大悟","meaning":"突然明白原先不懂的事。","zhuyin":"ㄏㄨㄤˇ ㄖㄢˊ ㄉㄚˋ ㄨˋ","kind":"vocab"},{"word":"昂貴","wrong":"昴貴","meaning":"價格很高。","zhuyin":"ㄤˊ ㄍㄨㄟˋ","kind":"vocab"},{"word":"耶誕節","wrong":"耶延節","meaning":"紀念耶穌誕生的節日，日期是十二月二十五日。","zhuyin":"ㄧㄝ ㄉㄢˋ ㄐㄧㄝˊ","kind":"vocab"},{"word":"垂到","wrong":"捶到","meaning":"向下延伸而到達某個位置。","zhuyin":"ㄔㄨㄟˊ ㄉㄠˋ","kind":"vocab"},{"word":"引以為傲","wrong":"引以為熬","meaning":"因某人或某事而感到驕傲。","zhuyin":"ㄧㄣˇ ㄧˇ ㄨㄟˊ ㄠˋ","kind":"vocab"},{"word":"埃及豔后","wrong":"埃及豔後","meaning":"古埃及末代女王克麗奧佩特拉的稱呼。","zhuyin":"ㄞ ㄐㄧˊ ㄧㄢˋ ㄏㄡˋ","kind":"vocab"},{"word":"梳子","wrong":"疏子","meaning":"整理頭髮的工具。","zhuyin":"ㄕㄨ ˙ㄗ","kind":"vocab"},{"word":"夢寐以求","wrong":"夢昧以求","meaning":"睡夢中也想得到，形容非常渴望。","zhuyin":"ㄇㄥˋ ㄇㄟˋ ㄧˇ ㄑㄧㄡˊ","kind":"vocab"},{"word":"崎嶇","wrong":"奇嶇","meaning":"形容山路高低不平、難以行走。","zhuyin":"ㄑㄧˊ ㄑㄩ","kind":"vocab"},{"word":"紫藤花","wrong":"紫騰花","meaning":"紫藤植物開出的花，常成串下垂。","zhuyin":"ㄗˇ ㄊㄥˊ ㄏㄨㄚ","kind":"vocab"},{"word":"攜帶","wrong":"攜戴","meaning":"隨身帶著。","zhuyin":"ㄒㄧ ㄉㄞˋ","kind":"vocab"},{"word":"風狂雨驟","wrong":"風狂雨聚","meaning":"形容風勢猛烈、雨下得又急又大。","zhuyin":"ㄈㄥ ㄎㄨㄤˊ ㄩˇ ㄗㄡˋ","kind":"vocab"},{"word":"萎靡不振","wrong":"萎糜不振","meaning":"精神不振、沒有活力的樣子。","zhuyin":"ㄨㄟˇ ㄇㄧˇ ㄅㄨˊ ㄓㄣˋ","kind":"vocab"},{"word":"罄竹難書","wrong":"馨竹難書","meaning":"用盡竹簡也寫不完，形容罪狀或惡行多得寫不完。","zhuyin":"ㄑㄧㄥˋ ㄓㄨˊ ㄋㄢˊ ㄕㄨ","kind":"vocab"},{"word":"抽屜","wrong":"抽屆","meaning":"桌櫃中可以拉出來裝東西的匣子。","zhuyin":"ㄔㄡ ㄊㄧˋ","kind":"vocab"}];
const lessonPronunciations={};
function pronunciationFor(w){return typeof w.zhuyin==='string'&&w.zhuyin.trim()?w.zhuyin.trim().replace(/\s+/g,' '):(Object.prototype.hasOwnProperty.call(lessonPronunciations,w.word)?lessonPronunciations[w.word]:'')}
function annotatedWord(w){const p=pronunciationFor(w);return w.word+(p?'（'+p+'）':'')}
function showCatalog(){for(const kind of ['char','vocab']){const host=$(kind+'Catalog');host.replaceChildren(...data.words.filter(w=>(w.kind||'vocab')===kind).map(w=>{const item=document.createElement('span');item.className='catalog-item';item.textContent=annotatedWord(w);return item}))}}
let data={title:'南一五上｜第十一課 耶誕禮物',words:defaults,done:{},ink:{},theme:'princess'},wi=0,mode='char',qids=[],active=null,stroke=null,redo=[],qi=0,answers=[],missedIds=[],missed=false,locked=false;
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

// 第十一課獨立形近字辨認練習；不影響其他課或既有手寫測驗。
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
