const byTime=(a,b)=>a.time-b.time||a.id.localeCompare(b.id);

export function practiceProgress(events,questions){
  const first=new Map(),latest=new Map();
  const byId=new Map(questions.map(question=>[question.id,question]));
  for(const event of [...events].sort(byTime)){
    if(!byId.has(event.questionId))continue;
    if(!first.has(event.questionId))first.set(event.questionId,event);
    latest.delete(event.questionId);
    latest.set(event.questionId,event);
  }
  const unseen=questions.find(question=>!first.has(question.id));
  const retry=[...latest.values()].filter(event=>event.correct===false);
  const scored=[...first.values()].filter(event=>event.correct!==null&&!event.self);
  return {
    current:unseen||byId.get(retry[0]?.questionId),
    phase:unseen?'first':retry.length?'retry':'done',
    seen:first.size,remaining:retry.length,
    firstCorrect:scored.filter(event=>event.correct).length,graded:scored.length,first
  };
}

export function practiceMistakes(events){
  const errors=new Map();
  for(const event of [...events].sort(byTime)){
    if(event.correct===false)errors.set(event.questionId,event);
    else if(event.correct===true&&event.mode==='mistakes')errors.delete(event.questionId);
  }
  return errors;
}
