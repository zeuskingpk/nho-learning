import test from 'node:test';
import assert from 'node:assert/strict';
import {grammarLessons,grammarItems} from './dist/grammar-catalog.js';
import {gradeGrammar,grammarProgress,dueGrammar} from './dist/grammar-model.js';
import {validate} from './dist/core.js';
import {mergeGitHubSnapshots} from './dist/github-core.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';

const now=Date.parse('2026-12-12T12:00:00Z'), DAY=86400000, itemId='present-simple-2';
const attempt=(id,time=now,correct=true,key=itemId)=>({version:1,id,itemId:key,time,correct,input:'Does she walk to school?'});
const legacy=()=>({version:1,settings:{newLimit:10,goal:20},decks:[{id:'d',name:'Toán',subject:'Toán',description:''}],
  cards:[{id:'c',deckId:'d',front:'x',back:'y',note:'',tags:'',seen:true,due:6000,ease:2.5,reps:3,interval:6,lapses:0}],
  logs:[{cardId:'c',time:now-1000,grade:2,isNew:false}]});

test('grammar lesson routes have stable unique IDs and at least one usable error correction and transformation',()=>{
  assert.equal(new Set(grammarItems.map(x=>x.id)).size,grammarItems.length);
  for(const lesson of grammarLessons){
    assert.ok(lesson.rule&&lesson.examples.length>=2&&lesson.compare&&lesson.recall);
    assert.ok(lesson.items.some(item=>item.type==='correct')&&lesson.items.some(item=>item.type==='rewrite'&&item.instruction));
    for(const item of lesson.items){
      assert.equal(gradeGrammar(item,item.prompt),false);
      assert.equal(gradeGrammar(item,item.answer),true);
      assert.ok(item.why&&item.example);
    }
  }
});
test('whole-sentence marking handles contractions and harmless punctuation without guessing alternate grammar',()=>{
  const past=grammarItems.find(item=>item.id==='past-1');
  assert.equal(gradeGrammar(past,'  HE DIDN’T  go to class yesterday! '),true);
  assert.equal(gradeGrammar(past,'He did not went to class yesterday.'),false);
  const perfect=grammarItems.find(item=>item.id==='past-perfect-2');
  assert.equal(gradeGrammar(perfect,'By the time we arrived,the train had already left.'),true);
  assert.equal(gradeGrammar(perfect,'By the time we arrived, the train had already gone.'),false);
});
test('SM-2 schedules grammar independently and early repetition cannot extend due dates',()=>{
  const first=attempt('first'), again=attempt('again',now+2000);
  const progress=grammarProgress([again,first],now+2000);
  assert.equal(progress.get(itemId).attempts,2);
  assert.equal(progress.get(itemId).due,now+DAY);
  assert.deepEqual(dueGrammar(progress,now),[]);
  assert.equal(dueGrammar(progress,now+DAY)[0].id,itemId);
  const second=attempt('second',now+DAY);
  assert.equal(grammarProgress([first,second],now+DAY).get(itemId).due,now+7*DAY);
  const fail=attempt('wrong',now+DAY,false);
  const corrected=attempt('corrected',now+DAY+5);
  assert.equal(grammarProgress([first,fail,corrected],corrected.time).get(itemId).due,now+DAY+600000);
});
test('old backups and independent grammar attempts round trip and merge without changing card history',()=>{
  const state=legacy();validate(state);const left=structuredClone(state),right=structuredClone(state);
  left.grammarAttempts=[attempt('a')];right.grammarAttempts=[attempt('b',now+10,false,'past-1')];
  const combined=mergeGitHubSnapshots(state,left,right)||mergeGitHubAuthority(state,left,right);
  const loaded=JSON.parse(JSON.stringify(combined));
  validate(loaded);assert.equal(loaded.grammarAttempts.length,2);
  assert.deepEqual(loaded.cards,state.cards);assert.deepEqual(loaded.logs,state.logs);
  assert.throws(()=>validate({...loaded,grammarAttempts:[attempt('a'),attempt('a')]}));
  assert.throws(()=>validate({...loaded,grammarAttempts:[{...attempt('c'),correct:'yes'}]}));
});
