import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLearningSession,learningListening,nextLearningQuestion,answerLearningQuestion} from './dist/learning-queue.js';
import {itemResult} from './dist/unit-work-model.js';
import {roadmapProgress,validateRoadmapAttempts} from './dist/roadmap-model.js';

const inputs={settings:{newLimit:10,goal:20},logs:[],decks:[{id:'d',name:'English',subject:'Tiếng Anh'}],
  cards:['apple','banana','orange','mango','grape'].map((front,i)=>({id:'c'+i,deckId:'d',front,back:'nghĩa '+i,seen:false,due:0,note:''}))};
const now=60000;
const stages=(enabled)=>{
  let session=learningListening(createLearningSession(inputs,{id:'mode',now,deckId:'d'}),enabled);
  const kinds=[];
  while(session.phase!=='complete'){
    const {session:updated,question}=nextLearningQuestion(session);
    assert.ok(question);
    kinds.push(question.kind);
    session=answerLearningQuestion(updated,{token:question.token,now:now+kinds.length,rating:question.kind==='L0'?'continue':'good'}).session;
  }
  return kinds;
};
test('quiet new-word batch skips L2 but retains meaning and final recall',()=>{
  assert.equal(stages(false).includes('L2'),false);
  assert.ok(stages(false).includes('L3'));
  assert.ok(stages(false).includes('final'));
  assert.ok(stages(true).includes('L2'));
});
test('switching with a pending listening question keeps answered events and moves the same card to L3',()=>{
  let session=createLearningSession(inputs,{id:'switch',now,deckId:'d'});
  while(session.current?.kind!=='L2'){
    const q=nextLearningQuestion(session);
    session=q.session;
    if(q.question.kind==='L2')break;
    session=answerLearningQuestion(session,{token:q.question.token,now:now+session.turn+1,
      rating:q.question.kind==='L0'?'continue':'good'}).session;
  }
  const changed=learningListening(session,false);
  assert.deepEqual(changed.events,session.events);
  assert.equal(changed.current.token,session.current.token);
  assert.equal(changed.current.kind,'L3');
});
const course=JSON.parse(readFileSync(new URL('./dist/data/english/grammar-course.json',import.meta.url))).lessons;
test('all course lessons contain five ordered ten-item sets with working keys',()=>{
  assert.equal(Object.keys(course).length,37);
  for(const lesson of Object.values(course)){
    assert.ok(lesson.explanationVi&&lesson.formula.length>=5);
    assert.deepEqual(lesson.parts.map(part=>part.questions[0].kind),['choice','fill','correction','order','rewrite']);
    assert.deepEqual(lesson.parts.map(part=>part.questions.length),[10,10,10,10,10]);
    const items=lesson.parts.flatMap(part=>part.questions);
    assert.equal(new Set(items.map(item=>item.id)).size,50);
    for(const item of items){
      assert.ok(itemResult(item,item.answers?.[0]??String(item.answer)).correct);
      if(item.kind==='order')assert.deepEqual([...item.tokens].sort(),item.answers[0].split(' ').sort());
    }
  }
});
test('grammar stage attempts preserve old progress; XP is granted once for the complete lesson',()=>{
  const result=(grammarPart,i)=>({id:'attempt-'+i,version:1,unitId:'a1-g01',time:i,section:'grammar',correct:8,total:10,missed:[],grammarPart});
  const rows=['p1','p2','p3','p4','p5'].map(result);
  validateRoadmapAttempts({roadmapAttempts:rows});
  assert.equal(roadmapProgress(rows.slice(0,1),'a1-g01').xp,0);
  assert.equal(roadmapProgress(rows,'a1-g01').xp,10);
  assert.equal(roadmapProgress(rows,'a1-g01').points('grammar'),80);
  const old={...result(undefined,6),correct:5,total:5};
  assert.equal(roadmapProgress([...rows,old],'a1-g01').points('grammar'),100);
  assert.equal(roadmapProgress([...rows,old],'a1-g01').xp,10);
});
