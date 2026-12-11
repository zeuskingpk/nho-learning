import {comprehensionLessons} from './comprehension-catalog.js';
import {normalizeAnswer} from './vocabulary-grading.js';

export const comprehensionById=new Map(comprehensionLessons.map(lesson=>[lesson.id,lesson]));
export const validChoice=(question,value)=>question.type==='choice'&&Number.isInteger(value)&&value>=0&&value<question.options.length;
const prepared=question=>(question.type==='choice'?validChoice(question,question.answer):
  Array.isArray(question.answers)&&question.answers.some(answer=>normalizeAnswer(answer)));

export function gradeComprehension(lesson,answers){
  if(!Array.isArray(answers)||answers.length!==lesson.questions.length||!lesson.questions.every(prepared))
    throw Error('Bài chưa có bộ đáp án hợp lệ.');
  const checks=lesson.questions.map((question,index)=>{
    const answer=answers[index];
    if(question.type==='choice'){
      if(!validChoice(question,answer))throw Error('Hãy chọn đáp án cho từng câu hỏi.');
      return answer===question.answer;
    }
    if(typeof answer!=='string'||answer.length>300||!normalizeAnswer(answer))throw Error('Hãy điền đủ các câu trả lời.');
    return question.answers.map(normalizeAnswer).includes(normalizeAnswer(answer));
  });
  return {checks,score:checks.filter(Boolean).length,total:checks.length};
}

export function buildComprehensionAttempt(lesson,{id,now,answers,listens=0,summary='',notes='',marks=[]}){
  if(lesson.kind==='listen'&&listens<1)throw Error('Hãy phát bài nghe trước khi nộp.');
  const score=gradeComprehension(lesson,answers);
  const attempt={version:1,id,lessonId:lesson.id,time:now,answers:[...answers],listens,summary,notes,marks:[...new Set(marks)],...score};
  validateComprehensionAttempts({comprehensionAttempts:[attempt]});
  return attempt;
}

export function validateComprehensionAttempts(state){
  if(state.comprehensionAttempts===undefined)return;
  const fail=()=>{throw Error('Lịch sử nghe và đọc trong bản sao lưu không hợp lệ.');};
  const idOk=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
  if(!Array.isArray(state.comprehensionAttempts))fail();
  const ids=new Set();
  for(const row of state.comprehensionAttempts){
    if(row?.version!==1||!idOk(row.id)||ids.has(row.id)||!idOk(row.lessonId)||
        !Number.isSafeInteger(row.time)||row.time<0||row.time>8640000000000000||
        !Number.isInteger(row.listens)||row.listens<0||row.listens>10000||
        !Array.isArray(row.answers)||row.answers.length<1||row.answers.length>20||
        !row.answers.every(answer=>typeof answer==='string'?answer.length>0&&answer.length<=300:Number.isInteger(answer)&&answer>=0&&answer<20)||
        !Array.isArray(row.checks)||row.checks.length!==row.answers.length||!row.checks.every(check=>typeof check==='boolean')||
        row.total!==row.checks.length||row.score!==row.checks.filter(Boolean).length||
        typeof row.summary!=='string'||row.summary.length>1500||typeof row.notes!=='string'||row.notes.length>1500||
        !Array.isArray(row.marks)||row.marks.length>50||new Set(row.marks).size!==row.marks.length||
        !row.marks.every(mark=>Number.isInteger(mark)&&mark>=0&&mark<50))fail();
    ids.add(row.id);
  }
}

export function comprehensionHistory(state,kind){
  return (state.comprehensionAttempts||[]).filter(attempt=>comprehensionById.get(attempt.lessonId)?.kind===kind)
    .sort((a,b)=>b.time-a.time||a.id.localeCompare(b.id));
}
