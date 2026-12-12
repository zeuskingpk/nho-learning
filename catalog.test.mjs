import test from 'node:test';
import assert from 'node:assert/strict';
import {applyCatalog,newCatalogState} from './dist/catalog.js';
import {publicCatalog} from './dist/public-catalog.js';
import {validate} from './dist/core.js';
import {syncPlan} from './dist/sync-core.js';

const clone = value => structuredClone(value);
const empty = () => ({version:1,decks:[],cards:[],logs:[],settings:{newLimit:10,reviewLimit:100,goal:20}});
const english = publicCatalog.decks.find(d=>d.subject==='Từ vựng');
const mathChapters = publicCatalog.decks.filter(d=>d.subject.startsWith('Toán cao cấp A1'));
const progress = {seen:true,due:1900000000000,ease:1.7,reps:8,interval:41,lapses:4,consecutiveLapses:2,
  createdAt:1700000000000,schedulerVersion:1,proficiency:{score:62,attempts:9,correct:6,streak:2,
    lastAnswerAt:1800000000000,lastExposureAt:1790000000000,history:[]},customField:{keep:['unchanged']}};

test('fresh installation has the full public catalog with independent untouched progress',()=>{
  const first=newCatalogState(),second=newCatalogState();
  assert.equal(first.decks.length,publicCatalog.decks.length);assert.equal(first.cards.length,publicCatalog.cards.length);assert.deepEqual(first.logs,[]);
  assert.deepEqual(mathChapters.map(d=>first.cards.filter(c=>c.deckId===d.id).length),[23,57,99]);
  for(const c of first.cards){assert.equal(c.seen,false);assert.equal(c.reps,0);assert.equal(c.due,0);assert.equal(c.proficiency,undefined);}
  validate(first);
  first.cards[0].back='local edit';assert.notEqual(second.cards[0].back,first.cards[0].back);
});

test('public asset contains only study content, never personal progress or account fields',()=>{
  const deckKeys=new Set(['id','name','subject','description','englishSide']);
  const cardKeys=new Set(['id','deckId','front','back','note','tags','acceptedEnglish']);
  for(const d of publicCatalog.decks)for(const key of Object.keys(d))assert.ok(deckKeys.has(key),`unexpected public deck field ${key}`);
  for(const c of publicCatalog.cards)for(const key of Object.keys(c))assert.ok(cardKeys.has(key),`unexpected public card field ${key}`);
  for(const forbidden of ['logs','settings','email','exerciseAttempts','user_id','access_token'])assert.equal(publicCatalog[forbidden],undefined);
});

test('legacy topic decks merge into chapters while preserving IDs, content, progress and logs',()=>{
  const original=newCatalogState();delete original.publicCatalog;
  original.decks=original.decks.filter(d=>!mathChapters.some(ch=>ch.id===d.id));
  for(const legacy of publicCatalog.legacyDecks){
    const target=mathChapters.find(d=>d.id===legacy.targetId);
    original.decks.push({...target,id:legacy.id,name:legacy.name});
  }
  let index=0;
  for(const c of original.cards){
    const topics=publicCatalog.legacyDecks.filter(d=>d.targetId===c.deckId);
    if(topics.length)c.deckId=topics[index++%topics.length].id;
    Object.assign(c,clone(progress));
  }
  original.logs=[{cardId:original.cards[20].id,time:1800000000000,grade:0,isNew:false,customLog:'keep'}];
  original.settings.goal=27;original.exerciseAttempts=[];
  const before=clone(original),result=applyCatalog(original);
  assert.deepEqual(original,before,'input is not mutated');
  assert.equal(result.decks.length,publicCatalog.decks.length);assert.equal(result.cards.length,publicCatalog.cards.length);
  assert.deepEqual(result.logs,before.logs);assert.deepEqual(result.settings,before.settings);
  assert.deepEqual(result.exerciseAttempts,before.exerciseAttempts);
  for(const old of before.cards){
    const c=result.cards.find(c=>c.id===old.id);assert.ok(c);
    const expectedDeck=publicCatalog.legacyDecks.find(d=>d.id===old.deckId)?.targetId||old.deckId;
    assert.deepEqual(c,{...old,deckId:expectedDeck});
  }
  for(const chapter of mathChapters)assert.equal(result.decks.find(d=>d.id===chapter.id).name,chapter.name);
  validate(result);
});

function randomSeed(){
  const s=empty();
  const sampleDecks=publicCatalog.decks.filter(d=>['Từ vựng','Triết học','Toán học'].includes(d.subject));
  for(const [i,d] of sampleDecks.entries()){
    const id=`local-seed-${i}`;
    s.decks.push({...d,id,...(d.subject==='Triết học'?{name:'Học cách học',subject:'Kỹ năng'}:{})});
    for(const [j,c] of publicCatalog.cards.filter(c=>c.deckId===d.id&&!c.id.startsWith('materials-study-')).entries())s.cards.push({...c,id:`local-card-${i}-${j}`,deckId:id,...clone(progress)});
  }
  return s;
}

test('random-ID seed installations do not duplicate existing sample cards or reset progress',()=>{
  const input=randomSeed(),result=applyCatalog(input);
  assert.equal(input.cards.length,7);assert.equal(result.cards.length,publicCatalog.cards.length);assert.equal(result.decks.length,publicCatalog.decks.length);
  for(const old of input.cards)assert.deepEqual(result.cards.find(c=>c.id===old.id),old);
  assert.deepEqual(applyCatalog(result),result);
});

test('subsequent versions keep local edits and deleted cards/decks but add genuinely new content',()=>{
  const s=newCatalogState();
  const kept=s.cards.find(c=>c.deckId===english.id),removed=s.cards.find(c=>c.deckId===english.id&&c.id!==kept.id);
  const removedDeck=mathChapters[0];
  kept.front='my own question';kept.note='my own note';Object.assign(kept,clone(progress));
  s.decks.find(d=>d.id===english.id).name='My renamed deck';
  s.decks=s.decks.filter(d=>d.id!==removedDeck.id);
  s.cards=s.cards.filter(c=>c.id!==removed.id&&c.deckId!==removedDeck.id);
  const updated={...clone(publicCatalog),version:publicCatalog.version+1};
  updated.cards.find(c=>c.id===kept.id).front='Publisher changed question';
  updated.cards.push({...clone(updated.cards[0]),id:'brand-new-card',front:'A new question'});
  const result=applyCatalog(s,updated);
  assert.deepEqual(result.cards.find(c=>c.id===kept.id),kept);
  assert.equal(result.cards.find(c=>c.id===removed.id),undefined);
  assert.equal(result.decks.find(d=>d.id===removedDeck.id),undefined);
  assert.equal(result.cards.filter(c=>c.deckId===removedDeck.id).length,0);
  assert.equal(result.decks.find(d=>d.id===english.id).name,'My renamed deck');
  assert.ok(result.cards.find(c=>c.id==='brand-new-card'));
  assert.deepEqual(applyCatalog(result,updated),result);
  validate(result);
});

test('later catalog additions target the retained random-ID deck even after its local rename',()=>{
  const s=applyCatalog(randomSeed()),localEnglish=s.decks.find(d=>d.subject==='Từ vựng');
  localEnglish.name='English renamed by me';
  const updated={...clone(publicCatalog),version:publicCatalog.version+1};
  updated.cards.push({...clone(updated.cards.find(c=>c.deckId===english.id)),id:'new-seed-deck-card',front:'New content for old seed deck'});
  const result=applyCatalog(s,updated),added=result.cards.find(c=>c.id==='new-seed-deck-card');
  assert.ok(added,'new content should not be silently skipped');
  assert.equal(added.deckId,localEnglish.id);
  assert.equal(result.decks.filter(d=>d.subject==='Từ vựng').length,1);
  assert.deepEqual(applyCatalog(result,updated),result);
});

test('an older cloud snapshot gains public cards without acknowledging unsent catalog changes',()=>{
  const raw=randomSeed();raw.logs=[{cardId:raw.cards[0].id,time:1800000000000,grade:2,isNew:false}];
  const result=applyCatalog(raw),remote={revision:3,payload:raw};
  assert.deepEqual(result.logs,raw.logs);
  for(const card of raw.cards)assert.deepEqual(result.cards.find(c=>c.id===card.id),card);
  assert.equal(result.cards.length,publicCatalog.cards.length);
  assert.equal(syncPlan(result,remote,{owner:'owner',revision:3,base:raw},'owner'),'push');
  assert.deepEqual(raw.cards.length,7,'the acknowledged raw payload remains unchanged');
});
