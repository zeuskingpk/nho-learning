export function speechWords(text){
  return text.normalize('NFKC').toLowerCase().replace(/['’]/g,'').match(/[\p{L}\p{N}]+/gu)||[];
}
export function alignSpeech(expected,actual){
  const a=speechWords(expected).slice(0,200),b=speechWords(actual).slice(0,200);
  const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i?j?0:i:j));
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1]));
  }
  const tokens=[];
  let i=a.length,j=b.length;
  while(i||j){
    if(i&&j&&d[i][j]===d[i-1][j-1]+Number(a[i-1]!==b[j-1])){
      const expected=a[--i],actual=b[--j];
      tokens.push({expected,actual,status:expected===actual?'right':'wrong'});
    }else if(i&&d[i][j]===d[i-1][j]+1){
      tokens.push({expected:a[--i],status:'missing'});
    }else tokens.push({actual:b[--j],status:'extra'});
  }
  const total=Math.max(1,a.length,b.length),correct=total-d[a.length][b.length];
  return {tokens:tokens.reverse(),correct,total,percent:Math.round(100*correct/total)};
}
export function missedSpeechWords(unit,alignment){
  const missed=new Set(alignment.tokens.filter(token=>token.expected&&token.status!=='right').map(token=>token.expected));
  return unit.vocabulary.filter(word=>speechWords(word.word).some(part=>missed.has(part))).map(word=>word.id);
}
export function practiceTasks(unit,section){
  const tasks=unit[section]||[];
  return tasks.map(task=>task.kind?task:section==='listening'?{...task,kind:'choice'}:{...task,kind:'prompt'});
}
