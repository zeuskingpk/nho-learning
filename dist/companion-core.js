import {subjectFolder} from './folders.js';

export const MASTERY_SCORE = 85;
const DAY = 86400000;
// One calendar, including on a phone whose timezone differs from the computer.
export const studyDay = (time = Date.now()) => new Date(time + 7 * 3600000).toISOString().slice(0, 10);
export const wordKey = word => String(word).normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'").trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
export function englishWord(card, deck) {
  if (!deck || subjectFolder(deck) !== 'Tiếng Anh') return null;
  const word = (deck.englishSide === 'back' ? card.back : card.front).trim();
  const key = wordKey(word);
  return key ? {key, word} : null;
}
const empty = () => ({version: 1, awards: [], days: []});
const validDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
export function validCompanion(value) {
  if (value === undefined) return true;
  if (!value || value.version !== 1 || !Array.isArray(value.awards) || !Array.isArray(value.days)) return false;
  const keys = new Set(), days = new Set();
  for (const award of value.awards) {
    if (!award || typeof award.word !== 'string' || !award.word.trim() || award.word.length > 10000 || !award.key || award.key !== wordKey(award.word) || keys.has(award.key) || !Number.isFinite(award.at) || award.at < 0) return false;
    keys.add(award.key);
  }
  for (const day of value.days) { if (!validDay(day) || days.has(day)) return false; days.add(day); }
  return true;
}
// An append-only union makes XP idempotent across devices, reimports and retries.
// A word earns one lifetime point even if it is forgotten and mastered again.
export function mergeCompanions(...values) {
  const awards = new Map(), days = new Set();
  for (const value of values.filter(Boolean)) {
    if (!validCompanion(value)) throw Error('Dữ liệu linh vật không hợp lệ.');
    for (const award of value.awards) {
      const previous = awards.get(award.key);
      if (!previous || award.at < previous.at || (award.at === previous.at && award.word < previous.word)) awards.set(award.key, {...award});
    }
    for (const day of value.days) days.add(day);
  }
  return {version: 1, awards: [...awards.values()].sort((a,b)=>a.key < b.key ? -1 : a.key > b.key ? 1 : 0), days: [...days].sort()};
}
export function reconcileCompanion(state) {
  const earned = empty(), decks = new Map(state.decks.map(d=>[d.id,d]));
  for (const card of state.cards) {
    const word = englishWord(card, decks.get(card.deckId));
    if (word && card.proficiency?.attempts > 0 && card.proficiency.score >= MASTERY_SCORE) {
      earned.awards.push({...word, at: card.proficiency.lastAnswerAt || 0});
    }
  }
  // Deduplicate duplicate cards before merging; do not invent dates for old cards.
  const byWord = new Map();
  for (const a of earned.awards) if (!byWord.has(a.key) || a.at < byWord.get(a.key).at) byWord.set(a.key,a);
  earned.awards = [...byWord.values()];
  const days = new Set();
  const addStudyDay=time=>{
    if(!Number.isFinite(time)||time<0||time>8640000000000000-7*3600000)return;
    const day=studyDay(time);
    if(validDay(day))days.add(day);
  };
  for (const log of state.logs) if (!log.exposure&&!log.englishPlanSkipped) addStudyDay(log.time);
  for (const attempt of state.exerciseAttempts || []) {
    if (attempt.status === 'submitted' && Object.keys(attempt.answers || {}).length) addStudyDay(attempt.finishedAt);
  }
  for (const key of ['grammarAttempts','comprehensionAttempts','productionAttempts','roadmapAttempts','grammarTurns','readingTurns']) {
    for (const attempt of state[key]||[]) addStudyDay(attempt.time);
  }
  for(const attempt of state.toeicAttempts||[])if(attempt.time>0)addStudyDay(attempt.time);
  earned.days = [...days];
  state.companion = mergeCompanions(state.companion, earned);
  return state;
}
export function companionStats(state, now = Date.now()) {
  const companion = state.companion || empty(), today = studyDay(now), days = new Set(companion.days);
  let cursor = Date.parse(today+'T00:00:00Z'), streak = 0;
  if (!days.has(today)) cursor -= DAY;
  while (days.has(new Date(cursor).toISOString().slice(0,10))) { streak++; cursor -= DAY; }
  let best = 0, run = 0, previous = -Infinity;
  for (const day of [...days].filter(d=>d<=today).sort()) { const n=Date.parse(day);run=n-previous===DAY?run+1:1;best=Math.max(best,run);previous=n; }
  const decks=new Map(state.decks.map(d=>[d.id,d])), current=new Map();
  for (const card of state.cards) {
    const word=englishWord(card,decks.get(card.deckId));
    if (word && card.proficiency?.attempts > 0 && card.proficiency.score >= MASTERY_SCORE) current.set(word.key,word.word);
  }
  const xp=companion.awards.length;
  return {xp,level:1+Math.floor(xp/20),levelXP:xp%20,nextLevel:20,current:current.size,streak,best,studiedToday:days.has(today),today,
    words:companion.awards.map(a=>({...a,current:current.has(a.key)})),
    week:Array.from({length:7},(_,i)=>{const day=new Date(Date.parse(today+'T00:00:00Z')-(6-i)*DAY).toISOString().slice(0,10);return {day,studied:days.has(day),today:day===today};})};
}
