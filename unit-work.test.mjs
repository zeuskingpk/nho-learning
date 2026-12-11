import {migrateCurriculumUnit} from './dist/curriculum-model.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {countWords,itemResult,pendingQuiz,quizBreakdown} from './dist/unit-work-model.js';
import {roadmapProgress,suggestWords,validateRoadmapAttempts} from './dist/roadmap-model.js';
import {mergeGitHubSnapshots} from './dist/github-core.js';
import {reconcileCompanion} from './dist/companion-core.js';

const readUnit=path=>migrateCurriculumUnit(JSON.parse(readFileSync(new URL(path,import.meta.url))),JSON.parse(readFileSync(new URL('./dist/data/english/curriculum.json',import.meta.url))));
const unitFiles=[1,2,3].map(i=>readUnit(`./dist/data/english/a1/unit-0${i}.json`));
const unitId=unitFiles[0].id;
const attempt=(id,section,extra={})=>({id,section,unitId,version:1,time:Date.parse('2026-12-12T10:00:00Z'),correct:0,total:1,missed:[],...extra});
const base={version:1,settings:{newLimit:10,goal:20},cards:[],decks:[],logs:[]};

test('three units have all formats, valid evidence, a model and six quiz skills',()=>{
  for(const unit of unitFiles){
    const reading=unit.reading[0];
    assert.deepEqual(reading.questions.map(item=>item.kind),['choice','tfng','fill','heading','short']);
    const sentenceIds=reading.paragraphs.flat().map(row=>row.id);
    assert.ok(reading.questions.every(row=>row.evidence.every(id=>sentenceIds.includes(id))));
    assert.deepEqual(unit.grammar.questions.map(item=>item.kind),['choice','fill','correction','order']);
    assert.deepEqual(unit.writing[0].questions.map(item=>item.kind),['order','translation','correction','rewrite']);
    assert.ok(countWords(unit.writing[1].modelEn)>=unit.writing[1].minWords);
    const graded=unit.quiz.map(item=>itemResult(item,item.answers?.[0]??(item.kind==='spoken'?'done':String(item.answer))));
    assert.ok(graded.every(row=>row.correct));
    assert.equal(Object.keys(quizBreakdown(graded)).length,6);
    assert.ok(unit.quiz.every(item=>!item.wordId||unit.vocabulary.some(word=>word.id===item.wordId)));
  }
});

test('translations accept authored alternatives and punctuation, while quiz retries do not earn XP',()=>{
  const item={kind:'translation',answers:["I'm in Class A","I am in Class A"]};
  assert.equal(itemResult(item,'I’M in class A!').correct,true);
  assert.equal(itemResult(item,'I am in Class B.').correct,false);
  const wrong=attempt('a','quiz',{review:[{id:'check-vocab',ok:false}],missed:['teacher']});
  const fixed=attempt('b','quiz',{time:wrong.time+1,review:[{id:'check-vocab',ok:true}],correct:1,retry:true});
  assert.deepEqual([...pendingQuiz([wrong],unitId)],['check-vocab']);
  assert.deepEqual(suggestWords(unitFiles[0],[wrong]).map(word=>word.id),['teacher']);
  assert.equal(pendingQuiz([fixed,wrong],unitId).size,0);
  assert.equal(roadmapProgress([fixed,wrong],unitId).xp,0);
  assert.throws(()=>validateRoadmapAttempts({roadmapAttempts:[{...fixed,review:[]}]}));
});

test('stored reading speed and writing archive survive JSON, independent-neighbor GitHub merge and streak calculation',()=>{
  const reading=attempt('read-device','reading',{reading:{seconds:30,wpm:100},correct:1});
  const writing=attempt('write-device','writing',{writingText:'I am in Class A.',writingRubric:['structure'],correct:1});
  const left={...base,roadmapAttempts:[reading]},right={...base,roadmapAttempts:[writing]};
  const state=reconcileCompanion(mergeGitHubSnapshots(base,left,right));
  assert.deepEqual(state.companion.days,['2026-12-12']);
  assert.equal(state.roadmapAttempts.length,2);
  assert.ok(state.roadmapAttempts.some(row=>row.writingText===writing.writingText));
  validateRoadmapAttempts(JSON.parse(JSON.stringify(state)));
});
