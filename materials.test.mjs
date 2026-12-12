import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gradeComprehension} from './dist/comprehension-model.js';
import {comprehensionLessons} from './dist/comprehension-catalog.js';
import {productionLessons} from './dist/production-content.js';

const read=file=>JSON.parse(readFileSync(new URL('./dist/data/english/'+file,import.meta.url)));
const index=read('index.json');
const curriculum=read('curriculum.json');
const cacheSource=readFileSync(new URL('./dist/sw.js',import.meta.url),'utf8');

test('published unit routes have offline data, viable answers and curriculum references',()=>{
  for(const level of index.levels){
    for(const item of level.units){
      const unit=read(item.file);
      assert.equal(unit.id,item.id);
      assert.ok(cacheSource.includes(JSON.stringify('./data/english/'+item.file)),item.file);
      for(const id of unit.curriculumGrammarRefs)assert.ok(curriculum.grammar.some(lesson=>lesson.id===id),id);
      if(unit.version!==1)continue;
      for(const skill of item.sections)assert.ok(unit[skill],unit.id+'/'+skill);
      assert.ok(unit.writing[1].modelEn&&unit.speaking[0].modelEn);
      assert.ok(unit.listening[0].transcriptEn&&unit.reading[0].paragraphs.flat().length);
      for(const questions of [unit.vocabularyQuestions,unit.grammar.questions,unit.listening[0].questions,unit.reading[0].questions,unit.quiz]){
        assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
        for(const q of questions){
          assert.ok(q.options[q.answer]&&q.explanationVi,q.id);
          assert.equal(new Set(q.options).size,q.options.length,q.id);
        }
      }
    }
  }
});

test('the four practice libraries cover each CEFR level and every tagged topic has a study set',()=>{
  const lessons=[...comprehensionLessons,...productionLessons];
  for(const level of ['A1','A2','B1','B2','C1','C2']){
    for(const kind of ['listen','read','speak','write']){
      assert.ok(lessons.filter(l=>l.level===level&&l.kind===kind).length>=2,level+' '+kind);
    }
  }
  for(const topic of curriculum.topics){
    assert.ok(Object.values(curriculum.words).filter(w=>w.topics.includes(topic.id)).length>=3,topic.name);
  }
  for(const lesson of comprehensionLessons){
    const answers=lesson.questions.map(q=>q.answers?.[0]??q.answer);
    assert.equal(gradeComprehension(lesson,answers).score,answers.length,lesson.id);
  }
});
