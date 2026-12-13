import {context} from './homework-cloud.js?v=runtime-config1';

export const worksheetLessonId=/^nani-g5a-l(0[1-9]|1[0-1])$/;
const validNumbers=/^[1-9][0-9]{0,2}(,[1-9][0-9]{0,2}){0,99}$/;
export function encodeWorksheetQuestions(values){
 if(!Array.isArray(values)||values.length>100||!values.every(x=>Number.isInteger(x)&&x>=1&&x<=999))throw Error('請輸入最多 100 個 1 至 999 的題號。');
 return [...new Set(values)].sort((a,b)=>a-b).join(',');
}
export function decodeWorksheetQuestions(value){
 if(value==='')return [];
 if(typeof value!=='string'||!validNumbers.test(value))throw Error('雲端題號格式不符，未套用。');
 return [...new Set(value.split(',').map(Number))];
}
function lessonDoc(db,d,lesson){
 if(!worksheetLessonId.test(lesson))throw Error('無效的課次。');
 return d.doc(db,'worksheetReview',lesson);
}

export async function watchWorksheetMarks(lesson,onState,onError){
 const {db,d}=await context('child');
 return d.onSnapshot(lessonDoc(db,d,lesson),{includeMetadataChanges:true},s=>{
  if(s.metadata.fromCache||s.metadata.hasPendingWrites){onState({online:false,questions:[]});return;}
  try{onState({online:true,questions:s.exists()?decodeWorksheetQuestions(s.data().questions):[]});}
  catch(e){onState({online:false,questions:[]});onError(e);}
 },e=>{onState({online:false,questions:[]});onError(e);});
}
export async function readWorksheetMarks(lesson){
 const {db,d}=await context('parent');
 const s=await d.getDocFromServer(lessonDoc(db,d,lesson));
 return {questions:s.exists()?decodeWorksheetQuestions(s.data().questions):[],revision:s.exists()?s.data().questions:null};
}
export async function saveWorksheetMarks(lesson,values,revision){
 const {db,d}=await context('parent');
 const ref=lessonDoc(db,d,lesson),questions=encodeWorksheetQuestions(values);
 await d.runTransaction(db,async tx=>{
  const before=await tx.get(ref);
  if((before.exists()?before.data().questions:null)!==revision){const e=new Error('Worksheet changed.');e.code='worksheet-stale';throw e;}
  tx.set(ref,{questions,updatedAt:d.serverTimestamp()});
 });
 return readWorksheetMarks(lesson);
}
