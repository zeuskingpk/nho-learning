import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { itemResult } from './dist/unit-work-model.js';
import { grammarSchedule } from './dist/curriculum-model.js';
import { validateRoadmapAttempts } from './dist/roadmap-model.js';

const read = name => JSON.parse(readFileSync(new URL('./dist/data/english/' + name, import.meta.url))).lessons;
const lessons = Object.values(read('grammar-c2-focus.json'));

test('C2 has 50 distinct graded questions per lesson, each linked to a theory section', () => {
  assert.equal(lessons.length, 8);
  const earlierIds = new Set(
    ['grammar-course.json', 'grammar-a1-focus.json', 'grammar-a2-c1-focus.json'].flatMap(name => Object.keys(read(name)))
  );
  const seen = new Set();
  for (const lesson of lessons) {
    assert.equal(lesson.level, 'C2');
    assert.match(lesson.id, /^c2-g\d{2}$/);
    assert.ok(!earlierIds.has(lesson.id), lesson.id);
    const sections = lesson.expandedTheory.sections;
    assert.equal(sections.length, 5);
    for (const section of sections) {
      assert.ok(section.form && section.explanation && section.example && section.translation, lesson.id);
    }
    assert.deepEqual(lesson.parts.map(part => part.questions.length), [10, 10, 10, 10, 10]);
    const questions = lesson.parts.flatMap(part => part.questions);
    assert.equal(new Set(questions.map(question => question.prompt.split(' · ')[0].toLowerCase())).size, 50, lesson.id);
    for (const [index, question] of questions.entries()) {
      assert.equal(question.sourceNumber, index + 1);
      assert.ok(!seen.has(question.id), question.id);
      seen.add(question.id);
      assert.ok(sections[question.feedback.section]?.form, question.id);
      assert.ok(question.feedback.reason.length > 50, question.id);
      const answers = question.answers || [String(question.answer)];
      for (const answer of answers) assert.equal(itemResult(question, answer).correct, true, question.id);
      assert.equal(itemResult(question, 'zz999').correct, false, question.id);
      if (question.options) assert.equal(new Set(question.options).size, question.options.length, question.id);
    }
  }
});

test('saving a C2 attempt preserves previous lesson results and review dates', () => {
  const time = Date.UTC(2026, 11, 12);
  const earlier = ['a1-g08', 'a2-g01', 'c1-g05'].map((unitId, index) => ({
    version: 1, id: 'old-result-' + index, unitId, section: 'grammar',
    grammarPart: 'p2', correct: 8, total: 10, missed: [], time
  }));
  const added = { ...earlier[0], id: 'new-result', unitId: lessons[0].id, correct: 9, grammarPart: 'p1', time: time + 5000 };
  const attempts = [...earlier, added];
  validateRoadmapAttempts({ roadmapAttempts: attempts });
  for (const row of earlier) {
    assert.deepEqual(grammarSchedule(attempts, row.unitId), grammarSchedule(earlier, row.unitId));
  }
  assert.equal(grammarSchedule(attempts, added.unitId).parts.get('p1'), .9);
});
