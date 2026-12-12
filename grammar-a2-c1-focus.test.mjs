import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {itemResult} from './dist/unit-work-model.js';
import {grammarSchedule} from './dist/curriculum-model.js';
import {validateRoadmapAttempts} from './dist/roadmap-model.js';

const read=name=>JSON.parse(readFileSync(new URL('./dist/data/english/'+name,import.meta.url))).lessons;
const original=read('grammar-course.json');
const focused=Object.values(read('grammar-a2-c1-focus.json'));

test('A2 through C1 each gain referenced lessons with 50 distinct, graded questions and valid feedback anchors',()=>{
  const count=level=>focused.filter(lesson=>lesson.level===level).length;
  assert.deepEqual(['A2','B1','B2','C1'].map(count),[5,4,5,7]);
  for(const lesson of focused){
    assert.equal(original[lesson.id],undefined);
    assert.equal(lesson.expandedTheory.sections.length,5);
    assert.ok(lesson.expandedTheory.sources.every(source=>source.label&&source.url.startsWith('https://')));
    assert.deepEqual(lesson.parts.map(part=>part.questions.length),[10,10,10,10,10]);
    const questions=lesson.parts.flatMap(part=>part.questions);
    assert.equal(new Set(questions.map(question=>question.prompt.split(' · Chọn trong: ')[0].toLowerCase())).size,50,lesson.id);
    for(const [index,question] of questions.entries()){
      assert.equal(question.sourceNumber,index+1);
      assert.ok(lesson.expandedTheory.sections[question.feedback.section]?.form,question.id);
      assert.ok(question.feedback.reason.length>50,question.id);
      for(const answer of question.answers||[String(question.answer)])assert.equal(itemResult(question,answer).correct,true,question.id);
      assert.equal(itemResult(question,'zz999').correct,false,question.id);
      if(question.options)assert.equal(new Set(question.options).size,question.options.length,question.id);
    }
  }
});

test('a new C1 attempt coexists with progress and review dates for the original A2 lesson',()=>{
  const time=Date.UTC(2026,11,12),old={version:1,id:'old-result',unitId:'a2-g01',section:'grammar',grammarPart:'p2',correct:8,total:10,missed:[],time};
  const added={...old,id:'new-result',unitId:'c1-g02',correct:7,grammarPart:'p1',time:time+5000};
  validateRoadmapAttempts({roadmapAttempts:[old,added]});
  assert.deepEqual(grammarSchedule([old,added],old.unitId),grammarSchedule([old],old.unitId));
  assert.equal(grammarSchedule([old,added],added.unitId).parts.get('p1'),.7);
});
