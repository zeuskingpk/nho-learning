import test from 'node:test';
import assert from 'node:assert/strict';
import {recordAnswer,proficiency,validProficiency,priorityWeight} from './dist/adaptive.js';
import {validate} from './dist/core.js';
import {newCatalogState} from './dist/catalog.js';
const fresh=()=>newCatalogState().cards[0];
test('right-swipe recall grows mastery and spaces reviews; left-swipe recall reduces mastery and schedules early review',()=>{
 let c=fresh(),now=100000;const intervals=[];
 for(let i=0;i<10;i++){c=recordAnswer(c,{correct:true,format:'flash',now});intervals.push(c.interval);now+=86400000;}
 assert.equal(c.proficiency.correct,10);assert.equal(c.proficiency.attempts,10);assert.equal(c.proficiency.score,100);assert.ok(intervals.at(-1)>intervals[0]);
 const wrong=recordAnswer(c,{correct:false,format:'flash',now});assert.equal(wrong.due,now+600000);assert.ok(wrong.proficiency.score<c.proficiency.score);assert.equal(wrong.consecutiveLapses,1);assert.equal(wrong.lapses,c.lapses+1);assert.ok(priorityWeight(wrong,[],now)>priorityWeight(c,[],now));
 const wrongAgain=recordAnswer(wrong,{correct:false,format:'flash',now:now+70000});assert.equal(wrongAgain.consecutiveLapses,2);
 const right=recordAnswer(wrongAgain,{correct:true,format:'flash',now:now+140000});assert.equal(right.consecutiveLapses,0);
});
test('swipe results survive backup and validation along with old mcq/write history',()=>{
 const s=newCatalogState();let c=s.cards[0];for(const [i,format]of ['mcq','write','flash'].entries())c=recordAnswer(c,{correct:i!==2,format,now:100000+i*70000});
 s.cards[0]=c;assert.ok(validProficiency(c.proficiency));assert.deepEqual(validate(JSON.parse(JSON.stringify(s))),s);
});
test('rapid repeated swipes do not inflate mastery and never mutate the previous card',()=>{
 const before=fresh(),copy=structuredClone(before);const once=recordAnswer(before,{correct:true,format:'flash',now:100000});const twice=recordAnswer(once,{correct:true,format:'flash',now:100010});assert.equal(proficiency(once).score,proficiency(twice).score);assert.deepEqual(before,copy);
});
