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
  if(section==='listening'||section==='reading')return unit[section].flatMap(task=>task.questions);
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
    ids.add(row.id);
  }
}
const pass=row=>row.correct/row.total>=.7;
export function roadmapProgress(rows=[],unitId){
  const best=new Map(),cleared=new Set();
  for(const row of rows){
    if(row.unitId==='placement'||(unitId&&row.unitId!==unitId))continue;
    const key=row.unitId+'/'+row.section;
    const previous=best.get(key);
    if(!previous||row.correct/row.total>previous.correct/previous.total)best.set(key,row);
    if(pass(row))cleared.add(key);
  }
  return {
    xp:cleared.size*10,
    points(section){return unitId?Math.round(100*(best.get(unitId+'/'+section)?.correct||0)/(best.get(unitId+'/'+section)?.total||1)):0;},
    unit(id){return Math.round(100*Object.keys(sections).filter(section=>cleared.has(id+'/'+section)).length/Object.keys(sections).length);},
    next(id,keys=Object.keys(sections)){return keys.find(section=>!cleared.has(id+'/'+section));},
    skill(section){return [...best.values()].filter(row=>row.section===section&&pass(row)).length;}
  };
}
export function suggestWords(unit,rows=[]){
  const counts=new Map();
  for(const row of rows){
    if(row.unitId!==unit.id)continue;
    for(const id of row.missed)counts.set(id,(counts.get(id)||0)+1);
  }
  return unit.vocabulary.filter(word=>(counts.get(word.id)||0)>=2);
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
