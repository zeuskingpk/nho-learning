import {normalizeAnswer} from './vocabulary-grading.js';

export const rubric={structure:'Bố cục',linking:'Từ nối',grammar:'Ngữ pháp',vocabulary:'Từ vựng'};
export const skillNames={reading:'Đọc',writing:'Viết',listening:'Nghe',speaking:'Nói',grammar:'Ngữ pháp',vocabulary:'Từ vựng'};
export const countWords=text=>(text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
const comparable=text=>normalizeAnswer(text).replace(/[,;:]\s*/g,' ').replace(/\s+/g,' ').trim();
export function itemResult(item,value){
  if(item.kind==='model')return {item,correct:null,answer:item.modelEn,submitted:value};
  if(item.kind==='spoken'){
    return {item,correct:value==='done',answer:item.modelEn,self:true};
  }
  const list=item.answers||[];
  if(list.length){
    const plain=text=>String(text||'').normalize('NFKC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
    const match=item.punctuation?plain:comparable;
    return {item,correct:list.some(answer=>match(value)===match(answer)),answer:list.join(' / ')};
  }
  return {item,correct:value===String(item.answer),answer:item.options[item.answer]};
}
export function pendingQuiz(rows,unitId){
  const pending=new Set();
  const ordered=rows.filter(row=>row.unitId===unitId&&row.section==='quiz'&&row.review)
    .sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
  for(const row of ordered)for(const item of row.review){
    if(item.ok)pending.delete(item.id);
    else pending.add(item.id);
  }
  return pending;
}
export function quizBreakdown(items){
  const summary={};
  for(const {item,correct} of items){
    const skill=item.skill||'vocabulary';
    const score=summary[skill]??={correct:0,total:0};
    score.total++;
    score.correct+=Number(correct);
  }
  return summary;
}
