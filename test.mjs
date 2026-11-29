import test from 'node:test';import assert from 'node:assert/strict';import {schedule,eligible,validate,dayKey} from './dist/core.js';
const card={id:'c',deckId:'d',front:'Q',back:'A',note:'',tags:'',seen:false,due:0,ease:2.5,reps:0,interval:0,lapses:0};
test('Successful recall progresses from one to six days',()=>{const first=schedule(card,2,1000);assert.equal(first.interval,1);assert.equal(schedule(first,2,1000).interval,6)});
test('Forgotten card returns in ten minutes and resets repetitions',()=>{const c=schedule({...card,reps:4,interval:30},0,1000);assert.equal(c.due,601000);assert.equal(c.reps,0);assert.equal(c.lapses,1)});
test('Ease never falls below 1.3',()=>{let c=card;for(let i=0;i<30;i++)c=schedule(c,0);assert.equal(c.ease,1.3)});
test('Daily new-card cap counts unique introductions globally, keeps overdue reviews',()=>{const s={settings:{newLimit:1},logs:[{cardId:'other',time:Date.now(),isNew:true}],cards:[card,{...card,id:'review',seen:true,due:0}]};assert.deepEqual(eligible(s).map(c=>c.id),['review'])});
test('Future reviews remain out of queue',()=>{assert.equal(eligible({settings:{newLimit:10},logs:[],cards:[{...card,seen:true,due:Date.now()+100000}]}).length,0)});
test('Backup rejects orphan cards and duplicate ids',()=>{const s={version:1,decks:[{id:'d',name:'Deck',subject:'',description:''}],cards:[card],logs:[],settings:{newLimit:20,goal:20}};assert.equal(validate(s),s);assert.throws(()=>validate({...s,cards:[card,card]}));assert.throws(()=>validate({...s,decks:[]}))});
test('Day key uses calendar date',()=>assert.match(dayKey(),/^\d{4}-\d{2}-\d{2}$/));
