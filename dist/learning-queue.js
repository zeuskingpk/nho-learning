import {migrateVocabulary, vocabularyWord} from './vocabulary-model.js';

// A serializable, pure session engine. It does not grade text, write cards, or change due dates.
export const LEARNING_QUEUE_VERSION = 1;
export const LEARNING_GAPS = Object.freeze({L0: 0, L1: 3, L2: 5, L3: 8, final: 8});
const DAY = 86400000, VN = 7 * 3600000;
const STEPS = ['L0', 'L1', 'L2', 'L3'];
const keyOf = word => word.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'").trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
const idOk = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
const natural = n => Number.isSafeInteger(n) && n >= 0;
const timeOk = n => Number.isSafeInteger(n) && n >= 0 && n < 8640000000000000 - 2 * DAY;
const object = o => o && typeof o === 'object' && !Array.isArray(o);
const fail = () => { throw Error('Buổi học không hợp lệ. Dữ liệu thẻ gốc không bị thay đổi.'); };
export const nextLearningDay = now => {
  if (!timeOk(now)) fail();
  return (Math.floor((now + VN) / DAY) + 1) * DAY - VN;
};

export function createLearningSession(input, {id, now, batchSize = 5, deckId = null, daily = null, cardIds = null} = {}) {
  if (!idOk(id) || !timeOk(now) || !Number.isInteger(batchSize) || batchSize < 1 || batchSize > 5 || (deckId !== null && !idOk(deckId))) fail();
  const state = migrateVocabulary(input), decks = new Map(state.decks.map(d => [d.id, d]));
  const seen = new Set(), candidates = [], review = [];
  const cards=new Map(state.cards.map(card=>[card.id,card]));
  const ordered=cardIds?cardIds.map(id=>cards.get(id)).filter(Boolean):state.cards;
  for (const card of ordered) {
    if (deckId && card.deckId !== deckId) continue;
    const vocabulary = vocabularyWord(card, decks.get(card.deckId));
    if (!vocabulary) continue;
    const wordKey = keyOf(vocabulary.word);
    if (!wordKey || seen.has(wordKey) || card.learning.deferredUntil > now) continue;
    seen.add(wordKey);
    const common = {cardId: card.id, wordKey, lastTurn: null};
    if (card.learning.state === 'review') review.push({...common, due: card.due});
    else candidates.push({...common, step: card.learning.state === 'new' ? 'L0' : card.learning.step,
      status: 'active', sessionErrors: 0, skillErrors: {meaning: 0, listening: 0, spelling: 0},
      notBefore: 0, deferredUntil: 0, graduationRating: null});
  }
  // Resume unfinished words before introducing fresh ones; original order breaks ties.
  candidates.sort((a, b) => Number(a.step === 'L0') - Number(b.step === 'L0'));
  let newSlots = daily ? daily.backlog ? 0 : daily.remaining : Infinity;
  const words = candidates.filter(word => {
    if (word.step !== 'L0' || daily?.introduced.has(word.wordKey)) return true;
    if (newSlots === 0) return false;
    newSlots--; return true;
  }).slice(0, batchSize);
  // A one-word group can use already-reviewed words from other English decks.
  // Those practice turns do not use the new-word budget.
  if (daily && (deckId||cardIds) && words.length === 1 && !review.length) {
    const keys=new Set(words.map(word=>word.wordKey));
    for (const card of state.cards) {
      if (card.deckId===deckId || card.learning?.state!=='review'||card.learning.deferredUntil>now)continue;
      const vocabulary=vocabularyWord(card,decks.get(card.deckId));
      const wordKey=vocabulary&&keyOf(vocabulary.word);
      if(!wordKey||keys.has(wordKey))continue;
      keys.add(wordKey);
      review.push({cardId:card.id,wordKey,lastTurn:null,due:card.due});
    }
  }
  review.sort((a,b)=>a.due-b.due);
  const session = {version: LEARNING_QUEUE_VERSION, id, createdAt: now, turn: 0,
    phase: words.length ? 'learning' : 'complete', words, review, lastWordKey: null, current: null, events: []};
  return validateLearningSession(session);
}

export function validateLearningSession(session) {
  if (!object(session) || session.version !== LEARNING_QUEUE_VERSION || !idOk(session.id) || !timeOk(session.createdAt) || !natural(session.turn) ||
      !['learning', 'final', 'complete'].includes(session.phase) || !Array.isArray(session.words) || session.words.length > 5 ||
      !Array.isArray(session.review) || !Array.isArray(session.events) || session.events.length !== session.turn) fail();
  if(session.listening!==undefined&&typeof session.listening!=='boolean')fail();
  const ids = new Set(), keys = new Set();
  for (const row of [...session.words, ...session.review]) {
    if (!object(row) || !idOk(row.cardId) || ids.has(row.cardId) || typeof row.wordKey !== 'string' || !row.wordKey || row.wordKey !== keyOf(row.wordKey) || keys.has(row.wordKey) ||
        (row.lastTurn !== null && (!natural(row.lastTurn) || row.lastTurn === 0 || row.lastTurn > session.turn))) fail();
    ids.add(row.cardId); keys.add(row.wordKey);
  }
  for (const word of session.words) {
    if (!STEPS.includes(word.step) || !['active', 'ready', 'graduated', 'deferred'].includes(word.status) ||
        !natural(word.sessionErrors) || word.sessionErrors > 3 || !natural(word.notBefore) || !timeOk(word.deferredUntil) ||
        !object(word.skillErrors) || !['meaning', 'listening', 'spelling'].every(k => natural(word.skillErrors[k])) ||
        (word.status === 'deferred' ? word.sessionErrors !== 3 || word.deferredUntil === 0 : word.sessionErrors >= 3) ||
        (word.status === 'graduated' ? !['good', 'hard'].includes(word.graduationRating) : word.graduationRating !== null)) fail();
  }
  for (const row of session.review) if (!Number.isFinite(row.due) || row.due < 0) fail();
  if (session.lastWordKey !== null && !keys.has(session.lastWordKey)) fail();
  let previous = null;
  for (const [i, event] of session.events.entries()) {
    if (!object(event) || event.token !== `${session.id}:${i + 1}` || !ids.has(event.cardId) || !keys.has(event.wordKey) || event.wordKey === previous ||
        ![...STEPS, 'final', 'review', 'practice'].includes(event.kind) || !['continue', 'good', 'hard', 'again'].includes(event.rating) || !timeOk(event.time)) fail();
    previous = event.wordKey;
  }
  if (previous !== session.lastWordKey) fail();
  if (session.current !== null) {
    const q = session.current, row = [...session.words, ...session.review].find(w => w.cardId === q.cardId);
    if (!object(q) || !row || q.wordKey !== row.wordKey || q.wordKey === session.lastWordKey || q.token !== `${session.id}:${session.turn + 1}` ||
        ![...STEPS, 'final', 'review', 'practice'].includes(q.kind) || !natural(q.requiredGap) || !natural(q.actualGap) || typeof q.shortened !== 'boolean') fail();
    const word = session.words.find(w => w.cardId === q.cardId);
    if (q.kind === 'review' ? !!word : q.kind === 'practice' ? word?.status !== 'graduated' : q.kind === 'final' ? word?.status !== 'ready' || session.phase !== 'final' : word?.status !== 'active' || word.step !== q.kind || session.phase !== 'learning') fail();
  }
  if (session.phase === 'complete' && (session.current !== null || session.words.some(w => ['active', 'ready'].includes(w.status)))) fail();
  return session;
}

function phaseOf(session) {
  if (session.words.some(w => w.status === 'active')) return 'learning';
  return session.words.some(w => w.status === 'ready') ? 'final' : 'complete';
}
function present(session, row, kind) {
  const actualGap = row.lastTurn === null ? 0 : session.turn - row.lastTurn;
  const requiredGap = row.lastTurn === null ? 0 : LEARNING_GAPS[kind] ?? 0;
  const question = {token: `${session.id}:${session.turn + 1}`, cardId: row.cardId, wordKey: row.wordKey, kind,
    requiredGap, actualGap, shortened: actualGap < requiredGap};
  session.current = question;
  return {session, question: structuredClone(question), status: 'question',
    notice: question.shortened ? `Chưa đủ thẻ xen kẽ: lượt này cách ${actualGap} thẻ khác, thay vì ${requiredGap}.` : ''};
}

export function learningListening(input,enabled){
  const session=structuredClone(input);
  session.listening=enabled;
  if(!enabled){
    for(const word of session.words)if(word.step==='L2')word.step='L3';
    if(session.current?.kind==='L2'){
      const row=session.words.find(word=>word.cardId===session.current.cardId);
      const updated=present(session,row,'L3');
      return validateLearningSession(updated.session);
    }
  }
  return validateLearningSession(session);
}

export function nextLearningQuestion(input) {
  validateLearningSession(input);
  const session=input.listening===false?learningListening(input,false):structuredClone(input);
  if (session.current) return {session, question: structuredClone(session.current), status: 'question',
    notice: session.current.shortened ? `Chưa đủ thẻ xen kẽ: lượt này cách ${session.current.actualGap} thẻ khác, thay vì ${session.current.requiredGap}.` : ''};
  session.phase = phaseOf(session);
  if (session.phase === 'complete') return {session, question: null, status: 'complete', notice: ''};
  const candidates = session.words.filter(w => w.status === (session.phase === 'final' ? 'ready' : 'active') && w.wordKey !== session.lastWordKey)
    .sort((a, b) => a.notBefore - b.notBefore || (a.lastTurn ?? -1) - (b.lastTurn ?? -1));
  const ready = candidates.find(w => w.notBefore <= session.turn);
  if (ready) return present(session, ready, session.phase === 'final' ? 'final' : ready.step);
  // Old review words fill a gap, but cannot repeat the word just answered.
  const filler = session.review.filter(w => w.wordKey !== session.lastWordKey).sort((a, b) => (a.lastTurn ?? -1) - (b.lastTurn ?? -1) || a.due - b.due)[0];
  if (filler) return present(session, filler, 'review');
  // A graduated word can fill the tail of this batch; these are practice, not another graduation.
  const practice = session.words.filter(w => w.status === 'graduated' && w.wordKey !== session.lastWordKey).sort((a, b) => (a.lastTurn ?? -1) - (b.lastTurn ?? -1))[0];
  if (practice) return present(session, practice, 'practice');
  if (candidates.length) return present(session, candidates[0], session.phase === 'final' ? 'final' : candidates[0].step);
  return {session, question: null, status: 'needs-other-words',
    notice: 'Không còn từ khác để xen kẽ. Giữ lại tiến trình và chuyển nhóm hoặc bổ sung thẻ ôn; không hỏi lại ngay cùng một từ.'};
}

export function answerLearningQuestion(input, {token, rating, now, skill = null} = {}) {
  validateLearningSession(input);
  // Retrying a saved answer (double tap, retry after reopening) is idempotent.
  if (input.events.some(e => e.token === token)) return {session: structuredClone(input), duplicate: true, feedback: null};
  const question = input.current;
  if (!question || token !== question.token || !timeOk(now) || now < input.createdAt ||
      !['continue', 'good', 'hard', 'again'].includes(rating) ||
      (question.kind === 'L0' ? rating !== 'continue' : rating === 'continue') ||
      (skill !== null && !['meaning', 'listening', 'spelling'].includes(skill))) fail();
  const session = structuredClone(input), row = [...session.words, ...session.review].find(w => w.cardId === question.cardId);
  session.turn++; session.lastWordKey = row.wordKey; row.lastTurn = session.turn; session.current = null;
  const event = {token, cardId: row.cardId, wordKey: row.wordKey, kind: question.kind, rating, time: now,
    requiredGap: question.requiredGap, actualGap: question.actualGap, shortened: question.shortened, skill};
  session.events.push(event);
  const feedback = {reveal: rating === 'again', deferred: false, graduated: false};
  if (!['review', 'practice'].includes(question.kind)) {
    // Partial spelling/word-choice mistakes are tracked without treating them as a complete failure.
    if(rating==='hard'&&skill)row.skillErrors[skill]++;
    if (rating === 'again') {
      row.sessionErrors++;
      const area = skill ?? (question.kind === 'L1' ? 'meaning' : question.kind === 'L2' ? 'listening' : 'spelling');
      row.skillErrors[area]++;
      if (row.sessionErrors >= 3) {
        row.status = 'deferred'; row.deferredUntil = nextLearningDay(now); feedback.deferred = true;
      } else {
        row.status = 'active'; row.step = ['L3', 'final'].includes(question.kind) ? 'L2' : 'L1';
        if(session.listening===false&&row.step==='L2')row.step='L3';
        row.notBefore = session.turn + LEARNING_GAPS[row.step];
      }
    } else if (question.kind === 'final') {
      row.status = 'graduated'; row.graduationRating = rating==='hard'||row.sessionErrors >= 2 ? 'hard' : 'good'; feedback.graduated = true;
    } else if (question.kind === 'L3') {
      row.status = 'ready'; row.notBefore = session.turn + LEARNING_GAPS.final;
    } else {
      row.step = STEPS[STEPS.indexOf(question.kind) + 1];
      if(session.listening===false&&row.step==='L2')row.step='L3';
      row.notBefore = session.turn + LEARNING_GAPS[row.step];
    }
  }
  session.phase = phaseOf(session);
  return {session: validateLearningSession(session), duplicate: false, feedback};
}

export function learningSessionSummary(input) {
  validateLearningSession(input);
  return {
    completed: input.phase === 'complete', turns: input.turn,
    graduates: input.words.filter(w => w.status === 'graduated').map(w => ({cardId: w.cardId, rating: w.graduationRating, sessionErrors: w.sessionErrors})),
    difficult: input.words.filter(w => w.status === 'deferred').map(w => ({cardId: w.cardId, deferredUntil: w.deferredUntil, sessionErrors: w.sessionErrors})),
    unfinished: input.words.filter(w => ['active', 'ready'].includes(w.status)).map(w => w.cardId)
  };
}
