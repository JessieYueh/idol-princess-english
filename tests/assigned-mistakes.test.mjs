import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assignmentKey,parseAssignments,isAssignmentPending} from '../chinese/assigned-mistakes.mjs';

test('assignments survive reorder, retain separate word kinds and ignore older reviewed work',()=>{
 const since=1797710000000;
 const char={kind:'char',word:'設'}, vocab={kind:'vocab',word:'設計'}, sameWord={kind:'vocab',word:'設'};
 const marks=parseAssignments([vocab,char].map(w=>assignmentKey(w)+':'+since).join(','));
 assert.equal(isAssignmentPending(marks,sameWord),false);
 assert.equal(isAssignmentPending(marks,{kind:'homework',word:'設計'}),false);
 assert.equal(isAssignmentPending(marks,{...vocab,meaning:'改過的題目'},undefined),true);
 assert.equal(isAssignmentPending(marks,char,{grade:'correct',created:since-1}),true);
 assert.equal(isAssignmentPending(marks,char,{grade:'wrong',created:since+1}),true);
 assert.equal(isAssignmentPending(marks,char,{grade:'correct',created:since+1}),false);
 assert.equal(isAssignmentPending(marks,vocab),true);
 assert.equal(isAssignmentPending(parseAssignments(assignmentKey(char)+':'+(since+10)),char,{grade:'correct',created:since+1}),true);
});
