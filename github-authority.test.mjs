import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {githubPlan} from './dist/github-core.js';
import {createGitHubSync} from './dist/github-sync.js';
import {putGitHubConfig,githubMetaKey} from './dist/github-store.js';
import {writeSnapshot,readKey,listBackups} from './dist/sync-store.js';
import {recordAnswer} from './dist/adaptive.js';
import {reconcileCompanion} from './dist/companion-core.js';
import {validate} from './dist/core.js';
const clone=structuredClone,scope='github:example/nho-data';
const cfg={owner:'example',repo:'nho-data',token:'test-placeholder-not-real-token'};
function fresh(){return reconcileCompanion({version:1,settings:{newLimit:10,reviewLimit:100,goal:20},decks:[{id:'en',name:'Tiếng Anh',subject:'Tiếng Anh',description:'',englishSide:'front'}],cards:[{id:'word',deckId:'en',front:'apple',back:'quả táo',note:'',tags:'',createdAt:0,seen:false,due:0,ease:2.5,reps:0,interval:0,lapses:0}],logs:[]});}
function answer(s,time,id,correct=true){s.cards[0]=recordAnswer(s.cards[0],{correct,format:'write',now:time});s.logs.push({eventId:id,cardId:'word',correct,time,format:'write',scheduler:'adaptive',grade:correct?2:0,isNew:false});return reconcileCompanion(s);}
const checked=s=>(validate(s),s);
test('no baseline, missing file and account switch produce automatic plans, never a choice',()=>{
 const b=fresh(),l=answer(clone(b),100000,'a');
 assert.equal(githubPlan(l,{revision:'x',payload:b},undefined,scope),'merge');
 assert.equal(githubPlan(l,null,{owner:scope,revision:'x',base:b},scope),'push');
 assert.equal(githubPlan(l,{revision:'x',payload:b},{owner:'other',revision:'x',base:l},scope),'pull');
});
test('GitHub wins competing content while independent edits, answers, XP and days are retained',()=>{
 const b=fresh();for(let i=1;i<5;i++)answer(b,i*100000,'base'+i);
 const l=answer(clone(b),500000,'l'),r=answer(clone(b),600000,'r');
 l.cards[0].back='đáp án máy';r.cards[0].back='đáp án GitHub';l.cards[0].note='ghi chú riêng';r.cards[0].tags='fruit';
 l.settings.petSound=false;r.settings.petMotion=false;
 const m=checked(mergeGitHubAuthority(b,l,r));assert.equal(m.cards[0].back,'đáp án GitHub');assert.equal(m.cards[0].note,'ghi chú riêng');assert.equal(m.cards[0].tags,'fruit');
 assert.equal(m.cards[0].proficiency.attempts,6);assert.equal(m.logs.length,6);assert.equal(m.companion.awards.length,1);assert.equal(m.settings.petSound,false);assert.equal(m.settings.petMotion,false);
 const retry=checked(mergeGitHubAuthority(b,l,m));assert.deepEqual(retry,m);
});
test('known deletions do not resurrect cards/decks, while new independent cards merge',()=>{
 const b=fresh(),l=clone(b),r=clone(b);l.cards.push({...l.cards[0],id:'new',front:'pear'});r.cards[0].back='remote';
 const m=checked(mergeGitHubAuthority(b,l,r));assert.equal(m.cards.length,2);
 r.decks=[];r.cards=[];const deleted=checked(mergeGitHubAuthority(b,l,r));assert.deepEqual(deleted.cards,[]);assert.deepEqual(deleted.decks,[]);
 const l2=clone(b),r2=answer(clone(b),100000,'r');l2.cards=[];assert.equal(checked(mergeGitHubAuthority(b,l2,r2)).cards.length,0);
});
test('initial connection unions custom additions but respects deleted built-in records and server content',()=>{
 const l=fresh(),r=fresh();l.cards[0].back='old local';l.cards.push({...l.cards[0],id:'custom',front:'pear'},{...l.cards[0],id:'removed',front:'cat'});
 r.publicCatalog={version:1,cards:['removed'],decks:[],deckAliases:{}};
 const m=checked(mergeGitHubAuthority(undefined,l,r));assert.equal(m.cards[0].back,'quả táo');assert.ok(m.cards.some(c=>c.id==='custom'));assert.ok(!m.cards.some(c=>c.id==='removed'));
});
test('unexplained legacy progress retains remote scheduling and preserves older events in history',()=>{
 const b=fresh(),l=answer(clone(b),100000,'l'),r=answer(clone(b),200000,'r');l.cards[0].due=123456789;
 const m=checked(mergeGitHubAuthority(b,l,r));assert.equal(m.cards[0].due,r.cards[0].due);assert.equal(m.logs.length,2);
});
test('exercise conflicts merge separate answers and remove attempts orphaned by a deleted exam',()=>{
 const b=fresh();b.exercises=[{id:'exam',name:'Bài',filename:'a.txt',subject:'Toán',questions:[1,2].map(n=>({id:'q'+n,prompt:'câu '+n,options:{A:'a',B:'b',C:'c',D:'d'},answer:'A'}))}];b.exerciseAttempts=[{id:'attempt',examId:'exam',status:'active',startedAt:1,deadline:1000,answers:{}}];
 const l=clone(b),r=clone(b);l.exerciseAttempts[0].answers.q1='A';r.exerciseAttempts[0].answers.q2='B';
 const m=checked(mergeGitHubAuthority(b,l,r));assert.deepEqual(m.exerciseAttempts[0].answers,{q1:'A',q2:'B'});
 r.exercises=[];r.exerciseAttempts=[];assert.deepEqual(checked(mergeGitHubAuthority(b,l,r)).exerciseAttempts,[]);
});
async function database(){return new Promise(resolve=>{const q=indexedDB.open(crypto.randomUUID(),1);q.onupgradeneeded=()=>q.result.createObjectStore('data');q.onsuccess=()=>resolve(q.result);});}
const response=(value,status=200)=>new Response(JSON.stringify(value),{status});
test('two devices auto-resolve during study, preserve new answers at the boundary and recover retries without prompts',async()=>{
 const keys=['document','window','fetch','setInterval','setTimeout','clearTimeout'],original=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let remote=fresh(),revision=1,offline=false,conflict=false,putCount=0,fetchCount=0,afterPush;
 const timers=[],intervals=[],dbs=[];
 Object.assign(globalThis,{document:{querySelector:()=>null,addEventListener(){},visibilityState:'visible'},window:{addEventListener(){},dispatchEvent(){}},setInterval:(fn,ms)=>(intervals.push(ms),0),setTimeout:(fn,ms)=>(timers.push(ms),0),clearTimeout(){},fetch:async(url,opt)=>{
  fetchCount++;if(offline)throw Error('offline');if(!url.includes('/contents/'))return response({private:true,default_branch:'main'});
  if(opt.method==='PUT'){const req=JSON.parse(opt.body);if(conflict){conflict=false;return response({},409);}if(remote&&req.sha!=='sha'+revision)return response({},409);remote=JSON.parse(Buffer.from(req.content,'base64').toString()).payload;revision++;putCount++;if(afterPush){const fn=afterPush;afterPush=null;await fn();}return response({content:{sha:'sha'+revision}});}
  return remote?response({type:'file',sha:'sha'+revision,size:100,encoding:'base64',content:Buffer.from(JSON.stringify({schema:1,payload:remote})).toString('base64')}):response({},404);
 }});
 try{
  async function device(initial=fresh()){
   const db=await database();dbs.push(db);let state=clone(initial),allow=true;await writeSnapshot(db,state);await putGitHubConfig(db,cfg);
   const sync=createGitHubSync({getDB:()=>db,getState:()=>state,apply:async(next,opts)=>{await writeSnapshot(db,next,opts);state=next;},refreshLocal:async()=>{state=await readKey(db,'state');},canApply:()=>allow,validate,esc:String,confirmAction:()=>{throw Error('Must not ask to choose');},toast(){},onConnectionChange(){},otherBusy:()=>false});
   await sync.init();return {db,sync,get:()=>state,allow:x=>allow=x,edit:async fn=>{const next=clone(state);fn(next);reconcileCompanion(next);await writeSnapshot(db,next,{expected:state});state=next;}};
  }
  const a=await device(),b=await device();await a.sync.sync();await b.sync.sync();
  await a.edit(s=>{s.cards[0].back='GitHub';answer(s,100000,'a');});await a.sync.sync();
  await b.edit(s=>{s.cards[0].back='Phone';s.cards[0].note='keep';answer(s,200000,'b');});b.allow(false);await b.sync.sync();
  assert.equal(remote.cards[0].back,'GitHub');assert.equal(remote.cards[0].note,'keep');assert.equal(remote.logs.length,2);assert.equal(b.get().cards[0].back,'Phone');assert.ok((await listBackups(b.db)).length);
  assert.ok(!/data-github="(?:local|remote)"/.test(b.sync.panel()));assert.ok(!b.sync.panel().includes('Cần chọn bản'));
  await b.edit(s=>answer(s,300000,'b-next'));
  const requests=fetchCount;b.allow(true);await b.sync.flush();assert.equal(fetchCount,requests,'transition never waits for network');assert.equal(b.get().logs.length,3);assert.equal(b.get().cards[0].proficiency.attempts,3);
  await b.sync.sync();await a.sync.sync();assert.deepEqual(a.get(),b.get());assert.deepEqual(remote,b.get());
  const uploads=putCount;await b.sync.sync();assert.equal(putCount,uploads,'no repeated commits for identical state');
  offline=true;await a.edit(s=>answer(s,400000,'offline'));await a.sync.sync();assert.equal(remote.logs.length,3);assert.equal(a.get().logs.length,4);
  offline=false;conflict=true;await a.sync.sync();assert.equal(remote.logs.length,3);await a.sync.sync();assert.equal(remote.logs.length,4);
  // An answer recorded while the network upload is running remains queued.
  await a.edit(s=>answer(s,500000,'upload'));afterPush=()=>a.edit(s=>answer(s,600000,'during-upload'));await a.sync.sync();assert.equal(remote.logs.length,5);assert.equal(a.get().logs.length,6);await a.sync.sync();assert.equal(remote.logs.length,6);
  await b.sync.sync();assert.deepEqual(a.get(),b.get());assert.equal(b.get().cards[0].proficiency.attempts,6);
  assert.equal(b.get().companion.awards.length,1);assert.equal((await readKey(b.db,githubMetaKey)).revision,'sha'+revision);
  assert.ok(intervals.every(ms=>ms===15000));assert.ok(timers.some(ms=>ms<=2000));
  // Existing private changes on a previously unconnected phone require no selection.
  const old=fresh();old.cards.push({...old.cards[0],id:'phone-only',front:'pear'});const c=await device(old);await c.sync.sync();assert.ok(remote.cards.some(x=>x.id==='phone-only'));assert.equal(c.get().logs.length,6);
 }finally{for(const db of dbs)db.close();for(const [k,d]of original)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}
});
