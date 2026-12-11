import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {reconcileCompanion,companionStats,mergeCompanions,validCompanion,studyDay} from './dist/companion-core.js';
import {recordAnswer} from './dist/adaptive.js';
import {mergeGitHubSnapshots,createGitHubTransport,githubPlan} from './dist/github-core.js';
import {mergeIndependent,untouchedCatalog} from './dist/sync-auto.js';
import {newCatalogState} from './dist/catalog.js';
import {migrateLearning} from './dist/learning.js';
import {migrateStage1} from './dist/scheduler.js';
import {validate} from './dist/core.js';
import {writeSnapshot,readKey} from './dist/sync-store.js';

const clone=structuredClone,epoch=Date.parse('2026-12-09T04:00:00Z');
function fresh(){const s=migrateStage1(migrateLearning(newCatalogState()),0);s.cards=s.cards.filter(c=>c.deckId==='toeic-part-01').slice(0,3);return reconcileCompanion(s);}
function answer(s,index,correct,time,format='write',id=crypto.randomUUID()){
 const c=s.cards[index];s.cards[index]=recordAnswer(c,{correct,format,now:time});s.logs.push({eventId:id,cardId:c.id,correct,format,time,grade:correct?2:0,isNew:!c.seen,scheduler:'adaptive',optionCount:4});return reconcileCompanion(s);
}
function master(s,index=0,start=epoch){for(let i=0;i<5;i++)answer(s,index,true,start+i*60001);return s;}

test('English alone earns XP at 85%; rapid repeats, wrong answers and mathematics do not farm XP',()=>{
 const s=fresh();for(let i=0;i<4;i++)answer(s,0,true,epoch+i*60001);assert.equal(companionStats(s).xp,0);
 answer(s,0,true,epoch+4*60001);assert.equal(companionStats(s).xp,1);
 for(let i=0;i<20;i++)answer(s,1,true,epoch+i);assert.equal(companionStats(s).xp,1);
 const math=s.decks.find(d=>d.subject==='Toán học');s.cards[2].deckId=math.id;master(s,2);assert.equal(companionStats(s).xp,1);
 answer(s,0,false,epoch+600000);assert.equal(companionStats(s).xp,1);assert.equal(companionStats(s).current,0);
 master(s,0,epoch+1200000);assert.equal(companionStats(s).xp,1);validate(s);
});
test('same English word across decks, repeated import, forgetting and restoring remain one lifetime point',()=>{
 const s=master(fresh());s.cards[1].front='  EMPLOY.  ';master(s,1,epoch+600000);assert.equal(companionStats(s).xp,1);
 const before=clone(s);reconcileCompanion(s);assert.deepEqual(s,before);
 s.cards=[];reconcileCompanion(s);assert.equal(companionStats(s).xp,1);assert.equal(companionStats(s).current,0);
 assert.equal(companionStats(s).words[0].current,false);
});
test('migration preserves old cards and logs while crediting already-mastered vocabulary in the configured direction',()=>{
 const s=fresh();delete s.companion;s.decks.find(d=>d.id===s.cards[0].deckId).englishSide='back';s.cards[0].front='tuyển dụng';s.cards[0].back='employ';
 for(let i=0;i<5;i++)s.cards[0]=recordAnswer(s.cards[0],{correct:true,format:'write',now:epoch+i*60001});
 const original=clone(s);reconcileCompanion(s);assert.deepEqual(s.cards,original.cards);assert.deepEqual(s.logs,original.logs);
 assert.equal(s.companion.awards[0].word,'employ');assert.equal(s.companion.awards[0].at,epoch+4*60001);
 const again=clone(s);reconcileCompanion(s);assert.deepEqual(s,again);
 const clean=migrateStage1(migrateLearning(newCatalogState()),0);reconcileCompanion(clean);assert.ok(untouchedCatalog(clean));
});
test('flame streak uses Vietnam midnight and survives duplicate days, gaps, leap day and year boundaries',()=>{
 assert.equal(studyDay(Date.parse('2026-12-08T16:59:59Z')),'2026-12-08');assert.equal(studyDay(Date.parse('2026-12-08T17:00:00Z')),'2026-12-09');
 const s=fresh();for(const date of ['2026-12-07','2026-12-08'])answer(s,0,false,Date.parse(date+'T06:00:00Z'));
 assert.equal(companionStats(s,epoch).streak,2);assert.equal(companionStats(s,epoch).studiedToday,false);
 answer(s,0,false,epoch);answer(s,1,true,epoch);assert.equal(companionStats(s,epoch).streak,3);assert.equal(s.companion.days.length,3);assert.equal(companionStats(s,epoch+2*86400000).streak,0);
 s.companion.days=['2024-02-28','2024-02-29','2024-03-01','2025-12-31','2026-01-01'];const stats=companionStats(s,Date.parse('2026-01-01T06:00:00Z'));assert.equal(stats.streak,2);assert.equal(stats.best,3);
});
test('submitted exercises with answers keep the flame but never give English XP',()=>{
 const s=fresh();s.exerciseAttempts=[{status:'active',answers:{q:'A'},finishedAt:epoch},{status:'submitted',answers:{},finishedAt:epoch}];reconcileCompanion(s);assert.equal(companionStats(s,epoch).studiedToday,false);
 s.exerciseAttempts.push({status:'submitted',answers:{q:'A'},finishedAt:epoch});reconcileCompanion(s);assert.equal(companionStats(s,epoch).studiedToday,true);assert.equal(companionStats(s).xp,0);
});
test('concurrent same-word mastery and different study days merge without duplicate XP or lost streak',()=>{
 const base=fresh();for(let i=0;i<4;i++)answer(base,0,true,epoch+i*60001);
 const a=clone(base),b=clone(base);answer(a,0,true,epoch+86400000);answer(b,0,true,epoch+2*86400000);
 const merged=reconcileCompanion(mergeGitHubSnapshots(base,a,b));assert.ok(merged);assert.equal(merged.companion.awards.length,1);assert.equal(companionStats(merged,epoch+2*86400000).streak,3);assert.equal(merged.logs.length,6);
 assert.deepEqual(mergeCompanions(a.companion,b.companion),mergeCompanions(b.companion,a.companion));
 assert.deepEqual(mergeCompanions(merged.companion,merged.companion),merged.companion);validate(merged);
});
test('different earned words and independent sound preferences merge, while true preference conflicts are explicit',()=>{
 const base=fresh(),a=master(clone(base)),b=master(clone(base),1,epoch+86400000);a.settings.petSound=false;b.settings.petMotion=false;
 const merged=reconcileCompanion(mergeGitHubSnapshots(base,a,b));assert.equal(companionStats(merged).xp,2);assert.equal(merged.settings.petSound,false);assert.equal(merged.settings.petMotion,false);
 const conflictA=clone(base),conflictB=clone(base);conflictA.settings.petSound=false;conflictB.settings.petSound=true;assert.equal(mergeIndependent(base,conflictA,conflictB),null);
 const legacy=clone(base);delete legacy.companion;legacy.cards[2].back='edited on old client';const retained=mergeIndependent(base,a,legacy);assert.equal(retained.companion.awards.length,1);
});
test('merging spaced reviews can award newly established mastery, and only once after reload',()=>{
 const base=fresh();for(let i=0;i<3;i++)answer(base,0,true,epoch+i*60001); // 60%
 const a=clone(base),b=clone(base);answer(a,0,true,epoch+86400000);answer(b,0,true,epoch+2*86400000); // each 80%
 assert.equal(a.companion.awards.length,0);assert.equal(b.companion.awards.length,0);
 const merged=reconcileCompanion(mergeGitHubSnapshots(base,a,b));assert.equal(merged.cards[0].proficiency.score,100);assert.equal(merged.companion.awards.length,1);const expected=clone(merged);reconcileCompanion(merged);assert.deepEqual(merged,expected);
});
test('XP, word list, sound preferences and days round-trip through IndexedDB and private GitHub payload',async()=>{
 const s=master(fresh());s.settings.petSound=false;s.settings.petMotion=true;let body;
 const api=createGitHubTransport({owner:'example',repo:'nho-data',token:'test-placeholder-not-a-real-secret'},async(url,opt)=>{
  if(!url.includes('/contents/'))return new Response(JSON.stringify({private:true,default_branch:'main'}));
  if(opt.method==='PUT'){body=JSON.parse(opt.body);return new Response(JSON.stringify({content:{sha:'rev1'}}));}
  return new Response(JSON.stringify({type:'file',sha:'rev1',size:body.content.length,encoding:'base64',content:body.content}));
 });
 assert.equal(await api.push(s),'rev1');const phone=(await api.read()).payload;assert.deepEqual(phone,s);assert.equal(companionStats(phone).xp,1);assert.ok(!JSON.stringify(body).includes('test-placeholder'));
 const db=await new Promise(resolve=>{const r=indexedDB.open(crypto.randomUUID(),1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);});
 try{await writeSnapshot(db,phone);const reopened=await readKey(db,'state');validate(reopened);assert.deepEqual(reopened,s);}finally{db.close();}
 assert.equal(githubPlan(s,{revision:'rev1',payload:s},{owner:'github:example/nho-data',revision:'rev1',base:s},'github:example/nho-data'),'equal');
});
test('invalid reward data is rejected rather than silently accepted on restore or sync',()=>{
 assert.equal(validCompanion({version:1,awards:[],days:['2026-02-31']}),false);
 const s=master(fresh());s.companion.awards.push({...s.companion.awards[0]});assert.throws(()=>validate(s),/EXP/);
 assert.equal(validCompanion({version:1,awards:[{word:'...',key:'',at:0}],days:[]}),false);
 const b=fresh();b.settings.petSound='false';assert.throws(()=>validate(b),/linh vật/);
});

test('saved grammar, listening, reading, writing and speaking count on their Vietnam study days',()=>{
 const s=fresh();
 s.companion.days=['2026-12-04'];
 s.grammarAttempts=[{time:Date.parse('2026-12-04T17:00:00Z')}];
 s.comprehensionAttempts=[{time:Date.parse('2026-12-06T06:00:00Z')},{time:Date.parse('2026-12-07T06:00:00Z')}];
 s.productionAttempts=[{kind:'write',time:Date.parse('2026-12-08T06:00:00Z')},{kind:'speak',time:epoch}];
 s.logs.push({time:epoch+86400000,exposure:true},{time:8.64e15});
 const before=clone(s);
 reconcileCompanion(s);
 assert.equal(companionStats(s,epoch).streak,6);
 assert.equal(companionStats(s,epoch).studiedToday,true);
 assert.equal(companionStats(s,epoch+86400000).studiedToday,false);
 assert.deepEqual({...s,companion:before.companion},before);
 assert.equal(companionStats(s,epoch).xp,0);
});
