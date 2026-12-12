import {normalizeAnswer} from './vocabulary-grading.js';

const clean=value=>typeof value==='string'&&value.trim().length>0&&value.length<=2000;
export function validSentenceExample(value){
  return !!value&&clean(value.en)&&clean(value.vi)&&
    (value.form===undefined||clean(value.form))&&
    (value.incorrect===undefined||clean(value.incorrect))&&
    (value.alternatives===undefined||Array.isArray(value.alternatives)&&value.alternatives.length<=12&&value.alternatives.every(clean));
}
export function sentenceExamples(lines){
  return lines.flatMap(line=>{
    const pair=line.match(/^(.+?)\s+(?:—|–|=>)\s+(.+)$/);
    if(!pair)return [];
    const item=pair[1].trim(),marker=/\[\[([^\[\]]+)\]\]/.exec(item);
    return [{en:marker?item.replace(marker[0],marker[1]):item,vi:pair[2].trim(),...(marker?{form:marker[1]}:{})}];
  }).filter(validSentenceExample);
}
function blank(sentence,word){
  const escape=text=>text.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
  const token=/[\p{L}\p{N}]/u;
  const found=Array.from(sentence.matchAll(new RegExp(escape(word),'giu')))
    .filter(match=>!token.test(sentence[match.index-1]||'')&&!token.test(sentence[match.index+match[0].length]||''));
  if(found.length!==1)return null;
  const {index}=found[0];
  return sentence.slice(0,index)+'___'+sentence.slice(index+found[0][0].length);
}
export function sentenceVariants(examples,word){
  return examples.flatMap(example=>{
    const gap=blank(example.en,example.form||word);
    const tiles=example.en.replace(/[.!?]+$/,'').split(/\s+/);
    return gap?[{...example,gap,tiles}]:[];
  });
}
export function sentenceFormats(variants){
  if(!variants.length)return [];
  return ['gap','dictation','translate',...(variants.some(example=>example.tiles.length>=3&&example.tiles.length<=32&&new Set(example.tiles).size>1)?['order']:[]),
    ...(variants.some(example=>example.incorrect)?['correct']:[])];
}
export function makeSentenceExercise(variants,kind,random){
  const eligible=variants.filter(row=>kind==='correct'?row.incorrect:kind==='order'?row.tiles.length>=3&&row.tiles.length<=32&&new Set(row.tiles).size>1:true);
  if(!['gap','dictation','translate','order','correct'].includes(kind)||!eligible.length)return null;
  const example=eligible[Math.floor(random()*eligible.length)];
  const alternatives=kind==='translate'?eligible.filter(row=>row.vi===example.vi).flatMap(row=>[row.en,...(row.alternatives||[])]):[example.en];
  const answers=kind==='gap'?[example.form]:[...new Set(alternatives)].slice(0,13);
  const exercise={kind,en:example.en,vi:example.vi,answers};
  if(kind==='gap')exercise.prompt=example.gap;
  if(kind==='correct')exercise.prompt=example.incorrect;
  if(kind==='order'){
    const tokens=[...example.tiles];
    for(let i=tokens.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [tokens[i],tokens[j]]=[tokens[j],tokens[i]];
    }
    if(tokens.every((token,i)=>token===example.tiles[i]))tokens.push(tokens.shift());
    exercise.tokens=tokens;
  }
  return exercise;
}
export function validSentenceExercise(value){
  return !!value&&['gap','dictation','translate','order','correct'].includes(value.kind)&&clean(value.en)&&clean(value.vi)&&
    (value.prompt===undefined||clean(value.prompt))&&
    (value.tokens===undefined||Array.isArray(value.tokens)&&value.tokens.length<=200&&value.tokens.every(clean))&&
    Array.isArray(value.answers)&&value.answers.length>0&&value.answers.length<=13&&value.answers.every(clean);
}
export function matchesSentence(input,answers,kind){
  const normalize=value=>{
    const text=normalizeAnswer(kind==='dictation'?value.replace(/[,:;.!?]/g,' '):value);
    if(kind!=='translate')return text;
    const contractions={"i'm":'i am',"you're":'you are',"we're":'we are',"they're":'they are',
      "don't":'do not',"doesn't":'does not',"didn't":'did not',"can't":'cannot',
      "isn't":'is not',"aren't":'are not',"wasn't":'was not',"weren't":'were not',"won't":'will not'};
    return text.replace(/\b[a-z]+'[a-z]+\b/g,word=>contractions[word]||word);
  };
  const submitted=normalize(input);
  return answers.some(answer=>submitted===normalize(answer));
}
export const needsAudio=screen=>!!screen&&(screen.exercise?screen.exercise.kind==='dictation':screen.question.kind==='L2');
