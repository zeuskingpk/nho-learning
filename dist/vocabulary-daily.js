import {englishReviewRows, vnStudyDay} from './english-review-model.js';
import {normalizeAnswer} from './vocabulary-grading.js';
import {vocabularyWord} from './vocabulary-model.js';

export const DEFAULT_ENGLISH_NEW_LIMIT = 10;
export const validEnglishNewLimit = value => Number.isInteger(value) && value >= 0 && value <= 1000;
export const isFreshVocabulary = (row,daily) => row.card.learning?.state === 'new' && !daily.introduced.has(normalizeAnswer(row.word.word));
export const dueVocabulary = (rows, now) => rows.filter(row =>
  (row.eligible || row.card.seen || row.card.learning?.state === 'review') && row.due <= now);

export function dailyVocabulary(state, now = Date.now(), reviewRows = englishReviewRows(state,now)) {
  const today = vnStudyDay(now);
  const limit = state.settings.englishNewLimit ?? DEFAULT_ENGLISH_NEW_LIMIT;
  const decks = new Map(state.decks.map(deck => [deck.id,deck]));
  const cards = new Map(state.cards.map(card => [card.id,card]));
  const first = new Map();
  for (const log of state.logs) {
    if (log.vocabularyIntro === undefined && log.learningKind !== 'L0') continue;
    if (!Number.isFinite(log.time) || log.time < 0 || log.time > now) continue;
    const card = cards.get(log.cardId), word = card && vocabularyWord(card,decks.get(card.deckId));
    const key = log.vocabularyIntro ?? (word ? normalizeAnswer(word.word) : `card:${log.cardId}`);
    if (!key) continue;
    first.set(key,Math.min(first.get(key)??log.time,log.time));
  }
  const introduced = new Set(first.keys());
  const used = [...first.values()].filter(time=>vnStudyDay(time)===today).length;
  const due = dueVocabulary(reviewRows,now).length;
  const backlog = limit > 0 && due > limit * 3;
  return {limit, used, remaining:Math.max(0,limit-used), introduced, due, backlog};
}

// Store the introduction beside the session before showing a new word. L0 completion
// after midnight or on another device does not use a second daily slot.
export function recordIntroduction(state, question, now, daily = dailyVocabulary(state,now)) {
  if (question?.kind !== 'L0' || daily.introduced.has(question.wordKey)) return;
  if (daily.remaining === 0 || daily.backlog) throw Error('Hãy ôn từ đến hạn hoặc mở lại vào ngày mai để học thêm từ mới.');
  state.logs.push({eventId:`vocab-intro:${question.token}`,cardId:question.cardId,time:now,isNew:false,
    phase:'learning',exposure:true,grade:2,vocabularyIntro:question.wordKey});
}

// A group queued on another device can contain fresh words that have not been shown.
// Remove only those entries when today's budget has filled. The card is still new.
export function limitPendingWords(queue, daily) {
  let slots = daily.backlog ? 0 : daily.remaining;
  const words = queue.words.filter(word => {
    if (word.step !== 'L0' || word.lastTurn !== null || daily.introduced.has(word.wordKey)) return true;
    if (slots === 0) return false;
    slots--; return true;
  });
  const current = queue.current?.kind === 'L0' && !words.some(word => word.cardId === queue.current.cardId)?null:queue.current;
  return {...queue,words,current};
}
