import test from 'node:test';
import assert from 'node:assert/strict';
import {englishReviewRows,practiceFormat,practiceLog,reviewCandidates,vnStudyDay} from './dist/english-review-model.js';
import {createEnglishReview} from './dist/english-review-ui.js';
import {gradeVocabulary} from './dist/vocabulary-grading.js';
import {migrateVocabulary} from './dist/vocabulary-model.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {validate} from './dist/core.js';
import {cardSignature,sameCardSignature} from './dist/learning-session-store.js';

const DAY=86400000, now=Date.parse('2026-12-12T15:00:00Z');
function seed() {
  const decks=[{id:'en',name:'Anh',subject:'Tiếng Anh',description:'',englishSide:'front'},
    {id:'back',name:'Từ vựng',subject:'Tiếng Anh',description:'',englishSide:'back'},
    {id:'math',name:'Toán',subject:'Toán',description:'',englishSide:'off'}];
  const card=(id,front,deckId='en',back=`nghĩa ${id}`)=>({id,deckId,front,back,seen:false,due:0,ease:2.5,reps:0,interval:0,lapses:0,note:'',tags:''});
  return migrateVocabulary({version:1,decks,settings:{goal:20,newLimit:10},logs:[],cards:[card('a','apple'),card('b','bread'),card('c','ghế','back','chair'),card('d','derivative','math')]});
}
function legacy(card,score,at,due){Object.assign(card,{seen:true,due,proficiency:{score,attempts:2,correct:2,streak:2,lastAnswerAt:at,lastExposureAt:0,history:[]}});}
const add=(s,id,cardId,time,extra)=>s.logs.push({eventId:id,cardId,time,isNew:false,...extra});
const row=(s,id)=>englishReviewRows(s,now).find(x=>x.card.id===id);
const drill=(s,id,answer,format,time,cardId='a')=>{
  const target=englishReviewRows(s,time).find(x=>x.card.id===cardId);
  const assessment=gradeVocabulary(answer,{expected:target.word.word,mode:format==='listen'?'listening':'meaning'});
  s.logs.push(practiceLog({id,row:target,assessment,format,now:time}));
};

test('mixed review includes 30% and learned L1, across decks, and keeps overdue known words after decay',()=>{
  const s=seed();legacy(s.cards[0],30,now-20*DAY,now-19*DAY);legacy(s.cards[1],29,now-2*DAY,now-DAY);legacy(s.cards[3],90,now-3*DAY,now-DAY);
  add(s,'l1','c',now-DAY,{phase:'learning',learningKind:'L1',grade:2,correct:true});
  const before=structuredClone(s), candidates=reviewCandidates(englishReviewRows(s,now),'mixed');
  assert.deepEqual(candidates.map(x=>x.card.id),['a','c']);
  assert.ok(candidates[0].mastery<30); assert.equal(candidates[1].mastery,30);
  assert.equal(candidates[1].word.word,'chair');assert.deepEqual(s,before);
  assert.deepEqual(reviewCandidates(englishReviewRows(s,now),'listen','back').map(x=>x.card.id),['c']);
  assert.equal(practiceFormat('mixed',candidates[0],0),'listen');assert.equal(practiceFormat('mixed',candidates[0],1),'write');
});
test('due words come first and oldest review wins within due words; separate drills derive a new due date without rewriting old progress',()=>{
  const s=seed();legacy(s.cards[0],55,now-9*DAY,now-DAY);legacy(s.cards[1],55,now-5*DAY,now-3*DAY);legacy(s.cards[2],55,now-2*DAY,now+DAY);
  assert.deepEqual(reviewCandidates(englishReviewRows(s,now),'mixed').map(x=>x.card.id),['a','b','c']);
  const before=structuredClone(s.cards);drill(s,'r1','apple','listen',now-2000);
  assert.equal(row(s,'a').mastery,75);assert.equal(row(s,'a').due,now-2000+7*DAY);
  assert.deepEqual(s.cards,before);assert.ok(validate(s));
});
test('partial answers stay in mistakes across Vietnam midnight, mere exposure does not clear them, and a correct retry does',()=>{
  const s=seed();const beforeMidnight=Date.parse('2026-12-11T16:59:00Z');
  drill(s,'typo','aple','listen',beforeMidnight);
  add(s,'l0','a',beforeMidnight+1000,{learningKind:'L0',correct:true,exposure:true,grade:2});
  drill(s,'meaning','apple','write',now-5000);
  assert.equal(vnStudyDay(beforeMidnight),'2026-12-11');assert.equal(vnStudyDay(now),'2026-12-12');
  assert.equal(practiceFormat('retry',row(s,'a'),0),'listen');assert.equal(row(s,'a').pending.eventId,'typo');
  drill(s,'right','apple','listen',now-2000);
  assert.equal(row(s,'a').pending,null);assert.equal(s.logs[0].grade,1);
  drill(s,'wrong','orange','write',now-1000);assert.equal(row(s,'a').pending.eventId,'wrong');
});
test('merging notes, corrected mistakes and independent answers preserves old logs and does not invalidate a saved question',()=>{
  const base=seed();drill(base,'wrong','orange','write',now-40000);
  const local=structuredClone(base),remote=structuredClone(base);
  const signature=cardSignature(base.cards[0],base.decks[0]);
  local.cards[0].vocabulary.reviewNote='nhớ hai chữ p';
  remote.cards[0].vocabulary.audioUrl='https://example.com/apple.mp3';drill(remote,'correct','apple','write',now-1000);
  assert.ok(sameCardSignature(signature,local.cards[0],local.decks[0]));
  const result=mergeGitHubAuthority(base,local,remote);validate(result);
  assert.equal(result.cards[0].vocabulary.reviewNote,'nhớ hai chữ p');
  assert.equal(result.cards[0].vocabulary.audioUrl,'https://example.com/apple.mp3');
  assert.equal(result.logs.length,2);assert.equal(row(result,'a').pending,null);
});
test('listening screen opens from the hub and reveals only the input once audio starts',async()=>{
  const s=seed(),drillCalls=[],handlers={};
  const original=Object.fromEntries(['document','window','location','Audio'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
  const install=(key,value)=>Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
  try {
    install('document',{addEventListener:(name,callback)=>{handlers[name]=callback;},querySelector:()=>null,querySelectorAll:()=>[]});
    install('window',{addEventListener(){},scrollTo(){}});install('location',{hash:'#english/listen/en'});
    install('Audio',class {constructor(url){drillCalls.push(url);}play(){queueMicrotask(()=>this.onplaying());return Promise.resolve();}pause(){}removeAttribute(){}load(){}});
    s.cards[0].vocabulary.audioUrl='https://example.com/apple.mp3';s.cards[0].learning={...s.cards[0].learning,state:'review',step:null};
    let html='';const ui=createEnglishReview({getState:()=>s,esc:String,top:x=>x,toast:()=>{},isBusy:()=>false,render:()=>{html=ui.view('listen','en');}});
    assert.match(ui.links(),/#english\/listen/);
    html=ui.view('listen','en');assert.match(html,/Phát file nghe/);assert.doesNotMatch(html,/apple|nghĩa a|vocab-review-form/);assert.deepEqual(drillCalls,[]);
    handlers.click({target:{closest:()=>({dataset:{eng:'play'}})}});await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(drillCalls,['https://example.com/apple.mp3']);assert.match(html,/vocab-review-form/);assert.doesNotMatch(html,/apple|nghĩa a/);
  } finally {for(const [key,descriptor] of Object.entries(original)){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}}
});
