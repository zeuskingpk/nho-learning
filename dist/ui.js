// Shared visual controls. Original select elements retain their values and events.
const uiPaths={edit:'m16 3 5 5-12 12-6 1 1-6Z M14 5l5 5',trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',plus:'M12 5v14 M5 12h14',layers:'m12 3 9 5-9 5-9-5Z M3 12l9 5 9-5 M3 16l9 5 9-5',download:'M12 3v12 m-5-5 5 5 5-5 M4 15v6h16v-6',upload:'M12 16V4 m-5 5 5-5 5 5 M4 15v6h16v-6',check:'m5 12 4 4L19 6',chevron:'m6 9 6 6 6-6',more:'M5 12h.01 M12 12h.01 M19 12h.01',close:'m6 6 12 12 M6 18 18 6',filter:'M4 5h16 M7 12h10 M10 19h4',book:'M4 4h7l1 2 1-2h7v16h-7l-1 1-1-1H4Z M12 6v15',settings:'M4 7h16 M4 17h16 M8 4v6 M16 14v6',file:'M6 3h8l4 4v14H6Z M14 3v5h4 M9 12h6 M9 16h6',play:'m8 4 12 8-12 8Z'};
function uiIcon(name){return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${uiPaths[name]||uiPaths.layers}"/></svg>`;}
let uiOpen=null;
function closeUIPopup(focus=false){if(!uiOpen)return;const {button,panel}=uiOpen;panel.hidden=true;button.setAttribute('aria-expanded','false');uiOpen=null;if(focus&&button.isConnected)button.focus();}
function placeUIPopup(){if(!uiOpen)return;const {button,panel}=uiOpen,r=button.getBoundingClientRect(),width=Math.min(Math.max(r.width,250),innerWidth-24);panel.style.width=width+'px';panel.style.left=Math.max(12,Math.min(r.left,innerWidth-width-12))+'px';panel.style.maxHeight=Math.min(320,innerHeight-32)+'px';panel.style.top='0px';const height=panel.getBoundingClientRect().height;panel.style.top=Math.max(12,r.bottom+8+height>innerHeight-12?r.top-height-8:r.bottom+8)+'px';}
function bindUIPopup(button,panel){button.setAttribute('aria-expanded','false');button.addEventListener('click',()=>{const same=uiOpen?.button===button;closeUIPopup();if(same)return;panel.hidden=false;uiOpen={button,panel};button.setAttribute('aria-expanded','true');placeUIPopup();uiOpen.anchorTop=button.getBoundingClientRect().top;(panel.querySelector('[aria-selected="true"]')||panel.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})});button.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(uiOpen?.button!==button)button.click()}});panel.addEventListener('keydown',e=>{const items=[...panel.querySelectorAll('button:not(:disabled)')],i=items.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeUIPopup(true)}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();items[e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()}else if(e.key==='Tab')closeUIPopup(true)});}
export function confirmAction({title,message,detail='',confirmLabel='Xóa',danger=true}){closeUIPopup();return new Promise(resolve=>{const previous=document.activeElement,modal=document.createElement('dialog');modal.className='ui-confirm';modal.setAttribute('aria-labelledby','ui-confirm-title');modal.setAttribute('aria-describedby','ui-confirm-message');modal.innerHTML=`<div class="ui-confirm-head"><span class="ui-confirm-symbol ${danger?'is-danger':''}">${uiIcon(danger?'trash':'upload')}</span><button type="button" class="ui-close" aria-label="Đóng">${uiIcon('close')}</button></div><h2 id="ui-confirm-title"></h2><p id="ui-confirm-message"></p><div class="ui-confirm-detail"></div><div class="ui-confirm-actions"><button type="button" class="ui-cancel">Hủy</button><button type="button" class="${danger?'ui-destructive':'primary'} ui-accept">${uiIcon(danger?'trash':'upload')}<span></span></button></div>`;modal.querySelector('h2').textContent=title;modal.querySelector('p').textContent=message;modal.querySelector('.ui-confirm-detail').textContent=detail;modal.querySelector('.ui-accept span').textContent=confirmLabel;document.body.append(modal);let settled=false;const finish=value=>{if(settled)return;settled=true;modal.close();modal.remove();if(previous?.isConnected)previous.focus();resolve(value)};modal.querySelector('.ui-cancel').onclick=()=>finish(false);modal.querySelector('.ui-close').onclick=()=>finish(false);modal.querySelector('.ui-accept').onclick=()=>finish(true);modal.addEventListener('cancel',e=>{e.preventDefault();finish(false)});modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finish(false)}});modal.showModal();modal.querySelector('.ui-cancel').focus()});}
function enhanceSelect(select){
  if(select.dataset.uiReady)return;
  select.dataset.uiReady='true';const label=select.closest('label'),name=select.getAttribute('aria-label')||(label?[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim():'Lựa chọn');const wrap=document.createElement('div');wrap.className='ui-select';select.before(wrap);wrap.append(select);select.classList.add('ui-native-select');select.tabIndex=-1;select.setAttribute('aria-hidden','true');const button=document.createElement('button'),panel=document.createElement('div');button.type='button';button.className='ui-select-trigger';button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-label',name);panel.className='ui-popup ui-options';panel.setAttribute('role','listbox');panel.setAttribute('aria-label',name);panel.hidden=true;panel.id='ui-options-'+select.id+'-'+Math.random().toString(36).slice(2);button.setAttribute('aria-controls',panel.id);const sync=()=>{button.innerHTML=uiIcon('filter')+'<span></span>'+uiIcon('chevron');button.querySelector('span').textContent=select.selectedOptions[0]?.textContent||'Chọn';button.disabled=select.disabled;panel.replaceChildren();[...select.options].forEach(option=>{const item=document.createElement('button');item.type='button';item.className='ui-option';item.setAttribute('role','option');item.setAttribute('aria-selected',String(option.selected));item.disabled=option.disabled;item.innerHTML=uiIcon(option.selected?'check':'layers')+'<span></span>';item.querySelector('span').textContent=option.textContent;item.onclick=()=>{select.value=option.value;closeUIPopup(true);select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}))};panel.append(item)})};wrap.append(button,panel);sync();select.addEventListener('change',sync);bindUIPopup(button,panel);
}
function enhanceMenu(group){
  if(group.querySelector('.ui-menu'))return;const buttons=[...group.querySelectorAll('button[data-act]')].filter(b=>/^(deck|card)-(edit|delete)$/.test(b.dataset.act));if(!buttons.length)return;const wrap=document.createElement('div'),trigger=document.createElement('button'),panel=document.createElement('div');wrap.className='ui-menu';trigger.type='button';trigger.className='ui-more';trigger.setAttribute('aria-label',group.classList.contains('toolbar')?'Tùy chọn bộ thẻ':'Tùy chọn thẻ');trigger.setAttribute('aria-haspopup','menu');trigger.innerHTML=uiIcon('more');panel.className='ui-popup';panel.setAttribute('role','menu');panel.hidden=true;buttons.forEach(b=>{b.setAttribute('role','menuitem');b.addEventListener('click',()=>closeUIPopup(true));panel.append(b)});wrap.append(trigger,panel);group.append(wrap);bindUIPopup(trigger,panel);
}
const icons={'deck-new':'plus','card-new':'plus','bulk-new':'layers','deck-edit':'edit','card-edit':'edit','deck-delete':'trash','card-delete':'trash',export:'download','export-preupgrade':'download',import:'upload',close:'close','bulk-preview':'file',study:'play','start-session':'play','refresh-session':'settings'};
function enhanceIcon(button){
  const icon=icons[button.dataset.act];
  if(!icon||button.querySelector('.ui-icon'))return;
  for(const node of button.childNodes)if(node.nodeType===3)node.textContent=node.textContent.replace(/^[+⇧↓↑✕]\s*/,'');
  button.insertAdjacentHTML('afterbegin',uiIcon(icon));
}
const groupSelector='.toolbar,.cardrow .actions';
const addedSelector='select:not([data-ui-ready]),'+groupSelector+',button[data-act]';
function enhanceChanges(records){
  if(uiOpen&&!uiOpen.button.isConnected)closeUIPopup();
  const nodes=new Set();
  function collect(root){
    if(root.nodeType!==1||!root.isConnected)return;
    if(root.matches(addedSelector))nodes.add(root);
    root.querySelectorAll(addedSelector).forEach(node=>nodes.add(node));
    if(root.matches('button[data-act]')){
      const group=root.closest(groupSelector);
      if(group)nodes.add(group);
    }
  }
  if(records){
    for(const record of records)for(const node of record.addedNodes)collect(node);
  }else collect(document.body);
  for(const node of nodes){
    if(node.matches('select'))enhanceSelect(node);
    else if(node.matches(groupSelector))enhanceMenu(node);
    else enhanceIcon(node);
  }
}
export function installUI(){
  enhanceChanges();
  const observer=new MutationObserver(enhanceChanges);
  observer.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',e=>{if(uiOpen&&!uiOpen.panel.contains(e.target)&&!uiOpen.button.contains(e.target))closeUIPopup()},true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&uiOpen){e.preventDefault();e.stopImmediatePropagation();closeUIPopup(true)}},true);document.addEventListener('scroll',e=>{if(uiOpen&&!uiOpen.panel.contains(e.target)&&uiOpen.anchorTop!==uiOpen.button.getBoundingClientRect().top)closeUIPopup()},true);window.addEventListener('resize',()=>closeUIPopup());window.addEventListener('hashchange',()=>closeUIPopup());document.addEventListener('close',()=>closeUIPopup(),true);}
