// Explicit spelling pairs only: no blanket -ise/-ize replacement, stemmer or sound-alike guess.
// Sources: https://libguides.hull.ac.uk/grammar/englishnotamerican
// https://dictionary.cambridge.org/grammar/british-grammar/spelling
export const SPELLING_PAIRS = Object.freeze([
  ['colour','color'],['colours','colors'],['coloured','colored'],['colourful','colorful'],
  ['favour','favor'],['favourite','favorite'],['favourites','favorites'],['favourable','favorable'],
  ['centre','center'],['centres','centers'],['theatre','theater'],['theatres','theaters'],
  ['fibre','fiber'],['fibres','fibers'],['litre','liter'],['litres','liters'],['grey','gray'],
  ['neighbour','neighbor'],['neighbours','neighbors'],['neighbourhood','neighborhood'],
  ['behaviour','behavior'],['labour','labor'],['honour','honor'],['humour','humor'],
  ['organise','organize'],['organised','organized'],['organising','organizing'],['organisation','organization'],
  ['recognise','recognize'],['recognised','recognized'],['realise','realize'],['realised','realized'],
  ['analyse','analyze'],['analysed','analyzed'],['travelling','traveling'],['travelled','traveled'],
  ['cancelled','canceled'],['cancelling','canceling'],['labelled','labeled'],['labelling','labeling'],
  ['fulfil','fulfill'],['defence','defense'],['judgement','judgment'],['catalogue','catalog']
].map(Object.freeze));
// Conservatively scoped to common homophones. Accent-dependent pairs such as our/are,
// cot/caught and heterogeneous words such as read are deliberately not guessed.
// https://libguides.hull.ac.uk/grammar/homophones
// https://www.open.edu/openlearn/mod/oucontent/view.php?id=80927&section=3.4
export const HOMOPHONE_GROUPS = Object.freeze([
  ['there','their',"they're"],['your',"you're"],['to','too','two'],['compliment','complement'],
  ['stationary','stationery'],['weather','whether'],['would','wood'],['sea','see'],
  ['four','for','fore'],['hear','here'],['no','know'],['knew','new'],
  ['right','write','rite'],['peace','piece'],['week','weak'],['meet','meat'],
  ['sale','sail'],['flower','flour'],['pair','pear'],['sun','son']
].map(Object.freeze));

export const normalizeAnswer = value => String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase('en')
  .replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
const spelling = new Map(SPELLING_PAIRS.flatMap(([a,b])=>[[a,a],[b,a]]));
const sounds = new Map(HOMOPHONE_GROUPS.flatMap((group,i)=>group.map(word=>[word,i])));
const tokens = value => /^[a-z]+(?:'[a-z]+)?(?: [a-z]+(?:'[a-z]+)?)*$/.test(value) ? value.split(' ') : null;
const canonicalSpelling = word => spelling.get(word)||word;
function spellingEquivalent(a,b) {
  const left=tokens(a),right=tokens(b);
  return !!left&&!!right&&left.length===right.length&&left.every((x,i)=>canonicalSpelling(x)===canonicalSpelling(right[i]));
}
export function areHomophones(a,b) {
  a=normalizeAnswer(a);b=normalizeAnswer(b);
  const left=tokens(a),right=tokens(b);
  return a!==b&&!!left&&!!right&&left.length===right.length&&left.some((x,i)=>x!==right[i])&&left.every((x,i)=>
    x===right[i] || (sounds.has(x)&&sounds.get(x)===sounds.get(right[i])));
}
// Levenshtein <= 1: one insertion, deletion or substitution. Transposing two letters costs 2.
export function oneEditApart(a,b) {
  if(Math.abs(a.length-b.length)>1||a===b)return false;
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){i++;j++;continue;}
    if(++edits>1)return false;
    if(a.length>=b.length)i++;if(b.length>=a.length)j++;
  }
  return edits+(i<a.length||j<b.length?1:0)===1;
}

export function gradeVocabulary(answer,{expected,acceptedEnglish='',mode='meaning',listens=0,hintUsed=false,slowUsed=false}={}) {
  if(typeof expected!=='string'||!expected.trim()||expected.length>10000||typeof answer!=='string'||answer.length>10000||
      typeof acceptedEnglish!=='string'||acceptedEnglish.length>3000||!['meaning','listening'].includes(mode)||
      !Number.isInteger(listens)||listens<0||listens>4||typeof hintUsed!=='boolean'||typeof slowUsed!=='boolean')
    throw Error('Không thể chấm nội dung này. Thẻ và tiến độ cũ vẫn được giữ.');
  const input=normalizeAnswer(answer),targets=[...new Set([expected,...acceptedEnglish.split('\n')].map(normalizeAnswer).filter(Boolean))];
  if(!targets.length)throw Error('Thẻ chưa có từ tiếng Anh để chấm. Hãy sửa nội dung thẻ rồi thử lại.');
  const support=[...(hintUsed?['hint']:[]),...(mode==='listening'&&listens>1?['replay']:[]),...(slowUsed?['slow']:[])];
  const result=(outcome,target,rating,reason,correct,skill=null)=>({version:1,outcome,input,target,rating,reason,correct,skill,support});
  if(!input)return result('wrong',targets[0],'again','empty',false,mode==='listening'?'listening':'spelling');
  const exact=targets.find(t=>t===input);
  if(exact)return result('exact',exact,support.length?'hard':'good',support.length?'assisted':'exact',true);
  const variant=targets.find(t=>spellingEquivalent(t,input));
  if(variant)return result('variant',input,support.length?'hard':'good','variant',true);
  const homophone=targets.find(t=>areHomophones(t,input));
  if(homophone)return result('homophone',homophone,mode==='listening'?'hard':'again',mode==='listening'?'homophone':'wrong-meaning',false,mode==='listening'?'spelling':'meaning');
  // Only individual alphabetic words receive typo tolerance; a missing word in a phrase isn't a typo.
  const typo=/^[a-z]+$/.test(input)&&targets.find(t=>/^[a-z]{5,}$/.test(t)&&oneEditApart(input,t));
  if(typo)return result('typo',typo,'hard','typo',false,'spelling');
  return result('wrong',targets[0],'again','wrong',false,mode==='listening'?'listening':'spelling');
}

export function validAssessment(a) {
  return !!a&&typeof a==='object'&&a.version===1&&['exact','variant','typo','homophone','wrong'].includes(a.outcome)&&
    ['input','target'].every(k=>typeof a[k]==='string'&&a[k].length<=10000)&&!!a.target&&
    ['good','hard','again'].includes(a.rating)&&['exact','assisted','variant','typo','homophone','wrong-meaning','empty','wrong'].includes(a.reason)&&
    typeof a.correct==='boolean'&&[null,'meaning','listening','spelling'].includes(a.skill)&&
    Array.isArray(a.support)&&a.support.length<=3&&new Set(a.support).size===a.support.length&&a.support.every(s=>['hint','replay','slow'].includes(s))&&
    (['exact','variant'].includes(a.outcome)?a.correct&&a.rating!=='again':!a.correct)&&
    (a.outcome==='typo'?a.rating==='hard':a.outcome==='wrong'?a.rating==='again':true)&&
    (a.outcome==='homophone'?(a.reason==='homophone'&&a.rating==='hard')||(a.reason==='wrong-meaning'&&a.rating==='again'):true);
}

// Returns data, never HTML. Bound the alignment matrix for long pasted answers.
export function spellingDiff(answer,target) {
  const a=[...normalizeAnswer(answer)],b=[...normalizeAnswer(target)];
  if(a.length*b.length>65536){
    let first=0,last=0;while(first<a.length&&first<b.length&&a[first]===b[first])first++;
    while(last<a.length-first&&last<b.length-first&&a[a.length-last-1]===b[b.length-last-1])last++;
    return [{kind:'same',input:a.slice(0,first).join(''),expected:b.slice(0,first).join('')},
      {kind:'changed',input:a.slice(first,a.length-last).join(''),expected:b.slice(first,b.length-last).join('')},
      {kind:'same',input:a.slice(a.length-last).join(''),expected:b.slice(b.length-last).join('')}];
  }
  const matrix=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
  for(let i=0;i<=a.length;i++)matrix[i][0]=i;
  for(let j=0;j<=b.length;j++)matrix[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)matrix[i][j]=Math.min(matrix[i-1][j]+1,matrix[i][j-1]+1,matrix[i-1][j-1]+Number(a[i-1]!==b[j-1]));
  const out=[];let i=a.length,j=b.length;
  while(i||j){
    if(i&&j&&matrix[i][j]===matrix[i-1][j-1]+Number(a[i-1]!==b[j-1]))out.push({kind:a[i-1]===b[j-1]?'same':'changed',input:a[--i],expected:b[--j]});
    else if(i&&matrix[i][j]===matrix[i-1][j]+1)out.push({kind:'extra',input:a[--i],expected:''});
    else out.push({kind:'missing',input:'',expected:b[--j]});
  }
  return out.reverse();
}
