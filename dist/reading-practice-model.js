import {buildComprehensionAttempt,gradeComprehension} from './comprehension-model.js';
import {practiceMistakes,practiceProgress} from './practice-sequence.js';
import {countWords,itemResult} from './unit-work-model.js';

export const readingMistakeRoute='#english/retry-reading';
const classicEvidence={
  'bus-note':[[2],[3]],
  'repair-cafe':[[1],[6],[2]],
  'quiet-hour':[[1,2,5],[4,5],[7]],
  'heat-map':[[1,5,6,8],[6],[8]],
  'remote-meetings':[[2],[6],[7]],
  'reuse-policy':[[7],[5,6],[4,5,7,9]],
  'pool-sign':[[1,2],[4]],
  'seeds-return':[[1],[4]],
  'museum-label':[[2],[4,5]],
  'cafe-hours':[[1,4],[3]],
  'funding-letter':[[3,4],[5]],
  'clock-caption':[[3,4,6],[5,6]]
};
const idOk=id=>typeof id==='string'&&/^[\w-]{1,100}$/.test(id);
const questionKey=(sourceId,itemId)=>sourceId+'/'+itemId;
const split=text=>text.split(/(?<=[.!?])\s+(?=[A-Z“"])/);

export function readingSource({id,task,back,level,vocabulary=[],classic,unit}){
  let number=0;
  const paragraphs=task.paragraphs.map((paragraph,index)=>{
    const sentences=typeof paragraph==='string'?[{id:'p'+(index+1),text:paragraph}]:paragraph;
    return sentences.flatMap(sentence=>{
      const parts=split(sentence.text);
      return parts.map((text,i)=>({id:parts.length>1?sentence.id+'.'+(i+1):sentence.id,
        sourceId:sentence.id,number:++number,paragraph:index+1,text}));
    });
  });
  const passage=paragraphs.flat();
  const items=task.questions.map((item,index)=>{
    const options=!!item.options;
    const q=classic?{...item,id:'q'+(index+1),kind:options?'choice':'short',explanationVi:item.why}:item;
    const refs=q.evidenceLines||q.evidence||[];
    const evidence=classic?passage.filter(line=>classicEvidence[id]?.[index]?.includes(line.number)):
      passage.filter(line=>refs.includes(line.id)||refs.includes(line.sourceId));
    return {id:questionKey(id,q.id),item:q,index,evidence};
  });
  return {id,task,back,level,vocabulary,classic,unit,paragraphs,items};
}

export function checkReadingAnswer(source,question,raw){
  if(source.classic){
    const original=source.classic.questions[question.index];
    const value=original.options?Number(raw):raw;
    const {checks:[correct]}=gradeComprehension({...source.classic,questions:[original]},[value]);
    return {correct,answer:original.options?original.options[original.answer]:original.answers.join(' / '),
      submitted:original.options?original.options[value]:raw};
  }
  return itemResult(question.item,raw);
}
const asEvent=row=>({...row,questionId:questionKey(row.sourceId,row.itemId)});
export const readingRun=(rows,questions)=>practiceProgress(rows.map(asEvent),questions);
export const pendingReadingTurns=rows=>practiceMistakes(rows.map(asEvent));

export function readingRunSummary(model,source,run,time,prefs={}){
  if(model.phase!=='done')return null;
  if(source.classic){
    const answers=source.items.map(({id,item})=>{
      const answer=model.first.get(id).answer;
      return item.options?Number(answer):answer;
    });
    return buildComprehensionAttempt(source.classic,{id:run,now:time,answers,
      summary:prefs.summary||'',notes:prefs.notes||'',marks:prefs.marks||[]});
  }
  const seconds=prefs.seconds;
  const words=seconds?source.paragraphs.flat().reduce((sum,line)=>sum+countWords(line.text),0):0;
  return {version:1,id:run,unitId:source.id,time,section:'reading',correct:model.firstCorrect,total:model.graded,
    readingComplete:true,missed:[...new Set(source.items.filter(q=>model.first.get(q.id).correct===false).map(q=>q.item.wordId).filter(Boolean))],
    ...(seconds?{reading:{seconds,wpm:Math.round(words*60/seconds)}}:{})};
}

export function validateReadingTurns(state){
  const rows=state.readingTurns;
  if(rows===undefined)return;
  const ids=new Set();
  if(!Array.isArray(rows)||!rows.every(row=>{
    if(row?.version!==1||!idOk(row.id)||ids.has(row.id)||!idOk(row.run)||!idOk(row.sourceId)||!idOk(row.itemId)||
      !['lesson','mistakes'].includes(row.mode)||typeof row.correct!=='boolean'||typeof row.answer!=='string'||
      !row.answer.trim()||row.answer.length>500||
      !Number.isSafeInteger(row.time)||row.time<0||row.time>8640000000000000-86400000)return false;
    ids.add(row.id);
    return true;
  }))throw Error('Lịch sử làm từng câu đọc hiểu không hợp lệ.');
}
