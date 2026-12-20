import {listSubmissions,gradeSubmission} from '../scripts/handwriting-cloud.js?v=lesson12-cloud1';
const section=document.getElementById('handwriting-review-panel');
const list=document.getElementById('handwriting-review-list');
const status=document.getElementById('handwriting-review-status');
const button=document.getElementById('handwriting-review-refresh');
const picker=document.getElementById('parent-lesson');
let authorized=false,revision=0;
let deviceNames=new Map(),deviceLabels=[];
function deviceName(id){return deviceNames.get(id)||'未命名裝置';}
export function showHandwritingPanel(state){
 const next=state.phase==='parent';
 if(!next)deviceNames.clear();
 else if(Array.isArray(state.devices))deviceNames=new Map(state.devices.map(d=>[d.uid,typeof d.name==='string'?d.name.trim():'']));
 if(next===authorized){
  if(next)for(const {node,id} of deviceLabels)node.textContent=deviceName(id);
  return;
 }
 authorized=next;section.hidden=!authorized;
 if(authorized)refresh();
 else{revision++;deviceLabels=[];list.replaceChildren();status.textContent='';button.disabled=false;}
}
async function refresh(){
 if(!authorized)return;
 const own=++revision,lesson=picker.value,title=picker.selectedOptions[0]?.textContent||lesson;
 button.disabled=true;status.textContent='正在從雲端讀取孩子的作答…';deviceLabels=[];list.replaceChildren();
 try{
  const rows=await listSubmissions(lesson);
  if(!authorized||own!==revision)return;
  status.textContent=title+'：'+(rows.length?'共 '+rows.length+' 筆作答。':'尚無已同步的手寫作答。');
  for(const row of rows){
   const article=document.createElement('article');article.className='panel';
   const heading=document.createElement('h3');
   const grades={pending:'待家長確認',correct:'已確認答對',wrong:'已確認寫錯'};
   heading.textContent=title+' · '+(grades[row.grade]||'待確認');
   const info=document.createElement('p');
   const nickname=document.createElement('span');nickname.textContent=deviceName(row.deviceId);
   deviceLabels.push({node:nickname,id:row.deviceId});
   info.append('題目：'+row.question+'｜正解：'+row.expected+'｜裝置：',nickname,'｜'+(row.createdAt?.toDate?.().toLocaleString('zh-TW')||''));
   const img=document.createElement('img');img.alt='孩子交卷時的手寫原稿';img.style.cssText='display:block;width:min(100%,320px);height:auto;border:1px solid #cad9d5';
   if(typeof row.image==='string'&&row.image.startsWith('data:image/jpeg;base64,'))img.src=row.image;
   article.append(heading,info,img);
   const result=document.createElement('p');result.setAttribute('role','status');article.append(result);
   const gradeButtons=new Map();
   for(const [grade,label] of [['correct','確認答對'],['wrong','確認寫錯']]){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=row.grade===grade;
    gradeButtons.set(grade,b);
    b.onclick=async()=>{
     for(const control of gradeButtons.values())control.disabled=true;
     result.textContent='正在儲存確認結果…';
     try{
      await gradeSubmission(row.id,grade);
      row.grade=grade;
      heading.textContent=title+' · '+grades[grade];
      result.textContent='確認結果已儲存。';
      for(const [value,control] of gradeButtons)control.disabled=value===grade;
     }catch(e){
      result.textContent='確認沒有存下來，請檢查家長權限與連線後再試。';
      for(const [value,control] of gradeButtons)control.disabled=value===row.grade;
     }
    };
    article.append(b);
   }
   list.append(article);
  }
 }catch(e){if(authorized&&own===revision)status.textContent='無法讀取雲端作答。請確認家長帳號權限、連線及資料庫規則。';}
 finally{if(own===revision)button.disabled=false}
}
button.onclick=refresh;
window.addEventListener('parent-course-change',refresh);
export {refresh as refreshHandwritingReview};
