import test from 'node:test';
import assert from 'node:assert/strict';
import {comprehensionLessons} from './dist/comprehension-catalog.js';
import {buildComprehensionAttempt,gradeComprehension,comprehensionHistory} from './dist/comprehension-model.js';
import {createComprehension} from './dist/comprehension-ui.js';
import {validate} from './dist/core.js';
import {mergeGitHubSnapshots} from './dist/github-core.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';

const now=Date.parse('2026-12-13T12:00:00Z'), listen=comprehensionLessons[0], read=comprehensionLessons.find(lesson=>lesson.kind==='read');
const answers=lesson=>lesson.questions.map(q=>q.type==='choice'?q.answer:q.answers[0]);
const seed=()=>({version:1,settings:{newLimit:10,goal:20},decks:[{id:'d',name:'Tiếng Anh',subject:'Tiếng Anh',description:''}],
  cards:[{id:'c',deckId:'d',front:'hello',back:'xin chào',note:'',tags:'',seen:true,due:6000,ease:2.5,reps:3,interval:6,lapses:0}],
  logs:[{cardId:'c',time:now-1000,grade:2,isNew:false}]});

test('each authored exercise has a usable key and explanation; listening and reading span levels',()=>{
  assert.equal(new Set(comprehensionLessons.map(x=>x.id)).size,12);
  assert.ok(comprehensionLessons.some(x=>x.transcript?.some(line=>line.speaker)));
  assert.ok(comprehensionLessons.some(x=>x.kind==='read'&&x.level==='C1'));
  for(const lesson of comprehensionLessons){
    const result=gradeComprehension(lesson,answers(lesson));
    assert.equal(result.score,lesson.questions.length);
    assert.ok(lesson.questions.every(q=>q.why.trim().length>0));
  }
  assert.throws(()=>gradeComprehension({...read,questions:[{type:'choice',options:['A'],answer:8}]},[0]));
});
test('listening requires playback and complete answers; text is normalized, not guessed',()=>{
  assert.throws(()=>buildComprehensionAttempt(listen,{id:'a',now,answers:answers(listen)}),/phát bài nghe/);
  assert.throws(()=>buildComprehensionAttempt(listen,{id:'a',now,listens:1,answers:['9:15',null]}),/chọn đáp án/);
  const result=buildComprehensionAttempt(listen,{id:'a',now,listens:1,answers:[' 9:15 ',0]});
  assert.deepEqual(result.checks,[true,false]);assert.equal(result.score,1);
});
test('reading notes, marked paragraphs and ungraded summary survive backup and independent device edits',()=>{
  const base=seed();validate(base);const a=structuredClone(base),b=structuredClone(base);
  a.comprehensionAttempts=[buildComprehensionAttempt(read,{id:'a',now,answers:answers(read),marks:[0,0],notes:'Great place',summary:'My own words'})];
  b.comprehensionAttempts=[buildComprehensionAttempt(listen,{id:'b',now,listens:2,answers:answers(listen)})];
  const merged=mergeGitHubSnapshots(base,a,b)||mergeGitHubAuthority(base,a,b);
  const restored=validate(JSON.parse(JSON.stringify(merged)));
  assert.deepEqual(restored.cards,base.cards);assert.deepEqual(restored.logs,base.logs);
  const [entry]=comprehensionHistory(restored,'read');
  assert.equal(entry.notes,'Great place');assert.equal(entry.summary,'My own words');assert.deepEqual(entry.marks,[0]);
  assert.equal(comprehensionHistory(restored,'listen')[0].listens,2);
  assert.throws(()=>validate({...restored,comprehensionAttempts:[{...entry,score:16}]}));
});
test('listening markup excludes transcript and key until a stored attempt is opened',async()=>{
  const s=seed(),original=Object.fromEntries(['document','window','location','localStorage'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
  const handlers={},storage=new Map(),say=[];
  const install=(key,value)=>Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
  try{
    install('document',{addEventListener:(name,callback)=>{handlers[name]=callback;},querySelector:()=>null});
    install('window',{addEventListener(){}});
    install('location',{hash:'#comprehension/lesson/'+listen.id});
    install('localStorage',{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)});
    const ui=createComprehension({getState:()=>s,esc:String,top:title=>title,isBusy:()=>false,audioFactory:()=>({play:async data=>{say.push(data.word);return true;},stop(){}})});
    const before=ui.view('lesson',listen.id);
    assert.ok(!before.includes(listen.transcript[0]));assert.ok(!before.includes(listen.questions[0].why));
    assert.match(before,/comprehension-submit" class="primary" disabled/);
    await handlers.click({target:{closest:()=>({dataset:{comprehension:'play'}})}});
    assert.equal(say[0],listen.transcript[0]);assert.ok(ui.view('lesson',listen.id).includes('1 lượt phát'));
    assert.ok(!ui.view('result','none').includes(listen.transcript[0]));
    s.comprehensionAttempts=[buildComprehensionAttempt(listen,{id:'done',now,listens:1,answers:answers(listen)})];
    assert.ok(ui.view('result','done').includes(listen.transcript[0]));
  }finally{for(const [key,descriptor] of Object.entries(original)){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}}
});
