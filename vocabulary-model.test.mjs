import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {migrateVocabulary, vocabularyWord, validAudioUrl} from './dist/vocabulary-model.js';
import {newCatalogState} from './dist/catalog.js';
import {validate} from './dist/core.js';
import {recordAnswer} from './dist/adaptive.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {mergeGitHubSnapshots} from './dist/github-core.js';
import {untouchedCatalog} from './dist/sync-auto.js';
import {migrateStage1} from './dist/scheduler.js';
import {migrateLearning} from './dist/learning.js';
import {readKey, writeSnapshot, listBackups} from './dist/sync-store.js';
import {createGitHubSync} from './dist/github-sync.js';
import {putGitHubConfig, githubMetaKey} from './dist/github-store.js';
const clone=structuredClone;
function fixture(){return {version:1,settings:{newLimit:10,reviewLimit:100,goal:20},decks:[
 {id:'en',name:'Tiếng Anh',subject:'Tiếng Anh',description:'',englishSide:'front',deadline:{date:'2027-01-01',warningDays:3}},
 {id:'math',name:'Toán',subject:'Toán',description:''}
],cards:[{id:'word',deckId:'en',front:'employ',back:'tuyển dụng',note:'Từ loại / cấu trúc: v\nIPA: /ɪmˈplɔɪ/\nVí dụ: They employ students. — Họ tuyển sinh viên.\nNguồn: tài liệu cũ',tags:'TOEIC',acceptedEnglish:'',createdAt:null,seen:false,due:0,ease:2.5,reps:0,interval:0,lapses:0,consecutiveLapses:0}],logs:[]};}
const bare=s=>{const out=clone(s);delete out.vocabularyVersion;for(const c of out.cards){delete c.vocabulary;delete c.learning;}return out;};
function answer(s,time,id){const c=s.cards[0];s.cards[0]=recordAnswer(c,{correct:true,format:'write',now:time});s.logs.push({eventId:id,cardId:c.id,time,grade:2,isNew:!c.seen,scheduler:'adaptive',correct:true,format:'write'});return s;}

test('vocabulary migration preserves every pre-existing field, card, deck, schedule and log in the full catalog',()=>{
 const old=newCatalogState();old.settings.goal=31;old.customSetting={keep:true};old.cards[0].note='Custom note';
 for(const c of old.cards.slice(0,20))Object.assign(c,{seen:true,due:1800000000000,interval:7,ease:2.1,reps:6,lapses:2,consecutiveLapses:1,customField:'keep'});
 old.logs=[{cardId:old.cards[0].id,time:1700000000000,grade:1,isNew:false}];
 const before=clone(old),updated=migrateVocabulary(old);
 assert.deepEqual(old,before);assert.deepEqual(bare(updated),before);assert.equal(updated.version,1);assert.equal(updated.vocabularyVersion,1);validate(updated);
 assert.deepEqual(migrateVocabulary(updated),updated);assert.deepEqual(updated.cards.filter(c=>c.deckId.startsWith('kma')),old.cards.filter(c=>c.deckId.startsWith('kma')));
});
test('labelled IPA and examples are copied conservatively; originals and missing data are retained',()=>{
 const old=fixture(),card=migrateVocabulary(old).cards[0];
 assert.deepEqual(card.vocabulary,{ipa:'/ɪmˈplɔɪ/',pos:'v',examples:['They employ students. — Họ tuyển sinh viên.'],collocations:[],mnemonic:'',audioUrl:''});
 assert.equal(card.note,old.cards[0].note);assert.equal(card.learning.state,'new');assert.equal(card.learning.step,'L0');
 old.cards[0].note='Free text: might be an example or pronunciation';const empty=migrateVocabulary(old).cards[0].vocabulary;assert.equal(empty.ipa,'');assert.deepEqual(empty.examples,[]);
});
test('already reviewed cards enter review without resetting due or inventing skill errors',()=>{
 for(const kind of ['seen','logs','proficiency','reps']){
  const old=fixture();if(kind==='seen')old.cards[0].seen=true;if(kind==='logs')old.logs.push({cardId:'word',time:123,grade:0,isNew:true});if(kind==='proficiency')old.cards[0]=recordAnswer(old.cards[0],{correct:false,format:'write',now:123});if(kind==='reps')old.cards[0].reps=3;
  const s=migrateVocabulary(old);assert.equal(s.cards[0].learning.state,'review');assert.equal(s.cards[0].learning.step,null);assert.deepEqual(s.cards[0].learning.skillErrors,{meaning:0,listening:0,spelling:0});assert.deepEqual(bare(s),old);
 }
});
test('existing lessons and metadata survive repeated migration, including after moving a card out of English',()=>{
 const s=migrateVocabulary(fixture()),c=s.cards[0];Object.assign(c.learning,{state:'learning',step:'L2',sessionId:'session-1',sessionErrors:2,deferredUntil:1800000000000});c.learning.skillErrors.listening=2;c.vocabulary.mnemonic='My own mnemonic';
 assert.deepEqual(migrateVocabulary(s),s);c.deckId='math';assert.deepEqual(migrateVocabulary(s),s);
});
test('word/meaning use canonical front/back and honour reversed and disabled English decks',()=>{
 const s=migrateVocabulary(fixture()),c=s.cards[0],d=s.decks[0];assert.equal(vocabularyWord(c,d).word,'employ');
 c.front='employed';assert.equal(vocabularyWord(c,d).word,'employed');
 d.englishSide='back';assert.equal(vocabularyWord(c,d).word,c.back);assert.equal(vocabularyWord(c,d).meaning_vi,c.front);
 d.englishSide='off';assert.equal(vocabularyWord(c,d),null);assert.equal(migrateVocabulary(fixture()).cards.length,1);
});
test('legacy and new JSON backups validate and round-trip without loss',()=>{
 const old=fixture();assert.deepEqual(validate(JSON.parse(JSON.stringify(old))),old);
 const s=migrateVocabulary(old);s.cards[0].vocabulary.examples.push('A second supplied example.');s.cards[0].vocabulary.audioUrl='https://example.com/employ.mp3';
 assert.deepEqual(migrateVocabulary(validate(JSON.parse(JSON.stringify(s)))),s);
 const disabled=fixture();disabled.decks[0].englishSide='off';assert.deepEqual(migrateVocabulary(disabled).cards,disabled.cards);
});
test('invalid and newer vocabulary formats fail rather than silently overwrite data',()=>{
 for(const mutate of [s=>s.vocabularyVersion=2,s=>s.cards[0].vocabulary.ipa=null,s=>s.cards[0].vocabulary.examples=['a','b','c'],s=>s.cards[0].vocabulary.audioUrl='javascript:alert(1)',s=>s.cards[0].learning.step='L9',s=>s.cards[0].learning.skillErrors.listening=-1,s=>s.cards[0].learning.sessionErrors=1.5,s=>s.cards[0].learning.deferredUntil=Infinity]){
  const s=migrateVocabulary(fixture());mutate(s);const before=clone(s);assert.throws(()=>validate(s));assert.throws(()=>migrateVocabulary(s));assert.deepEqual(s,before);
 }
 for(const url of ['javascript:alert(1)','http://example.com/a.mp3','file:///secret','data:audio/mp3;base64,AA','https://user:pass@example.com/a','//example.com/a'])assert.equal(validAudioUrl(url),false,url);
 for(const url of ['','https://example.com/a.mp3','./assets/audio/a.mp3'])assert.equal(validAudioUrl(url),true,url);
});
test('current review can advance a new-word marker without changing old scheduling calculations',()=>{
 const old=fixture(),expected=answer(clone(old),100000,'event-1');const s=migrateVocabulary(answer(migrateVocabulary(old),100000,'event-1'));
 assert.equal(s.cards[0].learning.state,'review');assert.deepEqual(bare(s),expected);
});
test('fresh catalog detection is unchanged by migration; edited metadata is not treated as pristine',()=>{
 const fresh=migrateStage1(migrateLearning(newCatalogState()),0);assert.equal(untouchedCatalog(fresh),true);const s=migrateVocabulary(fresh);assert.equal(untouchedCatalog(s),true);s.cards.find(c=>c.vocabulary).vocabulary.mnemonic='My edit';assert.equal(untouchedCatalog(s),false);
});
test('metadata edits, learning state and ordinary review history survive two-device merges',()=>{
 const base=migrateVocabulary(answer(fixture(),100000,'base')),local=answer(clone(base),200000,'local'),remote=answer(clone(base),300000,'remote');
 local.cards[0].vocabulary.mnemonic='My mnemonic';remote.cards[0].vocabulary.examples=['Remote example'];
 const merged=migrateVocabulary(mergeGitHubAuthority(base,local,remote));validate(merged);
 assert.equal(merged.cards[0].vocabulary.mnemonic,'My mnemonic');assert.deepEqual(merged.cards[0].vocabulary.examples,['Remote example']);assert.equal(merged.logs.length,3);assert.equal(merged.cards[0].proficiency.attempts,3);
 assert.deepEqual(mergeGitHubAuthority(base,local,merged),merged);
 const a=clone(base),b=clone(base);Object.assign(a.cards[0].learning,{state:'relearning',step:'L2',sessionErrors:2});a.cards[0].learning.skillErrors.listening=2;b.cards[0].tags='changed on phone';
 const combined=mergeGitHubSnapshots(base,a,b)||mergeGitHubAuthority(base,a,b);assert.deepEqual(combined.cards[0].learning,a.cards[0].learning);assert.equal(combined.cards[0].tags,b.cards[0].tags);
});
test('a legacy device can merge without erasing new metadata or resurrecting deleted cards',()=>{
 const old=fixture(),local=migrateVocabulary(old),remote=answer(clone(old),100000,'remote');local.cards[0].vocabulary.mnemonic='keep';
 const merged=migrateVocabulary(mergeGitHubAuthority(old,local,remote));assert.equal(merged.cards[0].vocabulary.mnemonic,'keep');assert.equal(merged.cards[0].learning.state,'review');assert.deepEqual(merged.logs,remote.logs);
 const removed=clone(local);removed.cards=[];assert.deepEqual(mergeGitHubAuthority(local,local,removed).cards,[]);
});
async function database(){return new Promise(resolve=>{const q=indexedDB.open(crypto.randomUUID(),1);q.onupgradeneeded=()=>q.result.createObjectStore('data');q.onsuccess=()=>resolve(q.result);});}
test('migration and original protective backup commit together; a stale write cannot replace newer study data',async()=>{
 const db=await database();try{
  const old=fixture(),next=migrateVocabulary(old);await writeSnapshot(db,old);await writeSnapshot(db,next,{expected:old,backup:{local:old,reason:'vocabulary-v1'}});
  assert.deepEqual(await readKey(db,'state'),next);assert.deepEqual((await listBackups(db))[0].local,old);
  const newer=answer(clone(next),100000,'saved');await writeSnapshot(db,newer,{expected:next});await assert.rejects(writeSnapshot(db,next,{expected:old}));assert.deepEqual(await readKey(db,'state'),newer);
 }finally{db.close();}
});
test('live sync pipeline normalizes old remote backups before upload and reaches a stable baseline',async()=>{
 const globals=['document','window','fetch','setInterval','setTimeout','clearTimeout'],saved=new Map(globals.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let remote=fixture(),revision=1,puts=0;const db=await database(),cfg={owner:'example',repo:'nho-data',token:'test-placeholder-not-real-token'};
 const response=(data,status=200)=>new Response(JSON.stringify(data),{status});
 Object.assign(globalThis,{document:{querySelector:()=>null,addEventListener(){},visibilityState:'visible'},window:{addEventListener(){},dispatchEvent(){}},setInterval:()=>0,setTimeout:()=>0,clearTimeout(){},fetch:async(url,opt)=>{
  if(!url.includes('/contents/'))return response({private:true,default_branch:'main'});
  if(opt.method==='PUT'){const body=JSON.parse(opt.body);assert.equal(body.sha,'sha'+revision);remote=JSON.parse(Buffer.from(body.content,'base64').toString()).payload;puts++;revision++;return response({content:{sha:'sha'+revision}});}
  return response({type:'file',sha:'sha'+revision,size:100,encoding:'base64',content:Buffer.from(JSON.stringify({schema:1,payload:remote})).toString('base64')});
 }});
 try{
  let state=migrateVocabulary(fixture());await writeSnapshot(db,state);await putGitHubConfig(db,cfg);
  const sync=createGitHubSync({getDB:()=>db,getState:()=>state,apply:async(next,opts)=>{await writeSnapshot(db,next,opts);state=next;},refreshLocal:async()=>{state=await readKey(db,'state');},canApply:()=>true,validate,normalize:migrateVocabulary,esc:String,confirmAction(){throw Error('No migration confirmation');},toast(){},onConnectionChange(){},otherBusy:()=>false});
  await sync.init();await sync.sync();assert.equal(remote.vocabularyVersion,1);assert.deepEqual(remote.cards[0].vocabulary,state.cards[0].vocabulary);assert.deepEqual((await readKey(db,githubMetaKey)).base,remote);
  const before=puts;await sync.sync();assert.equal(puts,before,'no upload loop after normalization');
 }finally{db.close();for(const [key,value]of saved){if(value)Object.defineProperty(globalThis,key,value);else delete globalThis[key];}}
});
