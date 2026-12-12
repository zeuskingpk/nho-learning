import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {organizeEnglish} from './dist/english-topics.js';

const catalog=JSON.parse(readFileSync(new URL('./dist/data/english/curriculum.json',import.meta.url)));
const deck=(id,name,extra={})=>({id,name,subject:'Tiếng Anh',description:'',englishSide:'front',...extra});
const card=(id,deckId,front,back,extra={})=>({id,deckId,front,back,note:'',tags:'',seen:false,due:0,reps:0,...extra});
test('existing decks join CEFR topics without changing cards, reviews or identity',()=>{
  const decks=[deck('own','Từ mình nhập',{englishSide:'back'}),deck('exam','TOEIC · Nhân sự và công việc'),
    deck('math','Toán',{subject:'Toán'}),deck('notes','Ngữ pháp',{englishSide:'off'})];
  const cards=[card('family','own','bố, cha','father',{seen:true,due:200,proficiency:{score:90}}),
    card('worker','exam','employee','nhân viên',{tags:'TOEIC, phần 1'}),card('travel','own','hộ chiếu','passport',{tags:'A2'}),
    card('unknown','own','thing','cái kia'),card('formula','math','a+b','c'),
    card('cloze','notes','They ___ ready','are')];
  const state={decks,cards,logs:[]},before=structuredClone(state);
  const groups=organizeEnglish(state,catalog,250);
  assert.equal(groups.get('identity').rows.filter(row=>row.card?.id==='family').length,1);
  assert.equal(groups.get('identity').rows.find(row=>row.card?.id==='family').mastery,90);
  assert.equal(groups.get('career').rows.find(row=>row.card?.id==='worker').level,'');
  assert.equal(groups.get('transport').rows.find(row=>row.card?.id==='travel').level,'A2');
  assert.equal(groups.get('other').rows[0].card.id,'unknown');
  assert.equal(groups.get('grammar-notes').rows[0].card.id,'cloze');
  assert.equal(new Set([...groups.values()].flatMap(group=>group.rows).flatMap(row=>row.card?[row.card.id]:[])).size,5);
  assert.deepEqual(state,before);
});
