import test from 'node:test';
import assert from 'node:assert/strict';
import {nearSpelling,createLearningSession, nextLearningQuestion, answerLearningQuestion, learningSessionSummary, validateLearningSession, nextLearningDay} from './dist/learning-queue.js';
const NOW = Date.parse('2026-12-10T10:00:00Z');
function state(count = 5, old = 2) {
  const card = (n, seen = false) => ({id: 'c' + n, deckId: 'english', front: 'word' + n, back: 'nghĩa ' + n, note: '', tags: '', seen, due: NOW - 1000, ease: 2.5, reps: seen ? 3 : 0, interval: seen ? 7 : 0, lapses: 0});
  return {version: 1, settings: {newLimit: 10, reviewLimit: 100, goal: 20}, decks: [{id: 'english', name: 'Tiếng Anh', subject: 'Tiếng Anh', description: '', englishSide: 'front'}],
    cards: [...Array.from({length: count}, (_, i) => card(i)), ...Array.from({length: old}, (_, i) => card(count + i, true))], logs: []};
}
const make = (data = state(), options = {}) => createLearningSession(data, {id: 'session-1', now: NOW, ...options});
const ok = q => q.kind === 'L0' ? 'continue' : 'good';
function run(initial, strategy = ok, max = 500) {
  let session = initial; const questions = [];
  for (let i = 0; i < max; i++) {
    const next = nextLearningQuestion(session); session = next.session;
    if (!next.question) return {session, questions, status: next.status};
    questions.push(next.question);
    session = answerLearningQuestion(session, {token: next.question.token, rating: strategy(next.question, session), now: NOW + i}).session;
  }
  assert.fail('Queue did not finish within the bound');
}

test('batch defaults to five eligible English words, deduplicates words and leaves source data untouched', () => {
  const source = state(9, 2); source.cards.push({...source.cards[0], id: 'duplicate', front: ' WORD0! '});
  source.decks.push({id: 'math', name: 'Toán', subject: 'Toán', description: ''}); source.cards.push({...source.cards[0], id: 'math-card', deckId: 'math'});
  const original = structuredClone(source), s = make(source);
  assert.equal(s.words.length, 5); assert.equal(s.review.length, 2); assert.equal(new Set([...s.words, ...s.review].map(w => w.wordKey)).size, 7);
  assert.ok(!s.words.some(w => w.cardId === 'math-card')); assert.deepEqual(source, original);
  run(s); assert.deepEqual(source, original, 'no changes to schedules, logs or original cards');
});
test('L1/L2/L3 spacing counts intervening answers, not elapsed time or rendering', () => {
  const result = run(make()); assert.equal(result.status, 'complete');
  const previous = new Map();
  for (const [i, q] of result.questions.entries()) {
    assert.notEqual(q.wordKey, result.questions[i - 1]?.wordKey);
    if (previous.has(q.wordKey)) {
      const between = i - previous.get(q.wordKey) - 1; assert.equal(q.actualGap, between);
      if (['L1', 'L2', 'L3', 'final'].includes(q.kind)) assert.ok(between >= q.requiredGap, `${q.kind}: ${between}/${q.requiredGap}`);
    }
    previous.set(q.wordKey, i);
  }
  const next = nextLearningQuestion(make()), repeated = nextLearningQuestion(next.session);
  assert.deepEqual(repeated, next); assert.equal(next.session.turn, 0);
  const answer = answerLearningQuestion(next.session, {token: next.question.token, rating: ok(next.question), now: NOW + 100 * 86400000});
  assert.notEqual(nextLearningQuestion(answer.session).question.wordKey,next.question.wordKey,'elapsed time never replaces intervening questions');
});
test('a word cannot graduate at L3: every non-deferred word gets a final free recall', () => {
  const {session, questions} = run(make());
  const firstFinal = questions.findIndex(q => q.kind === 'final');
  assert.ok(firstFinal > questions.map(q => q.kind).lastIndexOf('L3'));
  const summary = learningSessionSummary(session); assert.equal(summary.graduates.length, 5); assert.equal(summary.completed, true);
  for (const word of session.words) {
    assert.deepEqual(questions.filter(q => q.cardId === word.cardId && q.kind !== 'practice').map(q => q.kind), ['L0', 'L1', 'L2', 'L3', 'final']);
    assert.equal(word.graduationRating, 'good');
  }
});
test('each failure returns to the intended step and requests answer feedback without a duplicate presentation', () => {
  for (const [kind, target] of [['L1', 'L1'], ['L2', 'L1'], ['L3', 'L2'], ['final', 'L2']]) {
    let s = make(), checked = false;
    for (let n = 0; n < 250; n++) {
      const next = nextLearningQuestion(s), q = next.question; assert.ok(q); s = next.session;
      const wrong = q.kind === kind && q.cardId === 'c0';
      const result = answerLearningQuestion(s, {token: q.token, rating: wrong ? 'again' : ok(q), now: NOW + n}); s = result.session;
      if (wrong) {
        const w = s.words.find(w => w.cardId === q.cardId); assert.equal(w.step, target); assert.equal(w.status, 'active'); assert.equal(w.sessionErrors, 1); assert.equal(result.feedback.reveal, true);
        assert.notEqual(nextLearningQuestion(s).question?.wordKey, q.wordKey); checked = true; break;
      }
    }
    assert.equal(checked, true, kind);
  }
});
test('three mistakes defer only the difficult word until next Vietnamese day, even in final recall', () => {
  let finalFailures = 0;
  const result = run(make(), q => q.cardId === 'c0' && q.kind === 'final' ? (finalFailures++, 'again') : ok(q));
  assert.equal(finalFailures, 3); assert.equal(result.status, 'complete');
  const summary = learningSessionSummary(result.session); assert.equal(summary.difficult.length, 1); assert.equal(summary.difficult[0].cardId, 'c0');
  assert.equal(summary.difficult[0].sessionErrors, 3); assert.equal(summary.difficult[0].deferredUntil, Date.parse('2026-12-10T17:00:00Z')); assert.equal(summary.graduates.length, 4);
  const third = result.session.events.filter(e => e.cardId === 'c0' && e.rating === 'again').at(-1);
  assert.ok(!result.session.events.slice(result.session.events.indexOf(third) + 1).some(e => e.cardId === 'c0'));
  assert.equal(nextLearningDay(Date.parse('2026-12-10T16:59:59.999Z')), Date.parse('2026-12-10T17:00:00Z'));
  assert.equal(nextLearningDay(Date.parse('2026-12-10T17:00:00Z')), Date.parse('2026-12-11T17:00:00Z'));
});
test('graduation reports Good after 0/1 errors and Hard after 2 errors, without modifying scheduling', () => {
  for (const errors of [0, 1, 2]) {
    let left = errors;
    const result = run(make(), q => q.cardId === 'c0' && q.kind === 'L1' && left > 0 ? (left--, 'again') : ok(q));
    const graduate = learningSessionSummary(result.session).graduates.find(w => w.cardId === 'c0');
    assert.equal(graduate.sessionErrors, errors); assert.equal(graduate.rating, errors === 2 ? 'hard' : 'good');
  }
});
test('few cards shorten intervals visibly; one lone word pauses rather than immediately repeating', () => {
  for (const count of [2, 3, 5]) {
    const result = run(make(state(count, 0))); assert.equal(result.status, 'complete');
    if(count<5)assert.ok(result.questions.some(q => q.shortened)); result.questions.forEach((q, i) => assert.notEqual(q.wordKey, result.questions[i - 1]?.wordKey));
  }
  const result = run(make(state(1, 0))); assert.equal(result.status, 'needs-other-words'); assert.equal(result.questions.length, 1);
  assert.equal(learningSessionSummary(result.session).graduates.length, 0); assert.equal(result.session.words[0].step, 'L1');
});
test('duplicates of one word do not count as other words; deferred and disabled decks are excluded', () => {
  const source = state(1, 0); source.cards.push({...source.cards[0], id: 'copy', front: 'WORD0.'});
  assert.equal(run(make(source)).status, 'needs-other-words');
  const s = make(); const input = state(); input.cards[0].learning = {state:'learning',step:'L2',sessionId:'old',sessionErrors:3,skillErrors:{meaning:0,listening:3,spelling:0},deferredUntil:NOW+1000};
  assert.ok(!make(input).words.some(w => w.cardId === 'c0'));
  assert.equal(make(input,{now:NOW+1000}).words.find(w => w.cardId==='c0').step,'L2');
  input.decks[0].englishSide='off'; assert.equal(make(input).phase,'complete'); assert.equal(s.words.length,5);
});
test('reopening a serialized session retains question, spacing, mistakes, and results exactly', () => {
  let s = make();
  for (let i = 0; i < 16; i++) { const next = nextLearningQuestion(s); s = answerLearningQuestion(next.session,{token:next.question.token,rating:i===8?'again':ok(next.question),now:NOW+i}).session; }
  const active = nextLearningQuestion(s), restored = JSON.parse(JSON.stringify(active.session));
  assert.deepEqual(nextLearningQuestion(restored), active);
  assert.deepEqual(run(active.session), run(restored));
});
test('duplicate submissions are idempotent and stale or malformed submissions are rejected', () => {
  const first = nextLearningQuestion(make()), command = {token:first.question.token,rating:ok(first.question),now:NOW};
  const saved = answerLearningQuestion(first.session,command);
  assert.deepEqual(answerLearningQuestion(saved.session,command).session,saved.session); assert.equal(answerLearningQuestion(saved.session,command).duplicate,true);
  assert.throws(()=>answerLearningQuestion(first.session,{...command,token:'other:1'}));
  assert.throws(()=>answerLearningQuestion(first.session,{...command,rating:command.rating==='good'?'continue':'good'}));
  assert.throws(()=>answerLearningQuestion(first.session,{...command,now:NaN}));
  const bad=structuredClone(first.session);bad.version=99;assert.throws(()=>validateLearningSession(bad));
});
test('ready words return to practice on final failure; graduated fillers cannot earn graduation twice', () => {
  let once=true;const result=run(make(state(2,0)),q=>q.cardId==='c1'&&q.kind==='final'&&once?(once=false,'again'):ok(q));
  assert.equal(result.status,'complete');assert.equal(learningSessionSummary(result.session).graduates.length,2);
  assert.ok(result.questions.some(q=>q.kind==='practice')); assert.equal(result.session.words.find(w=>w.cardId==='c1').sessionErrors,1);
});
test('many seeded answer patterns always end or explicitly pause, never repeat or falsely graduate', () => {
  for(let seed=1;seed<=1000;seed++){
    let random=seed;const source=state(1+seed%5,seed%3),before=structuredClone(source);
    const result=run(make(source,{id:'session-'+seed}),q=>{random=(random*1664525+1013904223)>>>0;return q.kind==='L0'?'continue':random%5===0?'again':random%3===0?'hard':'good';});
    assert.ok(['complete','needs-other-words'].includes(result.status));assert.deepEqual(source,before);
    const previous=new Map();
    result.questions.forEach((q,i)=>{
      assert.notEqual(q.wordKey,result.questions[i-1]?.wordKey);
      if(previous.has(q.wordKey)){
        assert.equal(q.actualGap,i-previous.get(q.wordKey)-1);
        assert.equal(q.shortened,q.actualGap<q.requiredGap);
      }
      previous.set(q.wordKey,i);
    });
    for(const w of result.session.words){assert.ok(w.sessionErrors<=3);if(w.status==='graduated')assert.ok(result.session.events.some(e=>e.cardId===w.cardId&&e.kind==='final'&&e.rating!=='again'));}
  }
});

test('one wrong answer returns in 4–6 turns when unrelated review words are available',()=>{
  const source=state(1,8);
  source.cards.forEach((card,i)=>card.front=['bring','alpha','clock','dream','fresh','light','north','paper','tables'][i]);
  let failed=false;
  const result=run(make(source),q=>q.kind==='L1'&&!failed?(failed=true,'again'):ok(q));
  const error=result.session.events.findIndex(event=>event.rating==='again');
  const retry=result.questions.slice(error+1).find(q=>q.wordKey==='bring');
  assert.ok(retry.actualGap>=4&&retry.actualGap<=6);
  assert.equal(retry.shortened,false);
});

test('similar spelling is avoided when an unrelated option is available',()=>{
  assert.equal(nearSpelling('quiet','quite'),true);
  assert.equal(nearSpelling('quite','father'),false);
  const source=state(3,0);
  source.cards.forEach((card,i)=>card.front=['quiet','quite','father'][i]);
  const result=run(make(source));
  const [first,second]=result.questions;
  assert.ok(!nearSpelling(first.wordKey,second.wordKey));
});

test('when both recall and multiple choice are available, fillers break exercise type runs',()=>{
  const source=state(1,8);
  source.cards.forEach((card,i)=>card.front=['bring','alpha','clock','dream','fresh','light','north','paper','tables'][i]);
  const result=run(make(source));
  for(let i=2;i<result.questions.length;i++){
    const previous=result.questions.slice(i-2,i+1);
    assert.ok(previous[0].format!==previous[1].format||previous[1].format!==previous[2].format);
  }
});

test('available due fillers precede new words and tied first questions vary across session IDs',()=>{
  const source=state(4,4);
  source.cards.forEach((card,i)=>card.front=['alpha','clock','dream','fresh','light','north','paper','tables'][i]);
  const first=nextLearningQuestion(make(source)).question;
  assert.equal(first.kind,'review');
  const withoutDue=state(5,0);
  const chosen=new Set(Array.from({length:30},(_,i)=>nextLearningQuestion(make(withoutDue,{id:'tie-'+i})).question.cardId));
  assert.ok(chosen.size>1);
});
