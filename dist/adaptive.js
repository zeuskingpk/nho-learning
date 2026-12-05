import {subjectFolder} from './folders.js';
import {englishPrompt,normalizeEnglish} from './learning.js';
export function proficiency(card){return card.proficiency||{score:0,attempts:0,correct:0,streak:0,lastAnswerAt:0,lastExposureAt:0,history:[]};}
export function masteryLabel(card){const p=proficiency(card);return !p.attempts?'Chưa đánh giá':p.score<35?'Cần luyện thêm':p.score<65?'Đang củng cố':p.score<85?'Khá vững':'Thuần thục';}
export function recordAnswer(card,{correct,format,optionCount=4,now=Date.now()}){
  const p=proficiency(card);
  const assisted=(p.lastAnswerAt>0&&now-p.lastAnswerAt<60000)||(p.lastExposureAt>0&&now-p.lastExposureAt<60000);
  const gain=format==='flash'?10:format==='write'?20:optionCount>=4?14:optionCount===3?10:7;
  // Recent exposure is practice, not independent evidence of recall.
  const score=Math.max(0,Math.min(100,p.score+(correct?(assisted?0:gain):-24)));
  const history=[...p.history,{correct,format,time:now,assisted}].slice(-20);
  const interval=!correct?0:score<35?1:score<65?3:score<85?7:score<95?14:30;
  return {...card,seen:true,interval,due:now+(correct?interval*86400000:600000),reps:correct?(card.reps||0)+1:0,lapses:(card.lapses||0)+(correct?0:1),consecutiveLapses:correct?0:(card.consecutiveLapses||0)+1,schedulerVersion:1,proficiency:{score,attempts:p.attempts+1,correct:p.correct+(correct?1:0),streak:correct?p.streak+1:0,lastAnswerAt:now,lastExposureAt:p.lastExposureAt,history}};
}
export function recordExposure(card,now=Date.now()){return {...card,proficiency:{...proficiency(card),lastExposureAt:now}};}
export function priorityWeight(card,recent=[],now=Date.now()){
  const p=proficiency(card),weak=1+5*(1-p.score/100),due=card.due<=now?1.5:1;
  return weak*due*(recent.slice(-3).includes(card.id)?.2:1);
}
export function chooseCard(cards,recent=[],now=Date.now(),random=Math.random){
  if(!cards.length)return null;
  const candidates=cards.length>1?cards.filter(c=>c.id!==recent.at(-1)):cards;
  const weights=candidates.map(c=>priorityWeight(c,recent,now));let roll=random()*weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<candidates.length;i++){roll-=weights[i];if(roll<0)return candidates[i]}
  return candidates.at(-1);
}
// Visit every card once, then revisit unresolved failures before weighted practice.
// Due dates and daily targets guide the first pass; they never block practice.
export function chooseContinuousCard(cards,reviewed=[],recent=[],now=Date.now(),random=Math.random){
  if(!cards.length)return null;
  const done=new Set(reviewed),unanswered=cards.filter(c=>!done.has(c.id));
  if(unanswered.length){
    const due=unanswered.filter(c=>c.seen&&c.due<=now),fresh=unanswered.filter(c=>!c.seen);
    return chooseCard(due.length?due:fresh.length?fresh:unanswered,recent,now,random);
  }
  const alternatives=cards.length>1?cards.filter(c=>c.id!==recent.at(-1)):cards;
  const forgotten=alternatives.filter(c=>proficiency(c).history.at(-1)?.correct===false||c.consecutiveLapses>0);
  return chooseCard(forgotten.length?forgotten:alternatives,recent,now,random);
}
export function shuffled(values,random=Math.random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[a[i],a[j]]=[a[j],a[i]]}return a;}
const norm=s=>String(s).normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
export function questionFor(card,deck){return englishPrompt(card,deck)||{question:card.front,answer:card.back};}
export function buildChoices(card,cards,deck,random=Math.random){
  const target=questionFor(card,deck),english=!!englishPrompt(card,deck),normalize=english?normalizeEnglish:norm;
  const blocked=new Set([target.answer,...(english?(card.acceptedEnglish||'').split('\n'):[])].map(normalize));
  // Same prompt can legitimately have multiple answers: never use them as distractors.
  for(const other of cards){const q=questionFor(other,deck);if(norm(q.question)===norm(target.question)){blocked.add(normalize(q.answer));if(english)for(const alias of (other.acceptedEnglish||'').split('\n'))blocked.add(normalize(alias));}}
  const candidates=[],seen=new Set(blocked);
  for(const other of shuffled(cards,random)){if(other.id===card.id)continue;const q=questionFor(other,deck),key=normalize(q.answer);if(!key||seen.has(key))continue;seen.add(key);candidates.push({text:q.answer,correct:false});if(candidates.length===3)break;}
  return shuffled([{text:target.answer,correct:true},...candidates],random);
}
export function pickFormat(card,cards,deck,previous='',random=Math.random){
  if(subjectFolder(deck)==='Toán')return {format:'flash',choices:[]};
  const choices=buildChoices(card,cards,deck,random);let modes=['flash'];
  if(choices.length>=2)modes.push('mcq');if(englishPrompt(card,deck))modes.push('write');
  if(modes.length>1)modes=modes.filter(m=>m!==previous);
  // Objective questions are more frequent than self-reported flashcard recall.
  const weighted=modes.flatMap(m=>m==='flash'?[m]:[m,m,m]);
  return {format:weighted[Math.min(weighted.length-1,Math.floor(random()*weighted.length))],choices};
}
export function validProficiency(p){return !!p&&['score','attempts','correct','streak','lastAnswerAt','lastExposureAt'].every(k=>Number.isFinite(p[k])&&p[k]>=0)&&p.score<=100&&Number.isInteger(p.attempts)&&Number.isInteger(p.correct)&&Number.isInteger(p.streak)&&p.correct<=p.attempts&&p.streak<=p.correct&&Array.isArray(p.history)&&p.history.length<=20&&p.history.every(h=>typeof h.correct==='boolean'&&['mcq','write','flash'].includes(h.format)&&Number.isFinite(h.time)&&h.time>=0&&typeof h.assisted==='boolean');}
