import {subjectFolder} from './folders.js';
import {englishReviewRows} from './english-review-model.js';
import {CEFR,curriculumCards,findCurriculumCard,publishedWords,topicWords} from './curriculum-model.js';

export const extraTopics=[
  {id:'grammar-notes',name:'Ngữ pháp & cấu trúc'},
  {id:'toeic',name:'TOEIC tổng hợp'},
  {id:'other',name:'Chủ đề khác'},
];
export const topicList=catalog=>[...catalog.topics,...extraTopics];
const normalized=text=>String(text||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d');
const tokens=text=>normalized(text).replace(/[^a-z0-9]+/g,' ').trim();
const includes=(text,phrase)=>(' '+text+' ').includes(' '+phrase+' ');
const aliases={
  identity:'gia dinh|family|ban than|introductions|nguoi than',
  home:'nha cua|do vat|household|furniture|trang thai do vat',
  food:'do an|thuc uong|food|nha hang|restaurant',
  shopping:'mua sam|shopping|quan ao|clothing',
  time:'thoi gian|ngay thang|so dem|giac|time',
  body:'co the|benh|y te|medical|body',
  school:'truong hoc|school|classroom',
  jobs:'nghe nghiep|professions',
  city:'chi duong|city|directions|dia diem',
  transport:'giao thong|du lich|transport|travel',
  weather:'thoi tiet|weather',
  hobbies:'the thao|so thich|sports|hobbies',
  feelings:'cam xuc|tinh cach|feelings|personality',
  money:'tien te|ngan hang|money|banking|van phong va dich vu',
  phone:'dien thoai|internet|phone',
  events:'le hoi|su kien|festival|events',
  education:'giao duc|hoc tap|education',
  career:'cong viec|nghe nghiep va su nghiep|nhan su|work|office|recruitment',
  environment:'moi truong|environment',
  media:'truyen thong|cong nghe|media|technology',
  lifestyle:'loi song|suc khoe va loi song|fitness|lifestyle',
  society:'xa hoi|luat phap|law|society',
  science:'khoa hoc|science',
  arts:'van hoa|nghe thuat|arts',
  global:'toan cau hoa|globalization',
  business:'kinh doanh|kinh te|doanh nghiep|business|economics',
  security:'an toan thong tin|bao mat|cybersecurity|mang may tinh',
  'grammar-notes':'ngu phap|grammar|cum tu voi to v|cum tu voi v ing|cau truc|tinh tu va gioi tu|lien tu|danh tu va ho tu|trang tu|yeu cau va muc do can thiet',
};
const keywords={
  identity:'father|mother|sister|brother|grandmother|grandfather|husband|wife|daughter|cousin|aunt|uncle|gia dinh',
  home:'bedroom|kitchen|furniture|living room|livingroom|bathroom|phong ngu|phong bep|ban ghe',
  food:'rice|vegetable|fruit|breakfast|lunch|dinner|restaurant|thuc an|bua trua|bua toi',
  shopping:'shirt|coat|trousers|price tag|ao somi|quan ao',
  time:'calendar|clock|morning|afternoon|evening|weekday|dong ho|ngay thang',
  body:'doctor|hospital|medicine|patient|benh vien|bac si|thuoc',
  school:'student|teacher|classmate|classroom|school|library|sinh vien|giao vien',
  jobs:'engineer|driver|nurse|architect|ky su|kien truc su',
  city:'street|intersection|crosswalk|roundabout|nga tu|via he',
  transport:'airport|flight|bus|train|ticket|passport|san bay|ho chieu|may bay',
  weather:'rain|forecast|snow|thunder|du bao thoi tiet',
  hobbies:'football|swimming|basketball|hobby|bong da|bong ro',
  feelings:'anxious|worried|happy|angry|cam xuc|lo lang',
  money:'cash|cashier|invoice|receipt|bank|hoa don|tien mat',
  phone:'telephone|phone|internet|dien thoai',
  events:'festival|ceremony|birthday|le hoi|sinh nhat',
  education:'lecture|scholarship|assignment|curriculum|hoc bong|bai giang',
  career:'employee|employer|manager|recruit|employment|salary|factory|warehouse|meeting|tuyen dung|nhan vien|quan ly|nha may',
  environment:'pollution|recycle|climate|environment|o nhiem|tai che',
  media:'broadcast|software|hardware|journalist|phan mem|phan cung|nha bao',
  lifestyle:'exercise routine|healthy diet|lifestyle|loi song',
  society:'law|court|justice|legislation|toa an|phap luat',
  science:'experiment|laboratory|physics|chemistry|thi nghiem|phong thi nghiem',
  arts:'museum|theatre|painting|exhibition|bao tang|trien lam|hoi hoa',
  global:'globalization|international trade|toan cau hoa',
  business:'business|customer|profit|supplier|contract|loi nhuan|khach hang|hop dong',
  security:'password|encryption|authentication|firewall|malware|mat khau|ma hoa|xac thuc|tuong lua|ma doc',
};
const compile=list=>Object.entries(list).map(([id,terms])=>[id,terms.split('|')]);
const metadataRules=compile(aliases), contentRules=compile(keywords);
const infer=(text,rules)=>rules.find(([,phrases])=>phrases.some(phrase=>includes(text,phrase)))?.[0];
const getLevel=text=>tokens(text).match(/\b([abc][12])\b/i)?.[1].toUpperCase()||'';

export function organizeEnglish(state,catalog,now=Date.now()){
  const groups=new Map(topicList(catalog).map(topic=>[topic.id,{...topic,rows:[],decks:[]}]));
  const decks=state.decks.filter(deck=>subjectFolder(deck)==='Tiếng Anh');
  const byDeck=new Map(decks.map(deck=>[deck.id,deck]));
  const currentRows=englishReviewRows(state,now);
  const mastery=new Map(currentRows.map(row=>[row.card.id,row.mastery]));
  const index=curriculumCards(state);
  const represented=new Map();
  const claimed=new Set();
  for(const word of new Set([...publishedWords(catalog),...topicWords(catalog)])){
    const card=findCurriculumCard(index,word);
    if(card){represented.set(card.id,word);claimed.add(card.id);}
    for(const topic of word.topics)groups.get(topic)?.rows.push({entry:word,card,level:(card&&getLevel(card.tags))||(card&&getLevel(byDeck.get(card.deckId)?.name||''))||word.cefr||'',mastery:mastery.get(card?.id)||0});
  }
  const knownByWord=new Map();
  for(const word of Object.values(catalog.words)){
    const key=tokens(word.headword);
    if(!knownByWord.has(key))knownByWord.set(key,[]);
    knownByWord.get(key).push(word);
  }
  const vocabulary=new Map(currentRows.map(row=>[row.card.id,row.word]));
  const deckInfo=new Map(decks.map(deck=>{
    const text=tokens(deck.name+' '+deck.subject+' '+deck.description);
    const title=tokens(deck.name+' '+deck.subject);
    return [deck.id,{topic:deck.id==='cefr-grammar'?'grammar-notes':infer(title,metadataRules)||
      (includes(title,'toeic')?'':infer(text,metadataRules)),level:getLevel(title),toeic:includes(title,'toeic')}];
  }));
  const sourceGroups=new Map();
  const topics=topicList(catalog).filter(topic=>!['toeic','other'].includes(topic.id))
    .map(topic=>[topic.id,tokens(topic.id),tokens(topic.name)]);
  for(const card of state.cards){
    const deck=byDeck.get(card.deckId);
    if(!deck)continue;
    const info=deckInfo.get(deck.id);
    if(deck.id==='cefr-vocabulary'&&represented.get(card.id)?.topics.length===0)continue;
    const word=vocabulary.get(card.id);
    const matching=(knownByWord.get(tokens(word?.word))||[]).filter(entry=>findCurriculumCard(index,entry)?.id===card.id);
    const tags=tokens(card.tags);
    const explicit=topics.find(([,id,name])=>includes(tags,id)||includes(tags,name))?.[0]||
      infer(tags,metadataRules);
    const content=tokens(word?word.word+' '+word.meaning_vi:card.front+' '+card.back);
    const topic=represented.get(card.id)?.topics[0]||explicit||info.topic||infer(content,contentRules)||
      (info.toeic?'toeic':'other');
    const tagsLevel=getLevel(card.tags);
    const verified=[...new Set(matching.map(entry=>entry.cefr).filter(Boolean))];
    const level=tagsLevel||info.level||(verified.length===1?verified[0]:'');
    if(!sourceGroups.has(deck.id))sourceGroups.set(deck.id,new Set());
    sourceGroups.get(deck.id).add(topic);
    if(claimed.has(card.id))continue;
    groups.get(topic).rows.push({card,word,deck,level:CEFR.includes(level)?level:'',mastery:mastery.get(card.id)??card.proficiency?.score??0});
  }
  for(const deck of decks){
    if(deck.id==='cefr-vocabulary'&&!sourceGroups.has(deck.id))continue;
    const info=deckInfo.get(deck.id);
    for(const topic of sourceGroups.get(deck.id)||[info.topic||(info.toeic?'toeic':'other')])groups.get(topic).decks.push(deck);
  }
  return groups;
}
