import {dayKey} from './core.js';
export const addedToday=(c,now=Date.now())=>Number.isFinite(c.createdAt)&&dayKey(c.createdAt)===dayKey(now);
export function learningQueue(state,deckId,mode,now=Date.now()){
  const introduced=new Set(state.logs.filter(l=>l.isNew&&dayKey(l.time)===dayKey(now)).map(l=>l.cardId));
  let left=Math.max(0,state.settings.newLimit-introduced.size);
  return state.cards.filter(c=>c.deckId===deckId).sort((a,b)=>(a.due||0)-(b.due||0)).filter(c=>{
    if(mode==='old')return c.seen&&!addedToday(c,now)&&c.due<=now;
    if(mode==='new'&&!addedToday(c,now))return false;
    if(mode==='pending'&&(addedToday(c,now)||c.seen))return false;
    if(!['new','pending'].includes(mode))return false;
    return c.seen?c.due<=now:left-->0;
  });
}
export function englishSide(deck){if(['front','back','off'].includes(deck.englishSide))return deck.englishSide;return /tiếng anh|tieng anh|english/i.test(`${deck.name} ${deck.subject}`)?'front':'off'}
export function englishPrompt(card,deck){const side=englishSide(deck);return side==='off'?null:{question:side==='front'?card.back:card.front,answer:side==='front'?card.front:card.back};}
export const normalizeEnglish=value=>String(value).normalize('NFKC').trim().toLocaleLowerCase('en').replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
export function checkEnglish(input,card,deck){const prompt=englishPrompt(card,deck);if(!prompt)return false;const variants=[prompt.answer,...(card.acceptedEnglish||'').split('\n')].map(normalizeEnglish).filter(Boolean);return !!normalizeEnglish(input)&&variants.includes(normalizeEnglish(input));}
// Unknown dates remain unknown; never invent a creation date for existing cards.
export function migrateLearning(state){for(const c of state.cards){if(!Number.isFinite(c.createdAt))c.createdAt=null;if(typeof c.acceptedEnglish!=='string')c.acceptedEnglish='';}return state;}
