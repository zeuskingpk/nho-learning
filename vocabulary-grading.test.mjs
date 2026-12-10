import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {gradeVocabulary,normalizeAnswer,oneEditApart,areHomophones,spellingDiff,validAssessment,SPELLING_PAIRS,HOMOPHONE_GROUPS} from './dist/vocabulary-grading.js';
import {assessmentFeedback} from './dist/grading-feedback.js';
import {migrateVocabulary} from './dist/vocabulary-model.js';
import {openLearningRecord,advanceLearningRecord,answerLearningRecord,persistLearningAnswer} from './dist/learning-session-store.js';
import {checkEnglish} from './dist/learning.js';
import {validate} from './dist/core.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {readKey,writeSnapshot,listBackups} from './dist/sync-store.js';
const now=Date.parse('2026-12-11T08:00:00Z');
const grade=(answer,expected,opts={})=>gradeVocabulary(answer,{expected,...opts});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function state(word='apple',step='L2'){
 const s=migrateVocabulary({version:1,settings:{goal:20,newLimit:10},decks:[{id:'en',name:'English',subject:'Tiếng Anh',description:'',englishSide:'front'}],
  cards:[word,'factory','garden'].map((front,i)=>({id:'c'+i,deckId:'en',front,back:'nghĩa '+i,note:'',tags:'',seen:i>0,due:123456789,ease:2.5,reps:i>0?4:0,interval:7,lapses:2,acceptedEnglish:''})),logs:[{cardId:'c1',time:now-50000,grade:2,isNew:false}]});
 s.cards[0].learning={...s.cards[0].learning,state:'learning',step,skillErrors:{meaning:2,listening:3,spelling:4}};
 return s;
}
function lesson(s,id='lesson') {const row=openLearningRecord(s,{id,deckId:'en',now});row.screen.listens=row.screen.question.kind==='L2'?1:0;s.vocabularySessions=[row];return row;}
const respond=(s,row,answer)=>answerLearningRecord(s,row,{token:row.screen.question.token,answer,now:now+1});

test('normalization ignores case, outer/repeated whitespace, width and curly apostrophes, without deleting accents or inner punctuation',()=>{
 for(const [a,b] of [[' ＡＰＰＬＥ! ','apple'],['take  \n part in','take part in'],['DON’T','don\'t']]){
  const result=grade(a,b);assert.equal(result.rating,'good');assert.equal(result.correct,true);assert.ok(validAssessment(result));
 }
 assert.equal(grade('café','cafe').rating,'again');assert.equal(grade('icecream','ice cream').rating,'again');
 assert.equal(grade('???','apple').reason,'empty');assert.equal(normalizeAnswer(' . '),'');
});
test('one-character tolerance applies only to single words of at least five letters and never marks a typo fully correct',()=>{
 for(const answer of ['appl','apples','applo','xapple','applf','aple']){
  const r=grade(answer,'apple');assert.equal(r.outcome,'typo',answer);assert.equal(r.rating,'hard');assert.equal(r.correct,false);assert.equal(r.skill,'spelling');
 }
 for(const [a,b] of [['bokk','book'],['appel','apple'],['apxlf','apple'],['take pat in','take part in'],['','apple'],['12345','apple'],['app le','apple']])assert.equal(grade(a,b).rating,'again',a);
 assert.equal(grade('horse','house').rating,'hard','distance one is partial credit, never semantic certainty');
});
test('bounded one-edit recognizer agrees with full Levenshtein on reproducible random strings',()=>{
 const distance=(a,b)=>{let p=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+Number(a[i-1]!==b[j-1]));p=q;}return p[b.length];};
 let n=123;const random=()=>{n=(n*1664525+1013904223)>>>0;return n;};const str=()=>Array.from({length:random()%12},()=>String.fromCharCode(97+random()%5)).join('');
 for(let i=0;i<1000;i++){const a=str(),b=str();assert.equal(oneEditApart(a,b),distance(a,b)===1,`${a}/${b}`);}
});
test('curated British/American spellings work both ways and inside phrases; explicit personal alternatives still take precedence',()=>{
 for(const [a,b] of SPELLING_PAIRS){assert.equal(grade(a,b).outcome,'variant');assert.equal(grade(b,a).rating,'good');}
 assert.equal(grade('favourite colour','favorite color').outcome,'variant');
 assert.equal(grade('take part in','participate',{acceptedEnglish:'join\ntake part in'}).outcome,'exact');
 assert.equal(grade('knew','new',{mode:'listening',acceptedEnglish:'knew'}).rating,'good');
 for(const [a,b] of [['advice','advise'],['quite','quiet'],['practise','practice'],['cheque','check'],['sise','size']])assert.notEqual(grade(a,b).outcome,'variant');
});
test('homophones receive Hard only in audio questions; meaning questions remain Again, even for one-letter pairs',()=>{
 for(const group of HOMOPHONE_GROUPS)for(const target of group)for(const input of group){
  if(target===input)continue;
  const heard=grade(input,target,{mode:'listening',listens:1});assert.equal(heard.outcome,'homophone');assert.equal(heard.rating,'hard');assert.equal(heard.correct,false);assert.equal(heard.skill,'spelling');
  const meaning=grade(input,target);assert.equal(meaning.rating,'again');assert.equal(meaning.reason,'wrong-meaning');assert.equal(meaning.skill,'meaning');
 }
 assert.equal(grade('complement','compliment').rating,'again','homophone meaning check runs before one-letter typo allowance');
 assert.equal(grade('they’re here','their here',{mode:'listening'}).outcome,'homophone');
 assert.equal(areHomophones('read','red'),false);assert.equal(areHomophones('our','are'),false);assert.equal(areHomophones('cot','caught'),false);
});
test('replays, visible hints and slow playback automatically lower exact answers to Hard without recording a skill error',()=>{
 assert.equal(grade('apple','apple',{mode:'listening',listens:1}).rating,'good');
 for(const opts of [{mode:'listening',listens:2},{hintUsed:true},{slowUsed:true}]){const r=grade('apple','apple',opts);assert.equal(r.rating,'hard');assert.equal(r.correct,true);assert.equal(r.skill,null);}
 const all=grade('apple','apple',{mode:'listening',listens:4,hintUsed:true,slowUsed:true});assert.deepEqual(all.support,['hint','replay','slow']);
});
test('spelling highlights reconstruct entered and expected strings, escape markup and bound large comparisons',()=>{
 for(const [a,b] of [['aple','apple'],['appple','apple'],['applo','apple'],['appel','apple'],['🧡abc','💚abc'],['','apple'],['apple',''],['a'.repeat(10000),'b'.repeat(10000)]]){
  const diff=spellingDiff(a,b);assert.equal(diff.map(x=>x.input).join(''),normalizeAnswer(a));assert.equal(diff.map(x=>x.expected).join(''),normalizeAnswer(b));
  if(a!==b)assert.ok(diff.some(x=>x.kind!=='same'));
 }
 const deletion=assessmentFeedback(grade('aple','apple'),esc);assert.equal(deletion.className,'partial');assert.match(deletion.body,/<ins>/);assert.match(deletion.body,/grade-gap/);assert.ok(!deletion.body.includes('Chính xác!'));
 const unsafe=assessmentFeedback(grade('<img src=x onerror=alert(1)>','apple'),esc);assert.ok(!unsafe.body.includes('<img'));assert.ok(unsafe.body.includes('&lt;'));
 const sound=assessmentFeedback(grade('here','hear',{mode:'listening'}),esc);assert.match(sound.body,/đúng âm/);assert.equal(sound.className,'partial');
});
test('invalid grading metadata is rejected while old sessions and logs remain valid and unchanged',()=>{
 const s=state();const row=lesson(s),before=structuredClone(s);validate(s);assert.deepEqual(migrateVocabulary(s),before);
 const old=respond(s,row,'apple');delete old.screen.result.assessment;delete old.queue.events.at(-1).assessment;s.vocabularySessions=[old];const legacy=structuredClone(s);validate(s);assert.deepEqual(s,legacy);
 const broken=structuredClone(s);broken.vocabularySessions[0].screen.result.assessment={version:9};assert.throws(()=>validate(broken));
 for(const mutate of [x=>x.rating='easy',x=>x.version=2,x=>x.correct=true,x=>x.support=['secret'],x=>x.input=123]){const result=grade('appl','apple');mutate(result);assert.equal(validAssessment(result),false);}
 assert.throws(()=>grade('a'.repeat(10001),'apple'));assert.throws(()=>grade('apple',''));assert.throws(()=>grade('apple','...'));assert.throws(()=>grade('apple','apple',{listens:5}));
});
test('partial credit persists once, tracks spelling without listening failure and preserves all old card/progress fields and logs',()=>{
 const s=state(),row=lesson(s),before=structuredClone(s);const updated=respond(s,row,'appl');persistLearningAnswer(s,updated);
 assert.equal(updated.queue.events.at(-1).rating,'hard');assert.equal(updated.queue.words[0].step,'L3');assert.equal(updated.queue.words[0].sessionErrors,0);
 assert.equal(updated.queue.words[0].skillErrors.spelling,1);assert.equal(s.cards[0].learning.skillErrors.spelling,5);assert.equal(s.cards[0].learning.skillErrors.listening,3);
 assert.equal(s.logs.at(-1).grade,1);assert.equal(s.logs.at(-1).correct,false);assert.equal(s.logs.at(-1).vocabularyGrade.outcome,'typo');
 assert.deepEqual(s.logs.slice(0,-1),before.logs);
 s.cards.forEach((c,i)=>{const {learning,...rest}=c;const {learning:oldLearning,...old}=before.cards[i];assert.deepEqual(rest,old);});
 const after=structuredClone(s);assert.throws(()=>persistLearningAnswer(s,updated));assert.deepEqual(s,after);validate(JSON.parse(JSON.stringify(s)));
 assert.equal(checkEnglish('appl',s.cards[0],s.decks[0]),false,'the old review grader is not silently changed in step 5');
});
test('a listening homophone advances to meaning recall without a listening miss, but a homophone in final recall cannot graduate',()=>{
 const s=state('stationary'),row=lesson(s),heard=respond(s,row,'stationery');persistLearningAnswer(s,heard);
 assert.equal(heard.queue.words[0].step,'L3');assert.equal(heard.queue.words[0].sessionErrors,0);assert.equal(s.cards[0].learning.skillErrors.listening,3);
 const q=structuredClone(heard);q.queue.phase='final';q.queue.current=null;q.queue.lastWordKey=null;q.queue.turn=0;q.queue.events=[];q.queue.words[0]={...q.queue.words[0],status:'ready',lastTurn:null,notBefore:0};
 const final=advanceLearningRecord(s,q,now+2);s.vocabularySessions=[final];const wrong=respond(s,final,'stationery');
 assert.equal(wrong.queue.words[0].status,'active');assert.equal(wrong.queue.words[0].step,'L2');assert.equal(wrong.queue.words[0].sessionErrors,1);assert.equal(wrong.screen.result.assessment.rating,'again');
});
test('a typo in the last recall records Hard graduation, never silently Good, without changing the existing due date',()=>{
 const s=state('apple','L3'),row=lesson(s);row.queue.current=null;row.queue.words[0].status='ready';row.queue.phase='final';const final=advanceLearningRecord(s,row,now);s.vocabularySessions=[final];
 const result=respond(s,final,'appl');persistLearningAnswer(s,result);assert.equal(result.queue.words[0].graduationRating,'hard');assert.equal(result.screen.result.graduated,true);assert.equal(s.cards[0].due,123456789);validate(s);
});
test('grading survives independent device merges, real IndexedDB round trips and existing protective backups',async()=>{
 const base=state();base.vocabularySessions=[];const local=structuredClone(base),remote=structuredClone(base);persistLearningAnswer(local,respond(local,lesson(local,'computer'),'appl'));persistLearningAnswer(remote,respond(remote,lesson(remote,'phone'),'applo'));
 const merged=mergeGitHubAuthority(base,local,remote);validate(merged);assert.equal(merged.vocabularySessions.length,2);assert.equal(merged.logs.filter(l=>l.vocabularyGrade?.rating==='hard').length,2);
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('grading-'+crypto.randomUUID(),1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 try{await writeSnapshot(db,base);await writeSnapshot(db,merged,{expected:base,backup:{local:base,remote,reason:'test'}});assert.deepEqual(await readKey(db,'state'),merged);assert.deepEqual((await listBackups(db))[0].local,base);await assert.rejects(writeSnapshot(db,local,{expected:base}));assert.deepEqual(await readKey(db,'state'),merged);}finally{db.close();}
});


test('normalizing a missing legacy accepted-answer field does not invalidate an unchanged current question',()=>{
 const s=state('apple','L3');delete s.cards[0].acceptedEnglish;
 const row=lesson(s);s.cards[0].acceptedEnglish='';
 const updated=respond(s,row,'aple');assert.equal(updated.screen.result.assessment.outcome,'typo');
 persistLearningAnswer(s,updated);validate(s);
});
