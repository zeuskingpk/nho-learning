import {normalizeAnswer} from './vocabulary-grading.js';
import {isVocabularyDeck,vocabularyWord} from './vocabulary-model.js';
import {proficiency} from './adaptive.js';
import {sm2Schedule} from './scheduler.js';

export const CEFR=['A1','A2','B1','B2','C1','C2'];
export const priorities={level:'Theo cấp độ',topic:'Theo chủ đề',mixed:'Kết hợp'};
const slug=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const posNames={'danh từ':'noun','tính từ':'adjective','động từ':'verb','giới từ':'preposition','thán từ':'interjection','cụm từ':'phrase','trạng từ':'adverb',n:'noun',adj:'adjective',v:'verb',adv:'adverb',prep:'preposition'};
const cleanPos=value=>posNames[value?.trim().toLowerCase()]||value?.trim().toLowerCase()||'';
const cardId=key=>'cefr-word-'+key;

// Version 1 unit files still render with their original inlined content.
export function migrateCurriculumUnit(unit,catalog){
  if(unit.version===1)return unit;
  if(unit.version!==2||!catalog)throw Error('Không đọc được tham chiếu của unit.');
  const vocabulary=unit.vocabularyRefs.map(id=>{
    const row=catalog.words[id];
    return row&&{id:row.unitWordId,word:row.headword,pos:row.unitPos||row.pos,
      ipa:row.ipa,meaningVi:row.viMeaning,example:row.examples[0]};
  });
  const grammar=catalog.unitGrammar[unit.grammarRef];
  if(vocabulary.some(word=>!word)||!grammar)throw Error('Unit có mục từ hoặc bài ngữ pháp bị thiếu.');
  return {...unit,vocabulary,grammar};
}
export function curriculumCards(state){
  const decks=new Map(state.decks.filter(isVocabularyDeck).map(deck=>[deck.id,deck]));
  const index=new Map();
  for(const card of state.cards){
    const deck=decks.get(card.deckId);
    if(!deck)continue;
    const word=vocabularyWord(card,deck);
    const key=normalizeAnswer(word.word);
    if(!index.has(key))index.set(key,[]);
    index.get(key).push({card,word});
  }
  return index;
}
export function findCurriculumCard(index,entry){
  const lemma=normalizeAnswer(entry.headword);
  const matches=index.get(lemma)||[];
  const pos=cleanPos(entry.pos),meaning=normalizeAnswer(entry.viMeaning);
  const exact=matches.filter(({card,word})=>card.id===cardId(entry.id)||
    (cleanPos(word.pos)?cleanPos(word.pos)===pos:normalizeAnswer(word.meaning_vi)===meaning));
  return exact.sort((a,b)=>proficiency(b.card).score-proficiency(a.card).score||Number(b.card.seen)-Number(a.card.seen))[0]?.card;
}
export function importCurriculumWords(state,entries,fresh){
  const index=curriculumCards(state),ids=[];
  const deckId='cefr-vocabulary';
  for(const entry of entries){
    const existing=findCurriculumCard(index,entry);
    const stable=state.cards.find(card=>card.id===cardId(entry.id));
    if(existing||stable){if(existing)ids.push(existing.id);continue;}
    if(!state.decks.some(deck=>deck.id===deckId))state.decks.push({id:deckId,name:'Kho từ vựng CEFR',subject:'Tiếng Anh',englishSide:'front',description:'Từ học theo cấp độ, chủ đề và unit.'});
    const examples=entry.examples.map(example=>example.en+' — '+example.vi);
    const card={...fresh(deckId,entry.headword,entry.viMeaning),id:cardId(entry.id),tags:[entry.cefr,...entry.topics].filter(Boolean).join(', '),
      vocabulary:{ipa:entry.ipa,pos:entry.pos,examples,collocations:entry.collocations,mnemonic:entry.note,audioUrl:''}};
    state.cards.push(card);
    const key=normalizeAnswer(entry.headword);
    if(!index.has(key))index.set(key,[]);
    index.get(key).push({card,word:{pos:entry.pos,meaning_vi:entry.viMeaning}});
    ids.push(card.id);
  }
  return ids;
}
export function unitLexicalEntries(unit,words,catalog){
  return words.map(row=>{
    const pos=cleanPos(row.pos),id=slug(row.word)+'-'+slug(pos);
    return catalog?.words[id]||{id,headword:row.word,pos,viMeaning:row.meaningVi,ipa:row.ipa,examples:[row.example],
      cefr:'',topics:[unit.topic],collocations:[],note:''};
  });
}
export const cefrLessons=catalog=>catalog.cefrLessons||catalog.packs;
export const publishedWords=catalog=>[...new Set(cefrLessons(catalog).flatMap(lesson=>lesson.words))]
  .map(id=>catalog.words[id]).filter(Boolean);
export const topicWords=catalog=>Object.values(catalog.words).filter(word=>word.topics.length);
export function cefrLessonWords(catalog,key){
  const lesson=cefrLessons(catalog).find(lesson=>lesson.id===key);
  return lesson?.words.map(id=>catalog.words[id]).filter(Boolean)||[];
}
export function wordSelection(catalog,{level='',topic='',priority='mixed'}={}){
  const all=priority==='level'?publishedWords(catalog):[...new Set([...publishedWords(catalog),...topicWords(catalog)])];
  const eligible=all.filter(word=>priority==='level'?(!level||word.cefr===level):
    priority==='topic'?(!topic||word.topics.includes(topic)):
      (!level&&!topic)||word.cefr===level||word.topics.includes(topic));
  return eligible.sort((a,b)=>Number(a.tier!=='core')-Number(b.tier!=='core')||
    (priority==='mixed'?((Number(b.cefr===level)+Number(b.topics.includes(topic)))-(Number(a.cefr===level)+Number(a.topics.includes(topic)))):0)||
    (a.freqRank??Number.MAX_SAFE_INTEGER)-(b.freqRank??Number.MAX_SAFE_INTEGER));
}
export function wordProgress(entries,index){
  const total=entries.length,known=entries.filter(word=>proficiency(findCurriculumCard(index,word)||{}).score>=85).length;
  return {known,total,percent:total?Math.round(known*100/total):0};
}
export function grammarSchedule(attempts,id){
  const history=attempts.filter(row=>row.section==='grammar'&&row.unitId===id).sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
  return history.reduce((summary,row)=>{
    if(row.grammarPractice)summary.practice.add(row.grammarPart);
    if(row.grammarComplete)summary.finished.add(row.grammarPart);
    const ratio=row.correct/row.total;
    const next=row.grammarPractice||ratio>=.7&&summary.due>row.time?summary:sm2Schedule(summary,ratio>=.7?2:0,row.time);
    if(row.grammarPart&&!row.grammarPractice)summary.parts.set(row.grammarPart,Math.max(summary.parts.get(row.grammarPart)||0,ratio));
    const groupScore=[...summary.parts].filter(([part])=>!summary.practice.has(part)).reduce((sum,[,score])=>sum+score,0)/(5-summary.practice.size);
    return {...next,practice:summary.practice,parts:summary.parts,finished:summary.finished,best:Math.max(summary.best,row.grammarPart?groupScore:ratio),
      wrong:summary.wrong+(row.grammarPractice?0:row.total-row.correct),attempts:summary.attempts+1};
  },{due:0,best:0,wrong:0,attempts:0,parts:new Map(),practice:new Set(),finished:new Set()});
}
export function clozeCards(state,lesson,fresh){
  const deckId='cefr-grammar';
  if(!state.decks.some(deck=>deck.id===deckId))state.decks.push({id:deckId,name:'Ngữ pháp CEFR · Điền chỗ trống',subject:'Tiếng Anh',englishSide:'off',description:'Ôn cấu trúc bằng thẻ lật.'});
  const ids=new Set(state.cards.map(card=>card.id));
  let added=0;
  for(const [i,[front,back]] of lesson.cloze.entries()){
    const id=`cloze-${lesson.id}-${i+1}`;
    if(ids.has(id))continue;
    state.cards.push({...fresh(deckId,front,back,lesson.title),id,tags:`${lesson.level}, ${lesson.id}`});
    added++;
  }
  return added;
}
export function placementResult(questions,answers){
  const result=Object.fromEntries(CEFR.slice(0,4).map(level=>[level,{correct:0,total:0}]));
  for(const [i,row] of questions.entries()){
    const item=result[row.level];
    item.total++;
    if(answers[i]===row.real)item.correct++;
  }
  let suggestion='A1';
  for(const [i,level] of CEFR.slice(0,4).entries()){
    if(result[level].correct<result[level].total*.8)break;
    suggestion=CEFR[Math.min(i+1,3)];
  }
  return {result,suggestion};
}
