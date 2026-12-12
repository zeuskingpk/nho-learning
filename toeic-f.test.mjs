import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {courseAsset, checkCourseAnswer} from './dist/toeic-f-ui.js';
import {withToeicVocabulary} from './dist/toeic-f-vocabulary.js';
import {importCurriculumWords} from './dist/curriculum-model.js';

test('only safe original course media can be requested; bulk audio is not precached',()=>{
  assert.equal(courseAsset('./assets/toeic-f-listening/unit-11-01.mp3','audio'),'./assets/toeic-f-listening/unit-11-01.mp3');
  for(const a of ['javascript:alert(1)','https://example.com/e.mp3','./assets/toeic-f-listening/../secret.mp3','./assets/toeic-f-listening/key%2fsecret.mp3','./assets/toeic-f-listening/.mp3'])assert.equal(courseAsset(a,'audio'),'');
  const source=readFileSync(new URL('./dist/toeic-f-ui.js',import.meta.url),'utf8');
  assert.match(source,/preload="none"/);
  assert.doesNotMatch(source,/speechSynthesis|createLearningAudio/);
  assert.doesNotMatch(readFileSync(new URL('./dist/sw.js',import.meta.url),'utf8'),/assets\/toeic-f-listening/);
});
test('the exercise helper does not score missing or unverified answers',()=>{
  assert.equal(checkCourseAnswer({options:['one','two'],answer:'B'},'1'),true);
  assert.equal(checkCourseAnswer({options:['one','two'],answer:0},'1'),false);
  assert.equal(checkCourseAnswer({options:['one','two'],answer:0},''),null);
  assert.equal(checkCourseAnswer({answerStatus:'ai',answer:'question'},'question'),null);
  assert.equal(checkCourseAnswer({answer:['try again','retry']},' Retry '),true);
  assert.equal(checkCourseAnswer({answer:null},'guess'),null);
});
test('reuse ordinary topics and existing cards without changing due, logs, or streak; adding twice is idempotent',()=>{
  const original={topics:[{id:'career',name:'Công việc'}],words:{job:{id:'job',headword:'job',pos:'noun',viMeaning:'việc làm',topics:['career'],cefr:'A1'}}};
  const extra={version:1,words:[{id:'toeic-f-workplace',headword:'workplace',viMeaning:'nơi làm việc',pos:'noun',topics:['career'],ipa:'',examples:[],collocations:[],note:''}]};
  const base=structuredClone(original);
  const merged=withToeicVocabulary(original,extra);
  assert.deepEqual(original,base);
  assert.equal(merged.topics.length,1);
  const stamp=Date.now();
  const existing={id:'keep',deckId:'own',front:'job',back:'việc làm',due:5000,seen:true,tags:'',note:'',vocabulary:{pos:'noun',ipa:'',examples:[],collocations:[],mnemonic:''}};
  const state={decks:[{id:'own',name:'Tiếng Anh',subject:'Tiếng Anh',englishSide:'front'}],cards:[existing],logs:[{cardId:'keep',time:stamp,grade:3}],settings:{streak:8}};
  const start=structuredClone(state);
  const fresh=(deckId,front,back)=>({deckId,front,back,tags:'',note:''});
  const entries=[merged.words.job,merged.words['toeic-f-workplace']];
  assert.deepEqual(importCurriculumWords(state,entries,fresh),['keep','cefr-word-toeic-f-workplace']);
  assert.deepEqual(importCurriculumWords(state,entries,fresh),['keep','cefr-word-toeic-f-workplace']);
  assert.equal(state.cards.length,2);
  assert.deepEqual(state.cards[0],start.cards[0]);
  assert.deepEqual(state.logs,start.logs);
  assert.deepEqual(state.settings,start.settings);
});
