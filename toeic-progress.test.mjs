import test from 'node:test';
import assert from 'node:assert/strict';
import {latestToeicAttempt,legacyToeicAttempts,validateToeicAttempts} from './dist/toeic-progress.js';
import {mergeIndependent} from './dist/sync-auto.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {reconcileCompanion,studyDay} from './dist/companion-core.js';

const now=Date.parse('2026-12-12T08:00:00Z');
const row=(id,key='homework-13/1',time=now)=>({version:1,id,key,time,answers:{3:'A',4:'C'}});
const base={version:1,decks:[],cards:[],logs:[],settings:{}};

test('two devices merge submitted TOEIC answers and earn the same study day',()=>{
  const local={...base,toeicAttempts:[row('phone')]};
  const remote={...base,toeicAttempts:[row('desktop','test-2/0',now+1)]};
  for(const merged of [mergeIndependent(base,local,remote),mergeGitHubAuthority(undefined,local,remote)]){
    assert.deepEqual(merged.toeicAttempts.map(a=>a.id).sort(),['desktop','phone']);
    assert.equal(latestToeicAttempt(merged.toeicAttempts,'homework-13/1').id,'phone');
    validateToeicAttempts(merged);
    assert.deepEqual(reconcileCompanion(merged).companion.days,[studyDay(now)]);
  }
  assert.throws(()=>validateToeicAttempts({toeicAttempts:[row('phone'),row('phone')]}));
});

test('legacy TOEIC answer-sheet submissions migrate by original question number without inventing a study date',async()=>{
  const data={tests:[],listening:[{id:'homework-13',tracks:[{keys:[[3,'A'],[4,'C']],questions:[{number:3},{number:4}]}]}]};
  const entries={'nho:toeic-650:homework-13/0':JSON.stringify({done:true,answers:{0:'A',1:'C'}})};
  const storage={getItem:key=>entries[key]??null};
  const migrated=await legacyToeicAttempts(data,storage);
  assert.equal(migrated.length,1);
  assert.deepEqual(migrated[0].answers,{3:'A',4:'C'});
  assert.deepEqual(await legacyToeicAttempts(data,storage),migrated);
  assert.deepEqual(reconcileCompanion({...base,toeicAttempts:migrated}).companion.days,[]);
});
