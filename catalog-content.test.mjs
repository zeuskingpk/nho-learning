import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {publicCatalog as catalog} from './dist/public-catalog.js';
import {applyCatalog,newCatalogState} from './dist/catalog.js';
import {checkEnglish,englishPrompt} from './dist/learning.js';
import {validate} from './dist/core.js';
const toeic=catalog.cards.filter(c=>c.id.startsWith('toeic-'));
const math=catalog.cards.filter(c=>c.id.startsWith('kma-a1-ch3-')||c.id.startsWith('kma-a1-ch2-taylor-'));

test('PDF imports have complete source references, unique IDs and correct study directions',()=>{
  assert.equal(toeic.length,549);assert.equal(math.length,126);
  assert.equal(catalog.decks.filter(d=>d.id.startsWith('toeic-part-')).length,18);
  assert.equal(new Set(catalog.cards.map(c=>c.id)).size,catalog.cards.length);
  const keys=new Set();
  for(const c of [...toeic,...math]){
    assert.ok(c.front.trim()&&c.back.trim());
    assert.match(c.note,/Nguồn: .*\.pdf · .*trang \d+/);
    assert.doesNotMatch(c.front+c.back+c.note,/\uFFFD|\u0000/);
    const key=c.front+'\n'+c.back;assert.ok(!keys.has(key),`duplicate ${key}`);keys.add(key);
    const deck=catalog.decks.find(d=>d.id===c.deckId);assert.ok(deck);
    if(toeic.includes(c)){
      assert.equal(englishPrompt(c,deck).question,c.back);
      assert.ok(checkEnglish(c.front,c,deck));
      assert.doesNotMatch(c.front,/ʌ|ɪ|ˈ|→|><|\(v\)|\(adj\)/);
      for(const alias of c.acceptedEnglish.split('\n').filter(Boolean))assert.ok(checkEnglish(alias,c,deck));
    }else assert.equal(englishPrompt(c,deck),null);
  }
});

test('every imported mathematical expression renders with the shipped KaTeX',()=>{
  const sandbox={};vm.runInNewContext(fs.readFileSync(new URL('./dist/vendor/katex.min.js',import.meta.url),'utf8'),sandbox);
  let count=0;
  for(const c of math)for(const field of ['front','back']){
    const text=c[field];assert.equal((text.match(/\$/g)||[]).length%2,0,c.id);
    for(const match of text.matchAll(/\$([^$]+)\$/g)){
      assert.doesNotThrow(()=>sandbox.katex.renderToString(match[1],{throwOnError:true,strict:'error'}),`${c.id}: ${match[1]}`);count++;
    }
  }
  assert.ok(count>200);
});

test('catalog v1 upgrade retains custom cards, deleted cards and existing study history',()=>{
  const current=newCatalogState();
  const isNew=c=>c.id.startsWith('materials-study-')||c.id.startsWith('toeic-')||c.deckId==='toeic650-topics'||c.id.startsWith('kma-a1-ch3-')||c.id.startsWith('kma-a1-ch2-taylor-');
  const old={...current,cards:current.cards.filter(c=>!isNew(c)),decks:current.decks.filter(d=>!d.id.startsWith('toeic-')&&d.id!=='kma-a1-ch3-integrals'&&d.id!=='toeic650-topics')};
  assert.equal(old.cards.length,60);
  old.publicCatalog={version:1,cards:old.cards.map(c=>c.id),decks:old.decks.map(d=>d.id)};
  old.cards[0]={...old.cards[0],front:'Nội dung đã chỉnh riêng',seen:true,reps:9,due:1900000000000,interval:35,lapses:2,proficiency:{score:79,attempts:11,correct:9,streak:4,lastAnswerAt:1800000000000,lastExposureAt:1800000000000,history:[]}};
  const removed=old.cards.pop();
  old.cards.push({...old.cards[0],id:'private-added-card',front:'Thẻ của riêng mình'});
  old.logs=[{cardId:old.cards[0].id,time:1800000000000,grade:2,isNew:false}];
  const before=structuredClone(old),next=applyCatalog(old);
  assert.deepEqual(old,before);
  for(const c of old.cards)assert.deepEqual(next.cards.find(n=>n.id===c.id),c);
  assert.equal(next.cards.find(c=>c.id===removed.id),undefined);
  assert.deepEqual(next.logs,old.logs);
  assert.equal(next.cards.length,old.cards.length+696+catalog.cards.filter(c=>c.deckId==='toeic650-topics').length);
  assert.deepEqual(applyCatalog(next),next);validate(next);
});


test('TOEIC topic imports retain a learner card with the same meaning in the reverse direction',()=>{
  const imported=catalog.cards.find(c=>c.deckId==='toeic650-topics'&&c.tags==='transport');
  const customDeck={id:'private-english',name:'My English',subject:'Tiếng Anh',englishSide:'back'};
  const customCard={id:'private-word',deckId:customDeck.id,front:imported.back,back:imported.front.toUpperCase(),seen:true,reps:7};
  const result=applyCatalog({version:1,decks:[customDeck],cards:[customCard],logs:[]});
  assert.deepEqual(result.cards.find(c=>c.id===customCard.id),customCard);
  assert.ok(!result.cards.some(c=>c.id===imported.id));
  assert.deepEqual(applyCatalog(result),result);
});
