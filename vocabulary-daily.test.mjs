import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyVocabulary, recordIntroduction, dueVocabulary} from './dist/vocabulary-daily.js';
import {createLearningSession} from './dist/learning-queue.js';
import {openLearningRecord,advanceLearningRecord,answerLearningRecord,persistLearningAnswer} from './dist/learning-session-store.js';
import {migrateVocabulary} from './dist/vocabulary-model.js';
import {validate} from './dist/core.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {englishReviewRows} from './dist/english-review-model.js';

const DAY=86400000, now=Date.parse('2026-12-12T16:55:00Z');
function seed(limit=undefined) {
  const make=(id,front,deckId='en')=>({id,deckId,front,back:`nghĩa ${id}`,note:'',tags:'',seen:false,due:0,ease:2.5,reps:0,lapses:0,interval:0});
  return migrateVocabulary({version:1,decks:['en','en2'].map(id=>({id,name:'Tiếng Anh '+id,subject:'Tiếng Anh',description:'',englishSide:'front'})),
    settings:{goal:20,newLimit:2,...(limit===undefined?{}:{englishNewLimit:limit})},logs:[],
    cards:[make('apple','apple'),make('bread','bread'),make('chair','chair'),make('again',' APPLE! ','en2'),make('flower','flower','en2')]});
}
const l0=(id,key,token=id)=>({kind:'L0',cardId:id,wordKey:key,token});
function visit(s,cardId,key,time=now,token=cardId){recordIntroduction(s,l0(cardId,key,token),time);}

test('new English setting defaults to 10, reads legacy settings unchanged and validates new bounds',()=>{
 const old=seed(),copy=structuredClone(old);
 assert.equal(dailyVocabulary(old,now).limit,10); assert.deepEqual(old,copy);validate(old);
 assert.equal(dailyVocabulary(seed(0),now).remaining,0);validate(seed(0));validate(seed(1000));
 for(const cap of [-1,1001,3.5,'10'])assert.throws(()=>validate(seed(cap)),/Giới hạn từ mới/);
});

test('opening a word counts only once across decks and across midnight, including finishing L0 on the next day',()=>{
 const s=seed(1),original=structuredClone(s.cards);
 visit(s,'apple','apple');visit(s,'again','apple',now+2000);
 let daily=dailyVocabulary(s,now+3000);assert.equal(daily.used,1);assert.equal(daily.remaining,0);assert.equal(s.logs.length,1);
 assert.throws(()=>visit(s,'bread','bread',now+5000));
 const midnight=Date.parse('2026-12-12T17:00:00Z');
 s.logs.push({eventId:'complete',cardId:'apple',time:midnight,phase:'learning',exposure:true,isNew:false,learningKind:'L0',grade:2});
 daily=dailyVocabulary(s,midnight);assert.equal(daily.used,0);assert.equal(daily.remaining,1);
 assert.ok(daily.introduced.has('apple'));visit(s,'bread','bread',midnight);
 assert.equal(dailyVocabulary(s,midnight).used,1);assert.deepEqual(s.cards,original);validate(s);
});

test('a limit of 0 and a lower cap preserve resumed work including opened L0; unseen L0 entries remain available tomorrow',()=>{
 const s=seed(2);s.cards[2].learning={...s.cards[2].learning,state:'learning',step:'L2'};
 let quota=dailyVocabulary(s,now);
 const old=openLearningRecord(s,{id:'a',deckId:'en',now,daily:quota});
 assert.equal(old.screen.question.kind,'L2');assert.equal(old.queue.words.length,3);
 visit(s,'apple','apple');s.settings.englishNewLimit=0;
 quota=dailyVocabulary(s,now);
 const updated=advanceLearningRecord(s,old,now,Math.random,quota);
 assert.deepEqual(updated.queue.words.map(x=>x.cardId),['chair','apple']);
 assert.equal(updated.screen.question.token,old.screen.question.token);
 assert.equal(s.cards[1].learning.state,'new');
 const after=openLearningRecord(s,{id:'b',deckId:'en2',now,daily:quota});
 assert.deepEqual(after.queue.words.map(x=>x.cardId),['again']);
 s.settings.englishNewLimit=2;
 assert.ok(createLearningSession(s,{id:'c',deckId:'en',now:now+DAY,daily:dailyVocabulary(s,now+DAY)}).words.some(x=>x.cardId==='bread'));
});

test('only studied due words count in the backlog and threshold blocks new entries only above three times the limit',()=>{
 const s=seed(1);
 for(const [i,card] of s.cards.slice(0,4).entries())Object.assign(card,{seen:true,due:now-(i+1)*60000,interval:1,reps:1,learning:{...card.learning,state:'review',step:null}});
 const before=structuredClone(s);
 assert.equal(dueVocabulary(englishReviewRows(s,now),now).length,4);
 let daily=dailyVocabulary(s,now);assert.equal(daily.backlog,true);
 assert.equal(openLearningRecord(s,{id:'locked',now,deckId:'en2',daily}).queue.words.length,0);
 s.cards[0].due=now+60000; daily=dailyVocabulary(s,now);assert.equal(daily.due,3);assert.equal(daily.backlog,false);
 assert.deepEqual(openLearningRecord(s,{id:'open',now,deckId:'en2',daily}).queue.words.map(x=>x.cardId),['flower']);
 assert.deepEqual(s.cards.slice(1),before.cards.slice(1));
});

test('synchronized introductions from both devices stay distinct but count the same word once',()=>{
 const base=seed(2),local=structuredClone(base),remote=structuredClone(base);
 visit(local,'apple','apple',now,'computer:1');visit(remote,'again','apple',now,'phone:1');visit(remote,'flower','flower',now,'phone:2');
 const merged=mergeGitHubAuthority(base,local,remote); validate(merged);
 assert.equal(merged.logs.length,3);assert.equal(dailyVocabulary(merged,now).used,2);assert.equal(dailyVocabulary(merged,now).remaining,0);
 assert.deepEqual(merged.cards,base.cards);
});

test('answer and budget changes keep prior answered tokens when later unshown words are removed',()=>{
 const s=seed(2),daily=dailyVocabulary(s,now), row=openLearningRecord(s,{id:'learn',deckId:'en',now,daily});
 s.vocabularySessions=[row];recordIntroduction(s,row.screen.question,now,daily);
 const answered=answerLearningRecord(s,row,{token:row.screen.question.token,now:now+1000});persistLearningAnswer(s,answered);
 s.settings.englishNewLimit=1;
 const next=advanceLearningRecord(s,answered,now+1000,Math.random,dailyVocabulary(s,now+1000));
 s.vocabularySessions=[next];validate(s);
 assert.equal(next.queue.turn,1);assert.equal(next.queue.events[0].token,row.screen.question.token);
 assert.equal(next.queue.words.length,1);
 assert.equal(s.cards.find(card=>card.id!==row.screen.question.cardId).learning.state,'new');
});
