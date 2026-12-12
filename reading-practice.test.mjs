import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { comprehensionLessons } from './dist/comprehension-catalog.js';
import { validateComprehensionAttempts } from './dist/comprehension-model.js';
import { checkReadingAnswer, pendingReadingTurns, readingRun, readingRunSummary, readingSource, validateReadingTurns } from './dist/reading-practice-model.js';
import { roadmapProgress, validateRoadmapAttempts } from './dist/roadmap-model.js';
import { mergeGitHubAuthority } from './dist/github-authority.js';
import { mergeIndependent } from './dist/sync-auto.js';

const base = new URL('./dist/data/english/', import.meta.url);
const load = url => JSON.parse(readFileSync(new URL(url, base)));
const documents = load('reading-a1.json').tasks.map(task => readingSource({ id: task.id, task }));
const classic = comprehensionLessons.filter(lesson => lesson.kind === 'read').map(lesson =>
  readingSource({ id: lesson.id, task: lesson, classic: lesson }));
const units = ['a1','a2','b1','b2','ielts'].flatMap(level =>
  readdirSync(new URL(level + '/', base)).filter(file => /^unit-\d+\.json$/.test(file)).map(file => {
    const unit = load(level + '/' + file);
    return readingSource({ id: unit.id, task: unit.reading[0] });
  }));
const sample = documents[0];
const correctValue = ({item}) => item.options ? String(item.answer) : item.answers[0];
const turn = (source,q,correct,time,mode='lesson') => ({
  version:1,id:'turn-'+time,run:'reading-run',sourceId:source.id,itemId:q.item.id,
  time,mode,correct,answer:correct?correctValue(q):'wrong'
});

test('each published reading question has an explanation and verified passage references where applicable', () => {
  const sources = [...documents,...classic,...units];
  assert.equal(sources.length,33);
  for (const source of sources) {
    for (const question of source.items) {
      assert.ok(question.item.explanationVi?.length>8,question.id);
      assert.equal(checkReadingAnswer(source,question,correctValue(question)).correct,true,question.id);
      const notGiven=question.item.kind==='tfng'&&/không nói|không được đề cập/i.test(question.item.options[question.item.answer]);
      assert.equal(question.evidence.length===0,notGiven,question.id);
    }
  }
  assert.match(documents[0].items[5].evidence[0].text,/live in Ha Noi/);
  assert.equal(documents[0].items[5].evidence.length,1);
  assert.match(classic.find(s=>s.id==='museum-label').items[0].evidence[0].text,/quotation marks/);
});

test('complete after retries and preserve the original first-pass score and reading speed', () => {
  const [q] = sample.items;
  const first = sample.items.map((item,i)=>turn(sample,item,i!==0,i+1));
  const begin = readingRun(first,sample.items);
  assert.equal(begin.phase,'retry');
  assert.equal(begin.current.id,q.id);
  assert.equal(readingRunSummary(begin,sample,'reading-run',10),null);
  const done = readingRun([...first,turn(sample,q,true,12)],sample.items);
  const saved = readingRunSummary(done,sample,'reading-run',12,{seconds:30});
  assert.equal(saved.correct,7);
  assert.equal(saved.total,8);
  assert.equal(saved.reading.seconds,30);
  assert.ok(saved.reading.wpm>0);
  validateRoadmapAttempts({roadmapAttempts:[saved]});
  assert.equal(roadmapProgress([saved]).next(sample.id,['reading']),undefined);
});

test('classic reading still writes a valid attempt with its existing answers, notes and marked passages', () => {
  const source = classic[0];
  const turns = source.items.map((q,i)=>turn(source,q,true,i+1));
  const summary = readingRunSummary(readingRun(turns,source.items),source,'reading-run',20,
    {summary:'Short summary',notes:'My notes',marks:[0]});
  validateComprehensionAttempts({comprehensionAttempts:[summary]});
  assert.deepEqual(summary.answers,source.items.map(q=>q.item.answer));
  assert.equal(summary.notes,'My notes');
  assert.deepEqual(summary.marks,[0]);
});

test('only a correct answer in separate review clears the error and sync preserves old results', () => {
  const q = sample.items[0];
  const old={version:1,id:'old-reading',unitId:sample.id,time:1,section:'reading',correct:6,total:8,missed:[],reading:{seconds:72,wpm:77}};
  const base={version:1,decks:[],cards:[],logs:[],settings:{},roadmapAttempts:[old]};
  const wrong=turn(sample,q,false,2);
  const local={...base,readingTurns:[wrong,turn(sample,q,true,3)]};
  const remote={...base,readingTurns:[wrong,turn(sample,q,true,4,'mistakes')]};
  assert.equal(pendingReadingTurns(local.readingTurns).size,1);
  for(const merged of [mergeIndependent(base,local,remote),mergeGitHubAuthority(base,local,remote)]){
    validateReadingTurns(merged);
    assert.deepEqual(merged.roadmapAttempts,[old]);
    assert.equal(merged.readingTurns.length,3);
    assert.equal(pendingReadingTurns(merged.readingTurns).size,0);
    assert.equal(roadmapProgress(merged.roadmapAttempts,sample.id).points('reading'),75);
  }
});
