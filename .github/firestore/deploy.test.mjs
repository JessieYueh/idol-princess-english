import {test} from 'node:test';
import assert from 'node:assert/strict';
import {release} from './release.mjs';

function fixture() {
  const state = {current:'old', source:{old:'before'}, writes:[], checks:0};
  const options = {
    project:'demo', previous:'before', desired:'after', publish:true,
    checkHead:async () => {state.checks++;},
    api:async (path,method='GET',body)=>{
      if (method !== 'GET') state.writes.push(method);
      if (method === 'POST') {
        state.source.next = body.source.files[0].content;
        return {name:'next'};
      }
      if (method === 'PATCH') state.current = body.release.rulesetName;
      if (path === 'projects/demo/releases/cloud.firestore') return {rulesetName:state.current};
      return {source:{files:[{content:state.source[path]}]}};
    }
  };
  return {state,options};
}

test('deploy and verify once, idempotent retry',async()=>{
  const {state,options}=fixture();
  assert.equal(await release(options),'Published and verified');
  await release(options);
  assert.deepEqual(state.writes,['POST','PATCH']);
  assert.equal(state.checks,2);
});
test('manual check is read-only',async()=>{
  const {state,options}=fixture();
  await release({...options,publish:false});
  assert.deepEqual(state.writes,[]);
});
test('unexpected live content fails closed',async()=>{
  const {state,options}=fixture();
  await assert.rejects(release({...options,previous:'unknown'}),/Unexpected live/);
  assert.deepEqual(state.writes,[]);
});
test('concurrent console edit prevents activation',async()=>{
  const {state,options}=fixture();
  await assert.rejects(release({...options,checkHead:async()=>{state.current='other';}}),/Release changed/);
  assert.deepEqual(state.writes,['POST']);
});
test('newer main prevents activation',async()=>{
  const {state,options}=fixture();
  await assert.rejects(release({...options,checkHead:async()=>{
    if (++state.checks===2) throw Error('stale');
  }}),/stale/);
  assert.deepEqual(state.writes,['POST']);
});
test('unexpected read-back fails verification',async()=>{
  const {state,options}=fixture();
  await assert.rejects(release({...options,checkHead:async()=>{
    if (++state.checks===2) state.source.next='wrong';
  }}),/verification failed/);
});
test('read-only verification distinguishes active rules from a pending revision',async()=>{
  const {state,options}=fixture();
  options.publish=false;
  assert.equal(await release(options),'Previous revision verified. Read-only check.');
  state.source.old=options.desired;
  assert.equal(await release(options),'Live rules verified');
  state.source.old='unreviewed';
  await assert.rejects(release(options),/Unexpected live/);
  assert.deepEqual(state.writes,[]);
  assert.equal(state.checks,0);
});
