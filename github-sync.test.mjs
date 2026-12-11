import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {githubPlan,mergeGitHubSnapshots,createGitHubTransport,validGitHubConfig} from './dist/github-core.js';
import {acknowledgeGitHub,putGitHubConfig,githubMetaKey} from './dist/github-store.js';
import {writeSnapshot,readKey,listBackups} from './dist/sync-store.js';
import {newCatalogState} from './dist/catalog.js';
import {migrateLearning} from './dist/learning.js';
import {migrateStage1} from './dist/scheduler.js';
import {recordAnswer,chooseContinuousCard} from './dist/adaptive.js';
import {validate} from './dist/core.js';
import {reconcileCompanion,companionStats} from './dist/companion-core.js';
const fresh=()=>migrateStage1(migrateLearning(newCatalogState()),123),clone=structuredClone;
const cfg={owner:'example',repo:'nho-data',token:'test-placeholder-not-a-real-token'};
function answer(s,index,correct,time,eventId){const c=s.cards[index];s.cards[index]=recordAnswer(c,{correct,format:'flash',now:time});s.logs.push({eventId,cardId:c.id,correct,time,format:'flash',scheduler:'adaptive',grade:correct?2:0,isNew:!c.seen});}
test('GitHub first upload, new phone download, offline edits and lost acknowledgements',()=>{
 const b=fresh(),l=clone(b);answer(l,0,true,100000,'l');const scope='github:example/nho-data',meta={owner:scope,revision:'aaa',base:b};
 assert.equal(githubPlan(l,null,undefined,scope),'push');assert.equal(githubPlan(b,{revision:'bbb',payload:l},undefined,scope),'pull');
 assert.equal(githubPlan(l,{revision:'aaa',payload:b},meta,scope),'push');assert.equal(githubPlan(l,{revision:'bbb',payload:l},meta,scope),'equal');
 assert.equal(githubPlan(l,null,meta,scope),'push');assert.equal(githubPlan(l,{revision:'aaa',payload:b},{...meta,owner:'other'},scope),'pull');
});
test('same-card offline reviews merge by replaying both answers, preserving logs and original data',()=>{
 const b=fresh(),l=clone(b),r=clone(b);answer(l,0,true,100000,'left');answer(r,0,false,200000,'right');
 const merged=mergeGitHubSnapshots(b,l,r);assert.ok(merged);assert.equal(merged.logs.length,2);assert.equal(merged.cards[0].proficiency.attempts,2);assert.equal(merged.cards[0].proficiency.correct,1);assert.equal(merged.cards[0].consecutiveLapses,1);assert.equal(merged.cards[0].due,800000);assert.equal(b.logs.length,0);validate(merged);
});
test('conflicting content edits, deletions and unexplained progress are never silently overwritten',()=>{
 const b=fresh(),l=clone(b),r=clone(b);l.cards[0].front='Left';r.cards[0].front='Right';assert.equal(mergeGitHubSnapshots(b,l,r),null);
 const l2=clone(b),r2=clone(b);l2.cards.shift();r2.cards[0].back='changed';assert.equal(mergeGitHubSnapshots(b,l2,r2),null);
 const l3=clone(b),r3=clone(b);answer(l3,0,true,100000,'l');answer(r3,0,false,200000,'r');l3.cards[0].due=999;assert.equal(mergeGitHubSnapshots(b,l3,r3),null);
});
test('independent edits and deleting a card still merge without resurrection',()=>{
 const b=fresh(),l=clone(b),r=clone(b);l.cards.shift();r.cards[1].back='Đã sửa';const m=mergeGitHubSnapshots(b,l,r);assert.equal(m.cards.length,b.cards.length-1);assert.equal(m.cards[0].back,'Đã sửa');
});
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
test('private GitHub transport round-trips Vietnamese, uses SHA conflict protection and never includes token in payload',async()=>{
 const payload=fresh(),calls=[],body={schema:1,payload},encoded=Buffer.from(JSON.stringify(body)).toString('base64');
 const api=createGitHubTransport(cfg,async(url,opt)=>{calls.push({url,opt});if(!url.includes('/contents/'))return response({private:true,default_branch:'main'});if(opt.method==='PUT')return response({content:{sha:'newsha'}});return response({type:'file',sha:'oldsha',size:encoded.length,encoding:'base64',content:encoded});});
 assert.deepEqual(await api.read(),{revision:'oldsha',payload});assert.equal(await api.push(payload,'oldsha'),'newsha');
 const put=calls.find(x=>x.opt.method==='PUT');assert.equal(JSON.parse(put.opt.body).sha,'oldsha');assert.ok(!put.opt.body.includes(cfg.token));assert.equal(put.opt.redirect,'error');assert.ok(calls.every(x=>x.url.startsWith('https://api.github.com/repos/example/nho-data')));
});
test('public repository, invalid config and concurrent writes are rejected',async()=>{
 assert.equal(validGitHubConfig({...cfg,owner:'evil.example/path'}),false);
 const publicApi=createGitHubTransport(cfg,async()=>response({private:false}));await assert.rejects(publicApi.push(fresh()),/riêng tư/);
 const conflict=createGitHubTransport(cfg,async(url,opt)=>opt.method==='PUT'?response({},409):response({private:true,default_branch:'main'}));await assert.rejects(conflict.push(fresh(),'old'),e=>e.status===409);
});
test('large file is read from the immutable Git blob SHA',async()=>{
 const payload=fresh(),calls=[];const api=createGitHubTransport(cfg,async(url)=>{calls.push(url);if(url.includes('/git/blobs/'))return response({encoding:'base64',size:100,content:Buffer.from(JSON.stringify({schema:1,payload})).toString('base64')});if(url.includes('/contents/'))return response({type:'file',sha:'blob123',size:100,encoding:'none'});return response({private:true,default_branch:'main'});});
 assert.deepEqual((await api.read()).payload,payload);assert.ok(calls.at(-1).endsWith('/git/blobs/blob123'));
});
async function database(){return new Promise(resolve=>{const r=indexedDB.open(crypto.randomUUID(),1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);});}
test('GitHub baseline and credentials stay separate from Supabase, exported state and backups',async()=>{
 const db=await database(),b=fresh(),l=clone(b);answer(l,0,true,100000,'l');const meta={owner:'gh',revision:'aaa',base:b};
 await writeSnapshot(db,b,{meta:{owner:'supabase',revision:1,base:b}});await putGitHubConfig(db,cfg);
 await writeSnapshot(db,l,{expected:b,metaKey:githubMetaKey,meta,backup:{local:b,remote:l}});
 assert.equal((await readKey(db,'sync-meta')).owner,'supabase');assert.equal((await readKey(db,githubMetaKey)).owner,'gh');assert.ok(!JSON.stringify(await readKey(db,'state')).includes(cfg.token));assert.ok(!JSON.stringify(await listBackups(db)).includes(cfg.token));
 await acknowledgeGitHub(db,{...meta,revision:'bbb'},meta);await assert.rejects(acknowledgeGitHub(db,{...meta,revision:'stale'},meta));assert.deepEqual(await readKey(db,'state'),l);db.close();
});
test('continuous practice covers whole deck with zero targets and future due dates, then repeats forgotten cards',()=>{
 const s=fresh(),now=100000;s.settings.newLimit=0;s.settings.reviewLimit=0;const cards=s.cards.slice(0,3).map((c,i)=>recordAnswer(c,{correct:i!==0,format:'flash',now})),ids=[],recent=[];
 for(let i=0;i<cards.length;i++){const c=chooseContinuousCard(cards,ids,recent,now,()=>.5);assert.ok(!ids.includes(c.id));ids.push(c.id);recent.push(c.id);}
 const failed=cards[0];assert.ok(failed.due>now);assert.equal(chooseContinuousCard(cards,ids,[cards[1].id],now).id,failed.id);
 for(let i=0;i<100;i++){const c=chooseContinuousCard(cards,ids,recent,now);assert.ok(c);assert.notEqual(c.id,recent.at(-1));recent.push(c.id);}
 assert.equal(chooseContinuousCard([failed],[failed.id],[failed.id]).id,failed.id);assert.equal(chooseContinuousCard([]),null);
});

import {createGitHubSync} from './dist/github-sync.js';
test('two devices upload, download, merge same-card offline work and retry after a network failure',async()=>{
 const keys=['document','window','fetch','setInterval','setTimeout','clearTimeout'],original=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let remote=null,revision=0,offline=false;
 Object.assign(globalThis,{document:{querySelector:()=>null,addEventListener(){},visibilityState:'visible'},window:{addEventListener(){},dispatchEvent(){}},setInterval:()=>0,setTimeout:()=>0,clearTimeout(){},fetch:async(url,opt)=>{
  if(offline)throw Error('offline');if(!url.includes('/contents/'))return response({private:true,default_branch:'main'});
  if(opt.method==='PUT'){const req=JSON.parse(opt.body);if(remote&&req.sha!=='sha'+revision)return response({},409);remote=JSON.parse(Buffer.from(req.content,'base64').toString()).payload;revision++;return response({content:{sha:'sha'+revision}});}
  return remote?response({type:'file',sha:'sha'+revision,size:100,encoding:'base64',content:Buffer.from(JSON.stringify({schema:1,payload:remote})).toString('base64')}):response({},404);
 }});
 const db1=await database(),db2=await database();
 try{
  async function device(db){let state=fresh(),allow=true;await writeSnapshot(db,state);await putGitHubConfig(db,cfg);const sync=createGitHubSync({getDB:()=>db,getState:()=>state,apply:async(next,opts)=>{await writeSnapshot(db,next,opts);state=next;},refreshLocal:async()=>{state=await readKey(db,'state');},canApply:()=>allow,validate,esc:String,confirmAction:async()=>true,toast(){},onConnectionChange(){},otherBusy:()=>false});await sync.init();return {sync,get:()=>state,allow:x=>allow=x,answer:async(correct,time,id)=>{const next=clone(state);answer(next,0,correct,time,id);await writeSnapshot(db,next,{expected:state});state=next;}};}
  const a=await device(db1);await a.answer(true,100000,'a1');await a.sync.sync();assert.equal(remote.logs.length,1);
  const b=await device(db2);await b.sync.sync();assert.equal(b.get().logs.length,1);
  await a.answer(false,200000,'a2');await b.answer(true,300000,'b1');await a.sync.sync();await b.sync.sync();await b.sync.sync();await a.sync.sync();
  assert.equal(a.get().logs.length,3);assert.deepEqual(a.get(),b.get());assert.equal(remote.cards[0].proficiency.attempts,3);
  offline=true;await a.answer(true,400000,'a3');await a.sync.sync();assert.equal(remote.logs.length,3);assert.equal(a.get().logs.length,4);
  offline=false;await a.sync.sync();b.allow(false);await b.sync.sync();assert.equal(b.get().logs.length,3);b.allow(true);await b.sync.sync();assert.equal(b.get().logs.length,4);assert.deepEqual(remote,b.get());
 }finally{db1.close();db2.close();for(const [key,desc]of original)if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key];}
});

test('a saved Android edit queues a new upload when the timer would expire during another sync',async()=>{
 const keys=['document','window','fetch','setInterval','setTimeout','clearTimeout'],original=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let remote=null,revision=0,nextTimer=0,holdNextRead=null;
 const timers=new Map();
 Object.assign(globalThis,{document:{querySelector:()=>null,addEventListener(){},visibilityState:'visible'},window:{addEventListener(){},dispatchEvent(){}},setInterval:()=>0,
  setTimeout:callback=>{timers.set(++nextTimer,callback);return nextTimer;},clearTimeout:id=>timers.delete(id),fetch:async(url,opt)=>{
   if(!url.includes('/contents/'))return response({private:true,default_branch:'main'});
   if(opt.method==='PUT'){
    const req=JSON.parse(opt.body);
    if(remote&&req.sha!=='sha'+revision)return response({},409);
    remote=JSON.parse(Buffer.from(req.content,'base64').toString()).payload;
    return response({content:{sha:'sha'+(++revision)}});
   }
   if(holdNextRead){const hold=holdNextRead;holdNextRead=null;hold.started();await hold.wait;}
   return remote?response({type:'file',sha:'sha'+revision,size:100,encoding:'base64',content:Buffer.from(JSON.stringify({schema:1,payload:remote})).toString('base64')}):response({},404);
  }});
 const phoneDB=await database(),desktopDB=await database();
 const now=Date.parse('2026-12-11T07:00:00Z');
 try{
  const start=fresh();
  answer(start,0,true,now-86400000,'old-review');
  reconcileCompanion(start);
  async function device(db,initial){
   let state=clone(initial);
   await writeSnapshot(db,state);await putGitHubConfig(db,cfg);
   const sync=createGitHubSync({getDB:()=>db,getState:()=>state,apply:async(next,opts)=>{await writeSnapshot(db,next,opts);state=next;},
    refreshLocal:async()=>{state=await readKey(db,'state');},canApply:()=>true,validate,normalize:reconcileCompanion,esc:String,
    confirmAction:async()=>true,toast(){},onConnectionChange(){},otherBusy:()=>false});
   await sync.init();await sync.sync();
   return {sync,get:()=>state,save:async next=>{await writeSnapshot(db,next,{expected:state});state=next;sync.schedule();}};
  }
  const phone=await device(phoneDB,start),desktop=await device(desktopDB,start);
  let release,started;
  const begun=new Promise(resolve=>{started=resolve;});
  const wait=new Promise(resolve=>{release=resolve;});
  holdNextRead={started,wait};
  const inFlight=phone.sync.sync();
  await begun;
  const latest=clone(phone.get());
  latest.cards.push({...latest.cards[0],id:'android-new-card',front:'Thẻ mới của Android'});
  answer(latest,0,false,now,'new-android-review');
  latest.grammarAttempts=[{version:1,id:'android-grammar-attempt',itemId:'present-simple-1',time:now,input:'Example.',correct:true}];
  reconcileCompanion(latest);
  await phone.save(latest);
  // The pending timer should neither fire prematurely nor be lost until the 15-second poll.
  assert.equal(timers.size,0);
  release();await inFlight;
  assert.equal(timers.size,1);
  const [id,callback]=timers.entries().next().value;
  timers.delete(id);callback();
  for(let i=0;i<100&&phone.sync.isRunning();i++)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(phone.sync.isRunning(),false);
  await desktop.sync.sync();
  const desktopState=desktop.get();
  assert.equal(desktopState.cards.at(-1).id,'android-new-card');
  assert.deepEqual(desktopState.cards[0],latest.cards[0]);
  assert.equal(desktopState.cards[0].consecutiveLapses,1);
  assert.deepEqual(desktopState.logs.map(row=>row.eventId),['old-review','new-android-review']);
  assert.deepEqual(desktopState.grammarAttempts,latest.grammarAttempts);
  assert.equal(companionStats(desktopState,now).streak,2);
  assert.deepEqual(await readKey(desktopDB,'state'),desktopState);
 }finally{phoneDB.close();desktopDB.close();for(const [key,desc]of original)if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key];}
});
