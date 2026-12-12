import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { grammarBanks, grammarQuestions, grammarRun, grammarRunSummaries, pendingGrammarTurns, validateGrammarTurns } from './dist/grammar-turns.js';
import { grammarSchedule } from './dist/curriculum-model.js';
import { roadmapProgress, validateRoadmapAttempts } from './dist/roadmap-model.js';
import { mergeIndependent } from './dist/sync-auto.js';
import { mergeGitHubAuthority } from './dist/github-authority.js';
import { itemResult } from './dist/unit-work-model.js';

const lessons = Object.assign({}, ...grammarBanks.map(name =>
  JSON.parse(readFileSync(new URL('./dist/data/english/' + name, import.meta.url))).lessons));
const first = grammarQuestions(lessons['a1-g08'], 'p1');
const turn = (question, correct, time, mode = 'lesson') => ({
  version: 1, id: 'turn-' + time, run: 'new-run', lessonId: question.lesson.id,
  partId: question.partId, itemId: question.item.id, scope: question.partId, time, mode, correct,
  self: question.item.kind === 'model'
});

test('the single-question flow preserves the original 90 lessons and all grading keys', () => {
  assert.equal(Object.keys(lessons).length, 90);
  for (const lesson of Object.values(lessons)) {
    const questions = grammarQuestions(lesson);
    assert.equal(questions.length, 50, lesson.id);
    assert.equal(new Set(questions.map(q => q.id)).size, 50, lesson.id);
    assert.deepEqual(questions.map(q => q.item.id), lesson.parts.flatMap(part => part.questions.map(q => q.id)), lesson.id);
    for (const { item } of questions) {
      assert.ok(lesson.expandedTheory.sections[item.feedback.section], item.id);
      const answer = item.options ? String(item.answer) : item.answers?.[0];
      assert.equal(itemResult(item, answer || '').correct, item.kind === 'model' ? null : true, item.id);
    }
  }
});

test('completing a retry saves a part summary once without improving the first-pass score', () => {
  const answers = first.map((q,i) => turn(q, i > 1, i+1));
  let model = grammarRun(answers, first);
  assert.equal(model.phase, 'retry');
  assert.equal(model.current.id, first[0].id);
  assert.deepEqual(grammarRunSummaries(model,first,'new-run',10), []);
  answers.push(turn(first[0], false, 11));
  assert.equal(grammarRun(answers, first).current.id, first[1].id);
  answers.push(turn(first[1], true, 12), turn(first[0], true, 13));
  model = grammarRun(answers, first);
  assert.equal(model.phase, 'done');
  assert.equal(model.firstCorrect, 8);
  const [saved] = grammarRunSummaries(model, first, 'new-run', 13);
  validateRoadmapAttempts({roadmapAttempts:[saved]});
  assert.equal(saved.correct, 8);
  assert.equal(saved.total, 10);
  assert.equal(saved.grammarComplete, true);
  assert.ok(pendingGrammarTurns(answers).has(first[0].id));
});

test('source model answers use self-check and are excluded from marks', () => {
  const prompts = grammarQuestions(lessons['a2-g01']).filter(q => q.item.kind === 'model');
  assert.ok(prompts.length);
  const question = prompts[0];
  const wrong = turn(question, false, 1);
  assert.equal(grammarRun([wrong],[question]).phase, 'retry');
  const checked = grammarRun([wrong,turn(question,true,2)],[question]);
  assert.equal(checked.graded, 0);
  assert.equal(checked.phase, 'done');
  const [row] = grammarRunSummaries(checked,[question],'new-run',2);
  assert.equal(row.grammarPractice, true);
  validateRoadmapAttempts({roadmapAttempts:[row]});
});

test('merges preserve older scores and clear an error only when it is corrected in separate review', () => {
  const q = first[0], wrong = turn(q, false, 20), corrected = turn(q,true,21), cleared = turn(q,true,22,'mistakes');
  const old={version:1,id:'old-part',unitId:q.lesson.id,section:'grammar',grammarPart:'p1',time:10,correct:9,total:10,missed:[]};
  const base={version:1,decks:[],cards:[],logs:[],settings:{},roadmapAttempts:[old]};
  const left={...base,grammarTurns:[wrong,corrected]};
  const right={...base,grammarTurns:[wrong,cleared]};
  assert.equal(pendingGrammarTurns(left.grammarTurns).size,1);
  for (const state of [mergeIndependent(base,left,right),mergeGitHubAuthority(base,left,right)]) {
    validateGrammarTurns(state);
    assert.equal(state.grammarTurns.length,3);
    assert.equal(pendingGrammarTurns(state.grammarTurns).size,0);
    assert.deepEqual(state.roadmapAttempts,[old]);
    assert.deepEqual(grammarSchedule(state.roadmapAttempts,q.lesson.id),grammarSchedule([old],q.lesson.id));
  }
});
test('a lesson completed after retry is marked finished without replacing better legacy part scores', () => {
  const lesson = lessons['a1-g08'];
  const questions = grammarQuestions(lesson);
  const initial = questions.map((question,i)=>turn(question,false,i+1));
  const retry = questions.map((question,i)=>turn(question,true,i+51));
  const rows = grammarRunSummaries(grammarRun([...initial,...retry],questions),questions,'new-run',100);
  assert.equal(rows.length,5);
  assert.equal(roadmapProgress(rows).next(lesson.id,['grammar']),undefined);
  const old={...rows[0],id:'old-part',time:1,correct:9};
  delete old.grammarComplete;
  assert.equal(grammarSchedule([old,...rows],lesson.id).parts.get('p1'),.9);
});
