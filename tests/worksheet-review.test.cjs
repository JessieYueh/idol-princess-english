const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../scripts/worksheet-review.js'),'utf8');
const child=fs.readFileSync(require('node:path').join(__dirname,'../chinese/units/lesson-tests.js'),'utf8');
const prepare=context=>vm.runInNewContext(src.replace(/^import .*$/m,'').replace(/export /g,'')+';({encodeWorksheetQuestions,decodeWorksheetQuestions,watchWorksheetMarks});',{context});
test('bounded canonical worksheet numbers contain no extra metadata',()=>{
 const {encodeWorksheetQuestions:encode,decodeWorksheetQuestions:decode}=prepare();
 assert.equal(encode([102,101,102]),'101,102');
 assert.deepEqual(Array.from(decode('101,102')),[101,102]);
 assert.deepEqual(Array.from(decode('')),[]);
 assert.throws(()=>encode([0]),/題號/);
 assert.throws(()=>decode('ordinary unnumbered words'),/題號/);
});
test('remote marks surface only when confirmed by the server',async()=>{
 let received, states=[];
 const api=prepare(async(role)=>{
  assert.equal(role,'child');
  return {db:{},d:{doc:(_,collection,lesson)=>[collection,lesson],onSnapshot:(ref,options,cb)=>{
   assert.deepEqual(Array.from(ref),['worksheetReview','nani-g5a-l07']);
   assert.equal(options.includeMetadataChanges,true);
   received=cb;return ()=>{};
  }}};
 });
 await api.watchWorksheetMarks('nani-g5a-l07',s=>states.push(s),()=>assert.fail('Unexpected error'));
 const make=(metadata)=>({metadata,exists:()=>true,data:()=>({questions:'101,102'})});
 received(make({fromCache:true}));received(make({hasPendingWrites:true}));received(make({}));
 assert.deepEqual(states.map(x=>[x.online,Array.from(x.questions)]),[[false,[]],[false,[]],[true,[101,102]]]);
 const cloudAdapter=child.slice(child.indexOf(' const update=nums=>'),child.indexOf(' const requested=new URLSearchParams'));
 assert.doesNotMatch(cloudAdapter,/\blocalStorage\b.{0,8}\.setItem|\bpersist\s*\(/);
});
