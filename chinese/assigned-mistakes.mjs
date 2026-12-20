const lessonPattern=/^nani-g5a-l(?:0[1-9]|1[0-2])$/;
const rowPattern=/^([cv](?:[0-9a-f]{6}){1,6}):([0-9]{13})$/;

export function assignmentKey(word){
 const kind=word.kind||'vocab';
 if(kind!=='char'&&kind!=='vocab')return '';
 const letters=Array.from(word.word);
 if(!letters.length||letters.length>6)return '';
 return (kind==='char'?'c':'v')+letters.map(c=>c.codePointAt(0).toString(16).padStart(6,'0')).join('');
}
export function parseAssignments(items=''){
 const marks=new Map();
 for(const part of items.split(',')){
  const match=part.match(rowPattern);
  if(match)marks.set(match[1],Number(match[2]));
 }
 return marks;
}
export function isAssignmentPending(marks,word,result){
 const since=marks.get(assignmentKey(word));
 return since!==undefined&&!(result?.grade==='correct'&&result.created>=since);
}
async function access(id,role){
 if(!lessonPattern.test(id))throw Error('課次無效。');
 const {context}=await import('../scripts/homework-cloud.js?v=runtime-config1');
 const {auth,db,d}=await context(role);
 if(!auth.currentUser)throw Error('請先登入。');
 return {db,d,ref:d.doc(db,'lessonMistakeAssignments',id)};
}
export async function readAssignments(id,role){
 const {d,ref}=await access(id,role);
 return (await d.getDocFromServer(ref)).data()?.items??'';
}
async function saveAssignments(id,before,items){
 const {db,d,ref}=await access(id,'parent');
 await d.runTransaction(db,async tx=>{
  const current=(await tx.get(ref)).data()?.items??'';
  if(current!==before)throw Error('另一台裝置已更新清單，請重新開啟本課再勾選。');
  tx.set(ref,{items,updatedAt:d.serverTimestamp()});
 });
}
export async function mountAssignmentEditor({id,host,words,label}){
 const section=document.createElement('section');
 const heading=document.createElement('h3');heading.textContent='指定錯題練習';
 const hint=document.createElement('p');hint.textContent='勾選要孩子重練的生字或語詞，按「儲存指定錯題」。孩子可在本課錯題紀錄重練；取消勾選只會移除家長指定。';
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='正在載入指定錯題…';
 section.append(heading,hint,status);
 host.querySelector('summary').after(section);
 let initial;
 try{
  if(!window.lessonCloud?.ready)throw Error('本課字詞尚未同步');
  initial=await readAssignments(id,'parent');
 }catch{
  status.textContent='無法讀取指定錯題，請確認家長登入與網路後重新開啟本課。';
  return;
 }
 const form=document.createElement('form');
 const selected=new Map(),seen=new Set();
 const save=document.createElement('button');save.type='submit';save.textContent='儲存指定錯題';save.disabled=true;
 for(const [kind,title] of [['char','生字'],['vocab','語詞']]){
  const group=document.createElement('fieldset');
  const legend=document.createElement('legend');legend.textContent=title;group.append(legend);
  const items=document.createElement('div');items.style.cssText='display:flex;flex-wrap:wrap;gap:.35rem .65rem';
  for(const word of words.filter(w=>(w.kind||'vocab')===kind)){
   const key=assignmentKey(word);
   if(!key||seen.has(key))continue;
   seen.add(key);
   const item=document.createElement('label');item.style.cssText='display:inline-flex;align-items:center;gap:.25rem;padding:.25rem .15rem';
   const box=document.createElement('input');box.type='checkbox';
   selected.set(key,box);
   item.append(box,document.createTextNode(label(word)));items.append(item);
  }
  group.append(items);form.append(group);
 }
 function syncBoxes(){
  const saved=parseAssignments(initial);
  for(const [key,box] of selected)box.checked=saved.has(key);
  status.textContent='本課已指定 '+saved.size+' 題。';
 }
 syncBoxes();
 form.append(save);section.append(form,status);
 form.addEventListener('change',()=>{
  const current=parseAssignments(initial);
  save.disabled=[...selected].every(([key,box])=>box.checked===current.has(key));
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(save.disabled)return;
  const current=parseAssignments(initial);
  const now=Date.now();
  for(const [key,box] of selected){
   if(box.checked){if(!current.has(key))current.set(key,now);}
   else current.delete(key);
   box.disabled=true;
  }
  save.disabled=true;
  status.textContent='正在同步到孩子的裝置…';
  const items=[...current].filter(([key])=>seen.has(key)).map(([key,time])=>key+':'+time).join(',');
  try{
   await saveAssignments(id,initial,items);
   initial=items;
   syncBoxes();status.textContent+='已儲存，孩子開啟本課錯題紀錄即可查看。';
  }catch(error){
   status.textContent='未儲存：'+(error.code==='permission-denied'?'目前無法寫入，請確認家長權限。':error.message);
   save.disabled=false;
  }finally{for(const box of selected.values())box.disabled=false;}
 });
}
