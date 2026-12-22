import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeSharedHandwriting,summarizeHandwriting} from '../scripts/handwriting-summary.mjs';
const questionId='["char","澗"]';
const t=n=>({toMillis:()=>n});
const row=(id,grade,n)=>({id,grade,questionId,createdAt:t(1),reviewedAt:t(n)});
test('same count on the original device and another approved device; latest review controls the list',()=>{
 const shared=[row('mirrored-a','wrong',2),row('mirrored-b','wrong',3)];
 const own=[{...shared[0],id:'original-a',reviewKey:'mirrored-a'}];
 const local=[{id:1,cloudId:'original-a',reviewKey:'mirrored-a',questionId,grade:'wrong'}];
 const first=summarizeHandwriting(mergeSharedHandwriting(local,own,shared)).get(questionId);
 const second=summarizeHandwriting(mergeSharedHandwriting([],[],shared)).get(questionId);
 assert.deepEqual(first,second);
 assert.equal(first.wrong,2);assert.equal(first.latest.grade,'wrong');
 const corrected=summarizeHandwriting(mergeSharedHandwriting([],[],[...shared,row('mirrored-c','correct',4)])).get(questionId);
 assert.equal(corrected.wrong,2);assert.equal(corrected.latest.grade,'correct');
});
test('legacy own device remains readable and older mirror cannot overwrite newer grade',()=>{
 const own=[{...row('original','correct',3),reviewKey:'mirror'}];
 assert.equal(summarizeHandwriting(mergeSharedHandwriting([],own,[])).get(questionId).latest.grade,'correct');
 const stat=summarizeHandwriting(mergeSharedHandwriting([],own,[row('mirror','wrong',2)])).get(questionId);
 assert.equal(stat.wrong,0);assert.equal(stat.latest.grade,'correct');
});
