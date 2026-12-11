import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {productionLessons} from './dist/production-content.js';
import {createProductionAttempt,validateProductionAttempts,wordCount} from './dist/production-model.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {mergeIndependent} from './dist/sync-auto.js';
import {createVoiceRecorder,getTake,latestTake,saveTake} from './dist/voice-recorder.js';

const [writing]=productionLessons;
const speaking=productionLessons.find(lesson=>lesson.kind==='speak');
const baseline={decks:[],cards:[],logs:[],settings:{}};
test('production prompts all contain a sample, focus and self-review criteria',()=>{
  assert.equal(new Set(productionLessons.map(x=>x.id)).size,11);
  for(const lesson of productionLessons){
    for(const key of ['prompt','model','focus','title','mode'])assert.ok(lesson[key]?.trim(),lesson.id+' '+key);
    assert.ok(lesson.checklist.every(item=>item.trim()));
  }
  assert.equal(wordCount("Don't stop at a well-known place!"),6);
});
test('older snapshots load and independent first attempts merge without altering progress',()=>{
  validateProductionAttempts(baseline);
  const left=createProductionAttempt(writing,{id:'left',time:1,text:'  A useful lesson.  ',checked:[0,0]});
  const right=createProductionAttempt(speaking,{id:'right',time:2,recordingId:'take-one',seconds:15});
  assert.equal(left.text,'A useful lesson.');
  assert.deepEqual(left.checked,[0]);
  assert.throws(()=>createProductionAttempt(speaking,{id:'bad',time:1,recordingId:'take',seconds:121}));
  const base={...baseline,logs:[{cardId:'keep',time:321,grade:2,isNew:false}]};
  const local={...base,productionAttempts:[left]};
  const remote={...base,productionAttempts:[right]};
  for(const merge of [mergeIndependent,mergeGitHubAuthority]){
    const merged=merge(base,local,remote);
    validateProductionAttempts(merged);
    assert.deepEqual(merged.logs,base.logs);
    assert.deepEqual(merged.productionAttempts.sort((a,b)=>a.time-b.time),[left,right]);
  }
});
test('microphone recording returns a playable local blob and releases the stream',async()=>{
  const states=[];
  let stopped=0,time=0;
  class Recorder {
    mimeType='audio/webm';
    start(){this.state='recording';}
    stop(){this.state='inactive';queueMicrotask(()=>{
      this.ondataavailable({data:new Blob(['mock-audio'])});
      this.onstop();
    });}
  }
  const recorder=createVoiceRecorder({media:{getUserMedia:async()=>({getTracks:()=>[{stop:()=>stopped++}]})},
    Recorder,changed:state=>states.push(state),now:()=>time});
  const pending=recorder.start();
  await Promise.resolve();
  time=3500;
  recorder.stop();
  const {take}=await pending;
  assert.equal(stopped,1);
  assert.equal(take.seconds,4);
  assert.deepEqual(states,['requesting','recording','stopping','idle']);
  await saveTake({...take,id:'1-test',lessonId:speaking.id});
  await saveTake({...take,id:'2-test',lessonId:speaking.id});
  assert.equal((await latestTake(speaking.id)).id,'2-test');
  assert.equal(await (await getTake('1-test')).blob.text(),'mock-audio');
});
test('leaving during the permission prompt prevents late recording',async()=>{
  let allow,stopped=0;
  class Recorder{constructor(){assert.fail('cancelled stream must never record');}}
  const recorder=createVoiceRecorder({media:{getUserMedia:()=>new Promise(resolve=>{allow=resolve;})},Recorder});
  const pending=recorder.start();
  recorder.stop();
  allow({getTracks:()=>[{stop:()=>stopped++}]});
  assert.equal((await pending).take,undefined);
  assert.equal(stopped,1);
});
