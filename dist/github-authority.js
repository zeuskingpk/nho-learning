import {mergeLearningRecord} from './learning-session-store.js';
import {same,canonical} from './sync-core.js';
import {recordAnswer} from './adaptive.js';
import {mergeCompanions,reconcileCompanion} from './companion-core.js';

const copy=value=>value===undefined?undefined:structuredClone(value);
const key=log=>log.eventId||canonical(log);
const order=(a,b)=>a.time-b.time||key(a).localeCompare(key(b));
const adaptive=e=>e.scheduler==='adaptive'&&typeof e.correct==='boolean'&&['flash','write','mcq'].includes(e.format);
const progressKeys=['seen','due','ease','reps','interval','lapses','consecutiveLapses','schedulerVersion','proficiency'];
const progress=c=>Object.fromEntries(progressKeys.filter(k=>Object.hasOwn(c,k)).map(k=>[k,c[k]]));
const replay=(card,logs)=>logs.reduce((c,e)=>recordAnswer(c,{correct:e.correct,format:e.format,optionCount:e.optionCount??4,now:e.time}),copy(card));

// Only competing changes to the same field prefer the canonical GitHub value.
// Independent edits and explicit deletions still propagate from either device.
function fields(base,local,remote){
  const out={};
  for(const k of new Set([...Object.keys(base||{}),...Object.keys(local),...Object.keys(remote)])){
    const b=base?.[k],l=local[k],r=remote[k];
    const value=same(l,r)||same(b,r)?l:same(b,l)?r:r;
    if(value!==undefined)out[k]=copy(value);
  }
  return out;
}
function rows(base,local,remote,merge){
  const bm=new Map((base||[]).map(x=>[x.id,x])),lm=new Map(local.map(x=>[x.id,x])),rm=new Map(remote.map(x=>[x.id,x]));
  const out=[];
  for(const id of new Set([...rm.keys(),...lm.keys(),...bm.keys()])){
    const b=bm.get(id),l=lm.get(id),r=rm.get(id);
    // A deletion of a known record wins over edits/reviews of that record.
    if(b&&(!l||!r))continue;
    let value;
    if(!l)value=r;else if(!r)value=l;else value=merge(b,l,r);
    if(value)out.push(copy(value));
  }
  return out;
}

export function mergeGitHubAuthority(base,local,remote){
  const out=fields(base,local,remote);
  const baseLogs=new Map((base?.logs||[]).map(e=>[key(e),e]));
  const remoteLogs=new Map(remote.logs.map(e=>[key(e),e]));
  // GitHub wins if an event ID is reused with a different value.
  const all=new Map([...local.logs,...remote.logs].map(e=>[key(e),e]));
  out.logs=[...all.values()].sort(order);
  out.decks=rows(base?.decks,local.decks,remote.decks,fields);
  out.cards=rows(base?.cards,local.cards,remote.cards,(b,l,r)=>{
    const result=fields(b,l,r);
    if(l.vocabulary&&r.vocabulary)result.vocabulary=fields(b?.vocabulary,l.vocabulary,r.vocabulary);
    const delta=out.logs.filter(e=>e.cardId===r.id&&!baseLogs.has(key(e)));
    const branch=logs=>logs.filter(e=>e.cardId===r.id&&!baseLogs.has(key(e))).sort(order);
    let combined;
    // Rebuild from the common baseline even when the content was also edited.
    if(b&&delta.length&&delta.every(adaptive)&&same(progress(replay(b,branch(local.logs))),progress(l))&&same(progress(replay(b,branch(remote.logs))),progress(r))){
      combined=replay(b,delta);
    }else{
      // A baseline may be missing on the first connection. Retain server progress,
      // applying only genuinely new, later events (older events remain in history).
      const pending=local.logs.filter(e=>e.cardId===r.id&&!remoteLogs.has(key(e))&&!baseLogs.has(key(e))&&adaptive(e)&&e.time>=(r.proficiency?.lastAnswerAt||0)).sort(order);
      combined=replay(r,pending);
      if(b&&same(progress(b),progress(r)))combined=copy(l);
    }
    for(const k of progressKeys){delete result[k];if(Object.hasOwn(combined,k))result[k]=copy(combined[k]);}
    return result;
  });
  if(!base){
    // A fresh/stale install must not resurrect deleted built-in cards or decks.
    const offeredCards=new Set(remote.publicCatalog?.cards||[]),offeredDecks=new Set(remote.publicCatalog?.decks||[]);
    const rc=new Set(remote.cards.map(c=>c.id)),rd=new Set(remote.decks.map(d=>d.id));
    out.cards=out.cards.filter(c=>rc.has(c.id)||!offeredCards.has(c.id));
    out.decks=out.decks.filter(d=>rd.has(d.id)||!offeredDecks.has(d.id));
  }
  const decks=new Set(out.decks.map(d=>d.id));out.cards=out.cards.filter(c=>decks.has(c.deckId));
  out.settings=fields(base?.settings,local.settings,remote.settings);
  for(const type of ['exercises','exerciseAttempts','englishPlans','grammarAttempts','comprehensionAttempts','productionAttempts','roadmapAttempts','toeicAttempts','grammarTurns','readingTurns'])if(local[type]||remote[type])out[type]=rows(base?.[type],local[type]||[],remote[type]||[],(b,l,r)=>{
    const result=fields(b,l,r);
    if(type==='exerciseAttempts'&&l.answers&&r.answers)result.answers=fields(b?.answers,l.answers,r.answers);
    return result;
  });
  if(local.vocabularySessions||remote.vocabularySessions)out.vocabularySessions=rows(base?.vocabularySessions,local.vocabularySessions||[],remote.vocabularySessions||[],mergeLearningRecord);
  out.companion=mergeCompanions(base?.companion,local.companion,remote.companion);
  if(out.exerciseAttempts){
    const exams=new Map((out.exercises||[]).map(e=>[e.id,new Set(e.questions.map(q=>q.id))]));
    out.exerciseAttempts=out.exerciseAttempts.filter(a=>exams.has(a.examId)).map(a=>({...a,answers:Object.fromEntries(Object.entries(a.answers).filter(([id])=>exams.get(a.examId).has(id)))}));
  }
  if(local.publicCatalog&&remote.publicCatalog){
    out.publicCatalog=fields(base?.publicCatalog,local.publicCatalog,remote.publicCatalog);
    for(const k of ['cards','decks'])out.publicCatalog[k]=[...new Set([...(local.publicCatalog[k]||[]),...(remote.publicCatalog[k]||[])])];
    out.publicCatalog.version=Math.max(local.publicCatalog.version||0,remote.publicCatalog.version||0);
    out.publicCatalog.deckAliases={...local.publicCatalog.deckAliases,...remote.publicCatalog.deckAliases};
  }
  return reconcileCompanion(out);
}
