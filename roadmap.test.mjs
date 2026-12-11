import {migrateCurriculumUnit} from './dist/curriculum-model.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roadmapProgress,suggestWords,importRoadmapWords,sections,questionsFor} from './dist/roadmap-model.js';
import {validate} from './dist/core.js';
import {mergeGitHubSnapshots} from './dist/github-core.js';
import {reconcileCompanion} from './dist/companion-core.js';

const readUnit=path=>migrateCurriculumUnit(JSON.parse(readFileSync(new URL(path,import.meta.url))),JSON.parse(readFileSync(new URL('./dist/data/english/curriculum.json',import.meta.url))));
const unit=readUnit('./dist/data/english/a1/unit-01.json');
const baseline=()=>({version:1,settings:{newLimit:10,goal:20},decks:[],cards:[],logs:[]});
const fresh=(deckId,front,back,note)=>({deckId,front,back,note,tags:'',seen:false,due:0,ease:2.5,reps:0,interval:0,lapses:0});
const attempt=(id,section,correct=3)=>({version:1,id,unitId:unit.id,section,time:Date.parse('2026-12-12T01:00:00Z'),
  total:3,correct,missed:correct===3?[]:['classmate']});

test('sample covers all seven sections and each objective answer has a Vietnamese explanation',()=>{
  assert.equal(unit.vocabulary.length,15);
  assert.deepEqual(Object.keys(sections).map(section=>questionsFor(unit,section).length),[3,4,5,0,5,0,10]);
  for(const section of Object.keys(sections))for(const question of questionsFor(unit,section)){
    assert.ok(question.options?.[question.answer]||question.answers?.length||question.modelEn);
    assert.ok(question.explanationVi);
    if(question.wordId)assert.ok(unit.vocabulary.some(word=>word.id===question.wordId));
  }
});

test('import preserves existing progress, recognizes reversed English cards and never duplicates same pair',()=>{
  const state=baseline(),word=unit.vocabulary[0];
  state.decks.push({id:'old',name:'Tiếng Anh',description:'',subject:'Tiếng Anh',englishSide:'back'});
  state.cards.push({...fresh('old',word.meaningVi,word.word,'My own note'),id:'old-card',seen:true,due:1234,tags:'own'});
  assert.deepEqual(importRoadmapWords(state,unit,unit.vocabulary,fresh),{added:14,matched:1});
  assert.deepEqual(importRoadmapWords(state,unit,unit.vocabulary,fresh),{added:0,matched:15});
  assert.equal(state.cards[0].due,1234);
  assert.equal(state.cards[0].note,'My own note');
  assert.match(state.cards[0].tags,/own, A1/);
  validate(state);
});

test('optional versioned history merges across devices, yields one award per section, and counts study days',()=>{
  const base=baseline();
  validate(base);
  const left={...base,roadmapAttempts:[attempt('left','listening',0)]};
  const right={...base,roadmapAttempts:[attempt('right','quiz',0),attempt('good','listening'),attempt('again','listening')]};
  const state=reconcileCompanion(mergeGitHubSnapshots(base,left,right));
  assert.equal(state.roadmapAttempts.length,4);
  assert.deepEqual(state.companion.days,['2026-12-12']);
  assert.equal(roadmapProgress(state.roadmapAttempts).xp,10);
  assert.equal(roadmapProgress(state.roadmapAttempts).unit(unit.id),14);
  assert.deepEqual(suggestWords(unit,state.roadmapAttempts).map(row=>row.id),['classmate']);
  validate(JSON.parse(JSON.stringify(state)));
  assert.throws(()=>validate({...state,roadmapAttempts:[{...attempt('bad','quiz'),version:2}]}));
});
