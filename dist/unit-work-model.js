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
    return {item,correct:list.some(answer=>match(value)===match(answer)),answer:list.join(' / '),submitted:value};
  }
  return {item,correct:value===String(item.answer),answer:item.options[item.answer],submitted:value===""?undefined:item.options[Number(value)]};
}
// Align real words and punctuation while keeping the original text for display.
export function grammarComparison(submitted,answers){
  const tokens=text=>Array.from(text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*|[^\s]/gu));
  const key=match=>match[0].normalize('NFKC').toLowerCase().replace(/’/g,"'");
  const input=tokens(submitted);
  let best;
  for(const answer of answers){
    const target=tokens(answer);
    const lengths=Array.from({length:input.length+1},()=>new Uint16Array(target.length+1));
    for(let a=input.length-1;a>=0;a--)for(let b=target.length-1;b>=0;b--){
      lengths[a][b]=key(input[a])===key(target[b])?1+lengths[a+1][b+1]:Math.max(lengths[a+1][b],lengths[a][b+1]);
    }
    const changes=input.length+target.length-2*lengths[0][0];
    if(best&&best.changes<=changes)continue;
    const removed=[],added=[];
    let a=0,b=0;
    while(a<input.length||b<target.length){
      if(a<input.length&&b<target.length&&key(input[a])===key(target[b])){a++;b++;}
      else if(a<input.length&&(b===target.length||lengths[a+1][b]>=lengths[a][b+1]))removed.push(input[a++]);
      else added.push(target[b++]);
    }
    best={answer,removed,added,changes};
  }
  return best;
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
