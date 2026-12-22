import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeHandwriting,summarizeHandwriting} from '../scripts/handwriting-summary.mjs';
const ts=n=>({toMillis:()=>n});
const row=(id,created,reviewed,grade,questionId='舟')=>({id,questionId,grade,createdAt:ts(created),reviewedAt:ts(reviewed)});
test('wrong history stays after a correct review, and pending never overrides a grade',()=>{
 const attempts=[row('3',8,0,'pending'),row('2',4,7,'correct'),row('1',1,2,'wrong')];
 const stat=summarizeHandwriting(attempts).get('舟');
 assert.equal(stat.wrong,1);
 assert.equal(stat.latest.grade,'correct');
 assert.equal(summarizeHandwriting([...attempts,row('1',1,9,'wrong')]).get('舟').latest.grade,'wrong');
});
test('a synchronized local copy does not duplicate or override its cloud grade',()=>{
 const local=[{id:1,cloudId:'a',questionId:'舟',grade:'wrong'},{id:2,questionId:'船',grade:'wrong'}];
 const merged=mergeHandwriting(local,[row('a',2,3,'correct')]);
 assert.equal(summarizeHandwriting(merged).get('舟').wrong,0);
 assert.equal(summarizeHandwriting(merged).get('船').wrong,1);
});
