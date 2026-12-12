import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {productionLessons} from './dist/production-content.js';
import {wordCount} from './dist/production-model.js';
import {comprehensionLessons} from './dist/comprehension-catalog.js';
import {topicExamples} from './dist/topic-examples.js';
import {authoredSentences} from './dist/sentence-examples.js';

const read=file=>JSON.parse(readFileSync(new URL('./dist/data/english/'+file,import.meta.url)));
const catalog=read('curriculum.json');
const unique=items=>assert.equal(new Set(items).size,items.length);
const hasPair=(pair,id)=>assert.ok(pair?.length===2&&pair.every(v=>typeof v==='string'&&v.trim()),id);

test('thematic entries have individual bilingual examples, usable practice and valid topic links',()=>{
  const ids=topicExamples.flatMap(group=>group.entries.map(entry=>entry[0]));
  const topics=new Set(catalog.topics.map(t=>t.id));
  unique(ids);
  unique(ids.map(id=>catalog.words[id].examples[0].en));
  unique(ids.map(id=>{const w=catalog.words[id];return [w.headword.toLowerCase(),w.pos,w.viMeaning].join('|');}));
  for(const id of ids){
    const w=catalog.words[id],sample=w.examples[0];
    assert.ok(w.viMeaning&&w.pos&&sample.en&&sample.vi,id);
    assert.ok(w.topics.length&&w.topics.every(topic=>topics.has(topic)),id);
    assert.deepEqual(authoredSentences[id][0],sample,id);
  }
  for(const t of catalog.topics)assert.ok(Object.values(catalog.words).filter(w=>w.topics.includes(t.id)).length>=25,t.id);
});

test('individual lesson guides, exercises, unit reading evidence and writing targets are complete',()=>{
  for(const l of comprehensionLessons)hasPair(l.followUp,l.id);
  unique(comprehensionLessons.map(l=>l.followUp[0]));
  for(const l of productionLessons){
    assert.ok(l.guide?.trim(),l.id);
    if(l.words)assert.ok(wordCount(l.model)>=l.words[0]&&wordCount(l.model)<=l.words[1],l.id);
  }
  unique(productionLessons.map(l=>l.guide));
  for(const l of [...catalog.cefrLessons,...catalog.packs]){
    hasPair(l.application,l.id);
    unique(l.words);
    assert.ok(l.words.every(id=>catalog.words[id]),l.id);
  }
  for(const level of read('index.json').levels){
    for(const row of level.units){
      const u=read(row.file);
      for(const key of ['vocabulary','grammar','speaking','listening','reading','writing','quiz'])hasPair(u.extensions[key],u.id+'/'+key);
      if(u.vocabulary)unique(u.vocabulary.map(w=>w.id));
      for(const text of u.reading){
        const ids=text.paragraphs.flat().map(s=>s.id);unique(ids);
        for(const q of text.questions){
          assert.ok(!q.evidence||q.evidence.every(id=>ids.includes(id)),u.id+'/'+q.id);
        }
      }
    }
  }
});

test('course theory and exercise feedback resolve to the correct lesson',()=>{
  const lessons=read('grammar-course.json').lessons;
  for(const meta of catalog.grammar){
    const lesson=lessons[meta.id];
    assert.ok(lesson.expandedTheory.sections.every(s=>s.explanation&&s.example&&s.translation),meta.id);
    if(meta.level==='A1')continue;
    const questions=lesson.parts.flatMap(p=>p.questions);
    unique(questions.map(q=>q.id));
    assert.deepEqual(questions.map(q=>q.sourceNumber),Array.from({length:50},(_,i)=>i+1));
    for(const q of questions){
      assert.ok(lesson.expandedTheory.sections[q.feedback.section]&&q.feedback.reason,q.id);
      assert.ok(q.options?.[q.answer]||q.answers?.length||q.modelEn,q.id);
    }
  }
});
