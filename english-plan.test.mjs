import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnglishPlan,englishActivity,planEventId,planStatus} from './dist/english-plan.js';
import {englishReviewRows} from './dist/english-review-model.js';
import {validate} from './dist/core.js';
import {mergeGitHubAuthority} from './dist/github-authority.js';
import {mergeGitHubSnapshots} from './dist/github-core.js';
import {migrateVocabulary} from './dist/vocabulary-model.js';

const now=Date.parse('2026-12-12T12:00:00Z'), day=86400000;
function seed(){
  const cards=['apple','bread','chair','garden',' APPLE! ','flower'].map((front,index)=>({id:'c'+index,deckId:'d',front,back:'nghĩa '+index,note:'',tags:'',seen:index<3,due:index<2?now-day:now+day,ease:2.5,reps:index<3?2:0,interval:3,lapses:0}));
  return migrateVocabulary({version:1,settings:{newLimit:10,englishNewLimit:1,goal:20},decks:[{id:'d',name:'English',subject:'Tiếng Anh',description:'',englishSide:'front'}],cards,logs:[
    {eventId:'wrong',cardId:'c2',format:'write',correct:false,time:now-10000,grade:0,isNew:false}
  ]});
}
const build=(s,minutes=20)=>createEnglishPlan(s,englishReviewRows(s,now),{id:'p',minutes,now});
function answer(plan,index,id=planEventId(plan,index)){
  return {eventId:id,cardId:plan.items[index].cardId,time:now,grade:2,isNew:false,correct:true,
    format:plan.items[index].format==='listen'?undefined:'write',durationMs:30000};
}
test('plans prioritize due and mistakes, deduplicate spelling across cards and respect daily quota',()=>{
  const s=seed(), before=structuredClone(s), plan=build(s);
  assert.deepEqual(plan.items.map(item=>item.reason),['due','due','mistake','new']);
  assert.equal(plan.items.filter(i=>i.reason==='new').length,1);
  assert.deepEqual(build(s,2).items.map(item=>item.reason),['due','due']);
  assert.deepEqual(s,before);
  s.settings.englishNewLimit=0;
  assert.equal(build(s).items.some(item=>item.reason==='new'),false);
});
test('a saved plan resumes only remaining items after reload, and legacy backups stay valid',()=>{
  const s=seed();validate(s);const before=structuredClone(s.cards), plan=build(s);
  s.englishPlans=[plan];s.logs.push(answer(plan,0),{...answer(plan,1,planEventId(plan,1)+':skip'),correct:undefined,exposure:true,englishPlanSkipped:true,grade:0});
  const copy=JSON.parse(JSON.stringify(s));validate(copy);
  const result=planStatus(copy.englishPlans[0],copy,englishReviewRows(copy,now));
  assert.deepEqual(result.remaining.map(x=>x.index),[2,3]);assert.equal(result.answered,1);assert.equal(result.skipped,1);
  assert.deepEqual(copy.cards,before);
  assert.throws(()=>validate({...copy,englishPlans:[{...plan,items:[plan.items[0],plan.items[0]]}]}));
});
test('dashboard counts available evidence separately by skill and ignores introductions and other subjects',()=>{
  const s=seed();
  const push=(data)=>s.logs.push({eventId:String(s.logs.length),cardId:'c0',time:now-500,grade:2,isNew:false,...data});
  push({learningKind:'L1',correct:true,durationMs:30000});push({learningKind:'L2',correct:false,durationMs:30000});
  push({learningKind:'L0',exposure:true,correct:true});push({cardId:'not-english',correct:true,format:'write'});
  push({learningKind:'final',correct:true,time:now-8*day});
  const [daily,weekly,monthly]=englishActivity(s,englishReviewRows(s,now),now);
  assert.equal(daily.minutes,1);assert.deepEqual(daily.skills,{meaning:{total:1,correct:1},write:{total:1,correct:0},listen:{total:1,correct:0}});
  assert.equal(weekly.answered,3);assert.equal(monthly.answered,4);
});
test('sync preserves independent plans and favors an actual answer over a concurrent skip',()=>{
  const base=seed(),p=build(base);base.englishPlans=[p];
  const left=structuredClone(base),right=structuredClone(base);
  left.logs.push(answer(p,0));right.logs.push({...answer(p,0,planEventId(p,0)+':skip'),correct:undefined,englishPlanSkipped:true,exposure:true});
  right.englishPlans.push({...p,id:'phone'});
  const merged=mergeGitHubSnapshots(base,left,right)||mergeGitHubAuthority(base,left,right);
  validate(merged);assert.equal(merged.englishPlans.length,2);assert.equal(planStatus(p,merged,englishReviewRows(merged,now)).answered,1);
  right.logs.push({...answer(p,0),correct:false,time:now+100});
  assert.equal(mergeGitHubSnapshots(base,left,right),null);
  assert.equal(mergeGitHubAuthority(base,left,right).logs.filter(l=>l.eventId===planEventId(p,0)).length,1);
});
