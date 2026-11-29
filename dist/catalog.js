import {publicCatalog} from './public-catalog.js';

const normalized = text => String(text || '').normalize('NFC').trim();
const key = c => JSON.stringify([normalized(c.front), normalized(c.back)]);
const subject = d => /toán|a1|kma/i.test(d.subject + ' ' + d.name) ? 'math' :
  /tiếng anh|từ vựng/i.test(d.subject + ' ' + d.name) ? 'english' :
  /triết|kỹ năng/i.test(d.subject + ' ' + d.name) ? 'philosophy' : normalized(d.subject);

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
  for (const definition of catalog.cards) {
    if (s.cards.some(c => c.id === definition.id)) continue;
    // An absent ID already offered by this catalog was intentionally removed.
    if (knownCards.has(definition.id)) continue;
    const deckId = deckMap.get(definition.deckId);
    if (!deckId) continue;
    const destination = s.decks.find(d => d.id === deckId);
    const duplicate = s.cards.find(c => key(c) === key(definition) &&
      subject(s.decks.find(d => d.id === c.deckId) || {}) === subject(destination));
    if (duplicate) continue;
    s.cards.push({...definition, deckId, createdAt:null, seen:false, due:0, ease:2.5,
      reps:0, interval:0, lapses:0, consecutiveLapses:0, schedulerVersion:1});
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
