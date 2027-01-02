import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSpeechController} from '../scripts/weekly-review/audio.mjs';
import {tally,resultLabel,roundSummary} from '../scripts/weekly-review/round.mjs';
import {banks} from '../scripts/weekly-review/banks.mjs';
import fs from 'node:fs';
test('speech queued, start, end, failure, timeout and quick replay',()=>{
 let status='',utterances=[],timers=new Map(),i=0;
 class U{constructor(text){this.text=text}}
 const synth={cancel(){utterances.at(-1)?.onerror?.()},getVoices:()=>[{lang:'en-US',name:'Enhanced'}],speak:u=>utterances.push(u)};
 const ctl=createSpeechController({synth,Utterance:U,setStatus:s=>status=s,setTimer:fn=>{timers.set(++i,fn);return i},clearTimer:k=>timers.delete(k)});
 ctl.say('cloudy',.2);const a=utterances.at(-1);assert.equal(a.rate,.2);assert.match(status,/等待/);a.onstart();assert.match(status,/播放中/);assert.equal(timers.size,0);a.onend();assert.equal(status,'播放完成');
 ctl.say('science',.5);const b=utterances.at(-1);b.onerror();assert.match(status,/播放失敗/);assert.equal(timers.size,0);
 ctl.say('cloudy',.2);const c=utterances.at(-1);timers.values().next().value();assert.match(status,/尚未啟動/);c.onstart();assert.match(status,/尚未啟動/);
 ctl.say('science',1);const d=utterances.at(-1);ctl.say('cloudy',.5);const e=utterances.at(-1);assert.equal(e.rate,.5);d.onend();d.onerror();assert.match(status,/等待/);e.onstart();assert.match(status,/播放中/);ctl.cancel();e.onend();assert.equal(timers.size,0);
});
test('local-only and mixed round cannot imply unsent work is pending parent grading',()=>{
 const round=[{result:null,synced:false},{result:true,synced:false},{result:null,synced:true},{result:false,synced:true}];
 assert.deepEqual(tally(round),{correct:1,pending:1,ungraded:1,local:2});
 assert.match(roundSummary(round),/待批 1；本機未批 1；未同步 2/);
 assert.doesNotMatch(resultLabel(round[0]),/待家長/);assert.match(resultLabel(round[0]),/未送家長/);
 assert.match(resultLabel(round[1]),/未同步/);assert.equal(resultLabel(round[2]),'待家長批改');
 assert.equal(tally(round.slice(0,2)).pending,0);
 assert.equal(tally(round.slice(2)).local,0);
});
test('dated banks independent, all choices valid, required grade ranges and stage counts',()=>{
 for(const [course,count,choices] of [['zh-20270101',24,['q04','q08','q12','q16','q20','q24']],['en-20270101',20,['q01','q02','q03','q04','q05','q06','q07','q08','q11','q12','q13','q14']]]){
 const q=banks[course].questions,old=banks[course.replace('20270101','20261225')].questions;
 assert.equal(q.length,count);assert.equal(new Set(q.map(x=>x.id)).size,count);
 assert.deepEqual(q.filter(x=>x.kind==='choice').map(x=>x.id),choices);
 for(const x of q){assert.ok(x.answer&&x.prompt);if(x.options)assert.equal(x.options.filter(y=>y===x.answer).length,1);}
 assert.notEqual(q,old);
 }
 assert.equal(banks['en-20270101'].questions.filter(x=>x.listen).length,10);
 assert.deepEqual([...new Set(banks['zh-20270101'].questions.map(x=>x.lesson))],[7,8,9,10,11,12]);
 for(const [file,course] of [['../chinese/units/review-20270101/index.html','zh-20270101'],['../units/review-20270101/index.html','en-20270101']]){
 assert.match(fs.readFileSync(new URL(file,import.meta.url),'utf8'),new RegExp('data-course="'+course+'"'));
 }
});
