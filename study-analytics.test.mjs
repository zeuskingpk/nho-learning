import test from 'node:test';
import assert from 'node:assert/strict';
import {skillRadar,studyAnalytics} from './dist/study-analytics.js';
import {comprehensionLessons} from './dist/comprehension-catalog.js';
import {productionLessons} from './dist/production-content.js';

const day=86400000,now=Date.parse('2026-12-11T17:05:00Z');
const deck={id:'en',subject:'Tiếng Anh',name:'Từ vựng'};
const cards=['a','b','c','d','e','f'].map(id=>({id,deckId:deck.id}));
const base=()=>({decks:[deck],cards,logs:[]});
const log=(cardId,ago,extra={})=>({cardId,time:now-ago*day,grade:2,correct:true,isNew:false,format:'write',...extra});

test('retention uses the full preceding history, precise gaps, and completed recall only',()=>{
  const state={...base(),logs:[
    log('a',0),log('a',40),
    log('b',0,{correct:false,grade:0,format:'flash'}),log('b',14),
    log('c',0),log('c',40),log('c',1,{exposure:true}),
    log('d',0,{englishPlanSkipped:true,exposure:true}),log('d',60),log('d',1),
    log('e',0),log('e',7),
    log('f',0),log('f',6.999),
    log('orphan',0),log('orphan',40),log('a',-1),
  ]};
  const before=structuredClone(state);
  const a=studyAnalytics(state,7,now);
  assert.deepEqual(a.retention.buckets.map(bucket=>[bucket.correct,bucket.total,bucket.percent]),
    [[1,1,100],[0,1,0],[2,2,100]]);
  assert.equal(a.retention.percent,75);
  assert.equal(a.retention.automatic,3);
  assert.equal(a.summary.knownCards,6);
  assert.deepEqual(state,before);
});

test('skills use the latest evidence per item and writing/narration use self-review',()=>{
  const [listening,reading]=['listen','read'].map(kind=>comprehensionLessons.find(row=>row.kind===kind));
  const [writing,speaking]=['write','speak'].map(kind=>productionLessons.find(row=>row.kind===kind));
  const state={...base(),logs:[
    log('a',2,{learningKind:'L1'}),log('a',1,{learningKind:'L1',correct:false,grade:0}),
    log('b',0,{learningKind:'L2'}),log('b',0,{learningKind:'L3'}),
    log('b',0,{learningKind:'L0',exposure:true}),
  ],grammarAttempts:[{time:now-day,itemId:'item',correct:false},{time:now,itemId:'item',correct:true}],
    comprehensionAttempts:[{time:now,lessonId:listening.id,score:1,total:2},{time:now,lessonId:reading.id,score:2,total:3}],
    productionAttempts:[{time:now-day,lessonId:writing.id,kind:'write',checked:[0]},{time:now,lessonId:writing.id,kind:'write',checked:[]},
      {time:now,lessonId:speaking.id,kind:'speak',checked:[]}],
    exerciseAttempts:[{status:'submitted',finishedAt:now},{status:'active',finishedAt:now}]};
  const a=studyAnalytics(state,30,now);
  const skills=Object.fromEntries(a.skills.map(skill=>[skill.key,skill]));
  assert.equal(skills.meaning.percent,0);
  assert.equal(skills.meaning.total,1);
  assert.equal(skills.listen.percent,100);
  assert.equal(skills.write.percent,100);
  assert.equal(skills.grammar.percent,100);
  assert.equal(skills.listening.percent,50);
  assert.equal(skills.reading.percent,67);
  assert.equal(skills.writing.total,writing.checklist.length);
  assert.equal(skills.speaking.percent,null);
  assert.equal(a.summary.reviews,4);
  assert.equal(a.summary.lessons,7);
  assert.equal(a.summary.exercises,1);
  assert.equal(a.summary.days,3);
  assert.equal(a.calendar.at(-1).day,'2026-12-12');
});

test('legacy or empty study snapshots show an honest no-data state and valid periods',()=>{
  const empty={decks:[],cards:[],logs:[]};
  const a=studyAnalytics(empty,123,now);
  assert.equal(a.days,30);
  assert.equal(a.calendar.length,30);
  assert.equal(a.summary.days,0);
  assert.ok(a.skills.every(skill=>skill.percent===null));
  assert.equal(a.retention.percent,null);
  assert.equal(studyAnalytics(empty,90,now).calendar.length,90);
});

test('radar has six axes and preserves missing evidence as null',()=>{
  const skills=skillRadar({skills:[{key:'meaning',correct:3,total:5},{key:'write',correct:1,total:3},
    {key:'reading',correct:0,total:2}]});
  assert.equal(skills.length,6);
  assert.equal(skills.find(skill=>skill.key==='words').percent,50);
  assert.equal(skills.find(skill=>skill.key==='reading').percent,0);
  assert.equal(skills.find(skill=>skill.key==='speech')?.percent,undefined);
  assert.equal(skills.find(skill=>skill.key==='speaking').percent,null);
});
