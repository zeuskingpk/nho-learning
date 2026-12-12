import {migrateVocabulary} from './vocabulary-model.js';
import {mergeCompanions,reconcileCompanion} from './companion-core.js';
import {same,syncPlan} from './sync-core.js';
import {newCatalogState} from './catalog.js';
import {migrateLearning} from './learning.js';
import {migrateStage1} from './scheduler.js';
export function untouchedCatalog(state){
  const fresh=migrateStage1(migrateLearning(newCatalogState()),0);
  const clean=s=>{const c=reconcileCompanion(migrateVocabulary(s));delete c.migrations;delete c.settingsBeforeSm2;return c;};
  return same(clean(state),clean(fresh));
}
export function automaticPlan(local,remote,meta,owner){
  if(!meta){if(!remote)return 'push';if(untouchedCatalog(local))return 'pull';if(same(local,remote.payload))return 'equal';}
  return syncPlan(local,remote,meta,owner);
}
// Merge independent edits by stable record ID. Same-record conflicts remain explicit.
export function mergeIndependent(base,local,remote){
  if(!base)return null;
  const out={};
  for(const key of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){
    const b=base[key],l=local[key],r=remote[key];
    if(key==='companion'){out[key]=mergeCompanions(b,l,r);continue;}
    if(key==='settings'&&b&&l&&r){const result={};for(const field of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){let value;if(same(l[field],r[field])||same(b[field],r[field]))value=l[field];else if(same(b[field],l[field]))value=r[field];else return null;if(value!==undefined)result[field]=structuredClone(value);}out[key]=result;continue;}
    if(same(l,r)||same(b,r)){if(l!==undefined)out[key]=structuredClone(l);continue;}
    if(same(b,l)){if(r!==undefined)out[key]=structuredClone(r);continue;}
    if(key==='logs'&&[b,l,r].every(Array.isArray)){
      const enc=x=>JSON.stringify(x),bs=b.map(enc),ls=new Set(l.map(enc)),rs=new Set(r.map(enc));
      if(!bs.every(x=>ls.has(x)&&rs.has(x)))return null;
      const planLogs=new Map(l.filter(x=>typeof x.eventId==='string'&&x.eventId.startsWith('english-plan:')).map(x=>[x.eventId,x]));
      if(r.some(x=>planLogs.has(x.eventId)&&!same(x,planLogs.get(x.eventId))))return null;
      out[key]=[...l,...r.filter(x=>!ls.has(enc(x)))].sort((a,b)=>a.time-b.time);continue;
    }
    if(['cards','decks','exercises','exerciseAttempts','vocabularySessions','englishPlans','grammarAttempts','comprehensionAttempts','productionAttempts','roadmapAttempts','toeicAttempts','grammarTurns','readingTurns'].includes(key)&&[b,l,r].every(value=>Array.isArray(value)||(['productionAttempts','roadmapAttempts','toeicAttempts','grammarTurns','readingTurns'].includes(key)&&value===undefined))){
      const maps=[b,l,r].map(xs=>new Map((xs||[]).map(x=>[x.id,x])));const rows=[];
      for(const id of new Set([...maps[0].keys(),...maps[1].keys(),...maps[2].keys()])){
        const [bv,lv,rv]=maps.map(m=>m.get(id));let chosen;
        if(same(lv,rv)||same(bv,rv))chosen=lv;else if(same(bv,lv))chosen=rv;else return null;
        if(chosen!==undefined)rows.push(structuredClone(chosen));
      }out[key]=rows;continue;
    }
    return null;
  }
  const decks=new Set((out.decks||[]).map(d=>d.id));if((out.cards||[]).some(c=>!decks.has(c.deckId)))return null;
  return out;
}
