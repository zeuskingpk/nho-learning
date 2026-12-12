import {makeSentenceExercise,matchesSentence,needsAudio,sentenceVariants,validSentenceExercise} from './sentence-practice.js';
import {createLearningSession, learningListening, nextLearningQuestion, answerLearningQuestion, validateLearningSession} from './learning-queue.js';
import {limitPendingWords} from './vocabulary-daily.js';
import {canonical} from './sync-core.js';
import {vocabularyWord} from './vocabulary-model.js';
import {gradeVocabulary,validAssessment} from './vocabulary-grading.js';

const clone = structuredClone;
const fail = () => { throw Error('Buổi học đã thay đổi trên thiết bị khác. Mở lại buổi học để tiếp tục từ bản đã lưu.'); };
export function validateLearningRecords(state) {
  for(const log of state.logs||[]) {
    if(log.vocabularyIntro!==undefined&&(typeof log.vocabularyIntro!=='string'||!log.vocabularyIntro||log.vocabularyIntro.length>20000||log.exposure!==true))fail();
    if(log.vocabularyGrade!==undefined&&!validAssessment(log.vocabularyGrade))fail();
    if(log.englishPractice!==undefined&&(!log.englishPractice||!['listen','write'].includes(log.englishPractice.format)||
        typeof log.englishPractice.eligible!=='boolean'||typeof log.englishPractice.qualified!=='boolean'||
        log.vocabularyGrade?.correct!==log.correct))fail();
  }
  if (state.vocabularySessions === undefined) return;
  if (!Array.isArray(state.vocabularySessions)) fail();
  const ids = new Set();
  for (const row of state.vocabularySessions) {
    if (!row || ids.has(row.id) || row.id !== row.queue?.id || typeof row.deckId !== 'string' ||
        !Number.isSafeInteger(row.updatedAt) || row.updatedAt < 0) fail();
    ids.add(row.id); validateLearningSession(row.queue);
    for(const event of row.queue.events)if(event.assessment!==undefined&&(!validAssessment(event.assessment)||event.assessment.rating!==event.rating))fail();
    if (row.screen !== null) {
      const s = row.screen, q = s?.question;
      if(s?.exercise&&!validSentenceExercise(s.exercise))fail();
      if(s?.slowUsed!==undefined&&typeof s.slowUsed!=='boolean')fail();
      if(s?.result?.assessment!==undefined&&(!validAssessment(s.result.assessment)||s.result.correct!==s.result.assessment.correct))fail();
      const saved=row.queue.current || row.queue.events.at(-1);
      if(!saved || !q || !['token','cardId','wordKey','kind'].every(k=>q[k]===saved[k])) fail();
      if (!q || typeof q.token !== 'string' || !Number.isInteger(s.listens) || s.listens < 0 || s.listens > 4 ||
          typeof s.signature !== 'string' || !Array.isArray(s.choices) || !s.choices.every(x => typeof x === 'string') ||
          !(row.queue.current?.token === q.token || row.queue.events.at(-1)?.token === q.token) ||
          (s.result !== null && (!s.result || typeof s.result.correct !== 'boolean' || typeof s.result.input !== 'string'))) fail();
    }
  }
}
export function cardSignature(card,deck) {
  const {reviewNote, ...vocabulary} = card.vocabulary || {};
  return JSON.stringify([card.front,card.back,card.acceptedEnglish||'',deck.englishSide, card.vocabulary ? vocabulary : null]);
}
// Object key order can differ after GitHub sync. A personal note is not part of a question.
export function sameCardSignature(saved,card,deck) {
  try {
    const parts=JSON.parse(saved);
    if(parts[2]===null)parts[2]='';
    if(parts[4])delete parts[4].reviewNote;
    return canonical(parts)===canonical(JSON.parse(cardSignature(card,deck)));
  } catch {return false;}
}
export function meaningChoices(state, card, deck, random = Math.random) {
  const answer = vocabularyWord(card, deck).meaning_vi.trim();
  const key = s => s.normalize('NFKC').trim().toLocaleLowerCase('vi');
  const seen = new Set([key(answer)]), others = [];
  for (const c of state.cards) {
    const v = vocabularyWord(c, state.decks.find(d => d.id === c.deckId));
    if (!v || key(v.word) === key(vocabularyWord(card, deck).word) || seen.has(key(v.meaning_vi))) continue;
    seen.add(key(v.meaning_vi)); others.push(v.meaning_vi.trim());
  }
  const shuffle = list => { for (let i=list.length-1;i>0;i--) { const j=Math.floor(random()*(i+1)); [list[i],list[j]]=[list[j],list[i]]; } return list; };
  return shuffle([answer, ...shuffle(others).slice(0,3)]);
}
export function openLearningRecord(state, {id, deckId, now, random = Math.random, daily = null, cardIds = null}) {
  const record = {id, deckId, updatedAt:now, queue:createLearningSession(state,{id,deckId:cardIds?null:deckId,now,daily,cardIds}), screen:null};
  return advanceLearningRecord(state, record, now, random, daily);
}
export function setLearningListening(state,input,enabled,now,daily){
  const row=clone(input);
  row.queue=learningListening(row.queue,enabled);
  if(!row.screen?.result&&row.screen?.question.kind!==row.queue.current?.kind)
    return advanceLearningRecord(state,row,now,Math.random,daily);
  row.updatedAt=now;
  return row;
}
export function advanceLearningRecord(state, input, now, random = Math.random, daily = null) {
  const row = clone(input);
  if(daily)row.queue=limitPendingWords(row.queue,daily);
  const result = nextLearningQuestion(row.queue);
  row.queue = result.session; row.updatedAt = now;
  if (!result.question) { row.screen=null; return row; }
  const q=result.question, card=state.cards.find(c=>c.id===q.cardId), deck=state.decks.find(d=>d.id===card?.deckId);
  if (!card || !vocabularyWord(card,deck)) throw Error('Thẻ đã bị xóa hoặc chuyển môn. Hãy chọn lại bộ để học tiếp.');
  const word=vocabularyWord(card,deck);
  const exercise=makeSentenceExercise(sentenceVariants(word.sentenceExamples||[],word.word),q.format,random);
  const choices=q.kind==='L1'||q.format==='meaning'?meaningChoices(state,card,deck,random):[];
  row.screen={question:q, signature:cardSignature(card,deck), choices, listens:0, slowUsed:false, result:null,
    ...(exercise?{exercise}:{})};
  return row;
}
export function answerLearningRecord(state, input, {token, answer='', choice=null, self=null, now}) {
  const row=clone(input), s=row.screen;
  if (!s || s.question.token!==token || s.result) fail();
  const q=s.question, card=state.cards.find(c=>c.id===q.cardId), deck=state.decks.find(d=>d.id===card?.deckId);
  if (!card || !vocabularyWord(card,deck) || !sameCardSignature(s.signature,card,deck)) throw Error('Nội dung thẻ đã được sửa. Mở lại nhóm học để dùng nội dung mới; lượt này chưa được chấm.');
  if(needsAudio(s)&&!s.listens) throw Error('Bấm loa nghe từ trước khi trả lời nhé.');
  const word=vocabularyWord(card,deck);
  const selecting=q.kind==='L1'||q.format==='meaning'&&s.choices.length>=2;
  if(selecting&&(!Number.isInteger(choice)||!s.choices[choice]||s.choices.length<2)) throw Error('Cần thêm ít nhất một nghĩa khác để luyện chọn nghĩa.');
  if(q.kind!=='L0'&&!selecting&&!answer.trim()) throw Error('Bạn chưa gõ câu trả lời.');
  const assessment=s.exercise||q.kind==='L0'||selecting?null:gradeVocabulary(answer,{expected:word.word,acceptedEnglish:card.acceptedEnglish||'',
    mode:q.kind==='L2'?'listening':'meaning',listens:s.listens,hintUsed:q.kind==='L2',slowUsed:s.slowUsed||false});
  const correct=s.exercise?matchesSentence(answer,s.exercise.answers,s.exercise.kind)||s.exercise.kind==='translate'&&self===true:
    assessment?assessment.correct:q.kind==='L0'||s.choices[choice]===word.meaning_vi.trim();
  const rating=assessment?.rating||(q.kind==='L0'?'continue':correct?'good':'again');
  const result=answerLearningQuestion(row.queue,{token,rating,now,skill:s.exercise?(s.exercise.kind==='dictation'?'listening':'spelling'):assessment?.skill||null});
  row.queue=result.session;row.updatedAt=now;
  if(assessment)row.queue.events.at(-1).assessment=assessment;
  row.screen.result={correct,input:selecting?s.choices[choice]:answer,...result.feedback,...(assessment?{assessment,reveal:!correct}:{})};
  return row;
}
// Called inside the existing atomic state transaction. The old review schedule is untouched.
export function persistLearningAnswer(state, row) {
  const event=row.queue.events.at(-1), old=state.vocabularySessions?.find(r=>r.id===row.id);
  if(!old || old.screen?.result || old.queue.current?.token!==event?.token) fail();
  state.vocabularySessions[state.vocabularySessions.indexOf(old)]=row;
  const word=row.queue.words.find(w=>w.cardId===event.cardId), card=state.cards.find(c=>c.id===event.cardId);
  if(word && card) {
    const skills={...card.learning.skillErrors};
    if(event.rating==='again'||(event.rating==='hard'&&event.skill)){const area=event.skill??(event.kind==='L1'?'meaning':event.kind==='L2'?'listening':'spelling');skills[area]++;}
    card.learning={...card.learning,state:word.status==='graduated'?'review':'learning',step:word.status==='graduated'?null:word.step,
    sessionId:row.id,sessionErrors:word.sessionErrors,skillErrors:skills,deferredUntil:word.deferredUntil};
  }
  if(!state.logs.some(l=>l.eventId===`vocab:${event.token}`)) state.logs.push({
    ...(row.screen.exercise?{sentencePractice:row.screen.exercise.kind}:{}),eventId:`vocab:${event.token}`,cardId:event.cardId,time:event.time,
    learningFormat:event.format,grade:event.rating==='again'?0:event.rating==='hard'?1:2,isNew:false,phase:'learning',exposure:event.kind==='L0',correct:event.assessment?.correct??event.rating!=='again',learningKind:event.kind,...(event.assessment?{vocabularyGrade:clone(event.assessment)}:{})});
}
// A queue is atomic: never splice fields from two different branches into an invalid session.
export function mergeLearningRecord(base,local,remote) {
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(same(local,remote)||same(base,remote))return clone(local);
  if(same(base,local))return clone(remote);
  const a=local.queue.events,b=remote.queue.events;
  if(a.length>b.length&&b.every((e,i)=>same(e,a[i])))return clone(local);
  return clone(remote); // Divergent local data is retained by the existing sync conflict backup.
}
