const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const root=require('node:path').join(__dirname,'..');
const read=path=>fs.readFileSync(require('node:path').join(root,path),'utf8');
const lessonCode=read('chinese/units/lesson-tests.js');
test('public worksheet question sets contain content only, not learner grading',()=>{
  for(const [lesson,count] of [['07',52],['08',37],['09',62],['10',66],['11',100]]){
    const window={};
    const content=read('chinese/units/nani-g5a-l'+lesson+'/homework.js');
    vm.runInNewContext(content,{window});
    assert.equal(window.lessonHomework.length,count);
    for(const row of window.lessonHomework){
      assert.deepEqual(Object.keys(row).sort(),['answer','answerType','kind','number','prompt','word']);
    }
  }
  assert.doesNotMatch(lessonCode,/\bhomeworkMistake\b|\bmistakesOnly\b/);
});
test('an existing local mistake and worksheet star survive while a fresh browser has no child marks',()=>{
  const start=lessonCode.indexOf(' const key=');
  const end=lessonCode.indexOf(' function addHomeworkStar',start);
  const setup=lessonCode.slice(start,end);
  const question={kind:'homework',number:101,word:'複習',answerType:'word',answer:['複','習']};
  const id=JSON.stringify([question.kind,question.number]);
  const record={word:question.word,kind:'homework',count:2};
  const local={ [id]:record, homeworkImported:[id] };
  for(const [prior,want] of [[local,true],[null,false]]){
    let writes=0;
    const result=vm.runInNewContext(setup+';({marked:markedFromWorksheet(q),duplicate:duplicateHomework(q),saved:records[id]});',{
      window:{lessonHomework:[question]},data:{words:[{kind:'vocab',word:question.word}]},q:question,id,
      URL,document:{currentScript:{src:'https://example.test/chinese/units/lesson-tests.js'}},
      location:{pathname:'/a/b/c/index.html'},localStorage:{getItem:()=>JSON.stringify(prior),setItem(){writes++}},
    });
    assert.equal(result.marked,want);
    assert.equal(result.duplicate,true);
    assert.equal(result.saved?.count,want?2:undefined);
    assert.equal(writes,0);
  }
});
