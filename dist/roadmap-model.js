import {wordKey} from './companion-core.js';
import {isVocabularyDeck} from './vocabulary-model.js';

export const sections=Object.freeze({
  vocabulary:'Từ vựng',grammar:'Ngữ pháp',listening:'Nghe',speaking:'Nói',reading:'Đọc',writing:'Viết',quiz:'Kiểm tra cuối unit'
});
export const skills=Object.keys(sections).slice(0,-1);
const idOk=id=>typeof id==='string'&&/^[a-z0-9-]{1,100}$/i.test(id);
export const unitRoute=(id,section='')=>`#roadmap/${id}${section?'/'+section:''}`;
export const questionsFor=(unit,section)=>{
  if(section==='vocabulary')return unit.vocabularyQuestions;
  if(section==='grammar')return unit.grammar.questions;
  if(section==='quiz')return unit.quiz;
  if(section==='listening'||section==='reading')return unit[section].flatMap(task=>task.questions||[]);
  return [];
};
export const selfCheck=section=>section==='speaking'||section==='writing';

export function validateRoadmapAttempts(state){
  const rows=state.roadmapAttempts;
  if(rows===undefined)return;
  if(!Array.isArray(rows))throw Error('Lịch sử lộ trình không hợp lệ.');
  const ids=new Set();
  for(const row of rows){
    if(row?.version!==1||!idOk(row.id)||ids.has(row.id)||!idOk(row.unitId)||!Object.hasOwn(sections,row.section)||
      !Number.isSafeInteger(row.time)||row.time<0||row.time>8640000000000000-86400000||
      !Number.isInteger(row.total)||row.total<1||row.total>200||!Number.isInteger(row.correct)||row.correct<0||row.correct>row.total||
      !Array.isArray(row.missed)||row.missed.length>row.total||!row.missed.every(idOk))
      throw Error('Lịch sử lộ trình không hợp lệ.');
    if(row.taskId!==undefined&&(!idOk(row.taskId)||!['listening','speaking'].includes(row.section)||
      !Number.isInteger(row.taskCount)||row.taskCount<1||row.taskCount>50))
      throw Error('Bài Nghe hoặc Nói trong bản sao lưu không hợp lệ.');
    if(row.review!==undefined&&(row.section!=='quiz'||!Array.isArray(row.review)||row.review.length!==row.total||
      !row.review.every(item=>idOk(item?.id)&&typeof item.ok==='boolean')||new Set(row.review.map(item=>item.id)).size!==row.total))
      throw Error('Danh sách câu cần ôn trong bản sao lưu không hợp lệ.');
    if(row.retry!==undefined&&(row.retry!==true||row.review===undefined))throw Error('Lượt luyện lại không hợp lệ.');
    if((row.writingText!==undefined||row.writingRubric!==undefined)&&(row.section!=='writing'||typeof row.writingText!=='string'||
      row.writingText.length>4000||!row.writingText.trim()||!Array.isArray(row.writingRubric)||
      !row.writingRubric.every(key=>['structure','linking','grammar','vocabulary'].includes(key))||
      new Set(row.writingRubric).size!==row.writingRubric.length))throw Error('Bài viết đã lưu không hợp lệ.');
    if(row.reading!==undefined&&(row.section!=='reading'||!Number.isSafeInteger(row.reading?.seconds)||row.reading.seconds<1||
      !Number.isSafeInteger(row.reading.wpm)||row.reading.wpm<0))throw Error('Tốc độ đọc trong bản sao lưu không hợp lệ.');
    if(row.grammarPart!==undefined&&(row.section!=='grammar'||row.taskId!==undefined||
      !['p1','p2','p3','p4','p5'].includes(row.grammarPart)))throw Error('Phần luyện ngữ pháp không hợp lệ.');
    if(row.grammarPractice!==undefined&&(row.grammarPractice!==true||!row.grammarPart||row.correct!==0))
      throw Error('Lượt tự đối chiếu ngữ pháp không hợp lệ.');
    if(row.grammarComplete!==undefined&&(row.grammarComplete!==true||!row.grammarPart))throw Error('Trạng thái hoàn thành ngữ pháp không hợp lệ.');
    if(row.readingComplete!==undefined&&(row.readingComplete!==true||row.section!=='reading'))throw Error('Trạng thái hoàn thành đọc hiểu không hợp lệ.');
    ids.add(row.id);
  }
}
const pass=row=>row.correct/row.total>=.7;
export function roadmapProgress(rows=[],unitId){
  const best=new Map(),cleared=new Set(),awards=new Set(),tasks=new Map();
  for(const row of rows){
    if(row.retry||row.unitId==='placement'||(unitId&&row.unitId!==unitId))continue;
    const key=row.unitId+'/'+row.section;
    const task=row.taskId||row.grammarPart;
    const award=task?key+'/'+task:key;
    if((pass(row)||row.readingComplete)&&!row.grammarPart)awards.add(award);
    if(task){
      if(!tasks.has(key))tasks.set(key,{count:0,entries:new Map(),grammarComplete:new Set()});
      const group=tasks.get(key);
      if(row.grammarComplete)group.grammarComplete.add(task);
      group.count=Math.max(group.count,row.grammarPart?5:row.taskCount);
      const previous=group.entries.get(task);
      if(!previous||Number(!!row.grammarPractice)>Number(!!previous.grammarPractice)||
        (!previous.grammarPractice&&row.correct/row.total>previous.correct/previous.total))group.entries.set(task,row);
      continue;
    }
    const previous=best.get(key);
    if(!previous||row.correct/row.total>previous.correct/previous.total)best.set(key,row);
    if(pass(row)||row.readingComplete)cleared.add(key);
  }
  for(const [key,group] of tasks){
    if(cleared.has(key))continue;
    const attempts=[...group.entries.values()];
    const completed=attempts.filter(pass).length;
    const score=attempts.filter(row=>!row.grammarPractice).reduce((sum,row)=>sum+row.correct/row.total,0);
    const gradedCount=group.count-attempts.filter(row=>row.grammarPractice).length;
    best.set(key,{section:attempts[0].section,correct:score,total:gradedCount});
    if(attempts[0].section==='grammar'&&(group.grammarComplete.size===group.count||attempts.length===group.count&&gradedCount>0&&score/gradedCount>=.7)){
      cleared.add(key);awards.add(key);
    }else if(completed>=group.count)cleared.add(key);
  }
  return {
    xp:awards.size*10,
    points(section){return unitId?Math.round(100*(best.get(unitId+'/'+section)?.correct||0)/(best.get(unitId+'/'+section)?.total||1)):0;},
    unit(id,keys=Object.keys(sections)){return keys.length?Math.round(100*keys.filter(section=>cleared.has(id+'/'+section)).length/keys.length):0;},
    next(id,keys=Object.keys(sections)){return keys.find(section=>!cleared.has(id+'/'+section));},
    skill(section){return [...cleared].filter(key=>key.endsWith('/'+section)).length;}
  };
}
export function suggestWords(unit,rows=[]){
  const counts=new Map(),speechMisses=new Set();
  for(const row of rows){
    if(row.unitId!==unit.id)continue;
    for(const id of row.missed){if(row.taskId||row.review)speechMisses.add(id);counts.set(id,(counts.get(id)||0)+1);}
  }
  return unit.vocabulary.filter(word=>speechMisses.has(word.id)||(counts.get(word.id)||0)>=2);
}
export function importRoadmapWords(state,unit,words,freshCard){
  const id='roadmap-'+unit.id;
  let deck=state.decks.find(item=>item.id===id);
  const decks=new Map(state.decks.map(item=>[item.id,item]));
  const index=new Map();
  const signature=(word,meaning)=>wordKey(word)+'\n'+meaning.trim().normalize('NFC').toLocaleLowerCase('vi');
  for(const card of state.cards){
    const owner=decks.get(card.deckId);
    if(!isVocabularyDeck(owner))continue;
    const key=owner.englishSide==='back'?signature(card.back,card.front):signature(card.front,card.back);
    if(!index.has(key)||owner.id===id)index.set(key,card);
  }
  let added=0,matched=0;
  const labels=[unit.level,unit.id,unit.topic];
  for(const word of words){
    const key=signature(word.word,word.meaningVi);
    const existing=index.get(key);
    if(existing){
      existing.tags=[...new Set([...existing.tags.split(',').map(tag=>tag.trim()).filter(Boolean),...labels])].join(', ');
      matched++;
      continue;
    }
    if(!deck){
      deck={id,name:`${unit.level} · ${unit.title.vi}`,subject:'Tiếng Anh',description:unit.title.en,englishSide:'front'};
      state.decks.push(deck);
    }
    const example=`${word.example.en} — ${word.example.vi}`;
    const card={...freshCard(id,word.word,word.meaningVi,`IPA: ${word.ipa}\nTừ loại / cấu trúc: ${word.pos}\nVí dụ: ${example}`),
      id:`${id}-${word.id}`,tags:labels.join(', ')};
    // Preserve a previously edited or moved card that already owns this stable ID.
    const previous=state.cards.find(item=>item.id===card.id);
    if(previous){matched++;continue;}
    state.cards.push(card);
    index.set(key,card);
    added++;
  }
  return {added,matched};
}
