import {matchingOptions,matchingRounds} from './toeic-matching.js';
import {normalizeAnswer} from './vocabulary-grading.js';

const order=(a,b)=>a.time-b.time||a.id.localeCompare(b.id);
export const toeicQuestionId=(key,number)=>key+'/'+number;
const eventQuestion=attempt=>toeicQuestionId(attempt.key,Object.keys(attempt.answers)[0]);

export function toeicQuestions(unit){
  return unit.groups.flatMap(({questions},index)=>{
    const key=unit.id+'/'+index;
    const create=(question,options,kind)=>({...question,key,id:toeicQuestionId(key,question.number),choices:options,kind,topic:unit.topic});
    if(index===0)return matchingRounds(questions).flatMap(round=>{
      const options=matchingOptions(round,{});
      return round.map(question=>create(question,options.length>1?options:Object.entries(question.options),'match'));
    });
    return questions.map(question=>create(question,Object.entries(question.options),index===1?'choice':'write'));
  });
}

const normalizeWritten=value=>normalizeAnswer(String(value).replaceAll('/',' '));
export function checkToeicQuestion(question,answer){
  if(question.kind!=='write')return Object.hasOwn(question.options,question.answer)?answer===question.answer:null;
  return question.practiceAnswers?.length?
    question.practiceAnswers.some(target=>normalizeWritten(target)===normalizeWritten(answer)):null;
}
export function toeicAnswerLabel(question,answer){
  return question.kind==='write'?answer:question.options[answer]||answer;
}
export function toeicCorrectLabel(question){
  return question.kind==='write'?question.practiceAnswers?.join(' / ')||question.answer:question.options[question.answer];
}

export function getToeicLesson(runRows,questions){
  const first=new Map(),latest=new Map();
  const byId=new Map(questions.map(question=>[question.id,question]));
  for(const attempt of [...runRows].sort(order)){
    const id=eventQuestion(attempt);
    if(!byId.has(id))continue;
    if(!first.has(id))first.set(id,attempt.practice.correct);
    latest.delete(id);
    latest.set(id,attempt.practice.correct);
  }
  const remaining=questions.filter(question=>!first.has(question.id));
  const retry=[...latest].filter(([,correct])=>correct===false).map(([id])=>byId.get(id));
  const seen=questions.length-remaining.length;
  return {
    current:remaining[0]||retry[0],
    phase:remaining.length?'first':retry.length?'retry':'done',
    seen,remaining:retry.length,
    firstCorrect:[...first.values()].filter(value=>value===true).length,
    graded:[...first.values()].filter(value=>value!==null).length
  };
}

export function pendingToeicMistakes(rows){
  const errors=new Map();
  for(const attempt of rows.filter(row=>row.practice).sort(order)){
    const {correct,mode}=attempt.practice,id=eventQuestion(attempt);
    if(correct===false)errors.set(id,attempt);
    else if(correct===true&&mode==='mistakes')errors.delete(id);
  }
  return errors;
}
