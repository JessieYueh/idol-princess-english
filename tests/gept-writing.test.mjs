import test from 'node:test';
import assert from 'node:assert/strict';
import {appendWritingPoint} from '../units/gept-daily/writing.js';

test('an eraser drag preserves earlier corner coverage after the old 170-point cutoff',()=>{
 const eraser=[1,80,890,250,890,500,300,750,890];
 const corner=eraser.slice();
 for(let i=0;i<250;i++)assert.equal(appendWritingPoint(eraser,[i%2?200:800,890]),true);
 assert.deepEqual(eraser.slice(0,corner.length),corner);
 assert.equal((eraser.length-1)/2,254);
});

test('reaching a stroke limit preserves existing erase points unchanged',()=>{
 const eraser=[1,10,10,50,70];
 assert.equal(appendWritingPoint(eraser,[51,70],2),true);
 assert.equal(appendWritingPoint(eraser,[80,20],2),false);
 assert.deepEqual(eraser,[1,10,10,50,70]);
});
