import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {syncPlan,same,validConfig,authRedirectUrl} from './dist/sync-core.js';
import {readKey,writeSnapshot,listBackups,isCurrentSnapshot} from './dist/sync-store.js';
const a={cards:[{id:'a',due:1}],decks:[{id:'d'}],logs:[],settings:{goal:20}};
const b={...a,logs:[{cardId:'a',time:2}]};
const meta={owner:'alice',revision:1,base:a};
test('first connection and account switch require an explicit data choice',()=>{
  assert.equal(syncPlan(a,{revision:1,payload:a},null,'alice'),'choose');
  assert.equal(syncPlan(b,{revision:1,payload:a},meta,'bob'),'choose');
});
test('offline progress pushes only if the remote baseline is unchanged',()=>{
  assert.equal(syncPlan(b,{revision:1,payload:a},meta,'alice'),'push');
  assert.equal(syncPlan(b,{revision:2,payload:{...a,settings:{goal:30}}},meta,'alice'),'conflict');
});
test('clean device receives imports and deletions; lost acknowledgments are idempotent',()=>{
  assert.equal(syncPlan(a,{revision:2,payload:{...a,cards:[]}},meta,'alice'),'pull');
  assert.equal(syncPlan(b,{revision:2,payload:b},meta,'alice'),'equal');
  assert.equal(syncPlan(b,null,meta,'alice'),'conflict');
});
test('comparison includes exercises and is independent of object key order',()=>{
  assert.ok(same({a:1,b:2},{b:2,a:1}));
  assert.ok(!same(a,{...a,exerciseAttempts:[{id:'attempt'}]}));
});
test('client configuration rejects server secrets and arbitrary hosts',()=>{
  assert.ok(validConfig({url:'https://demo.supabase.co',publishableKey:'sb_publishable_test'}));
  for(const publishableKey of ['sb_secret_foo','eyJhbGciOi',''])assert.ok(!validConfig({url:'https://demo.supabase.co',publishableKey}));
  assert.ok(!validConfig({url:'https://example.org',publishableKey:'sb_publishable_test'}));
});
async function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open(crypto.randomUUID(),1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
test('stale tab writes cannot overwrite the latest saved progress',async()=>{
  const db=await database();await writeSnapshot(db,a);await writeSnapshot(db,b,{expected:a});
  await assert.rejects(writeSnapshot(db,{...a,cards:[]},{expected:a}),/tab khác/);
  assert.deepEqual(await readKey(db,'state'),b);db.close();
});
test('cloud replacement stores state, baseline and recoverable backup together',async()=>{
  const db=await database();await writeSnapshot(db,a);
  await writeSnapshot(db,b,{expected:a,meta:{...meta,revision:2,base:b},backup:{local:a,remote:b}});
  assert.deepEqual(await readKey(db,'state'),b);assert.deepEqual((await readKey(db,'sync-meta')).base,b);
  assert.deepEqual((await listBackups(db))[0].local,a);db.close();
});
test('failed cloud replacement does not advance the baseline or write a false backup',async()=>{
  const db=await database();await writeSnapshot(db,b,{meta});
  await assert.rejects(writeSnapshot(db,a,{expected:a,meta:{...meta,revision:9},backup:{local:a}}));
  assert.deepEqual(await readKey(db,'sync-meta'),meta);assert.equal((await listBackups(db)).length,0);db.close();
});

test('email login preserves the deployed project path without route or query',()=>{
  assert.equal(authRedirectUrl('https://zeuskingpk.github.io/nho-learning/cloud-sync.js'), 'https://zeuskingpk.github.io/nho-learning/');
  assert.equal(authRedirectUrl('https://example.com/nested/app/cloud-sync.js?v=2#settings'), 'https://example.com/nested/app/');
});

test('idle tab is rejected before upload even when the shared baseline has advanced',async()=>{
  const db=await database();await writeSnapshot(db,a,{meta});
  const idle=structuredClone(a);
  await writeSnapshot(db,b,{expected:a,meta:{...meta,revision:2,base:b}});
  // Without the disk-state guard this old tab wrongly plans a push against revision 2.
  const shared=await readKey(db,'sync-meta');
  assert.equal(syncPlan(idle,{revision:2,payload:b},shared,'alice'),'push');
  assert.equal(await isCurrentSnapshot(db,idle),false);
  assert.equal(await isCurrentSnapshot(db,b),true);
  db.close();
});

test('fresh startup cannot overwrite a state saved by another opening tab',async()=>{
  const db=await database();
  await writeSnapshot(db,a,{expected:undefined});
  await assert.rejects(writeSnapshot(db,b,{expected:undefined}),/tab khác/);
  assert.deepEqual(await readKey(db,'state'),a);
  db.close();
});
