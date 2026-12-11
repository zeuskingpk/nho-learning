import {organizeEnglish,topicList} from './english-topics.js';
import {CEFR} from './curriculum-model.js';

const root='#roadmap/lexicon';
const pageSize=24;
const levels=[...CEFR,''];
const topicKey=(id,level='all')=>id+'~'+(level||'unrated');
const link=(id,level,page=1)=>root+'/topic/'+topicKey(id,level)+(page>1?'~'+page:'');
export const englishLibraryLink='<a class="vocab-entry" href="#roadmap/lexicon">Kho từ vựng CEFR <span>Chủ đề và bộ thẻ Tiếng Anh →</span></a>';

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
  const label=level=>level||'Chưa xếp cấp';
  function grid(catalog){
    const groups=[...library(catalog).values()].filter(group=>group.rows.length||group.decks.length);
    return `<section class="panel"><h2>Học theo chủ đề</h2><div class="roadmap-grid">${groups.map(group=>{
      const {percent}=progress(group.rows);
      return `<a class="deck" href="${link(group.id)}"><strong>${esc(group.name)}</strong><span>${group.rows.length} thẻ · ${percent}% thuộc</span></a>`;
    }).join('')}</div></section>`;
  }
  function matrix(catalog){
    const groups=library(catalog);
    return `<details class="panel"><summary>Bản đồ từ vựng theo cấp độ</summary><div class="unit-table"><table>
      <thead><tr><th scope="col">Chủ đề</th>${levels.map(level=>`<th scope="col">${label(level)}</th>`).join('')}</tr></thead>
      <tbody>${topicList(catalog).map(({id,name})=>{
        const group=groups.get(id);
        return `<tr><th scope="row">${esc(name)}</th>${levels.map(level=>{
          const rows=group.rows.filter(row=>row.level===level);
          if(!rows.length)return '<td>—</td>';
          const {known,percent}=progress(rows);
          return `<td><a href="${link(id,level)}" class="cefr-cell" style="--known:${percent}%"
            aria-label="${esc(name)} ${label(level)}, ${known}/${rows.length} từ thuộc">${percent}%</a></td>`;
        }).join('')}</tr>`;
      }).join('')}</tbody></table></div></details>`;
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
    const available=levels.filter(level=>group.rows.some(row=>row.level===level));
    const count=Math.ceil(rows.length/pageSize);
    return `<section class="panel"><h2>${esc(group.name)}</h2><p>${rows.length} thẻ · ${percent}% thuộc</p>
      <div class="actions topic-levels">${['all',...available].map(item=>`<a class="tag" href="${link(group.id,item)}"
        ${item===level?'aria-current="page"':''}>${item==='all'?'Tất cả cấp độ':label(item)}</a>`).join('')}</div>
      ${rows.some(row=>row.entry||row.word)?`<div class="actions"><button type="button" class="primary" data-cefr="learn" data-mode="topic" data-key="${routeKey}">Học từ mới</button>
        <button type="button" data-cefr="review" data-mode="topic" data-key="${routeKey}">Ôn những từ đã học</button></div>`:''}
      ${rows.length?`<ul class="roadmap-words cefr-words">${rows.slice((page-1)*pageSize,page*pageSize).map(row=>{
        if(row.entry)return renderSample(row.entry);
        const {word,card,deck}=row;
        return `<li><strong ${word?'lang="en"':''}>${esc(word?.word||card.front)}</strong><p>${esc(word?.meaning_vi||card.back)}</p>
          <small>${label(row.level)} · ${row.mastery}% thuộc</small><p><a href="#deck/${esc(deck.id)}">${esc(deck.name)} →</a></p></li>`;
      }).join('')}</ul>`:'<p>Chủ đề này chưa có thẻ.</p>'}
      ${count>1?`<nav class="actions" aria-label="Trang thẻ">${page>1?`<a href="${link(group.id,level,page-1)}">← Trang trước</a>`:''}
        <span>${page}/${count}</span>${page<count?`<a href="${link(group.id,level,page+1)}">Trang sau →</a>`:''}</nav>`:''}
      ${group.decks.length?`<details><summary>Quản lý bộ nguồn · ${group.decks.length} bộ</summary><ul>${group.decks.map(deck=>
        `<li><a href="#deck/${esc(deck.id)}">${esc(deck.name)}</a>${deck.englishSide==='off'?` · <button type="button" data-act="start-session" data-id="${esc(deck.id)}">Ôn thẻ trong bộ</button>`:''}</li>`).join('')}</ul></details>`:''}</section>`;
  }
  return {grid,matrix,get,view,library};
}
