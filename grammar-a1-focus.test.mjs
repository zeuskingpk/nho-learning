import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {itemResult} from './dist/unit-work-model.js';
const read=name=>JSON.parse(readFileSync(new URL('./dist/data/english/'+name,import.meta.url)));
const focus=Object.values(read('grammar-a1-focus.json').lessons);
const original=read('grammar-course.json').lessons;

test('A1 focused lessons add 50 different graded questions per topic and retain legacy IDs',()=>{
  assert.equal(focus.length,24);
  assert.equal(Object.keys(original).filter(id=>id.startsWith('a1-')).length,7);
  const canonical=value=>value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  for(const lesson of focus){
    assert.equal(original[lesson.id],undefined);
    assert.equal(lesson.expandedTheory.sections.length,5);
    assert.ok(lesson.expandedTheory.sources.every(source=>source.label&&source.url.startsWith('https://')));
    assert.deepEqual(lesson.parts.map(part=>part.questions.length),[10,10,10,10,10]);
    const questions=lesson.parts.flatMap(part=>part.questions);
    assert.equal(new Set(questions.map(q=>canonical([q.prompt,...(q.tokens||[])].join(' ')))).size,50,lesson.id);
    for(const question of questions){
      assert.ok(lesson.expandedTheory.sections[question.feedback.section]?.example,question.id);
      assert.ok(question.feedback.reason.length>50,question.id);
      assert.equal(itemResult(question,question.answers?.[0]??String(question.answer)).correct,true,question.id);
      assert.equal(itemResult(question,'zz999').correct,false,question.id);
      if(question.options)assert.equal(new Set(question.options).size,question.options.length,question.id);
    }
  }
});
