import {vnStudyDay} from './english-review-model.js';
import {dailyVocabulary,dueVocabulary,isFreshVocabulary} from './vocabulary-daily.js';
import {normalizeAnswer} from './vocabulary-grading.js';

const DAY=86400000;
const idOk=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
export const validPlanMinutes=minutes=>Number.isInteger(minutes)&&minutes>=1&&minutes<=120;
export const planEventId=(plan,index)=>`english-plan:${plan.id}:${index}`;

export function vocabularySkillFor(log){
  if(log.exposure||typeof log.correct!=='boolean')return null;
  if(log.sentencePractice)return log.sentencePractice==='dictation'?'listen':'write';
  if(log.learningFormat==='meaning')return 'meaning';
  if(log.learningKind==='L2'||log.englishPractice?.format==='listen')return 'listen';
  if(log.learningKind==='L1'||log.format==='mcq')return 'meaning';
  if (['L3','final','review','practice'].includes(log.learningKind)||log.englishPractice?.format==='write'||log.format==='write')return 'write';
  return null;
}

export function englishActivity(state,rows,now){
  const ids=new Set(rows.map(row=>row.card.id));
  const bounds=[0,6,29].map(days=>vnStudyDay(now-days*DAY));
  const today=bounds[0];
  const periods=bounds.map(()=>({minutes:0,answered:0,skills:Object.fromEntries(['meaning','write','listen'].map(key=>[key,{total:0,correct:0}]))}));
  for(const log of state.logs){
    if(!ids.has(log.cardId)||!Number.isFinite(log.time)||log.time<0||log.time>now||log.exposure)continue;
    const day=vnStudyDay(log.time), skill=vocabularySkillFor(log);
    for(const [i,period] of periods.entries()){
      if(day<bounds[i]||day>today)continue;
      if(Number.isFinite(log.durationMs)&&log.durationMs>0)period.minutes+=log.durationMs/60000;
      if(!skill)continue;
      period.answered++;
      period.skills[skill].total++;
      period.skills[skill].correct+=Number(log.correct);
    }
  }
  return periods;
}

export function createEnglishPlan(state,rows,{id,minutes,now,newInPlan=true}){
  if(!idOk(id)||!validPlanMinutes(minutes))throw Error('Chọn thời lượng từ 1 đến 120 phút.');
  const quota=dailyVocabulary(state,now,rows);
  const due=dueVocabulary(rows,now);
  const weak=rows.filter(row=>row.pending);
  const practiced=rows.filter(row=>!isFreshVocabulary(row,quota));
  const {skills}=englishActivity(state,rows,now)[2];
  const errorRate=skill=>skills[skill].total?1-skills[skill].correct/skills[skill].total:0;
  const items=[], seen=new Set();
  let newSlots=!newInPlan||quota.backlog?0:quota.remaining;
  function add(source, reason, getFormat){
    for(const row of source){
      if(items.length>=minutes)break;
      const word=normalizeAnswer(row.word.word);
      if(!word||seen.has(word))continue;
      const fresh=isFreshVocabulary(row,quota);
      if(fresh&&!newSlots)continue;
      seen.add(word);
      if(fresh)newSlots--;
      items.push({cardId:row.card.id,format:!newInPlan?'write':fresh?'listen':getFormat(row),reason});
    }
  }
  add(due,'due',()=>items.length%2?'listen':'write');
  add(weak,'mistake',row=>row.pending.learningKind==='L2'||row.pending.englishPractice?.format==='listen'?'listen':'write');
  const listenFirst=errorRate('listen')>=errorRate('write');
  add(practiced,'practice',()=>Boolean(items.length%2)!==listenFirst?'listen':'write');
  add(rows,'new',()=> 'listen');
  return {version:1,id,day:vnStudyDay(now),createdAt:now,minutes,items};
}

export function planStatus(plan,state,rows){
  const records=new Map(state.logs.filter(log=>typeof log.eventId==='string'&&log.eventId.startsWith(`english-plan:${plan.id}:`)).map(log=>[log.eventId,log]));
  const cards=new Set(rows.map(row=>row.card.id));
  const remaining=[];
  let answered=0, skipped=0;
  for(const [index,item] of plan.items.entries()){
    const log=records.get(planEventId(plan,index));
    if(typeof log?.correct==='boolean'&&!log.exposure)answered++;
    else if(records.get(planEventId(plan,index)+':skip')?.englishPlanSkipped||!cards.has(item.cardId))skipped++;
    else remaining.push({...item,index});
  }
  return {answered,skipped,remaining};
}

export function validateEnglishPlans(state){
  if(state.englishPlans===undefined)return;
  const fail=()=>{throw Error('Kế hoạch Tiếng Anh trong bản sao lưu không hợp lệ.');};
  if(!Array.isArray(state.englishPlans))fail();
  const ids=new Set();
  for(const plan of state.englishPlans){
    if(plan?.version!==1||!idOk(plan.id)||ids.has(plan.id)||!validPlanMinutes(plan.minutes)||
        !Number.isSafeInteger(plan.createdAt)||plan.createdAt<0||plan.createdAt>8640000000000000-DAY||plan.day!==vnStudyDay(plan.createdAt)||
        !Array.isArray(plan.items)||!plan.items.length||plan.items.length>plan.minutes)fail();
    const cards=new Set();
    for(const item of plan.items){
      if(!item||!idOk(item.cardId)||cards.has(item.cardId)||!['write','listen'].includes(item.format)||!['due','mistake','practice','new'].includes(item.reason))fail();
      cards.add(item.cardId);
    }
    ids.add(plan.id);
  }
}
