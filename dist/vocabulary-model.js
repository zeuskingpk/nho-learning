import {authoredSentences,authoredTargets} from './sentence-examples.js';
import {sentenceExamples} from './sentence-practice.js';
import {normalizeAnswer} from './vocabulary-grading.js';

const targetKey=(word,meaning)=>normalizeAnswer(word)+'\u0000'+normalizeAnswer(meaning);
const bankByMeaning=new Map(Object.entries(authoredTargets).map(([id,[word,meaning]])=>[targetKey(word,meaning),id]));
import {subjectFolder} from './folders.js';

export const VOCABULARY_VERSION = 1;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value, max = 10000) => typeof value === 'string' && value.length <= max;
const count = value => Number.isSafeInteger(value) && value >= 0;
const timestamp = value => Number.isFinite(value) && value >= 0 && value <= 8640000000000000;
const strings = (value, limit) => Array.isArray(value) && value.length <= limit && value.every(s => text(s) && !!s.trim());

export function isVocabularyDeck(deck) {
  return !!deck && subjectFolder(deck) === 'Tiếng Anh' && deck.englishSide !== 'off';
}
export function validAudioUrl(value) {
  if (!text(value, 2048)) return false;
  if (value === '') return true;
  if (value !== value.trim() || /[\\\s\u0000-\u001f]/.test(value)) return false;
  try {
    if (!value.startsWith('https://') && !value.startsWith('./assets/') && !value.startsWith('assets/')) return false;
    const url = new URL(value, 'https://nho.invalid/');
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
}
export function validVocabulary(value) {
  return object(value) && text(value.ipa, 500) && text(value.pos, 500) && strings(value.examples, 2) &&
    strings(value.collocations, 100) && text(value.mnemonic) && validAudioUrl(value.audioUrl) && (value.reviewNote===undefined||text(value.reviewNote,1000));
}
export function validWordLearning(value) {
  return object(value) && ['new', 'learning', 'review', 'relearning'].includes(value.state) &&
    (value.state === 'review' ? value.step === null : ['L0', 'L1', 'L2', 'L3'].includes(value.step)) &&
    (value.state !== 'new' || value.step === 'L0') && count(value.sessionErrors) &&
    object(value.skillErrors) && ['meaning', 'listening', 'spelling'].every(k => count(value.skillErrors[k])) &&
    (value.sessionId === null || (text(value.sessionId, 100) && /^[a-zA-Z0-9_-]+$/.test(value.sessionId))) &&
    timestamp(value.deferredUntil);
}
export function validateVocabularyState(state) {
  if (state.vocabularyVersion !== undefined && state.vocabularyVersion !== VOCABULARY_VERSION)
    throw Error('Phiên bản dữ liệu từ vựng chưa được hỗ trợ. Hãy cập nhật ứng dụng; dữ liệu chưa bị thay đổi.');
  for (const card of state.cards) {
    if (card.vocabulary !== undefined && !validVocabulary(card.vocabulary)) throw Error('Thông tin từ vựng không hợp lệ.');
    if (card.learning !== undefined && !validWordLearning(card.learning)) throw Error('Tiến trình học từ vựng không hợp lệ.');
  }
  return state;
}

function fromNote(note = '') {
  const lines = note.split(/\r?\n/);
  const labeled = label => lines.find(line => line.startsWith(label))?.slice(label.length).trim() || '';
  // Only copy explicitly labelled content; never invent an IPA, example or translation.
  const ipa = labeled('IPA:'), pos = labeled('Từ loại / cấu trúc:');
  return {
    ipa: ipa.length <= 500 ? ipa : '', pos: pos.length <= 500 ? pos : '',
    examples: lines.filter(line => line.startsWith('Ví dụ:')).map(line => line.slice(6).trim()).filter(s => s && s.length <= 10000).slice(0, 2),
    collocations: [], mnemonic: '', audioUrl: ''
  };
}
function defaultLearning(reviewed) {
  return {state: reviewed ? 'review' : 'new', step: reviewed ? null : 'L0', sessionId: null,
    sessionErrors: 0, skillErrors: {meaning: 0, listening: 0, spelling: 0}, deferredUntil: 0};
}
export function migrateVocabulary(input) {
  validateVocabularyState(input);
  const state = structuredClone(input), decks = new Map(state.decks.map(d => [d.id, d]));
  const reviewed = new Set(state.logs.filter(l => !l.exposure && l.phase !== 'learning').map(l => l.cardId));
  for (const card of state.cards) {
    if (!isVocabularyDeck(decks.get(card.deckId))) continue;
    const hasReview = card.seen || card.reps > 0 || card.proficiency?.attempts > 0 || reviewed.has(card.id);
    if (card.vocabulary === undefined) card.vocabulary = fromNote(card.note);
    if (card.learning === undefined) card.learning = defaultLearning(hasReview);
    // Continued use of the existing review screen must not leave a reviewed word marked new.
    else if (card.learning.state === 'new' && hasReview) card.learning = {...card.learning, state: 'review', step: null};
  }
  state.vocabularyVersion = VOCABULARY_VERSION;
  return state;
}

// Front/back remain canonical; changing an existing card cannot leave a second word/meaning stale.
export function vocabularyWord(card, deck) {
  if (!isVocabularyDeck(deck)) return null;
  const back = deck.englishSide === 'back';
  const metadata=structuredClone(card.vocabulary ?? fromNote(card.note));
  const word=back?card.back:card.front;
  const meaning=back?card.front:card.back;
  const curated=authoredSentences[bankByMeaning.get(targetKey(word,meaning))]||[];
  const notes=String(card.note||'').split(/\r?\n/).filter(line=>line.startsWith('Ví dụ:')).map(line=>line.slice(6).trim());
  const pairs=[...sentenceExamples(notes),...curated,...sentenceExamples(metadata.examples)];
  const distinct=[...new Map([...pairs].reverse().map(example=>[example.en,example])).values()].reverse().slice(0,5);
  return {word,meaning_vi:meaning,...metadata,
    sentenceExamples:distinct.map(example=>({...example,form:example.form||word}))};
}
