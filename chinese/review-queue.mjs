import {isAssignmentPending} from './assigned-mistakes.mjs?v=1';
const lessonPattern=/^nani-g5a-l(?:0[1-9]|1[0-2])$/;
export const questionKey=w=>JSON.stringify([w.kind||'vocab',w.number||w.word]);
export function queueItems(words,{records={},stats=new Map(),assignments=new Map(),worksheet=[]}={}){
 const marks=new Set(worksheet),items=new Map();
 words.forEach((word,index)=>{
  const id=questionKey(word),stat=stats.get(id);
  if(!items.has(id)&&(records[id]||stat?.latest?.grade==='wrong'||isAssignmentPending(assignments,word,stat?.latest)||
   (word.kind==='homework'&&marks.has(word.number))))items.set(id,{index,wrong:stat?.wrong??0});
 });
 return [...items.values()].sort((a,b)=>b.wrong-a.wrong||a.index-b.index);
}
export function readQueue(value){
 return [...new Set((value||'').split(',').filter(id=>lessonPattern.test(id)))];
}
export function reviewURL(lesson,remaining,base){
 const url=new URL('units/'+lesson+'/',base);
 url.searchParams.set('quiz','review');
 if(remaining.length)url.searchParams.set('queue',remaining.join(','));
 return url.href;
}
export function countMessage(title,state,time,count){
 if(state==='loading')return title+'：正在同步錯題…';
 if(state==='offline')return title+'：尚未同步成功'+(time?'｜上次同步 '+time:'')+'。';
 return title+'：待重練 '+count+' 題｜最後同步 '+time+'。';
}
