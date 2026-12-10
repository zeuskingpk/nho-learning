// Synthetic data only: this script never reads IndexedDB, credentials or GitHub study data.
import {createLearningSession, nextLearningQuestion, answerLearningQuestion, learningSessionSummary} from '../dist/learning-queue.js';
const now = Date.parse('2026-12-10T10:00:00Z');
const words = ['apple', 'book', 'chair', 'desk', 'employ', 'school', 'work'];
const data = {version: 1, decks: [{id: 'demo', name: 'Tiếng Anh', subject: 'Tiếng Anh', description: '', englishSide: 'front'}],
  settings: {newLimit: 10, reviewLimit: 100, goal: 20}, logs: [],
  cards: words.map((word, i) => ({id: 'demo-' + i, deckId: 'demo', front: word, back: 'Nghĩa minh họa', note: '', tags: '',
    seen: i >= 5, due: now - 1000, ease: 2.5, reps: i >= 5 ? 1 : 0, interval: 1, lapses: 0}))};
let session = createLearningSession(data, {id: 'demo-session', now});
const rows = [];
while (rows.length < 150) {
  const next = nextLearningQuestion(session); session = next.session;
  if (!next.question) break;
  const q = next.question;
  rows.push({lượt: rows.length + 1, từ: q.wordKey, bước: q.kind, 'thẻ xen giữa': q.actualGap, 'yêu cầu': q.requiredGap, 'rút ngắn': q.shortened});
  session = answerLearningQuestion(session, {token: q.token, rating: q.kind === 'L0' ? 'continue' : 'good', now: now + rows.length}).session;
}
console.table(rows);
console.log('Kết quả:', JSON.stringify(learningSessionSummary(session), null, 2));
