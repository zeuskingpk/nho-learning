import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {automaticPlan,untouchedCatalog,mergeIndependent} from './dist/sync-auto.js';
import {newCatalogState} from './dist/catalog.js';
import {migrateLearning} from './dist/learning.js';
import {migrateStage1} from './dist/scheduler.js';
import {writeSnapshot,readKey,acknowledgeSnapshot} from './dist/sync-store.js';
const fresh=()=>migrateStage1(migrateLearning(newCatalogState()),123);
const clone=structuredClone;
test('new phone automatically downloads existing account; private edits still require choice',()=>{
 const l=fresh(),r={revision:2,payload:{...l,logs:[{cardId:l.cards[0].id,time:1}]}};
 assert.ok(untouchedCatalog(l));assert.equal(automaticPlan(l,r,null,'a'),'pull');
 l.cards[0].front='my edit';assert.equal(automaticPlan(l,r,null,'a'),'choose');
 assert.equal(automaticPlan(l,null,null,'a'),'push');
 assert.equal(automaticPlan(fresh(),r,{owner:'b'},'a'),'choose');
});
test('independent card changes and review logs merge without resetting either device',()=>{
 const b=fresh(),l=clone(b),r=clone(b);l.cards[0].due=100;l.cards[0].seen=true;r.cards[1].back='edit';
 l.logs=[{cardId:l.cards[0].id,time:1}];r.logs=[{cardId:r.cards[1].id,time:2}];
 const m=mergeIndependent(b,l,r);assert.equal(m.cards[0].due,100);assert.equal(m.cards[1].back,'edit');assert.equal(m.logs.length,2);assert.equal(b.logs.length,0);
});
test('deletions survive and conflicting same-card changes are never guessed',()=>{
 const b=fresh(),l=clone(b),r=clone(b);l.cards.shift();r.cards[1].back='edit';
 const m=mergeIndependent(b,l,r);assert.equal(m.cards.length,b.cards.length-1);assert.equal(m.cards[0].back,'edit');
 r.cards[0].back='other';assert.equal(mergeIndependent(b,l,r),null);
});
test('deleting a deck while another device adds a card is a conflict',()=>{
 const b=fresh(),l=clone(b),r=clone(b),id=b.decks[0].id;l.decks=l.decks.filter(x=>x.id!==id);l.cards=l.cards.filter(x=>x.deckId!==id);
 r.cards.push({...r.cards[0],id:'new-card',deckId:id});assert.equal(mergeIndependent(b,l,r),null);
});
async function dbOpen(){return new Promise(resolve=>{const r=indexedDB.open(crypto.randomUUID(),1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);});}
test('upload acknowledgement during a lesson preserves newer answers and leaves them dirty',async()=>{
 const db=await dbOpen(),b=fresh(),next=clone(b);next.cards[0].due=200;
 await writeSnapshot(db,b);await writeSnapshot(db,next,{expected:b});
 await acknowledgeSnapshot(db,{owner:'a',revision:1,base:b},null);
 assert.deepEqual(await readKey(db,'state'),next);assert.deepEqual((await readKey(db,'sync-meta')).base,b);
 assert.equal(automaticPlan(next,{revision:1,payload:b},await readKey(db,'sync-meta'),'a'),'push');db.close();
});
test('acknowledgements cannot cross an unexpected account switch or regress revisions',async()=>{
 const db=await dbOpen(),b=fresh();await writeSnapshot(db,b,{meta:{owner:'a',revision:5,base:b}});
 await assert.rejects(acknowledgeSnapshot(db,{owner:'b',revision:1,base:b}));
 await acknowledgeSnapshot(db,{owner:'a',revision:4,base:b});assert.equal((await readKey(db,'sync-meta')).revision,5);
 await acknowledgeSnapshot(db,{owner:'b',revision:1,base:b},'a');assert.equal((await readKey(db,'sync-meta')).owner,'b');db.close();
});
