import test from 'node:test';
import assert from 'node:assert/strict';
import {migrateVocabulary} from './dist/vocabulary-model.js';
import {openLearningRecord,advanceLearningRecord,answerLearningRecord,persistLearningAnswer,validateLearningRecords,mergeLearningRecord} from './dist/learning-session-store.js';
import {validate} from './dist/core.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {letterHint,createVocabularyUI} from './dist/vocabulary-ui.js';
import {createLearningAudio} from './dist/learning-audio.js';
const now=Date.parse('2026-12-10T08:00:00Z');
const seed=()=>migrateVocabulary({version:1,decks:[{id:'en',name:'Từ thử nghiệm',subject:'Tiếng Anh',englishSide:'front',description:''}],
 settings:{goal:20,newLimit:10},cards:['apple','bread','chair','dance','eagle','factory','garden'].map((front,i)=>({id:'c'+i,deckId:'en',front,back:'nghĩa '+i,note:'',tags:'',seen:i>4,due:987654321,ease:2.5,reps:i>4?1:0,interval:0,lapses:0,acceptedEnglish:''})),logs:[]});
function answer(state,row,wrong=false){const q=row.screen.question;if(q.kind==='L2')row.screen.listens=1;
 return answerLearningRecord(state,row,{token:q.token,answer:wrong?'wrong':state.cards.find(c=>c.id===q.cardId).front,choice:wrong?row.screen.choices.findIndex(c=>c!==state.cards.find(c=>c.id===q.cardId).back):row.screen.choices.indexOf(state.cards.find(c=>c.id===q.cardId).back),now:now+row.queue.turn+1});}
test('UI session persists every step, resumes feedback and graduates without modifying original schedules or mastery',()=>{
 const state=seed(),original=structuredClone(state.cards);let row=openLearningRecord(state,{id:'session',deckId:'en',now});state.vocabularySessions=[row];const kinds=new Set();
 for(let i=0;i<250&&row.screen;i++){
  kinds.add(row.screen.question.kind);const updated=answer(state,row);persistLearningAnswer(state,updated);
  assert.deepEqual(JSON.parse(JSON.stringify(state.vocabularySessions[0])),updated);validate(state);
  row=advanceLearningRecord(state,updated,now+i+2);state.vocabularySessions[0]=row;
 }
 assert.equal(row.queue.phase,'complete');for(const k of ['L0','L1','L2','L3','final'])assert.ok(kinds.has(k));
 assert.equal(state.logs.length,row.queue.turn);assert.equal(new Set(state.logs.map(l=>l.eventId)).size,state.logs.length);
 state.cards.forEach((card,i)=>{for(const k of ['front','back','due','ease','reps','interval','lapses','seen','proficiency'])assert.deepEqual(card[k],original[i][k]);});
 assert.equal(state.cards.filter(c=>c.learning.state==='review').length,7);
});
test('stale content, duplicate submissions and unplayed listening cannot modify user data',()=>{
 const state=seed();let row=openLearningRecord(state,{id:'s',deckId:'en',now});state.vocabularySessions=[row];
 const saved=answer(state,row);persistLearningAnswer(state,saved);assert.throws(()=>persistLearningAnswer(state,saved));
 row=advanceLearningRecord(state,saved,now+2);state.vocabularySessions=[row];state.cards.find(c=>c.id===row.screen.question.cardId).front='edited';assert.throws(()=>answer(state,row),/được sửa/);
 const s=seed();s.cards[0].learning.state='learning';s.cards[0].learning.step='L2';const listening=openLearningRecord(s,{id:'listen',deckId:'en',now});
 assert.equal(listening.screen.question.kind,'L2');assert.throws(()=>answerLearningRecord(s,listening,{token:listening.screen.question.token,answer:'apple',now}),/Bấm loa/);
 assert.throws(()=>validateLearningRecords({...s,vocabularySessions:[{...listening,screen:{...listening.screen,listens:5}}]}));
});
test('GitHub merges independent sessions and keeps a shared queue atomic on conflicting devices',()=>{
 const base=seed();base.vocabularySessions=[];const local=structuredClone(base),remote=structuredClone(base);
 local.vocabularySessions=[openLearningRecord(local,{id:'a',deckId:'en',now})];remote.vocabularySessions=[openLearningRecord(remote,{id:'b',deckId:'en',now})];
 const merged=mergeGitHubAuthority(base,local,remote);validate(merged);assert.equal(merged.vocabularySessions.length,2);
 const initial=local.vocabularySessions[0],long=answer(local,initial);
 assert.deepEqual(mergeLearningRecord(initial,long,initial),long);
 assert.deepEqual(mergeLearningRecord(null,long,initial),long);
 const branch=structuredClone(long);branch.queue.events[0].time++;
 assert.deepEqual(mergeLearningRecord(initial,long,branch),branch);
});
test('L2 markup never leaks the target word or meaning; L3 has no spelling hint; imported text is escaped',()=>{
 const oldDoc=globalThis.document,oldWin=globalThis.window;
 globalThis.document={addEventListener(){}};globalThis.window={addEventListener(){}};
 try{
 const state=seed();state.cards[0].learning.state='learning';state.cards[0].learning.step='L2';
 const row=openLearningRecord(state,{id:'hidden',deckId:'en',now});row.queue.listening=true;state.vocabularySessions=[row];
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const ui=createVocabularyUI({getState:()=>state,esc});let html=ui.view(row.id);
 assert.ok(!html.includes('apple'));assert.ok(!html.includes('nghĩa 0'));assert.ok(html.includes('vocab-letters'));
 row.queue.current.kind='L3';row.queue.words[0].step='L3';row.screen.question.kind='L3';html=ui.view(row.id);
 assert.ok(html.includes('nghĩa 0'));assert.ok(!html.includes('vocab-letters'));assert.ok(!html.includes('apple'));
 row.screen.result={correct:false,input:'<script>bad</script>'};html=ui.view(row.id);assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));
 assert.equal((letterHint('take part',esc).match(/vocab-letter/g)||[]).length,8);
 }finally{globalThis.document=oldDoc;globalThis.window=oldWin;}
});
function speaker(){let voices=[],listener;const spoken=[];const synth={getVoices:()=>voices,addEventListener:(name,f)=>listener=f,removeEventListener(){},resume(){},cancel(){},speak:u=>{spoken.push(u);u.onstart();}};
 return {synth,spoken,load(){voices=[{lang:'vi-VN'},{lang:'en-US',localService:true}];listener();}};
}
const utterance=class{constructor(text){this.text=text;}};
test('audio requires a tap, receives voiceschanged, supports 0.7 speed and does not count failures as plays',async()=>{
 const s=speaker(),messages=[];const audio=createLearningAudio({synth:s.synth,Utterance:utterance,AudioClass:null,native:false,notify:x=>messages.push(x)});
 assert.equal(s.spoken.length,0);s.load();assert.equal(await audio.play({word:'apple'},true),true);assert.equal(s.spoken[0].rate,.7);assert.equal(s.spoken[0].voice.lang,'en-US');
 audio.stop();const unavailable=createLearningAudio({synth:null,Utterance:null,native:false,notify:x=>messages.push(x)});assert.equal(await unavailable.play({word:'apple'}),false);assert.ok(messages.length);audio.destroy();
});
test('audio files take priority, failure falls back to English TTS, cancellation cannot start a stale fallback',async()=>{
 const s=speaker();let file;class File {constructor(){file=this;}play(){queueMicrotask(()=>this.onplaying());return Promise.resolve();}pause(){}removeAttribute(){}load(){}}
 const audio=createLearningAudio({synth:s.synth,Utterance:utterance,AudioClass:File,native:false});assert.equal(await audio.play({word:'apple',audioUrl:'https://example.com/apple.mp3'},true),true);assert.equal(file.playbackRate,.7);assert.equal(s.spoken.length,0);audio.stop();
 class Broken extends File{play(){return Promise.reject(Error('offline'));}}
 const fallback=createLearningAudio({synth:s.synth,Utterance:utterance,AudioClass:Broken,native:false});assert.equal(await fallback.play({word:'bread',audioUrl:'https://example.com/bread.mp3'}),true);assert.equal(s.spoken.at(-1).text,'bread');
 class Pending extends File{play(){return new Promise(()=>{});}}
 const pending=createLearningAudio({synth:s.synth,Utterance:utterance,AudioClass:Pending,native:false});const playing=pending.play({word:'nope',audioUrl:'https://example.com/pending.mp3'});pending.stop();assert.equal(await playing,false);assert.ok(!s.spoken.some(x=>x.text==='nope'));fallback.destroy();pending.destroy();
});
