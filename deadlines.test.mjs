import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {validDeadline,deadlineProgress,DAY} from './dist/deadline-core.js';
import {newCatalogState,applyCatalog} from './dist/catalog.js';
import {validate} from './dist/core.js';
import {proficiency,recordAnswer} from './dist/adaptive.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {createGitHubTransport} from './dist/github-core.js';
import {writeSnapshot,readKey} from './dist/sync-store.js';
const clone=x=>structuredClone(x),date='2026-12-20';
const deck={id:'d',deadline:{date,warningDays:3}},end=Date.parse('2026-12-21T00:00:00+07:00');
const card=(score,attempts=1,id='c')=>({id,deckId:'d',proficiency:{score,attempts}});
test('deadline dates validate real calendar days, warning window and legacy absence',()=>{
 for(const x of [undefined,null,{date,warningDays:3},{date:'2028-02-29',warningDays:1}])assert.ok(validDeadline(x));
 for(const x of [{date:'2026-02-29',warningDays:3},{date:'2026-04-31',warningDays:3},{date,warningDays:0},{date,warningDays:31},{date,warningDays:1.5},{date:'invalid',warningDays:3}])assert.equal(validDeadline(x),false);
 assert.equal(deadlineProgress({id:'d'},[]),null);
 const s=newCatalogState();assert.equal(validate(s),s);s.decks[0].deadline={date:'2026-02-29',warningDays:3};assert.throws(()=>validate(s),/Deadline/);
});
test('red warnings start at threshold, include due day and switch at Vietnam midnight',()=>{
 const cards=[card(20)];
 assert.equal(deadlineProgress(deck,cards,end-3*DAY-1).status,'active');
 assert.equal(deadlineProgress(deck,cards,end-3*DAY).status,'urgent');
 assert.equal(deadlineProgress(deck,cards,end-1).daysLeft,1);
 assert.equal(deadlineProgress(deck,cards,end-1).status,'urgent');
 assert.equal(deadlineProgress(deck,cards,end).status,'overdue');
 assert.equal(deadlineProgress(deck,cards,end+DAY).daysLeft,0);
});
test('completion requires every current card at 85 percent; failures and new cards reopen progress',()=>{
 assert.equal(deadlineProgress(deck,[],end).complete,false);
 assert.equal(deadlineProgress(deck,[card(100,0)],end).complete,false);
 const cards=[card(85),card(100,2,'c2'),{...card(0),id:'other',deckId:'other'}];
 let p=deadlineProgress(deck,cards,end);assert.equal(p.total,2);assert.equal(p.percent,100);assert.equal(p.status,'complete');
 cards[0].proficiency.score=84;p=deadlineProgress(deck,cards,end);assert.equal(p.mastered,1);assert.equal(p.status,'overdue');
 cards[0].proficiency.score=85;cards.push(card(0,0,'new'));p=deadlineProgress(deck,cards,end-2*DAY);assert.equal(p.remaining,1);assert.equal(p.perDay,1);assert.equal(p.status,'urgent');
});
test('deadline edit and reviews from two devices merge; null removal and catalog upgrades preserve progress',()=>{
 const base=newCatalogState(),local=clone(base),remote=clone(base);
 local.decks[0].deadline={date,warningDays:3};remote.decks[0].name='Tên bộ trên điện thoại';
 remote.cards[0]=recordAnswer(remote.cards[0],{correct:true,format:'write',now:1800000000000});
 remote.logs.push({cardId:remote.cards[0].id,eventId:'phone-answer',time:1800000000000,grade:2,isNew:true,scheduler:'adaptive',correct:true,format:'write'});
 const merged=mergeGitHubAuthority(base,local,remote);validate(merged);
 assert.deepEqual(merged.decks[0].deadline,local.decks[0].deadline);assert.equal(merged.decks[0].name,remote.decks[0].name);assert.deepEqual(merged.cards,remote.cards);assert.deepEqual(merged.logs,remote.logs);
 assert.deepEqual(applyCatalog(merged).decks,merged.decks);
 const cleared=clone(merged);cleared.decks[0].deadline=null;
 const phone=clone(merged);phone.decks[0].description='Ghi chú mới';
 const result=mergeGitHubAuthority(merged,cleared,phone);assert.equal(result.decks[0].deadline,null);assert.equal(result.decks[0].description,'Ghi chú mới');
 assert.deepEqual(result.cards,merged.cards);assert.deepEqual(result.logs,merged.logs);
 const conflicting=clone(merged);conflicting.decks[0].deadline={date:'2026-12-25',warningDays:2};
 assert.deepEqual(mergeGitHubAuthority(merged,cleared,conflicting).decks[0].deadline,conflicting.decks[0].deadline);
});
test('deadlines round-trip through private GitHub payload, JSON backup and independent device storage',async()=>{
 const s=newCatalogState();s.decks[0].deadline={date,warningDays:3};let saved;
 const transport=createGitHubTransport({owner:'test-user',repo:'private-data',token:'test-only-token-not-real-0000'},async(url,options)=>{
   if(!url.includes('/contents/'))return new Response(JSON.stringify({private:true,default_branch:'main'}),{status:200});
   if(options.method==='PUT'){saved=JSON.parse(options.body);return new Response(JSON.stringify({content:{sha:'version2'}}),{status:200});}
   return new Response(JSON.stringify({type:'file',sha:'version2',size:100,encoding:'base64',content:saved.content}),{status:200});
 });
 await transport.push(s,'version1');const remote=await transport.read();validate(remote.payload);assert.deepEqual(remote.payload,s);
 const restored=validate(JSON.parse(JSON.stringify(remote.payload)));assert.deepEqual(restored.decks[0].deadline,s.decks[0].deadline);
 for(const suffix of ['desktop','phone']){
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('deadline-test-'+suffix,1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
   await writeSnapshot(db,restored);assert.deepEqual((await readKey(db,'state')).decks[0].deadline,s.decks[0].deadline);db.close();
 }
});
