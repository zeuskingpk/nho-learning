import {sm2Schedule} from './scheduler.js';
import {grammarItems} from './grammar-catalog.js';

const clean = text => text.normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'")
  .replace(/\b(?:don't|doesn't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|won't|wouldn't|shouldn't|can't|couldn't)\b/g,
    term=>({"won't":'will not',"can't":'cannot'}[term]||term.slice(0,-3)+' not'))
  .replace(/\b(i|you|we|they|he|she|it)'ll\b/g,'$1 will')
  .replace(/\s*,\s*/g,', ').replace(/\s+/g,' ').trim().replace(/[.?!]+$/,'').trim();

export function gradeGrammar(item,answer){
  const input=clean(answer);
  return !!input&&[item.answer,...item.alternatives].some(text=>clean(text)===input);
}

export function grammarProgress(attempts=[],now=Date.now()){
  const history=[...attempts].filter(row=>row.time<=now).sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
  const progress=new Map();
  for(const row of history){
    const current=progress.get(row.itemId)||{attempts:0,correct:0,due:0};
    // Answers before the scheduled date are practice. Success after seeing the
    // feedback cannot advance the interval. A fresh failure can bring it forward.
    const next=row.correct&&current.due>row.time?current:sm2Schedule(current,row.correct?2:0,row.time);
    progress.set(row.itemId,{...next,attempts:current.attempts+1,correct:current.correct+Number(row.correct),lastCorrect:row.correct});
  }
  return progress;
}

export function dueGrammar(progress,now=Date.now()){
  return grammarItems.filter(item=>progress.has(item.id)&&progress.get(item.id).due<=now)
    .sort((a,b)=>progress.get(a.id).due-progress.get(b.id).due||a.id.localeCompare(b.id));
}

export function validateGrammarAttempts(state){
  if(state.grammarAttempts===undefined)return;
  const fail=()=>{throw Error('Lịch sử ngữ pháp trong bản sao lưu không hợp lệ.');};
  if(!Array.isArray(state.grammarAttempts))fail();
  const ids=new Set(), validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
  for(const attempt of state.grammarAttempts){
    if(attempt?.version!==1||!validId(attempt.id)||ids.has(attempt.id)||!validId(attempt.itemId)||
        !Number.isSafeInteger(attempt.time)||attempt.time<0||attempt.time>8640000000000000-36501*86400000||
        typeof attempt.input!=='string'||!attempt.input.trim()||attempt.input.length>500||typeof attempt.correct!=='boolean')fail();
    ids.add(attempt.id);
  }
}
