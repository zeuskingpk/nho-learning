import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {itemResult} from './dist/unit-work-model.js';
const read=file=>JSON.parse(readFileSync(new URL('./dist/data/english/'+file,import.meta.url)));
const grammar=Object.values(read('grammar-a1.json').lessons);
const reading=read('reading-a1.json').tasks;
const signature=q=>[q.prompt,...(q.options??q.tokens??[])].join(' ').replace(/[^\p{L}\p{N}]+/gu,' ').toLowerCase();
function checkAnswer(question){
  if(question.options)assert.ok(question.options[question.answer]);
  else assert.ok(question.answers?.length);
  assert.ok(itemResult(question,String(question.answers?.[0]??question.answer)).correct);
}
test('A1 uses seven sets of 50 distinct questions in the original order',()=>{
  assert.equal(grammar.length,7);
  for(const lesson of grammar){
    assert.deepEqual(lesson.parts.map(part=>part.questions.length),[10,10,10,10,10]);
    const questions=lesson.parts.flatMap(part=>part.questions);
    assert.deepEqual(questions.map(q=>q.sourceNumber),Array.from({length:50},(_,i)=>i+1));
    assert.equal(new Set(questions.map(signature)).size,50);
    for(const question of questions){
      checkAnswer(question);
      if(question.kind==='order'){
        const words=text=>text.toLowerCase().replace(/[.,?!]/g,'').split(' ').sort().join(' ');
        assert.ok(question.answers.some(answer=>words(answer)===words(question.tokens.join(' '))),question.id);
      }
    }
  }
});
test('all 10 readings have eight checked answers, valid highlights and an optional summary prompt',()=>{
  assert.equal(reading.length,10);
  assert.equal(new Set(reading.map(task=>task.id)).size,10);
  for(const task of reading){
    assert.ok(task.paragraphs.length&&task.summaryPrompt&&task.summaryModel);
    assert.deepEqual(task.questions.map(q=>q.sourceNumber),[1,2,3,4,5,6,7,8]);
    const paragraphs=new Set(task.paragraphs.flat().map(row=>row.id));
    for(const question of task.questions){
      checkAnswer(question);
      assert.ok(question.evidence.every(id=>paragraphs.has(id)));
    }
  }
});
