import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
test('a malformed private ink record cannot block the next valid answer',async()=>{
  const src=fs.readFileSync(new URL('../devices/weekly-review-admin.mjs',import.meta.url),'utf8')
    .replace(/^import .*\n/gm,'').replace('export function showWeeklyReview','function showWeeklyReview');
  function element(tag){return {tag,children:[],style:{},append(...args){this.children.push(...args)},replaceChildren(){this.children=[]},setAttribute(){}}}
  const elements=new Map;
  const get=id=>{if(!elements.has(id))elements.set(id,element(id));return elements.get(id)};
  const rows=[{question:'q1',grade:null,createdAt:{toDate:()=>new Date(0)}},{question:'q2',grade:null,createdAt:{toDate:()=>new Date(0)}}];
  const docs=rows.map((row,i)=>({id:'doc'+i,ref:i,data:()=>row}));
  const context={
    document:{getElementById:get,createElement:element},
    banks:{course:{title:'test',questions:[{kind:'write',id:'q1',prompt:'generic one',answer:'a'},{kind:'write',id:'q2',prompt:'generic two',answer:'b'}]}},
    stats:()=>new Map,grade:async()=>{},
    parentAttempts:async()=>({docs,d:{doc:ref=>ref,getDocFromServer:async ref=>({exists:()=>true,data:()=>ref===0?{owner:'demo',ink:'invalid data'}:{owner:'demo',response:'correct'}})}}),
    requestAnimationFrame:()=>{},paintInk:()=>{}
  };
  get('weekly-course').value='course';
  get('weekly-filter').value='pending';
  vm.createContext(context);
  vm.runInContext(src+';authorized=true;',context);
  await vm.runInContext('refresh()',context);
  const answers=get('weekly-list').children;
  assert.equal(answers.length,2);
  assert.match(answers[0].children.at(-1).textContent,/格式無法讀取/);
  assert.equal(answers[0].children.filter(x=>x.tag==='button').length,0);
  assert.equal(answers[1].children.filter(x=>x.tag==='button').length,2);
});
