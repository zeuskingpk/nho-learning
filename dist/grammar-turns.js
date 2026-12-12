import {practiceMistakes,practiceProgress} from './practice-sequence.js';

export const grammarRoot='#roadmap/grammar-path';
export const grammarMistakeRoute='#english/retry-grammar';
export const grammarBanks=['grammar-course.json','grammar-a1-focus.json','grammar-a2-c1-focus.json','grammar-c2-focus.json'];
const idOk=id=>typeof id==='string'&&/^[a-z0-9-]{1,100}$/i.test(id);
export const grammarQuestionKey=(lessonId,partId,questionId)=>[lessonId,partId,questionId].join('/');

export function validateGrammarTurns(state){
  const turns=state.grammarTurns;
  if(turns===undefined)return;
  const ids=new Set();
  if(!Array.isArray(turns)||!turns.every(row=>{
    if(row?.version!==1||!idOk(row.id)||ids.has(row.id)||!idOk(row.run)||!/^[a-c][12]-g\d+$/.test(row.lessonId)||
      !/^p[1-5]$/.test(row.partId)||!idOk(row.itemId)||!['lesson','mistakes'].includes(row.mode)||
      !['practice',row.partId].includes(row.scope)||typeof row.correct!=='boolean'||typeof row.self!=='boolean'||
      !Number.isSafeInteger(row.time)||row.time<0||row.time>8640000000000000-86400000) return false;
    ids.add(row.id);
    return true;
  }))throw Error('Lịch sử làm từng câu ngữ pháp không hợp lệ.');
}
export function grammarQuestions(lesson,scope='practice'){
  return lesson.parts.filter(part=>scope==='practice'||part.id===scope).flatMap(part=>part.questions.map(item=>({
    id:grammarQuestionKey(lesson.id,part.id,item.id),lesson,partId:part.id,item
  })));
}
const asEvent=row=>({...row,questionId:grammarQuestionKey(row.lessonId,row.partId,row.itemId)});
export const grammarRun=(turns,questions)=>practiceProgress(turns.map(asEvent),questions);
export const pendingGrammarTurns=turns=>practiceMistakes(turns.map(asEvent));

export function grammarRunSummaries(model,questions,run,time){
  if(model.phase!=='done')return [];
  const parts=new Map();
  for(const question of questions){
    const first=model.first.get(question.id);
    const {lesson,partId}=question;
    const row=parts.get(partId)||{version:1,id:run+'-'+partId,unitId:lesson.id,time,section:'grammar',
      grammarPart:partId,grammarComplete:true,correct:0,total:0,missed:[]};
    if(!first.self){row.total++;row.correct+=Number(first.correct);}
    parts.set(partId,row);
  }
  return [...parts.values()].map(row=>row.total?row:{...row,grammarPractice:true,total:questions.filter(q=>q.partId===row.grammarPart).length});
}
