import {migrateCurriculumUnit} from './dist/curriculum-model.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {alignSpeech,missedSpeechWords} from './dist/speech-practice-model.js';
import {voiceFor} from './dist/speech-practice-audio.js';
import {roadmapProgress,suggestWords,validateRoadmapAttempts} from './dist/roadmap-model.js';

const readUnit=path=>migrateCurriculumUnit(JSON.parse(readFileSync(new URL(path,import.meta.url))),JSON.parse(readFileSync(new URL('./dist/data/english/curriculum.json',import.meta.url))));
const units=[1,2,3].map(n=>readUnit(`./dist/data/english/a1/unit-0${n}.json`));
test('dictation ignores case and punctuation and labels a missing, wrong, or extra word',()=>{
  assert.equal(alignSpeech("I’m from Huế!",'Im FROM Huế.').percent,100);
  assert.deepEqual(alignSpeech('my name is lan','my lan').tokens.map(token=>token.status),['right','missing','missing','right']);
  const wrong=alignSpeech('she is my teacher','she is my sister');
  assert.equal(wrong.percent,75);
  assert.equal(wrong.tokens.at(-1).status,'wrong');
  assert.ok(missedSpeechWords(units[0],wrong).includes('teacher'));
  assert.equal(alignSpeech('a teacher','a new teacher').tokens[1].status,'extra');
});
test('dialogue uses a distinct voice where available and falls back to the only voice',()=>{
  const us={lang:'en-US'},uk={lang:'en-GB'};
  assert.equal(voiceFor([us,uk],'en-GB'),uk);
  assert.equal(voiceFor([us,uk],'en-GB',true),us);
  assert.equal(voiceFor([us],'en-US',true),us);
});
test('all three units expose the requested types with resolvable vocabulary references',()=>{
  for(const unit of units){
    for(const kind of ['choice','dictation','gap','dialogue'])assert.ok(unit.listening.some(task=>task.kind===kind));
    for(const kind of ['shadow','minimal','stress','prompt'])assert.ok(unit.speaking.some(task=>task.kind===kind));
    for(const task of unit.listening){
      const references=[...(task.wordIds||[]),...(task.questions||[]).map(q=>q.wordId).filter(Boolean)];
      for(const word of references)assert.ok(unit.vocabulary.some(row=>row.id===word),word);
    }
  }
});
test('new task history and legacy skill completion coexist with distinct awards and immediate word suggestions',()=>{
  const row={version:1,id:'old',unitId:units[0].id,section:'listening',correct:3,total:3,time:1,missed:[]};
  const passed={...row,id:'first',taskId:'audio-1',taskCount:5};
  const missed={...passed,id:'second',correct:1,missed:['teacher']};
  validateRoadmapAttempts({roadmapAttempts:[row,passed,missed]});
  assert.equal(roadmapProgress([passed,missed],units[0].id).points('listening'),20);
  assert.equal(roadmapProgress([passed,missed]).skill('listening'),0);
  assert.equal(roadmapProgress([row,passed,missed]).skill('listening'),1);
  assert.equal(roadmapProgress([row,passed,{...passed,id:'retry'}]).xp,20);
  assert.deepEqual(suggestWords(units[0],[missed]).map(word=>word.id),['teacher']);
});
