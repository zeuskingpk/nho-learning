import {matchingOptions,matchingRounds} from './toeic-matching.js';
import {normalizeAnswer} from './vocabulary-grading.js';

import {practiceMistakes,practiceProgress} from './practice-sequence.js';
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

const practiceEvent=row=>({...row,questionId:eventQuestion(row),...row.practice});
export const getToeicLesson=(rows,questions)=>practiceProgress(rows.map(practiceEvent),questions);
export const pendingToeicMistakes=rows=>practiceMistakes(rows.filter(row=>row.practice).map(practiceEvent));
