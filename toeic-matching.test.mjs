import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { connectMatch, matchingOptions } from './dist/toeic-matching.js';
import { exercisePages } from './dist/toeic-practice.js';

const { tests } = JSON.parse(readFileSync(new URL('./dist/data/english/toeic-practice.json', import.meta.url)));

test('exercise pages cover all original question numbers for both tracks', () => {
  for (const unit of tests) {
    const vocabulary = exercisePages(unit, 'vocabulary');
    assert.deepEqual(vocabulary.flatMap(page => page.questions), unit.groups[0].questions);
    for (const { questions } of vocabulary) {
      assert.ok(questions.length <= 5);
      const options = new Map(matchingOptions(questions, {}));
      assert.equal(options.size, questions.length);
      for (const q of questions) {
        assert.equal(options.get(q.answer), q.options[q.answer]);
        assert.doesNotMatch(q.prompt, /Nối từ/iu);
      }
    }
    const structures = exercisePages(unit, 'structures');
    assert.deepEqual(structures.flatMap(page => page.questions), unit.groups.slice(1).flatMap(group => group.questions));
    assert.ok(structures.every(page => page.questions.length <= 4));
  }
});

test('changing or removing a pair only affects the current round', () => {
  const answers = { 1: 'h', 2: 'c', 11: 'h' };
  assert.deepEqual(connectMatch(answers, ['1', '2', '3'], '2', 'h'), { 2: 'h', 11: 'h' });
  assert.deepEqual(connectMatch(answers, ['1', '2', '3'], '2', 'c'), { 1: 'h', 11: 'h' });
  assert.deepEqual(answers, { 1: 'h', 2: 'c', 11: 'h' });
});

test('matching keeps old answer letters even where the original source reused the letters', () => {
  const pages = exercisePages(tests.find(unit => unit.id === 'test-14'), 'vocabulary');
  const first = pages[0].questions;
  assert.equal(first[0].prompt, 'walking along the street');
  assert.equal(first[0].answer, 'h');
  assert.equal(new Map(matchingOptions(first, {})).get('h'), 'đang đi bộ dọc con phố');
  const old = new Map(matchingOptions(first, { 1: 'g' }));
  assert.ok(old.has('g'));
  assert.equal(pages.at(-1).questions.find(q => q.number === 19).options.h, 'đang giữ / nắm vào lan can');
});
