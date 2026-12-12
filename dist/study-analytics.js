import {normalizeAnswer} from './vocabulary-grading.js';
import {vnStudyDay} from './english-review-model.js';
import {vocabularySkillFor} from './english-plan.js';
import {isVocabularyDeck} from './vocabulary-model.js';
import {comprehensionById} from './comprehension-model.js';
import {productionById} from './production-content.js';

const DAY=86400000;
export const analyticsPeriods=[7,30,90];
export const analyticsSkills=[
  ['meaning','Nhận diện nghĩa','#english'],
  ['write','Gõ từ theo nghĩa','#english/review'],
  ['listen','Nghe và gõ trong buổi từ mới','#roadmap/lexicon'],
  ['grammar','Ngữ pháp','#roadmap/grammar-path'],
  ['listening','Nghe hiểu đã học',''],
  ['reading','Đọc hiểu A1','#roadmap/reading-a1'],
  ['writing','Viết đoạn và email','#production/write'],
  ['speaking','Nói và phát âm','#production/speak'],
];
const blank=()=>({correct:0,total:0});
const percentage=({correct,total})=>total?Math.round(100*correct/total):null;
const stamped=(entry,now)=>Number.isFinite(entry.time)&&entry.time>=0&&entry.time<=now;
const latest=(map,key,entry)=>{
  if(!map.has(key)||map.get(key).time<=entry.time)map.set(key,entry);
};

export function studyAnalytics(state,days=30,now=Date.now()){
  if(!analyticsPeriods.includes(days))days=30;
  const calendar=Array.from({length:days},(_,i)=>({day:vnStudyDay(now-(days-i-1)*DAY),reviews:0,lessons:0,exercises:0}));
  const byDay=new Map(calendar.map(day=>[day.day,day]));
  const cards=new Map(state.cards.map(card=>[card.id,card]));
  const englishDecks=new Set(state.decks.filter(isVocabularyDeck).map(deck=>deck.id));
  const skillEntries=new Map(analyticsSkills.map(([key])=>[key,new Map()]));
  const remembered=[{label:'7–13 ngày',...blank()},{label:'14–29 ngày',...blank()},{label:'Từ 30 ngày',...blank()}];
  const observed=blank(), previous=new Map(), practicedCards=new Set();
  let automatic=0;
  const logs=state.logs.filter(log=>stamped(log,now)).sort((a,b)=>a.time-b.time);
  const skillAdd=(key,id,time,correct,total)=>latest(skillEntries.get(key),id,{time,correct,total});
  for(const log of logs){
    if(log.englishPlanSkipped)continue;
    const card=cards.get(log.cardId);
    const prior=previous.get(log.cardId);
    const exposure=log.exposure||log.learningKind==='L0';
    const hasGrade=typeof log.correct==='boolean'||Number.isInteger(log.grade);
    if(card&&(exposure||hasGrade))previous.set(log.cardId,log.time);
    if(exposure||!hasGrade)continue;
    const day=byDay.get(vnStudyDay(log.time));
    if(!day)continue;
    day.reviews++;
    if(!card)continue;
    practicedCards.add(log.cardId);
    const correct=Number(log.correct??(log.grade>0));
    const gap=(log.time-prior)/DAY;
    if(gap>=7){
      const bucket=remembered[gap>=30?2:gap>=14?1:0];
      bucket.correct+=correct;
      bucket.total++;
      observed.correct+=correct;
      observed.total++;
      if(typeof log.correct==='boolean'&&log.format!=='flash'&&log.auto!==false)automatic++;
    }
    if(englishDecks.has(card.deckId)){
      if(log.sentencePractice==='dictation')skillAdd('listening','sentence:'+card.id,log.time,correct,1);
      const skill=vocabularySkillFor(log);
      if(skill)skillAdd(skill,card.id,log.time,correct,1);
    }
  }
  for(const entry of state.grammarAttempts||[]){
    const day=stamped(entry,now)&&byDay.get(vnStudyDay(entry.time));
    if(!day)continue;
    day.lessons++;
    skillAdd('grammar',entry.itemId,entry.time,Number(entry.correct),1);
  }
  for(const entry of state.comprehensionAttempts||[]){
    const day=stamped(entry,now)&&byDay.get(vnStudyDay(entry.time));
    if(!day)continue;
    day.lessons++;
    const lesson=comprehensionById.get(entry.lessonId);
    if(lesson)skillAdd(lesson.kind==='listen'?'listening':'reading',lesson.id,entry.time,entry.score,entry.total);
  }
  for(const entry of state.productionAttempts||[]){
    const day=stamped(entry,now)&&byDay.get(vnStudyDay(entry.time));
    if(!day)continue;
    day.lessons++;
    const lesson=productionById.get(entry.lessonId);
    const key=entry.kind==='write'?'writing':'speaking';
    if(lesson&&entry.checked.length)skillAdd(key,lesson.id,entry.time,entry.checked.length,lesson.checklist.length);
  }
  for(const entry of state.roadmapAttempts||[]){
    const day=stamped(entry,now)&&byDay.get(vnStudyDay(entry.time));
    if(!day)continue;
    day.lessons++;
    if(entry.section==='grammar'&&!entry.grammarPractice)skillAdd('grammar',entry.unitId+(entry.grammarPart?'/'+entry.grammarPart:''),entry.time,entry.correct,entry.total);
    const kind=entry.section;
    if(['listening','reading','speaking','writing'].includes(kind)){
      const key='unit:'+entry.unitId+'/'+(entry.taskId||kind);
      skillAdd(kind,key,entry.time,entry.correct,entry.total);
    }
  }
  for(const entry of state.exerciseAttempts||[]){
    const day=entry.status==='submitted'&&Number.isFinite(entry.finishedAt)&&entry.finishedAt>=0&&
      entry.finishedAt<=now&&byDay.get(vnStudyDay(entry.finishedAt));
    if(day)day.exercises++;
  }
  const summary={days:0,reviews:0,lessons:0,exercises:0,knownCards:practicedCards.size};
  for(const day of calendar){
    day.total=day.reviews+day.lessons+day.exercises;
    summary.days+=Number(day.total>0);
    summary.reviews+=day.reviews;
    summary.lessons+=day.lessons;
    summary.exercises+=day.exercises;
  }
  const skills=analyticsSkills.map(([key,label,href])=>{
    const entries=skillEntries.get(key);
    const tally=blank();
    for(const entry of entries.values()){
      tally.correct+=entry.correct;
      tally.total+=entry.total;
    }
    return {key,label,href,items:entries.size,...tally,percent:percentage(tally),rubric:['writing','speaking'].includes(key)};
  });
  const deckById=new Map(state.decks.map(deck=>[deck.id,deck]));
  const vocabularyStages=['L0','L1','L2','L3','review'];
  const stageByWord=new Map();
  for(const card of state.cards){
    const deck=deckById.get(card.deckId);
    if(!isVocabularyDeck(deck))continue;
    const stage=card.learning?.state==='review'?'review':card.learning?.step||'L0';
    const word=normalizeAnswer(deck.englishSide==='back'?card.back:card.front)||card.id;
    const level=vocabularyStages.indexOf(stage);
    stageByWord.set(word,Math.max(level,stageByWord.get(word)??0));
  }
  const stageCounts=vocabularyStages.map((stage,i)=>({stage,count:[...stageByWord.values()].filter(level=>level===i).length}));
  return {days,calendar,summary,skills,stageCounts,retention:{...observed,automatic,percent:percentage(observed),
    buckets:remembered.map(bucket=>({...bucket,percent:percentage(bucket)}))}};
}

export function skillRadar(analytics){
  const byKey=new Map(analytics.skills.map(skill=>[skill.key,skill]));
  const combine=(key,label,keys,rubric=false)=>{
    const tally=blank();
    for(const name of keys){
      const score=byKey.get(name);
      if(score){tally.correct+=score.correct;tally.total+=score.total;}
    }
    return {key,label,...tally,percent:percentage(tally),rubric};
  };
  return [
    combine('words','Từ vựng',['meaning','write','listen']),
    combine('grammar','Ngữ pháp',['grammar']),
    combine('listening','Nghe',['listening']),
    combine('speaking','Nói',['speaking'],true),
    combine('reading','Đọc',['reading']),
    combine('writing','Viết',['writing'],true)
  ];
}
