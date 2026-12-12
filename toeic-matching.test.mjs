import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { connectMatch, matchingOptions, matchingRounds } from './dist/toeic-matching.js';
import { checkToeicQuestion, getToeicLesson, pendingToeicMistakes, toeicQuestions } from './dist/toeic-lesson-model.js';
import { latestToeicAttempt, validateToeicAttempts } from './dist/toeic-progress.js';
import { mergeGitHubAuthority } from './dist/github-authority.js';

const { tests } = JSON.parse(readFileSync(new URL('./dist/data/english/toeic-practice.json', import.meta.url)));
const first = toeicQuestions(tests[0]);

test('unified topics retain every source question and grade only against a source answer', () => {
  let count = 0;
  for (const unit of tests) {
    const questions = toeicQuestions(unit);
    assert.deepEqual(questions.map(q => q.number), unit.groups.flatMap(group => group.questions.map(q => q.number)));
    assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
    count += questions.length;
    for (const question of questions) {
      const answers = question.kind === 'write' ? question.practiceAnswers : [question.answer];
      assert.ok(answers.length);
      for (const answer of answers) assert.equal(checkToeicQuestion(question, answer), true, question.id);
      assert.equal(checkToeicQuestion(question, 'zz999'), false, question.id);
      if (question.kind === 'match') assert.ok(question.choices.some(([code]) => code === question.answer));
    }
  }
  assert.equal(count, 1265);
  assert.equal(checkToeicQuestion(first[27], ' EmPLoys. '), true);
  assert.equal(checkToeicQuestion({ kind: 'write' }, 'a valid answer'), null);
  const test14 = toeicQuestions(tests[13]);
  const boarding = test14.find(q => q.number === 34);
  assert.equal(checkToeicQuestion(boarding, 'boarding'), true);
  assert.equal(checkToeicQuestion(boarding, boarding.answer), false);
});

test('changing or removing a pair only affects the current round', () => {
  const answers = { 1: 'h', 2: 'c', 11: 'h' };
  assert.deepEqual(connectMatch(answers, ['1', '2', '3'], '2', 'h'), { 2: 'h', 11: 'h' });
  assert.deepEqual(connectMatch(answers, ['1', '2', '3'], '2', 'c'), { 1: 'h', 11: 'h' });
  assert.deepEqual(answers, { 1: 'h', 2: 'c', 11: 'h' });
});

test('matching uses the original meanings where the source reused letters', () => {
  const rounds = matchingRounds(tests[13].groups[0].questions);
  assert.equal(rounds[0][0].prompt, 'walking along the street');
  assert.equal(new Map(matchingOptions(rounds[0], {})).get('h'), 'đang đi bộ dọc con phố');
  assert.equal(rounds.at(-1).find(q => q.number === 19).options.h, 'đang giữ / nắm vào lan can');
});

const event=(time,question,correct,mode='lesson')=>({
  version:1,id:'answer-'+time,time,key:question.key,answers:{[question.number]:correct?'yes':'no'},
  practice:{run:'run-1',mode,correct}
});

test('retries continue until all wrong answers are corrected and preserve the first-pass score', () => {
  const questions=first.slice(0,3),[a,b,c]=questions;
  const rows=[event(1,a,false),event(2,b,false)];
  assert.equal(getToeicLesson(rows,questions).current,c);
  rows.push(event(3,c,true));
  assert.equal(getToeicLesson(rows,questions).current,a);
  rows.push(event(4,a,false));
  assert.equal(getToeicLesson(rows,questions).current,b);
  rows.push(event(5,b,true),event(6,a,true));
  const result=getToeicLesson(rows,questions);
  assert.equal(result.phase,'done');
  assert.equal(result.firstCorrect,1);
  assert.equal(result.graded,3);
});

test('mistakes stay after a correct lesson retry and are cleared only in final review across devices', () => {
  const [a,b]=first,old={version:1,id:'old',time:1,key:a.key,answers:{1:'j'}};
  const local=[old,event(2,a,false),event(3,a,true),event(6,b,false)];
  assert.equal(pendingToeicMistakes(local).has(a.id),true);
  assert.equal(latestToeicAttempt(local,a.key).id,'old');
  const base={version:1,decks:[],cards:[],logs:[],settings:{}};
  const remote={...base,toeicAttempts:[event(4,a,false,'mistakes'),event(5,a,true,'mistakes')]};
  const merged=mergeGitHubAuthority(undefined,{...base,toeicAttempts:local},remote);
  validateToeicAttempts(merged);
  assert.equal(latestToeicAttempt(merged.toeicAttempts,a.key).id,'old');
  assert.deepEqual([...pendingToeicMistakes(merged.toeicAttempts).keys()],[b.id]);
});
