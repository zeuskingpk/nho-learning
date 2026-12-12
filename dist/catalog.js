import {publicCatalog} from './public-catalog.js';

const normalized = text => String(text || '').normalize('NFC').trim();
const key = c => JSON.stringify([normalized(c.front), normalized(c.back)]);
const subject = d => /toán|a1|kma/i.test(d.subject + ' ' + d.name) ? 'math' :
  /tiếng anh|từ vựng/i.test(d.subject + ' ' + d.name) ? 'english' :
  /triết|kỹ năng/i.test(d.subject + ' ' + d.name) ? 'philosophy' : normalized(d.subject);

const toeicDeckId='toeic650-topics';
const wordValue=text=>normalized(text).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
const sameMeaning=(a,b)=>a===b||Math.min(a.length,b.length)>=5&&(` ${a} `.includes(` ${b} `)||` ${b} `.includes(` ${a} `));

export function applyCatalog(input, catalog = publicCatalog) {
  const s = structuredClone(input);
  const previous = s.publicCatalog || {};
  const knownCards = new Set(previous.cards || []), knownDecks = new Set(previous.decks || []);
  const deckMap = new Map();
  // Stable IDs retain links, logs and all existing scheduling/proficiency fields.
  for (const deck of catalog.decks) {
    let existing = s.decks.find(d => d.id === deck.id || d.id === previous.deckAliases?.[deck.id]);
    if (!existing && !knownDecks.has(deck.id)) {
      existing = s.decks.find(d => subject(d) === subject(deck) && normalized(d.name) === normalized(deck.name));
      // Original installations generated random IDs for the sample decks.
      if (!existing && subject(deck) === 'philosophy') existing = s.decks.find(d => d.subject === 'Kỹ năng' && d.name === 'Học cách học');
      if (!existing) { existing = structuredClone(deck); s.decks.push(existing); }
    }
    if (existing) deckMap.set(deck.id, existing.id);
  }
  for (const legacy of catalog.legacyDecks || []) {
    const targetId = deckMap.get(legacy.targetId), old = s.decks.find(d => d.id === legacy.id);
    if (!targetId || !old) continue;
    const target = s.decks.find(d => d.id === targetId);
    if (old.id === targetId) {
      if (old.name === legacy.name) {
        const definition = catalog.decks.find(d => d.id === legacy.targetId);
        target.name = definition.name; target.description = definition.description;
      }
    } else {
      for (const card of s.cards) if (card.deckId === old.id) card.deckId = targetId;
      s.decks = s.decks.filter(d => d.id !== old.id);
    }
  }
  const decksById=new Map(s.decks.map(deck=>[deck.id,deck]));
  const currentCards=new Set(s.cards.map(card=>card.id));
  const uniqueKey=(card,deck)=>JSON.stringify([subject(deck),key(card)]);
  const currentContent=new Set(s.cards.map(card=>uniqueKey(card,decksById.get(card.deckId)||{})));
  const englishByWord=new Map();
  function rememberEnglish(card,deck){
    if(!deck||subject(deck)!=='english'||deck.englishSide==='off')return;
    const back=deck.englishSide==='back';
    const word=wordValue(back?card.back:card.front);
    const meaning=wordValue(back?card.front:card.back);
    if(!englishByWord.has(word))englishByWord.set(word,[]);
    englishByWord.get(word).push(meaning);
  }
  const hasToeic=deckMap.has(toeicDeckId);
  if(hasToeic)for(const card of s.cards)rememberEnglish(card,decksById.get(card.deckId));
  for(const definition of catalog.cards){
    if(currentCards.has(definition.id)||knownCards.has(definition.id))continue;
    const deckId=deckMap.get(definition.deckId);
    if(!deckId)continue;
    const destination=decksById.get(deckId);
    const content=uniqueKey(definition,destination);
    if(currentContent.has(content))continue;
    if(definition.deckId===toeicDeckId&&englishByWord.get(wordValue(definition.front))?.some(meaning=>sameMeaning(meaning,wordValue(definition.back))))continue;
    s.cards.push({...definition,deckId,createdAt:null,seen:false,due:0,ease:2.5,
      reps:0,interval:0,lapses:0,consecutiveLapses:0,schedulerVersion:1});
    currentCards.add(definition.id);
    currentContent.add(content);
    if(hasToeic)rememberEnglish(definition,destination);
  }
  s.publicCatalog = {deckAliases:{...(previous.deckAliases || {}),...Object.fromEntries(deckMap)},version:Math.max(previous.version || 0, catalog.version),
    cards:[...new Set([...knownCards, ...catalog.cards.map(c => c.id)])],
    decks:[...new Set([...knownDecks, ...catalog.decks.map(d => d.id)])]};
  return s;
}

export function newCatalogState() {
  return applyCatalog({version:1, decks:[], cards:[], logs:[],
    settings:{newLimit:10, reviewLimit:100, goal:20}});
}
