import test from 'node:test';
import assert from 'node:assert/strict';
import {cardPage,cardPageControls} from './dist/card-pages.js';

test('large card lists are bounded without losing or reordering the available cards',()=>{
  const cards=Array.from({length:1001},(_,i)=>({id:i}));
  const first=cardPage(cards);
  assert.equal(first.items.length,24);
  assert.deepEqual([first.first,first.last,first.total],[1,24,1001]);
  const all=Array.from({length:first.pages},(_,i)=>cardPage(cards,i).items).flat();
  assert.deepEqual(all,cards);
  assert.deepEqual(cardPage(cards,999),cardPage(cards,first.pages-1));
  assert.deepEqual(cardPage(cards,-9),first);
});

test('filtered and empty lists clamp stale pages and hide unnecessary controls',()=>{
  const one=cardPage([{id:'match'}],3);
  assert.equal(one.index,0);
  assert.equal(cardPageControls(one),'');
  assert.equal(cardPage([],2).first,0);
  const last=cardPage(Array.from({length:25},(_,i)=>i),1);
  assert.deepEqual([last.first,last.last], [25,25]);
  assert.match(cardPageControls(last),/Sau →/);
  assert.match(cardPageControls(last),/data-card-page="2" disabled/);
});
