const paths={
  home:'M3 10 12 3l9 7v10H3zM9 20v-6h6v6',
  english:'M3 18 8 6l5 12M5 14h6m4-2c2-2 5-1 5 2v4m0-4c-6-1-6 5 0 3',
  cards:'M7 3h13v15H7zM4 6v15h13M10 8h7m-7 4h5',
  stats:'M4 4v16h16M8 16v-4m4 4V7m4 9v-6',
  settings:'M10 4h4l1 3 3 1 2 3-2 3-1 4-3 2-3-2-4-1-2-3 1-4 3-2zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  listening:'M4 13v-2a8 8 0 0 1 16 0v2M4 13h4v6H4zm12 0h4v6h-4z',
  clock:'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  calendar:'M4 6h16v14H4zm4-3v6m8-6v6M4 11h16m-12 4h3m2 0h3',
  plus:'M12 5v14M5 12h14',
  play:'m8 5 12 7-12 7z',
  sync:'M4 10a8 8 0 0 1 14-4l2 2m0-5v5h-5m5 6a8 8 0 0 1-14 4l-2-2m0 5v-5h5',
  phone:'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm4 15h2',
  backup:'M4 9h16v11H4zM3 4h18v5H3zm6 9h6',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2m-2 5a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  folder:'M3 6h7l2 2h9v12H3z',
  math:'M5 7h6m-3-3v6m7-3h5M5 17h6m4-2h5m-5 4h5',
  code:'m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18',
  leaf:'M20 4C9 4 4 8 5 15s16 7 15-11ZM4 21c4-5 7-8 12-12',
  chevron:'m9 5 7 7-7 7',
  search:'m16 16 4 4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',

  roadmap:'M3 17h4l4-10 4 10h6M4 17v3m15-3v3',
  vocabulary:'M4 5h6a2 2 0 0 1 2 2v13a3 3 0 0 0-3-3H4zm16 0h-6a2 2 0 0 0-2 2v13a3 3 0 0 1 3-3h5z',
  grammar:'M4 18 9 6l5 12m-8-4h6m5 3h3m-1.5-1.5v3',
  reading:'M6 3h9l4 4v14H6zM9 11h7m-7 4h7',
  speaking:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-3 5v1a6 6 0 0 0 12 0v-1m-6 7v4m-3 0h6',
  writing:'m4 15 11-11 5 5L9 20H4zm9-9 5 5',
  quiz:'M5 4h14v16H5zm3 8 3 3 5-6',
  review:'M4 10a8 8 0 1 1 1 7m-1-12v5h5',
  topic:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
};
export const icon=name=>`<svg class="learn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.topic}"/></svg>`;
export const labeled=(symbol,label)=>`${icon(symbol)}<span>${label}</span>`;
export const compactLink=(href,symbol,title,detail='')=>`<a class="compact-link" href="${href}"><span class="learn-symbol">${icon(symbol)}</span><span class="compact-link-text"><strong>${title}</strong>${detail?`<small>${detail}</small>`:''}</span>${icon('chevron')}</a>`;
export const meter=(value,label)=>`<progress class="learn-meter" max="100" value="${value}" aria-label="${label}"></progress>`;
const categories=[
  ['route','#roadmap','Lộ trình','roadmap'],['words','#roadmap/lexicon','Từ vựng','vocabulary'],
  ['grammar','#roadmap/grammar-path','Ngữ pháp','grammar'],['reading','#roadmap/reading-a1','Đọc','reading'],['skills','#roadmap/skills','Kỹ năng','listening']
];
export const segments=(items,current,label)=>`<nav class="learn-segments" aria-label="${label}">${items.map(([id,href,title,symbol])=>
  `<a href="${href}" ${id===current?'aria-current="page"':''}>${symbol?icon(symbol):''}<span>${title}</span></a>`).join('')}</nav>`;
export const englishTabs=current=>segments(categories,current,'Danh mục tiếng Anh');

export function levelView({choices,active,content,esc,label='Trình độ'}){
  const selected=choices.find(row=>row.id===active);
  return `<div class="learn-columns">
    <nav class="panel learn-levels" aria-label="${esc(label)}"><h2>${esc(label)}</h2>${choices.map(row=>{
      const title=esc(row.title);
      return `<a href="${row.href}" ${row.id===active?'aria-current="page"':''}>
        <strong>${title}</strong><small>${esc(row.summary)}</small>${row.percent==null?'':meter(row.percent,title)}</a>`;
    }).join('')}</nav>
    <div class="learn-content"><button class="learn-level-open" type="button" data-level-open>${esc(label)} · ${esc(selected.title)} <span aria-hidden="true">⌄</span></button>
      <dialog class="learn-level-sheet"><form method="dialog"><button aria-label="Đóng">×</button></form><h2>${label==='Trình độ'?'Chọn trình độ':'Chọn '+esc(label.toLowerCase())}</h2>
      ${choices.map(row=>`<a href="${row.href}" data-level-link ${row.id===active?'aria-current="page"':''}>${esc(row.title)} <small>${esc(row.summary)}</small></a>`).join('')}</dialog>
      ${content}</div></div>`;
}

export function learningPath(rows,{label,list=false}){
  return `<ol class="learn-path ${list?'learn-path-list':''}" aria-label="${label}">${rows.map((row,index)=>`<li ${row.focus?'data-path-focus':''}>
    ${index<rows.length-1?`<svg class="learn-path-curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${index%2?'M74 0 C74 56 26 44 26 100':'M26 0 C26 56 74 44 74 100'}"/></svg>`:''}
    <span class="learn-path-node" aria-hidden="true">${index+1}</span><article class="deck learn-path-card ${row.focus?'learn-recommended':''}">${row.body}</article>
  </li>`).join('')}</ol>`;
}

export function installLearningLayout(){
  const scrollByRoute=new Map();
  let shownRoute=location.hash;
  window.addEventListener('scroll',()=>{
    if(shownRoute===location.hash&&shownRoute.startsWith('#roadmap'))scrollByRoute.set(shownRoute,scrollY);
  },{passive:true});
  window.addEventListener('hashchange',()=>{
    shownRoute=location.hash;
    if(!shownRoute.startsWith('#roadmap'))return;
    const route=shownRoute;
    requestAnimationFrame(()=>{
      if(route!==location.hash)return;
      const saved=scrollByRoute.get(route);
      if(/\/theory-\d+$/.test(route))return;
      if(saved!==undefined)window.scrollTo({top:saved,behavior:'instant'});
      else if(/^(#roadmap(?:\/level\/[^/]+)?|#roadmap\/grammar-path(?:\/level-[^/]+)?)$/.test(route)){
        const target=document.querySelector('[data-path-focus]');
        if(target?.previousElementSibling)target.scrollIntoView({block:'start'});
        else window.scrollTo({top:0,behavior:'instant'});
      }else window.scrollTo({top:0,behavior:'instant'});
    });
  });
  document.addEventListener('click',event=>{
    const jump=event.target.closest('[data-layout-jump]');
    if(jump){
      const destination=document.getElementById(jump.dataset.layoutJump);
      if(destination){
        const group=destination.closest('details');if(group)group.open=true;
        destination.tabIndex=-1;
        destination.focus({preventScroll:true});
        destination.scrollIntoView({block:'start'});
      }
      return;
    }
    const trigger=event.target.closest('[data-level-open]');
    if(trigger)trigger.nextElementSibling.showModal();
    const link=event.target.closest('[data-level-link]');
    if(link)link.closest('dialog').close();
  });

  const normalize=value=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replaceAll('đ','d').trim();
  function filterLibrary(event){
    const field=event.target.closest('[data-learn-filter]');
    if(!field)return;
    const block=field.closest('[data-learn-library]');
    const value=normalize(field.value);
    let visible=0;
    for(const item of block.querySelectorAll('[data-learn-match]')){
      item.hidden=!normalize(item.dataset.learnMatch).includes(value);
      if(!item.hidden)visible++;
    }
    block.querySelector('[data-learn-empty]').hidden=visible!==0;
    for(const group of block.querySelectorAll('[data-filter-group]')){
      group.hidden=!!value&&!group.querySelector('[data-learn-match]:not([hidden])');
      if(value&&!group.hidden)group.open=true;
    }
    const results=block.querySelector('[data-learn-words]');
    if(results){
      results.hidden=!value;
      let count=0;
      for(const item of results.querySelectorAll('[data-word-match]')){
        const matches=value&&count<15&&normalize(item.dataset.wordMatch).includes(value);
        item.hidden=!matches;
        if(matches)count++;
      }
      results.hidden=!count;
    }
  }
  document.addEventListener('input',filterLibrary);
  document.addEventListener('change',filterLibrary);
}

export function readLayoutChoice(key){
  try{return sessionStorage.getItem('nho-layout-'+key);}catch{return null;}
}
export function saveLayoutChoice(key,value){
  try{sessionStorage.setItem('nho-layout-'+key,value);}catch{}
}
