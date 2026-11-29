// SM-2 with four responses: quality 1/3/4/5, ten-minute relearning,
// and explicit Hard/Easy interval modifiers. Dates are epoch milliseconds.
export function sm2Schedule(card,grade,now=Date.now()){
  if(!Number.isInteger(grade)||grade<0||grade>3)throw Error('Đánh giá ôn không hợp lệ.');
  const quality=[1,3,4,5][grade],oldEase=Math.max(1.3,Number.isFinite(card.ease)?card.ease:2.5);
  const oldInterval=Math.max(0,card.interval||0),oldReps=Math.max(0,card.reps||0);
  const ease=Math.max(1.3,oldEase+.1-(5-quality)*(.08+(5-quality)*.02));
  if(grade===0)return {...card,seen:true,interval:0,ease,reps:0,due:now+600000,lapses:(card.lapses||0)+1,consecutiveLapses:(card.consecutiveLapses||0)+1,schedulerVersion:1};
  const base=oldReps===0?1:oldReps===1?6:oldInterval*oldEase;
  let interval=grade===1?Math.max(1,Math.round(base*.8)):grade===3?Math.ceil(base*1.3):Math.max(1,Math.round(base));
  if(oldReps>=2)interval=Math.max(Math.floor(oldInterval)+1,interval);
  interval=Math.min(36500,interval);
  return {...card,seen:true,interval,ease,reps:oldReps+1,due:now+interval*86400000,consecutiveLapses:0,schedulerVersion:1};
}
export function intervalLabel(card,grade){const next=sm2Schedule(card,grade,0);return grade===0?'10 phút':next.interval+' ngày';}
function srsDay(time){const d=new Date(time);return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;}
export function dailyUsage(state,now=Date.now()){
  const newIds=new Set();let reviews=0;
  for(const log of state.logs){if(log.exposure||srsDay(log.time)!==srsDay(now))continue;if(log.isNew)newIds.add(log.cardId);else reviews++;}
  return {newCount:newIds.size,reviewCount:reviews,newRemaining:Math.max(0,(state.settings.newLimit??10)-newIds.size),reviewRemaining:Math.max(0,(state.settings.reviewLimit??100)-reviews)};
}
export function scheduledCards(state,deckId,now=Date.now()){
  const usage=dailyUsage(state,now),cards=state.cards.filter(c=>!deckId||c.deckId===deckId);
  const due=cards.filter(c=>c.seen&&c.due<=now).sort((a,b)=>a.due-b.due).slice(0,usage.reviewRemaining);
  const fresh=cards.filter(c=>!c.seen).sort((a,b)=>(a.createdAt??0)-(b.createdAt??0)).slice(0,usage.newRemaining);
  return [...due,...fresh];
}
export function scheduleOverview(state,deckId,now=Date.now()){
  const cards=state.cards.filter(c=>!deckId||c.deckId===deckId),usage=dailyUsage(state,now);
  const due=cards.filter(c=>c.seen&&c.due<=now).length,fresh=cards.filter(c=>!c.seen).length;
  const future=cards.filter(c=>c.seen&&c.due>now).map(c=>c.due);
  return {...usage,due,newCountTotal:fresh,available:Math.min(due,usage.reviewRemaining)+Math.min(fresh,usage.newRemaining),nextDue:future.length?Math.min(...future):null};
}
export function migrateStage1(input,now=Date.now(),makeId=()=>crypto.randomUUID()){
  const s=structuredClone(input);s.migrations={...(s.migrations||{})};s.settings={...(s.settings||{})};
  if(!s.migrations.sm2Stage1){
    s.settingsBeforeSm2=structuredClone(s.settings);
    // The formerly unused default was 20. Preserve a custom choice, but use
    // the requested new default of 10 when moving from the old default.
    if(!Number.isInteger(s.settings.newLimit)||s.settings.newLimit===20)s.settings.newLimit=10;
    s.migrations.sm2Stage1=now;
  }
  if(!Number.isInteger(s.settings.newLimit)||s.settings.newLimit<0)s.settings.newLimit=10;
  if(!Number.isInteger(s.settings.reviewLimit)||s.settings.reviewLimit<0)s.settings.reviewLimit=100;
  if(!Number.isInteger(s.settings.goal)||s.settings.goal<1)s.settings.goal=20;
  const streaks=new Map();
  for(const l of [...s.logs].sort((a,b)=>a.time-b.time)){if(l.exposure)continue;streaks.set(l.cardId,l.grade===0?(streaks.get(l.cardId)||0)+1:0)}
  for(const c of s.cards){
    // Preserve every valid existing scheduling value and all content/logs.
    if(!Number.isFinite(c.due)||c.due<0)c.due=0;
    if(!Number.isFinite(c.interval)||c.interval<0)c.interval=0;
    if(!Number.isFinite(c.ease)||c.ease<1.3)c.ease=2.5;
    if(!Number.isInteger(c.reps)||c.reps<0)c.reps=0;
    if(!Number.isInteger(c.lapses)||c.lapses<0)c.lapses=0;
    if(!Number.isInteger(c.consecutiveLapses)||c.consecutiveLapses<0)c.consecutiveLapses=streaks.get(c.id)||0;
    c.schedulerVersion=1;
  }
  if(!s.migrations.stage1Subjects){
    for(const d of s.decks){if(d.subject.trim().toLocaleLowerCase()==='kỹ năng'){
      d.previousSubject=d.subject;d.subject='Triết học';
      if(d.name==='Học cách học'){d.previousName=d.name;d.name='Triết học';}
    }}
    if(!s.decks.some(d=>/triết học/i.test(d.subject+' '+d.name)))s.decks.push({id:makeId(),name:'Triết học',subject:'Triết học',description:'Khái niệm, luận điểm và nội dung môn Triết học.',englishSide:'off'});
    if(!s.decks.some(d=>/lập trình/i.test(d.subject+' '+d.name)))s.decks.push({id:makeId(),name:'Lập trình',subject:'Lập trình',description:'Kiến thức nền tảng, Linux, Python và SQL.',englishSide:'off'});
    s.migrations.stage1Subjects=now;
  }
  return s;
}
