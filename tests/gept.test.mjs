import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import test from 'node:test';
import {words} from '../units/gept-daily/words.js';
import {dailyIndex,groupFor,indexOfDate,offsetDate,optionsFor,taipeiDate} from '../units/gept-daily/schedule.js';
test('40 sets, exactly five distinct course headwords per set, thematic grouping',()=>{
 assert.equal(words.length,200);
 assert.equal(new Set(words.map(x=>x.word)).size,200);
 for(let i=0;i<40;i++){
  const rows=groupFor(words,i);
  assert.equal(rows.length,5);
  assert.equal(new Set(rows.map(w=>w.topic)).size,1);
  for(const w of rows){
    assert.equal(optionsFor(rows,w).length,4);
    assert.equal(optionsFor(rows,w).filter(x=>x===w).length,1);
    assert.equal(new Set(optionsFor(rows,w).map(x=>x.meaning)).size,4);
  }
 }
 assert.deepEqual(groupFor(words,40),[]);
});
test('Taiwan day changes at 16:00 UTC; yesterday is still the same set',()=>{
 const first='2026-12-12';
 assert.equal(taipeiDate(new Date('2026-12-12T15:59:59Z')),first);
 assert.equal(taipeiDate(new Date('2026-12-12T16:00:00Z')),'2026-12-13');
 assert.equal(dailyIndex(first,'2026-12-13'),1);
 assert.equal(dailyIndex(first,'2027-01-01'),20);
 assert.equal(offsetDate(first,39),'2027-01-20');
 assert.ok(Number.isNaN(indexOfDate('2026-02-30')));
 assert.deepEqual(groupFor(words,-1),[]);
 assert.deepEqual(groupFor(words,0).map(x=>x.word),['classroom','student','teacher','library','homework']);
});
test('all lesson entry HTML has the opt-in project-wide access loader',async()=>{
 async function view(dir){let pages=[];for(const e of await readdir(dir,{withFileTypes:true})){
  if(e.name.startsWith('.')||['node_modules','tests','devices'].includes(e.name))continue;
  if(e.isDirectory()) pages.push(...await view(dir+'/'+e.name));
  else if(e.name.endsWith('.html')) pages.push(dir+'/'+e.name);
 }return pages;}
 const pages=await view('.');
 assert.ok(pages.length>=30);
 for(const file of pages){
  const body=await readFile(file,'utf8');
  assert.match(body,/homework-config\.js/,file);
  assert.match(body,/homework-access\.js/,file);
 }
});
