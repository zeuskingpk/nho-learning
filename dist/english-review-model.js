import {isVocabularyDeck, vocabularyWord} from './vocabulary-model.js';

const DAY = 86400000;
const LEARNING_SCORES = {L1:30,L2:45,L3:65,final:85};
export const vnStudyDay = time => new Date(time + 7 * 3600000).toISOString().slice(0, 10);
const intervalFor = score => score < 35 ? 1 : score < 65 ? 3 : score < 85 ? 7 : score < 95 ? 14 : 30;
const byTime = (a,b) => a.time - b.time || String(a.eventId || '').localeCompare(String(b.eventId || ''));
const graded = log => !log.exposure && (typeof log.correct === 'boolean' || Number.isInteger(log.grade));
const isCorrect = log => log.correct ?? log.grade > 0;
const isMistake = log => !isCorrect(log) && (typeof log.correct === 'boolean' || log.grade === 0);
const isListening = log => log?.englishPractice?.format === 'listen' || log?.learningKind === 'L2';
function resolvesMistake(log, pending) {
  if (!pending || !isCorrect(log)) return false;
  if (isListening(pending)) return isListening(log)||log.englishPractice?.reviewedInWriting===true;
  if (log.format==='flash'||log.format==='mcq'||log.learningKind==='L1')
    return !pending.vocabularyGrade && !pending.englishPractice && !['L3','final','review','practice'].includes(pending.learningKind);
  return true;
}

export function englishReviewRows(state, now = Date.now()) {
  const decks = new Map(state.decks.filter(isVocabularyDeck).map(deck => [deck.id, deck]));
  const events = new Map();
  for (const log of state.logs) {
    if (!graded(log) || log.learningKind === 'L0' || !Number.isFinite(log.time) || log.time < 0 || log.time > now) continue;
    if (!events.has(log.cardId)) events.set(log.cardId, []);
    events.get(log.cardId).push(log);
  }
  const rows = [];
  for (const card of state.cards) {
    const deck = decks.get(card.deckId);
    if (!deck) continue;
    const proficiency = card.proficiency;
    const start = Math.min(now, proficiency?.lastAnswerAt || 0);
    let score = proficiency?.score ?? (card.reps > 0 ? Math.min(85, 30 + 10 * (card.reps - 1)) : 0);
    let eligible = score >= 30;
    let last = start, due = start || card.seen ? card.due : 0;
    if (!last && (card.seen || card.reps) && due > 0 && card.interval > 0) last = Math.max(0, due - card.interval * DAY);
    let pending = null;
    for (const log of (events.get(card.id) || []).sort(byTime)) {
      const correct = isCorrect(log);
      if (isMistake(log)) pending = log;
      else if (resolvesMistake(log,pending)) pending = null;
      const learned = correct && (LEARNING_SCORES[log.learningKind] || 0);
      eligible ||= learned >= 30 || log.englishPractice?.eligible === true;
      if (log.time < start) {
        // An older drill can still certify that this word had joined the review pool.
        eligible ||= log.englishPractice?.qualified === true;
        continue;
      }
      if (log.englishPractice) {
        // Repeated corrections can clear the list right away. Only independent recalls raise mastery.
        const independent = !last || log.time - last >= 60000;
        if (correct && independent) score = Math.min(100, score + (log.grade === 1 ? 10 : 20));
        else if (!correct) score = Math.max(0, score - (log.grade === 1 ? 6 : 18));
        due = log.time + (correct ? intervalFor(score) * DAY : 600000);
      } else if (learned && log.time > start) {
        score = Math.max(score, learned);
        due = log.time + intervalFor(score) * DAY;
      }
      eligible ||= score >= 30;
      last = Math.max(last, log.time);
    }
    // A word that previously reached the threshold stays in the review pool after decay.
    const overdueDays = last && due > 0 ? Math.max(0, (now - due) / DAY) : 0;
    const mastery = Math.round(score * 2 ** (-overdueDays / Math.max(7, intervalFor(score))));
    rows.push({card, deck, word:vocabularyWord(card, deck), eligible, last, due, score, mastery, pending});
  }
  return rows.sort((a,b) => Number(b.due <= now) - Number(a.due <= now) || a.last - b.last || a.due - b.due || a.card.id.localeCompare(b.card.id));
}

export function reviewCandidates(rows, mode, deckId) {
  return rows.filter(row => (!deckId || row.deck.id === deckId) &&
    (mode === 'mistakes' ? row.pending : mode === 'mixed' ? row.eligible : true));
}

export function practiceLog({id,row,assessment,format,now}) {
  return {eventId:id, cardId:row.card.id, time:now, isNew:false, auto:true, phase:'learning',
    grade:assessment.rating==='again'?0:assessment.rating==='hard'?1:2, correct:assessment.correct,
    vocabularyGrade:assessment, englishPractice:{format,eligible:row.eligible,
      qualified:row.eligible || (assessment.correct && row.score+(assessment.rating==='hard'?10:20)>=30 && (!row.last||now-row.last>=60000))}};
}

export function practiceFormat(mode, row, turn) {
  if (mode === 'listen') return 'listen';
  if (mode === 'due') return turn % 2 === 0 ? 'write' : 'listen';
  if (mode === 'mixed') return turn % 2 === 0 ? 'listen' : 'write';
  return isListening(row.pending) ? 'listen' : 'write';
}
