import {icon,meter} from './learning-layout.js';
import {organizeEnglish} from './english-topics.js';

const root='#roadmap/lexicon';
const pageSize=24;
const topicKey=(id,level='all')=>id+'~'+(level||'unrated');
const link=(id,level,page=1)=>root+'/topic/'+topicKey(id,level)+(page>1?'~'+page:'');
export const englishLibraryLink=`<article class="deck study-choice english-study-choice">
  <div class="deck-icon">${icon('vocabulary')}</div><h3>Từ vựng tiếng Anh</h3>
  <p>Học từ theo chủ đề và trình độ CEFR từ A1 đến C2.</p>
  <a class="english-start" href="#roadmap/lexicon">Vào học →</a>
  <a class="sub" href="#english/review/mistakes">Lỗi sai hôm nay</a>
</article>`;

export function createEnglishTopics({state,esc}){
  let cache;
  function library(catalog){
    const snapshot=state(),now=Date.now();
    if(cache?.state!==snapshot||cache?.catalog!==catalog||now-cache.time>=60000)
      cache={state:snapshot,catalog,time:now,groups:organizeEnglish(snapshot,catalog,now)};
    return cache.groups;
  }
  const progress=rows=>{
    const known=rows.filter(row=>row.mastery>=85).length;
    return {known,percent:rows.length?Math.round(known*100/rows.length):0};
  };
  function choices(catalog){
    return [...library(catalog).values()].filter(group=>group.rows.length||group.decks.length).map(group=>{
      const {known,percent}=progress(group.rows);
      return {id:group.id,title:group.name,href:link(group.id,'all'),summary:known+'/'+group.rows.length+' từ thuộc',percent};
    });
  }
  const label=level=>level||'Chưa xếp cấp';
  function grid(catalog,level){
    const groups=[...library(catalog).values()].filter(group=>level?group.rows.some(row=>row.level===level):group.rows.length||group.decks.length);
    const topicIcons={identity:'speaking',family:'topic',education:'reading',career:'writing',media:'reading',grammar:'grammar','grammar-notes':'grammar',toeic:'quiz',other:'vocabulary'};
    const words=new Map();
    for(const group of groups)for(const row of group.rows){
      if(level&&row.level!==level)continue;
      const title=row.entry?.headword||row.word?.word;
      if(!title)continue;
      const meaning=row.entry?.viMeaning||row.word?.meaning_vi||'';
      const id=row.card?.id||row.entry?.id;
      if(!words.has(id))words.set(id,{title,meaning,group:group.name,href:row.card?.deckId?'#deck/'+encodeURIComponent(row.card.deckId):link(group.id,level||'all')});
    }
    const results=`<section class="learn-word-results" data-learn-words hidden><h3>Từ khóa trùng khớp</h3><ul>
      ${[...words.values()].map(word=>`<li data-word-match="${esc(word.title+' '+word.meaning)}" hidden><a href="${word.href}">
        <b lang="en">${esc(word.title)}</b> · ${esc(word.meaning)} <small>· ${esc(word.group)} →</small></a></li>`).join('')}</ul></section>`;
    return `<section class="panel learn-library lex-topic-library" data-learn-library><div class="learn-library-head"><h2>${level?'Chủ đề '+level:'Học theo chủ đề'}</h2>
      <label>Tìm trong kho<input type="search" data-learn-filter placeholder="Tên chủ đề, từ hoặc nghĩa"></label></div>
      ${results}<div class="learn-topic-grid">${groups.map(group=>{
      const rows=level?group.rows.filter(row=>row.level===level):group.rows;
      const {percent}=progress(rows);
      const terms=rows.map(row=>[row.entry?.headword||row.word?.word||row.card?.front,row.entry?.viMeaning||row.word?.meaning_vi||row.card?.back].join(' ')).join(' ');
      return `<a class="deck learn-tile" data-learn-match="${esc(group.name+' '+terms)}" href="${link(group.id,level||'all')}">
        ${icon(topicIcons[group.id]||'topic')}<h3>${esc(group.name)}</h3><small>${rows.length} thẻ · ${percent}% thuộc</small>
        ${meter(percent,'Tỷ lệ thuộc')}<span>Mở chủ đề →</span></a>`;
    }).join('')}</div><p data-learn-empty hidden>Không tìm thấy chủ đề hoặc từ phù hợp.</p></section>`;
  }
  function get(catalog,key){
    const [id,scope='all',page]=String(key||'').split('~');
    // Continue accepting the original topic links.
    const old=id.match(/^(.+)-([abc][12])$/);
    const group=library(catalog).get(old?.[1]||id);
    const level=old?old[2].toUpperCase():scope==='unrated'?'':scope;
    const rows=group?.rows.filter(row=>level==='all'||row.level===level)||[];
    return {group,level,rows,page:Math.max(1,Math.min(Math.ceil(rows.length/pageSize),Number(page)||1))};
  }
  function view(catalog,key,renderSample){
    const {group,level,rows,page}=get(catalog,key);
    if(!group)return '<section class="panel"><p>Chưa tìm thấy chủ đề.</p></section>';
    const {percent}=progress(rows),routeKey=topicKey(group.id,level);
    const count=Math.ceil(rows.length/pageSize);
    return `<section class="panel"><h2>${esc(group.name)}</h2><p>${rows.length} thẻ · ${percent}% thuộc</p>${meter(percent,'Tỷ lệ thuộc')}
      ${level!=='all'?`<p><a href="${link(group.id,'all')}">Xem toàn bộ chủ đề →</a></p>`:''}
      ${rows.some(row=>row.entry||row.word)?`<div class="actions"><button type="button" class="primary" data-cefr="learn" data-mode="topic" data-key="${routeKey}">Học từ mới</button>
        <button type="button" data-cefr="review" data-mode="topic" data-key="${routeKey}">Ôn những từ đã học</button></div>`:''}
      ${rows.length?`<ul class="cefr-words lex-word-list">${rows.slice((page-1)*pageSize,page*pageSize).map(row=>{
        if(row.entry)return renderSample(row.entry);
        const {word,card,deck}=row;
        return `<li class="lex-word"><details><summary><b ${word?'lang="en"':''}>${esc(word?.word||card.front)}</b><span>${esc(word?.meaning_vi||card.back)}</span></summary>
          <div class="lex-word-body"><small>${label(row.level)} · ${row.mastery}% thuộc</small><p><a href="#deck/${esc(deck.id)}">${esc(deck.name)} →</a></p></div></details></li>`;
      }).join('')}</ul>`:'<p>Chủ đề này chưa có thẻ.</p>'}
      ${count>1?`<nav class="actions" aria-label="Trang thẻ">${page>1?`<a href="${link(group.id,level,page-1)}">← Trang trước</a>`:''}
        <span>${page}/${count}</span>${page<count?`<a href="${link(group.id,level,page+1)}">Trang sau →</a>`:''}</nav>`:''}
      ${group.decks.length?`<details><summary>Quản lý bộ nguồn · ${group.decks.length} bộ</summary><ul>${group.decks.map(deck=>
        `<li><a href="#deck/${esc(deck.id)}">${esc(deck.name)}</a>${deck.englishSide==='off'?` · <button type="button" data-act="start-session" data-id="${esc(deck.id)}">Ôn thẻ trong bộ</button>`:''}</li>`).join('')}</ul></details>`:''}</section>`;
  }
  return {choices,grid,get,view,library};
}
