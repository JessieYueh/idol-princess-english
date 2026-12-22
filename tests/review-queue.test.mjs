import {test} from 'node:test';
import assert from 'node:assert/strict';
import {queueItems,questionKey,readQueue,reviewURL,countMessage} from '../chinese/review-queue.mjs';
import {assignmentKey} from '../chinese/assigned-mistakes.mjs';
const a={kind:'char',word:'澗'},b={kind:'vocab',word:'漫遊'},c={kind:'homework',number:7},d={kind:'char',word:'朝'};
test('only current mistakes are queued; combines and deduplicates each source',()=>{
 const stats=new Map([[questionKey(a),{wrong:7,latest:{grade:'correct',created:30}}],[questionKey(b),{wrong:3,latest:{grade:'wrong'}}]]);
 const options={stats,assignments:new Map([[assignmentKey(a),10],[assignmentKey(d),20]]),worksheet:[7],
  records:{[questionKey(b)]:{count:1}}};
 assert.deepEqual(queueItems([a,b,c,d,b],options),[{index:1,wrong:3},{index:2,wrong:0},{index:3,wrong:0}]);
});
test('zero after syncing and unavailable are distinct; route carries only lesson IDs',()=>{
 assert.match(countMessage('第十二課','synced','10:42',0),/待重練 0 題.*10:42/);
 assert.doesNotMatch(countMessage('第十二課','offline','10:42',0),/待重練 0/);
 const ids=readQueue('nani-g5a-l02,nani-g5a-l02,nani-g5a-l13,https://example.com');
 const url=new URL(reviewURL('nani-g5a-l12',ids,'https://example.com/chinese/'));
 assert.equal(url.pathname,'/chinese/units/nani-g5a-l12/');
 assert.equal(url.searchParams.get('queue'),'nani-g5a-l02');
});
