import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {migrateCurriculumUnit, curriculumCards, wordSelection, importCurriculumWords, grammarSchedule, clozeCards, placementResult, publishedWords, topicWords, cefrLessons} from './dist/curriculum-model.js';
import {createLearningSession} from './dist/learning-queue.js';

const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const curriculum=json('./dist/data/english/curriculum.json');
const fresh=(deckId,front,back,note='')=>({deckId,front,back,note,tags:'',seen:false,due:0,ease:2.5,reps:0,interval:0,lapses:0});
const baseline=()=>({version:1,settings:{newLimit:10,goal:20},decks:[],cards:[],logs:[]});

test('v2 single-store unit resolution preserves question word IDs; v1 remains readable',()=>{
  const old={version:1,vocabulary:[{id:'old'}]};
  assert.equal(migrateCurriculumUnit(old),old);
  const unit=migrateCurriculumUnit(json('./dist/data/english/a1/unit-02.json'),curriculum);
  assert.ok(unit.vocabulary.some(word=>word.id==='family'));
  assert.equal(curriculum.words['family-noun'].unitWordId,'family');
  assert.equal(curriculum.packs[0].words.length,20);
});

test('catalog reuses a reversed POS-matched old card across selections without changing its schedule',()=>{
  const state=baseline(),family=curriculum.words['family-noun'];
  const deck={id:'old',name:'Từ của tôi',description:'',subject:'Tiếng Anh',englishSide:'back'};
  const existing={...fresh('old',family.viMeaning,family.headword,'Từ loại / cấu trúc: danh từ'),id:'mine',seen:true,due:777};
  state.decks.push(deck);state.cards.push(existing);
  assert.deepEqual(importCurriculumWords(state,[family],fresh),['mine']);
  assert.deepEqual(state.cards,[existing]);
  assert.equal(state.cards[0].due,777);
  const words=wordSelection(curriculum,{level:'A1'});
  const ids=importCurriculumWords(state,words,fresh);
  assert.equal(ids.length,words.length);
  assert.deepEqual(importCurriculumWords(state,words,fresh),ids);
  assert.equal(curriculumCards(state).get('family').length,1);
  const session=createLearningSession(state,{id:'cross-deck',now:1000,cardIds:[ids[0],ids[1]],daily:{remaining:1,introduced:new Set()}});
  assert.equal(session.words.length,1);
  assert.equal(session.words[0].cardId,ids[0]);
});

test('CEFR membership is independent of topical grouping and shared words reuse one card',()=>{
  const core=publishedWords(curriculum),topics=topicWords(curriculum),state=baseline();
  assert.equal(new Set(core.map(word=>word.id)).size,core.length);
  assert.deepEqual([...new Set(cefrLessons(curriculum).map(lesson=>lesson.level))],['A1','A2','B1','B2','C1','C2']);
  for(const id of ['a-article','an-article','the-article']){
    assert.ok(core.some(word=>word.id===id&&word.cefr==='A1'));
    assert.ok(!topics.some(word=>word.id===id));
  }
  assert.ok(topics.some(word=>word.id==='dessert-noun'));
  assert.ok(!core.some(word=>word.id==='dessert-noun'));
  const [fromCEFR]=importCurriculumWords(state,core.filter(word=>word.id==='cash-noun'),fresh);
  const [fromTopic]=importCurriculumWords(state,topics.filter(word=>word.id==='cash-noun'),fresh);
  assert.equal(fromCEFR,fromTopic);
  assert.equal(state.cards.length,1);
});

test('grammar cloze is idempotent and spaced attempts retain failures',()=>{
  const state=baseline(),lesson=curriculum.grammar[0];
  assert.equal(clozeCards(state,lesson,fresh),5);
  assert.equal(clozeCards(state,lesson,fresh),0);
  const wrong={id:'wrong',unitId:lesson.id,section:'grammar',time:1000,correct:2,total:5};
  const early={...wrong,id:'good',time:2000,correct:5};
  const result=grammarSchedule([early,wrong],lesson.id);
  assert.equal(result.due,601000);
  assert.equal(result.best,1);
  assert.equal(result.wrong,3);
  assert.equal(placementResult(curriculum.placement,curriculum.placement.map(row=>row.real)).suggestion,'B2');
  assert.equal(placementResult(curriculum.placement,curriculum.placement.map(()=>null)).suggestion,'A1');
});
