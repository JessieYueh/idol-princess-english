import test from 'node:test';
import assert from 'node:assert/strict';
import {pronunciation} from '../scripts/word-kk.js';
import {words} from '../units/gept-daily/words.js';
import details from '../units/school-english-l3/word-details.js';

test('all daily and school cards pair spelling and KK syllables including word breaks',()=>{
  const cards = [...words.map(row=>row.word), ...Object.keys(details)];
  assert.equal(cards.length,218);
  for(const word of cards){
    const {blocks,kk,spelling} = pronunciation(word);
    assert.equal(blocks.join(''),word);
    assert.deepEqual(spelling.split(' ').map(w=>w.split('·').length),
      kk.split(' ').map(w=>w.split('·').length),word);
    for(const part of kk.split(' ')){
      if(part.includes('·')) assert.equal(part.match(/ˈ/g)?.length,1,word);
    }
  }
  for(const word of ['math','art','hot','warm','cool','cold']) assert.deepEqual(pronunciation(word).blocks,[word]);
  assert.deepEqual(pronunciation('windy').blocks,['win','dy']);
  assert.match(pronunciation('Chinese').stress,/第 2/);
});
