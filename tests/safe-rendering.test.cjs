const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
for (const page of ['game.html','units/idol-princess/game.html']) {
  test(page+' builds a plain-text quiz result and keeps the replay control',()=>{
    const code=read(page).split(/\r?\n/).find(line=>line.startsWith('function finishGame()'));
    assert.ok(code, 'finds the inline renderer');
    function node(tag){return {tag,style:{},classList:{add(){},remove(){}},kids:[],append(x){this.kids.push(x)},replaceChildren(...xs){this.kids=xs},addEventListener(name,fn){this[name]=fn}}}
    const nodes={};
    const get=id=>nodes[id]??=(node(id));
    const practiceText='R&D <文法> & "new words"';
    const restart=()=>{};
    const doc={createElement:node,createTextNode:text=>({tag:'#text',textContent:text})};
    vm.runInNewContext(code+';finishGame();',{$:get,document:doc,score:60,diamonds:3,questions:[0,1,2],missed:[practiceText],startQuiz:restart});
    assert.equal(get('finish').kids[2].textContent,'💗 再練習：'+practiceText);
    assert.deepEqual(get('finish').kids[1].kids.map(x=>x.tag),['#text','br','#text','br','#text']);
    assert.equal(get('finish').kids[3].click,restart);
  });
}
test('Super Fun world cards apply text escaping and constrain style and image values',()=>{
  const lines=read('units/super-fun-5/app.js').split(/\r?\n/);
  const snippet=lines.filter(l=>l.startsWith('const $=')||l.startsWith('const lessonColor=')||l.startsWith('const lessonImage=')||l.startsWith('const actorRole=')||l.startsWith('function worldCards()')).join('\n');
  const container={};
  const D={lesson1:{title:'English & <讀寫>',zh:'我愛「英文」',name:'Unit "one"',era:'Old & new',color:'not a color',image:'not an image.png'}};
  vm.runInNewContext(snippet+";const lesson='lesson1';worldCards();",{
    window:{SF5:D},document:{getElementById:()=>container,querySelectorAll:()=>[]},
  });
  assert.match(container.innerHTML,/English &amp; &lt;讀寫&gt;/);
  assert.match(container.innerHTML,/Unit &quot;one&quot;/);
  assert.match(container.innerHTML,/--card-color:#228348/);
  assert.match(container.innerHTML,/super-fun-5\/smb-classic\.png/);
});
