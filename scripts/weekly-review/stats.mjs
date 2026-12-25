// One immutable attempt ID is counted once; pending never displaces latest completed grade.
import {summarizeHandwriting} from '../handwriting-summary.mjs';
export function stats(rows) {
 const byId=new Map(rows.map(r=>[r.id,r]));
 return summarizeHandwriting([...byId.values()].map(r=>({...r,questionId:r.question,grade:typeof r.grade==='boolean'?(r.grade?'correct':'wrong'):typeof r.result==='boolean'?(r.result?'correct':'wrong'):'pending'})));
}
export function wrongIds(rows){return [...stats(rows)].filter(([,v])=>v.latest?.grade==='wrong').map(([id])=>id)}
