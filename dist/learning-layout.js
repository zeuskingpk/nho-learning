const paths={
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
export const meter=(value,label)=>`<progress class="learn-meter" max="100" value="${value}" aria-label="${label}"></progress>`;
const categories=[
  ['route','#roadmap','Lộ trình tổng hợp'],['words','#roadmap/lexicon','Từ vựng'],
  ['grammar','#roadmap/grammar-path','Ngữ pháp'],['reading','#roadmap/reading-a1','Đọc hiểu'],['skills','#roadmap/skills','Luyện kỹ năng'],['library','#roadmap/library','Thư viện']
];
export const segments=(items,current,label)=>`<nav class="learn-segments" aria-label="${label}">${items.map(([id,href,title])=>
  `<a href="${href}" ${id===current?'aria-current="page"':''}>${title}</a>`).join('')}</nav>`;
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
