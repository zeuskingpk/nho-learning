import {icon,labeled,compactLink,installLearningLayout} from './learning-layout.js';
import {dailyVocabulary,DEFAULT_ENGLISH_NEW_LIMIT,validEnglishNewLimit} from './vocabulary-daily.js';
import {cardPage,cardPageControls} from './card-pages.js';
import {createNextActionDock} from './next-action-dock.js';
import {installSkillRadar,renderStudyAnalytics} from './study-analytics-ui.js';
import {createProduction} from './production-ui.js';
import {createComprehension} from './comprehension-ui.js';
import {createEnglishReview} from './english-review-ui.js';
import {isVocabularyDeck,validAudioUrl,vocabularyWord} from './vocabulary-model.js';
import {englishLibraryLink} from './english-topic-ui.js';
import {curriculumCredits} from './curriculum-ui.js';
import {createRoadmap} from './roadmap-ui.js';
import {createVocabularyUI} from './vocabulary-ui.js';
import {migrateVocabulary} from './vocabulary-model.js';
import {inAndroid,installNativeUI,nativeCall} from './native-host.js';
import {createDeadlines} from './deadlines.js';
import {createPronunciation,pronunciationText} from './pronunciation.js';
import {reconcileCompanion,companionStats} from './companion-core.js';
import {createCompanion,companionHome,companionMini,companionSettings,companionProgress} from './companion.js';
import {createCardSwipe} from './swipe.js';
import {applyCatalog,newCatalogState} from './catalog.js';
import {createSync} from './sync-manager.js';
import {readKey,writeSnapshot} from './sync-store.js';
import {same} from './sync-core.js';
import {createExercises} from './exercises.js';
import {subjectFolder,groupFolders} from './folders.js';
import {installUI,confirmAction} from './ui.js';
import {scheduleOverview,migrateStage1} from './scheduler.js';
import {englishSide,checkEnglish,migrateLearning,normalizeEnglish} from './learning.js';
import {proficiency,masteryLabel,recordAnswer,chooseContinuousCard,questionFor,pickFormat} from './adaptive.js';
import {parseBulk} from './bulk.js';
import {dayKey,validate} from './core.js';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID();let db,state,busy=false,syncApplying=false,cloud,pet,syncAtBoundary=false;
const freshCard=(deckId,front,back,note='')=>({id:uid(),deckId,front,back,note,tags:'',createdAt:Date.now(),acceptedEnglish:'',seen:false,due:0,ease:2.5,reps:0,interval:0,lapses:0,consecutiveLapses:0,schedulerVersion:1});
async function openDB(){
  db=await new Promise((resolve,reject)=>{const r=indexedDB.open('nho-learning',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  for(let attempt=0;attempt<4;attempt++){
    const prior=await readKey(db,'state');
    state=reconcileCompanion(migrateVocabulary(applyCatalog(migrateStage1(migrateLearning(prior?structuredClone(prior):newCatalogState())))));
    try{await writeSnapshot(db,state,{expected:prior,...(prior&&!same(prior,state)?{backup:{local:prior,time:Date.now(),reason:prior.vocabularyVersion===1?'public-catalog':'vocabulary-v1'},beforeUpgrade:!prior.migrations?.sm2Stage1?prior:undefined}:{})});return;}
    catch(error){if(attempt===3)throw error;}
  }
}
function save(beforeUpgrade,expected){return writeSnapshot(db,state,{beforeUpgrade,expected})}
async function change(fn){if(syncApplying){toast('Đang nhận dữ liệu mới. Vui lòng thử lại sau giây lát.');return false}const before=structuredClone(state);try{fn();state=migrateVocabulary(state);reconcileCompanion(state);await save(undefined,before);try{cloud?.schedule();pet?.paint()}catch(uiError){console.warn('Dữ liệu đã lưu; chưa cập nhật được hiệu ứng.',uiError)}return true}catch(e){state=await readKey(db,'state')||before;toast(e.message||'Không thể lưu dữ liệu.');return false}}
async function applyCloud(next,options){if(syncApplying||!same(state,options.expected))throw Error('Dữ liệu đang thay đổi. Hãy đồng bộ lại.');syncApplying=true;try{next=reconcileCompanion(migrateVocabulary(applyCatalog(next)));await writeSnapshot(db,next,options);const changed=!same(state,next);state=next;if(changed&&!syncAtBoundary)render();}finally{syncApplying=false}}
function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').style.display='none',4500)}
function math(root=$('#app')){if(window.renderMathInElement)window.renderMathInElement(root,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false},{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}],throwOnError:false,trust:false});}
const todayLogs=()=>state.logs.filter(l=>dayKey(l.time)===dayKey());
function streak(){return companionStats(state).streak}
function top(title,subtitle='',actions=''){
  const route=(location.hash.slice(1).split('/')[0]||'home');
  const symbols={home:'home',roadmap:'roadmap',english:'english',comprehension:'listening',production:'speaking',grammar:'grammar',
    decks:'cards',deck:'cards',folder:'folder',exercises:'quiz',exercise:'quiz','exercise-import':'quiz',attempt:'quiz',stats:'stats',settings:'settings',study:'play',review:'review',learn:'vocabulary'};
  return `<header class="top page-top"><div class="page-title"><span class="learn-symbol">${icon(symbols[route]||'leaf')}</span><div><h1>${title}</h1>${subtitle?`<div class="sub">${subtitle}</div>`:''}</div></div>${actions?`<div class="top-actions">${actions}</div>`:''}</header>`;
}
function masteryHtml(c){const p=proficiency(c);return `<div class="mastery-block"><div class="mastery-caption"><span>${masteryLabel(c)}</span><b>${p.attempts?p.score+'%':'—'}</b></div><div class="mastery-track" role="meter" aria-label="Mức thuần thục" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.score}"><i style="width:${p.score}%"></i></div><small>${p.attempts?`${p.correct}/${p.attempts} lượt đúng / đã nhớ`:'Cần trả lời câu hỏi để đo mức nhớ'}</small></div>`}
const roadmap=createRoadmap({state:()=>state,change,render,top,esc,toast,freshCard,isBusy:()=>busy||syncApplying,setBusy:value=>busy=value,learn:(scope,ids)=>vocabulary.startSelection(scope,ids),review:ids=>englishReview.startSelection(ids)});
const vocabulary=createVocabularyUI({getState:()=>state,change,render,esc,toast,isBusy:()=>busy||syncApplying||syncAtBoundary,setBusy:value=>busy=value,sound:name=>pet?.sound(name),boundary:async()=>{syncAtBoundary=true;try{await cloud?.flush()}finally{syncAtBoundary=false}}});
const comprehension=createComprehension({getState:()=>state,change,render,esc,top,toast,isBusy:()=>busy||syncApplying,setBusy:value=>busy=value,makeCard:freshCard,toeicCards:()=>roadmap.toeic.cards('listen'),readingView:roadmap.classicReading});
const production=createProduction({getState:()=>state,change,render,esc,top,toast,isBusy:()=>busy||syncApplying,setBusy:value=>busy=value});
const englishReview=createEnglishReview({readingMistakes:()=>roadmap.readingMistakes(),grammarMistakes:()=>roadmap.grammarMistakes(),toeicMistakes:()=>roadmap.toeic.mistakePanel(),productionLinks:()=>production.links(true),comprehensionLinks:()=>`<a class="vocab-entry" href="#comprehension/listen">${icon('listening')} Luyện nghe <span>Audio và câu hỏi</span></a><a class="vocab-entry" href="#roadmap/reading-a1">${icon('reading')} Đọc hiểu <span>Bài đọc A1</span></a>`,grammarLink:()=>`<a class="vocab-entry" href="#roadmap/grammar-path">${icon('grammar')} Ngữ pháp <span>Lộ trình A1–C2</span></a>`,getState:()=>state,change,render,esc,top,toast,isBusy:()=>busy||syncApplying,setBusy:value=>busy=value,sound:name=>pet?.sound(name)});
const deadlines=createDeadlines({getState:()=>state,change,render,dialog,toast,esc});
const emptyDeckCounts={total:0,weak:0,due:0,fresh:0};
function countCardsByDeck(){
  const counts=new Map(),now=Date.now();
  for(const card of state.cards){
    if(!counts.has(card.deckId))counts.set(card.deckId,{...emptyDeckCounts});
    const count=counts.get(card.deckId);
    count.total++;
    if(!card.seen)count.fresh++;
    else if(card.due<=now)count.due++;
    if(card.proficiency?.attempts&&card.proficiency.score<65)count.weak++;
  }
  return counts;
}
function deckHtml(d,{total,weak}=emptyDeckCounts){return `<a class="deck" href="#deck/${d.id}"><div class="deck-icon">${englishSide(d)!=='off'?'Aa':d.subject==='Toán học'?'ƒ':'✧'}</div><span class="kicker">${esc(d.subject||'Kiến thức')}</span><h3>${esc(d.name)}</h3><p>${esc(d.description)}</p>${deadlines.summary(d)}<footer><span>${total} thẻ · ${weak} cần củng cố</span><span class="tag">Mở bộ →</span></footer></a>`}
function home(){
  const {due,newCountTotal}=scheduleOverview(state);
  return top('Hôm nay',new Intl.DateTimeFormat('vi-VN',{weekday:'long',day:'numeric',month:'long'}).format(new Date()))+
    `<div class="learn-home"><div class="learn-home-main"><section class="panel home-start"><div>
      <h2>${due?'Đến giờ ôn thẻ':'Học một chút hôm nay'}</h2>
      <div class="home-counts"><span>${icon('clock')} <b>${due}</b> đến hạn</span><span>${icon('plus')} <b>${newCountTotal}</b> thẻ mới</span></div>
    </div><button class="primary" data-act="study">Bắt đầu học</button></section>
    ${roadmap.recent()}
    <section class="panel home-quick"><h2 class="subsection-title">${labeled('topic','Học nhanh')}</h2><div class="compact-grid">
      ${compactLink('#english/review','review','Ôn từ vựng')}
      ${compactLink('#comprehension/listen','listening','Luyện nghe')}
      ${compactLink('#english','calendar','Kế hoạch tiếng Anh')}
      ${compactLink('#exercises','quiz','Làm bài tập')}
    </div></section></div><section class="learn-home-side" aria-label="Linh vật và hạn học">${companionHome(state)}${deadlines.board()}</section></div>`;
}

const subjectIcon=name=>({'Tiếng Anh':'english','Toán':'math','Triết học':'leaf','Lập trình':'code'})[name]||'folder';

function folderCards(query=''){const counts=countCardsByDeck(),q=query.trim().toLocaleLowerCase('vi');return groupFolders(state.decks).filter(g=>!q||g.name.toLocaleLowerCase('vi').includes(q)||g.decks.some(d=>(d.name+' '+d.subject).toLocaleLowerCase('vi').includes(q))).map(g=>{let total=0,due=0;for(const deck of g.decks){const count=counts.get(deck.id)||emptyDeckCounts;total+=count.total;due+=count.due;}return compactLink('#folder/'+encodeURIComponent(g.name),subjectIcon(g.name),esc(g.name),
  `${g.name==='Tiếng Anh'?total+' thẻ':g.decks.length+' bộ · '+total+' thẻ'}${due?' · '+due+' đến hạn':''}`)}).join('')||'<div class="empty"><h3>Chưa có thư mục phù hợp</h3><p>Tạo bộ thẻ và nhập môn học để tự gom vào thư mục.</p></div>'}
function decks(){return top('Bộ thẻ','',`<button class="primary" data-act="deck-new">+ Tạo bộ thẻ</button>`)+`<input id="search-decks" placeholder="Tìm môn học hoặc tên bộ thẻ…" aria-label="Tìm bộ thẻ"><section class="compact-grid" id="deck-list">${folderCards()}</section>`}
function folderPage(id){let name;try{name=decodeURIComponent(id||'')}catch{return top('Không tìm thấy thư mục','Chọn lại môn học trong Bộ thẻ của tôi.')}if(name==='Tiếng Anh')return roadmap.view('lexicon');const decks=state.decks.filter(d=>subjectFolder(d)===name);if(!decks.length)return top('Thư mục chưa có bộ thẻ','Tạo bộ thẻ và nhập môn học để thêm vào đây.')+'<a href="#decks"><button>← Các thư mục</button></a>';const groups=new Map(),counts=countCardsByDeck();for(const d of decks){const chapter=(d.subject||'').match(/chương\s*\d+/i)?.[0];const key=chapter?chapter[0].toLocaleUpperCase()+chapter.slice(1):'Các bộ thẻ';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(d)}return `<a class="folder-back" href="#decks">← Bộ thẻ</a>`+top(esc(name),`${decks.length} bộ thẻ`,`<button class="primary" data-act="deck-new">+ Tạo bộ thẻ</button>`) +[...groups].sort(([a],[b])=>a.localeCompare(b,'vi',{numeric:true})).map(([chapter,items])=>`<section class="folder-section"><div class="section-head"><h2>${esc(chapter)}</h2><span class="tag">${items.length} bộ</span></div><div class="grid">${items.map(d=>deckHtml(d,counts.get(d.id))).join('')}</div></section>`).join('')}

function deckPage(id){const d=state.decks.find(d=>d.id===id);if(!d)return top('Không tìm thấy bộ thẻ','Trở lại danh sách để chọn một bộ thẻ.');openCardBrowse('deck/'+id);return `<a class="folder-back deck-back" href="${subjectFolder(d)==='Tiếng Anh'?'#roadmap/lexicon':'#folder/'+encodeURIComponent(subjectFolder(d))}">← ${esc(subjectFolder(d))}</a>`+top(esc(d.name),esc(d.description),`<button class="primary" data-act="study" data-id="${id}">Ôn bộ này →</button>${vocabulary.button(d)}${isVocabularyDeck(d)?englishReview.deckLink(d):''}`)+deadlines.panel(d)+`<div class="toolbar"><input id="search-cards" type="search" value="${esc(cardBrowse.query)}" placeholder="Tìm câu hỏi, đáp án, nhãn…" aria-label="Tìm thẻ"><button data-act="card-new" data-id="${id}">+ Thêm thẻ</button><button data-act="bulk-new" data-id="${id}">⇧ Thêm hàng loạt</button><button data-act="deck-edit" data-id="${id}">Sửa bộ thẻ</button><button class="danger" data-act="deck-delete" data-id="${id}">Xóa bộ</button></div><label class="filter-label">Lọc thẻ<select id="mastery-filter" data-id="${id}" aria-label="Lọc theo mức thuần thục"><option value="all" ${cardBrowse.filter==='all'?'selected':''}>Tất cả · yếu trước, vững sau</option><option value="weak" ${cardBrowse.filter==='weak'?'selected':''}>Cần củng cố (dưới 65%)</option><option value="unknown" ${cardBrowse.filter==='unknown'?'selected':''}>Chưa đánh giá</option></select></label><div class="panel paged-cards" id="card-list" data-deck="${id}">${cardList(id)}</div>`}

let cardBrowse={key:'',query:'',filter:'all',page:0};
let searchTimer;
function openCardBrowse(key){
  if(cardBrowse.key!==key)cardBrowse={key,query:'',filter:'all',page:0};
}
const dateShort=new Intl.DateTimeFormat('vi-VN');
const dateDetailed=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'medium'});
function pagedCardRows(cards,renderRow,empty){
  const page=cardPage(cards,cardBrowse.page);
  return page.total?cardPageControls(page)+page.items.map(renderRow).join(''):empty;
}
function cardList(id){
  const query=cardBrowse.query.trim().toLowerCase(),filter=cardBrowse.filter;
  const cards=state.cards.filter(c=>{
    if(c.deckId!==id)return false;
    if(query&&!([c.front,c.back,c.tags].join(' ').toLowerCase().includes(query)))return false;
    const p=proficiency(c);
    return filter==='weak'?p.attempts&&p.score<65:filter==='unknown'?!p.attempts:true;
  }).sort((a,b)=>(a.proficiency?.score??0)-(b.proficiency?.score??0));
  return pagedCardRows(cards,c=>`<div class="cardrow"><div><p>${esc(c.front)}</p><small>${Number.isFinite(c.createdAt)?'Thêm '+dateShort.format(c.createdAt):'Thẻ đã lưu từ trước'}</small>
    <p class="sub">${c.seen&&Number.isFinite(new Date(c.due).valueOf())?'Ôn: '+dateDetailed.format(c.due):c.seen?'Đã học':'Thẻ mới'} · Khoảng cách: ${c.interval} ngày · Hệ số dễ: ${c.ease.toFixed(2)} · Sai liên tiếp: ${c.consecutiveLapses||0}</p>
    ${englishReview.cardStatus(c.id)||masteryHtml(c)}</div><p>${esc(c.back)}</p><div class="actions"><button data-act="card-edit" data-id="${c.id}">Sửa</button><button class="danger" data-act="card-delete" data-id="${c.id}">Xóa</button></div></div>`,
  '<div class="empty"><h3>Chưa có thẻ phù hợp</h3><p>Thêm thẻ mới hoặc đổi bộ lọc.</p></div>');
}
function weakCards(){
  return state.cards.filter(c=>c.proficiency?.attempts&&c.proficiency.score<65).sort((a,b)=>a.proficiency.score-b.proficiency.score);
}
function weakList(cards=weakCards()){
  const decks=new Map(state.decks.map(deck=>[deck.id,deck.name]));
  return pagedCardRows(cards,c=>`<div class="cardrow"><div><p>${esc(c.front)}</p><small>${esc(decks.get(c.deckId)||'')}</small>
    ${englishReview.cardStatus(c.id)||masteryHtml(c)}</div><p>${esc(c.back)}</p><button class="primary" data-act="start-session" data-id="${c.deckId}">Ôn bộ này →</button></div>`,
  '<div class="empty"><p>Chưa có thẻ cần củng cố được ghi nhận. Bắt đầu ôn để hệ thống đánh giá.</p><a class="english-start" href="#study">Chọn bộ thẻ →</a></div>');
}
function refreshCardList(){
  const list=$('#card-list');
  if(!list)return;
  list.innerHTML=list.dataset.list==='weak'?weakList():cardList(list.dataset.deck);
  math(list);
}

function appearancePanel(){
  const {theme,leaves,reducedMotion}=window.nhoAppearance();
  return `<section class="panel"><h2>Giao diện</h2>
    <div class="appearance-options">
      <fieldset><legend>Chế độ màu</legend>
        <label><input type="radio" name="nho-theme" value="day" ${theme==='day'?'checked':''}> Thu sáng</label>
        <label><input type="radio" name="nho-theme" value="night" ${theme==='night'?'checked':''}> Thu đêm</label>
      </fieldset>
      <fieldset><legend>Chuyển động</legend>
        <label><input type="checkbox" id="nho-leaf-motion" ${leaves?'checked':''} ${reducedMotion?'disabled':''}> Hiệu ứng lá rơi</label>
      </fieldset>
    </div>
    <p class="sub" id="nho-motion-note" ${reducedMotion?'':'hidden'}>Thiết bị đang bật giảm chuyển động.</p>
  </section>`;
}
function settings(){
  const group=(id,symbol,label,body,open=false)=>`<details class="panel compact-group" id="${id}" ${open?'open':''}><summary>${labeled(symbol,label)}</summary><div class="compact-group-body">${body}</div></details>`;
  const mobile=inAndroid()?`<section class="panel settings-app"><h2 class="subsection-title">${labeled('phone','Ứng dụng Android')}</h2><div class="actions"><button class="primary" id="manual-app-update" aria-describedby="manual-app-update-status">Cập nhật ứng dụng</button><button data-native="pinWidget">Thêm widget</button><button data-native="settings">Cài đặt widget</button></div><p class="sub" id="manual-app-update-status" role="status"></p><p id="manual-app-update-download" hidden><a href="https://zeuskingpk.github.io/nho-learning/widget.html">Mở trang tải Nhớ →</a></p></section>`:
    group('settings-app','phone','Ứng dụng Android',compactLink('widget.html','phone','Tải Nhớ','Ứng dụng và widget'));
  return top('Cài đặt')+mobile+
    group('settings-sync','sync','Đồng bộ',`<section class="cloud-panel" id="cloud-panel">${cloud?.panel()||''}</section>`,true)+
    group('settings-appearance','sun','Giao diện và linh vật',`<div class="settings-grid">${appearancePanel()}${companionSettings(state)}</div>`)+
    group('settings-study','clock','Hạn mức học',`<form class="settings-form compact-form" id="settings-form"><label>Giới hạn từ mới Tiếng Anh / ngày<input name="englishNewLimit" type="number" min="0" max="1000" step="1" required value="${state.settings.englishNewLimit??DEFAULT_ENGLISH_NEW_LIMIT}"></label><p class="sub">Đặt 0 để chỉ ôn. Hạn mức làm mới lúc 00:00 giờ Việt Nam.</p><label>Mục tiêu thẻ mới / ngày<input name="newLimit" type="number" min="0" max="1000" required value="${state.settings.newLimit}"></label><label>Mục tiêu ôn thẻ đã học / ngày<input name="reviewLimit" type="number" min="0" max="10000" required value="${state.settings.reviewLimit}"></label><label>Mục tiêu lượt học / ngày<input name="goal" type="number" min="1" max="500" required value="${state.settings.goal}"></label><p class="sub">Các mục tiêu bên dưới giúp theo dõi học tập. Hạn mức từ mới Tiếng Anh được áp dụng riêng. Đặt 0 nếu không cần mục tiêu cho nhóm đó.</p><button class="primary">Lưu cài đặt</button></form>`)+
    group('settings-backup','backup','Sao lưu',`<div class="actions"><button data-act="export">Xuất JSON</button><button data-act="import">Khôi phục JSON</button><button data-act="export-preupgrade">Bản sao trước nâng cấp</button></div><input type="file" id="import-file" accept=".json,application/json" hidden><p class="sub">Khôi phục sẽ thay dữ liệu hiện tại sau khi bạn xác nhận.</p>`)+
    group('settings-sources','reading','Nguồn học liệu',curriculumCredits);
}


function stats(period){openCardBrowse("stats");const auto=state.logs.filter(l=>l.auto&&typeof l.correct==='boolean'),assessed=state.cards.filter(c=>proficiency(c).attempts),strong=assessed.filter(c=>proficiency(c).score>=85),weak=weakCards();return top('Tiến độ')+
  `<nav class="learn-segments section-jump" aria-label="Mục tiến độ"><button data-layout-jump="progress-overview">${labeled('stats','Tổng quan')}</button><button data-layout-jump="progress-english">${labeled('english','Tiếng Anh')}</button><button data-layout-jump="progress-review">${labeled('review','Cần ôn')}</button><button data-layout-jump="progress-deadlines">${labeled('calendar','Hạn học')}</button></nav>`+
  `<div id="progress-overview">${renderStudyAnalytics(state,period)}</div>`+`<section class="metrics"><div class="metric"><span>Câu đã tự động chấm</span><strong>${auto.length}</strong><span>${auto.length?Math.round(auto.filter(l=>l.correct).length/auto.length*100)+'% trả lời đúng':'Chưa có câu được chấm'}</span></div><div class="metric"><span>Đã thuần thục</span><strong>${strong.length}</strong><span>từ 85% trở lên</span></div><div class="metric"><span>Cần củng cố</span><strong>${weak.length}</strong><span>dưới 65% · ${state.cards.length-assessed.length} chưa đánh giá</span></div></section><section class="panel" id="progress-review"><h2>Ưu tiên luyện thêm</h2><p class="sub">Nhớ sẽ tự đưa các câu này vào phiên học thường hơn.</p><div id="card-list" class="paged-cards weak-card-list" data-list="weak">${weakList(weak)}</div></section><div id="progress-english">${roadmap.stats()}${companionProgress(state)}</div><div id="progress-deadlines">${deadlines.board()}</div>`}
function studyChooser(id){if(!id){const groups=groupFolders(state.decks),counts=countCardsByDeck();return top('Chọn môn','')+`<div class="study-quick-links" aria-label="Chọn môn">${groups.map(({name:subject},i)=>`<button type="button" data-study-subject="${i}">${labeled(subjectIcon(subject),esc(subject))}</button>`).join('')}</div>`+groups.map(({name:subject,decks},i)=>`<section><div class="section-head"><h2 id="study-subject-${i}" tabindex="-1">${esc(subject)}</h2></div><div class="grid">${subject==='Tiếng Anh'?englishLibraryLink:decks.map(d=>{const {total,due,fresh}=counts.get(d.id)||emptyDeckCounts;return `<div class="deck study-choice"><div class="deck-icon">${englishSide(d)!=='off'?'Aa':d.subject==='Lập trình'?'⌘':'✦'}</div><h3>${esc(d.name)}</h3><p>${esc(d.description)}</p>${deadlines.summary(d)}<footer><span>${due} đến hạn · ${fresh} mới</span></footer><button class="primary" data-act="start-session" data-id="${d.id}" ${total?'':'disabled'}>${total?(isVocabularyDeck(d)?'Ôn thẻ đã học →':'Học liên tục →'):'Chưa có thẻ'}</button>${vocabulary.button(d)}${isVocabularyDeck(d)?englishReview.deckLink(d):''}<a class="sub" href="#deck/${d.id}">Quản lý ${total} thẻ</a></div>`}).join('')}</div></section>`).join('')+(state.decks.length?'':'<button data-act="deck-new">Tạo bộ thẻ đầu tiên</button>')}
const d=state.decks.find(d=>d.id===id);if(!d)return top('Không tìm thấy bộ thẻ','Chọn một bộ thẻ khác.');openCardBrowse('study/'+id);const cards=state.cards.filter(c=>c.deckId===id),o=scheduleOverview(state,id);return top(esc(d.name),'Lịch ôn tự động · tiến độ cũ được giữ nguyên','<a href="#study"><button>← Chọn môn khác</button></a>')+`<section class="hero"><div><div class="kicker">${cards.length} THẺ TRONG BỘ</div><h2 style="margin-top:16px">${o.due} đến hạn.<br>${o.newCountTotal} thẻ mới.</h2><p>Học liên tục cả ${cards.length} thẻ; hết lượt đầu sẽ ưu tiên ôn lại thẻ chưa nhớ.</p><button class="primary" data-act="start-session" data-id="${id}" ${cards.length?'':'disabled'}>${isVocabularyDeck(d)?'Ôn thẻ đã học →':'Bắt đầu ôn →'}</button>${vocabulary.button(d)}${isVocabularyDeck(d)?englishReview.deckLink(d):''}</div><div class="art" aria-hidden="true"><div class="orb"></div><div class="art-card"><div class="sprout">↻</div><b>ôn theo lịch</b></div></div></section><div class="section-head"><h2>Thẻ và lịch ôn</h2><a href="#deck/${id}"><button>Quản lý bộ thẻ</button></a></div><div class="panel paged-cards" id="card-list" data-deck="${id}">${cardList(id)}</div>`}
function waitingPanel(deckId){return `<section class="panel empty"><h2>Bộ này chưa có thẻ</h2><p>Thêm thẻ hoặc chọn bộ khác để tiếp tục học.</p><a href="#study"><button>Chọn môn khác</button></a></section>`}

let activeSession=null,currentRound=null,lastSpokenWord='';
const pronunciation=createPronunciation({notify:toast,changed:playing=>{document.querySelectorAll('[data-act="pronounce"]').forEach(button=>{button.classList.toggle('is-speaking',playing);button.setAttribute('aria-pressed',String(playing));button.querySelector('[data-speech-label]').textContent=playing?'Dừng phát âm':'Nghe phát âm';});}});
function pronunciationPanel(word,label='Luyện nghe từ vừa trả lời'){return word?`<section class="pronunciation-panel" aria-label="${label}"><div><small>${label}</small><strong lang="en">${esc(word)}</strong></div><button type="button" data-act="pronounce" data-speech-text="${esc(word)}" aria-label="Nghe phát âm: ${esc(word)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4 6 8H3v8h3l5 4V4Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg><span data-speech-label>Nghe phát âm</span></button></section>`:'';}
document.addEventListener('click',e=>{const button=e.target.closest('[data-act="pronounce"]');if(button&&!busy)pronunciation.play(button.dataset.speechText);});
window.addEventListener('hashchange',()=>pronunciation.stop());
window.addEventListener('pagehide',()=>pronunciation.stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pronunciation.stop();});
function continuousDeckCards(deck){
  const cards=state.cards.filter(card=>card.deckId===deck?.id);
  if(!isVocabularyDeck(deck))return cards;
  const {introduced}=dailyVocabulary(state,Date.now(),[]);
  return cards.filter(card=>card.learning?.state!=='new'||introduced.has(normalizeEnglish(vocabularyWord(card,deck).word)));
}
function startContinuous(id){pronunciation.stop();lastSpokenWord='';const deck=state.decks.find(d=>d.id===id),cards=continuousDeckCards(deck);if(isVocabularyDeck(deck)&&!cards.length&&state.cards.some(c=>c.deckId===id)){vocabulary.start(id);return;}if(!deck||!cards.length){toast('Thêm ít nhất một thẻ để bắt đầu.');return}activeSession={deckId:id,completed:0,answered:0,correct:0,exposures:0,recent:[],reviewed:[],lastFormat:'',ended:false};nextRound();navigate('review')}
function nextRound(){pronunciation.stop();if(!activeSession)return;const d=state.decks.find(d=>d.id===activeSession.deckId),cards=continuousDeckCards(d);if(!d||!cards.length){currentRound=null;return}const c=chooseContinuousCard(cards,activeSession.reviewed,activeSession.recent),picked=pickFormat(c,cards,d,activeSession.lastFormat);activeSession.recent.push(c.id);activeSession.recent=activeSession.recent.slice(-8);activeSession.lastFormat=picked.format;currentRound={id:uid(),cardId:c.id,format:picked.format,choices:picked.choices,flipped:false,revealed:false,result:null,saved:false,startedAt:Date.now(),snapshot:JSON.stringify([c.front,c.back,c.acceptedEnglish,d.englishSide])};}
function review(){const session=activeSession;if(!session)return top('Sẵn sàng ôn thêm một chút?','Chọn bộ thẻ để bắt đầu học liên tục.')+'<a href="#study"><button class="primary">Chọn môn học →</button></a>';const d=state.decks.find(d=>d.id===session.deckId);if(session.ended)return top('Một buổi ôn đáng giá.','Bạn có thể quay lại học tiếp bất cứ lúc nào.')+`<section class="panel empty finish"><div class="finish-symbol">✦</div><h2>Đã hoàn thành ${session.completed} lượt</h2>${pronunciationPanel(lastSpokenWord)}<p>${session.correct}/${session.answered} lượt đúng / đã nhớ · ${session.exposures} lượt xác nhận bằng vuốt</p><p class="sub">Các câu đã trả lời được lưu ngay. Mức thuần thục đã cập nhật cho từng thẻ.</p><div class="actions centered"><button class="primary" data-act="start-session" data-id="${session.deckId}">Học tiếp ngay →</button><a href="#stats"><button>Xem mức thuần thục</button></a></div></section>`;
const r=currentRound,c=state.cards.find(c=>c.id===r?.cardId);if(!d||!c)return top('Lịch ôn của bạn','Các kết quả đã trả lời được lưu ngay.')+waitingPanel(session.deckId);
const p=questionFor(c,d),header=top(esc(d.name),`Lượt ${session.completed+1} · ${session.correct}/${session.answered} đúng / đã nhớ · tự động`,`<button data-act="finish-session" ${busy?'disabled':''}>Kết thúc buổi ôn</button>`),badge=`<div class="round-heading"><span class="tag">${r.format==='mcq'?'TRẮC NGHIỆM':r.format==='write'?'VIẾT TIẾNG ANH':'THẺ LẬT'}</span><span class="sub">${masteryLabel(c)}${proficiency(c).attempts?' · '+proficiency(c).score+'%':''}</span></div>`;
let body='';if(r.format==='flash')body=`<div class="flip-scene"><div class="swipe-label swipe-label-left" aria-hidden="true">Chưa nhớ</div><div class="swipe-label swipe-label-right" aria-hidden="true">Đã nhớ</div><div id="flip-card" class="flip-card ${r.flipped?'is-flipped':''}" role="button" tabindex="0" data-act="flip" aria-label="Lật thẻ" aria-pressed="${r.flipped}"><section class="flip-face flip-front" ${r.flipped?'aria-hidden="true" inert':''}><div class="kicker">TỰ NHỚ TRƯỚC KHI LẬT</div><div class="question">${esc(c.front)}</div><p class="sub">Chạm hoặc bấm phím cách để lật ↻</p></section><section class="flip-face flip-back" ${r.flipped?'':'aria-hidden="true" inert'}><div class="kicker">ĐÁP ÁN</div><div class="question">${esc(c.back)}</div>${c.note?`<p class="sub">${esc(c.note)}</p>`:''}</section></div></div><button class="wide" data-act="flip" id="flip-trigger">Lật thẻ ↻</button><div class="recall-gesture" tabindex="0" aria-label="Vuốt trái hoặc phím mũi tên trái: chưa nhớ. Vuốt phải hoặc phím mũi tên phải: đã nhớ."><span>← Chưa nhớ</span><span>Đã nhớ →</span></div><p class="swipe-hint">Vuốt thẻ hoặc vùng này để trả lời và tự sang câu tiếp. Có thể dùng phím ← / →.</p>`;
else if(r.format==='mcq')body=`<section class="panel quiz-panel"><div class="kicker">CHỌN ĐÁP ÁN ĐÚNG</div><div class="question">${esc(p.question)}</div>${r.choices.length<4?`<p class="sub">Bộ này có ${r.choices.length} đáp án phù hợp khác nhau; thêm thẻ để đủ A–B–C–D.</p>`:''}<p class="sub">Phím A–D hoặc 1–4 để chọn đáp án · Enter để sang câu tiếp sau khi trả lời.</p><div class="quiz-options">${r.choices.map((o,i)=>`<button class="quiz-option ${r.result?(o.correct?'option-correct':r.result.selected===i?'option-wrong':''):''}" data-act="answer-choice" data-index="${i}" aria-keyshortcuts="${'ABCD'[i]} ${i+1}" ${r.result||busy?'disabled':''}><span class="option-letter">${'ABCD'[i]}</span><span>${esc(o.text)}</span></button>`).join('')}</div></section>`;
else body=`<section class="panel writing-card"><div class="kicker">NHÌN TIẾNG VIỆT · VIẾT TIẾNG ANH</div><div class="question">${esc(p.question)}</div><form id="write-form"><label for="english-answer">Câu trả lời tiếng Anh</label><input id="english-answer" name="answer" lang="en" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" required enterkeyhint="go" maxlength="10000" value="${esc(r.result?.text||'')}" ${r.result?'readonly':''} placeholder="Gõ từ hoặc cụm từ tiếng Anh…"><button type="submit" form="write-form" class="primary wide${r.result?'':' next-answer'}" ${r.result||busy?'disabled':''}>Kiểm tra →</button></form><p class="sub">Không phân biệt chữ hoa/thường và khoảng trắng thừa. Đáp án tương đương được khai báo trong Sửa thẻ.</p></section>`;
let feedback='';if(r.result){feedback=`<section class="write-result ${r.result.correct?'correct':'incorrect'}" role="status"><div class="answer-heading"><h3>${r.format==='flash'?(r.result.correct?'Đã nhớ':'Chưa nhớ — sẽ ôn lại sớm'):r.result.correct?'✓ Chính xác!':'Chưa đúng — cùng ghi nhớ lại nhé'}</h3>${r.saved?'<button class="primary next-answer" data-act="next-round" aria-keyshortcuts="Enter">Câu tiếp theo → <kbd>Enter ↵</kbd></button>':""}</div><p>Đáp án: <b>${esc(p.answer)}</b></p>${r.saved?pronunciationPanel(pronunciationText(c,d)):""}${c.note?`<p>${esc(c.note)}</p>`:''}${r.saved?`<p>Lần ôn kế tiếp: <b>${new Date(c.due).toLocaleString('vi-VN')}</b></p>`+masteryHtml(c):`<p>${busy?'Đang lưu kết quả…':'Chưa lưu được kết quả. Hãy thử lưu lại.'}</p>`}${r.saved&&proficiency(c).history.at(-1)?.assisted&&r.result.correct?'<p class="sub">Bạn vừa xem hoặc trả lời thẻ này gần đây. Lượt luyện lại này chưa tăng điểm.</p>':''}</section>${r.saved?'<p class="swipe-hint">Nhấn Enter hoặc vuốt thẻ để sang câu tiếp theo</p>':`<button class="primary wide" data-act="retry-answer" ${busy?'disabled':''}>Thử lưu lại</button>`}`;}
return header+(!r.result?pronunciationPanel(lastSpokenWord,"Nghe lại từ vừa học"):"")+`<div class="review enter-card">${badge}${body}${feedback}<div class="session-footnote">↻ &nbsp; Nhớ đúng nhiều lần → ôn thưa hơn · Chưa nhớ / trả lời sai → ôn sớm hơn.</div></div>`;
}
function flipCurrent(){const r=currentRound,card=$('#flip-card');if(!r||r.format!=='flash'||!card||busy)return;r.flipped=!r.flipped;r.revealed=true;pet?.sound('flip');card.classList.toggle('is-flipped',r.flipped);card.setAttribute('aria-pressed',String(r.flipped));for(const [selector,hidden]of[['.flip-front',r.flipped],['.flip-back',!r.flipped]]){const face=card.querySelector(selector);face.setAttribute('aria-hidden',String(hidden));face.inert=hidden}$('#flip-trigger').textContent=r.flipped?'Lật về câu hỏi ↻':'Lật thẻ ↻';}
async function commitAnswer({quiet=false}={}){const r=currentRound,s=activeSession;if(!r?.result||r.saved||busy)return false;const c=state.cards.find(c=>c.id===r.cardId),d=state.decks.find(d=>d.id===s.deckId);if(!c||!d||r.snapshot!==JSON.stringify([c.front,c.back,c.acceptedEnglish,d.englishSide])){toast('Nội dung thẻ đã đổi. Chuyển sang câu khác.');nextRound();render();return false}const petBefore=companionStats(state);busy=true;if(!quiet)render();const now=Date.now(),self=r.format==='flash',grade=r.result.correct?2:0;const ok=await change(()=>{const updated=recordAnswer(c,{correct:r.result.correct,format:r.format,optionCount:r.choices.length,now});state.cards[state.cards.indexOf(c)]=updated;state.logs.push({eventId:uid(),optionCount:r.choices.length,cardId:c.id,time:now,grade,isNew:!c.seen,scheduler:'adaptive',auto:!self,correct:r.result.correct,format:r.format,durationMs:Math.max(0,now-r.startedAt)});});busy=false;if(ok){lastSpokenWord=pronunciationText(c,d);r.saved=true;if(!s.reviewed.includes(c.id))s.reviewed.push(c.id);s.completed++;s.answered++;if(r.result.correct)s.correct++;if(self)s.exposures++;}if((!quiet||!ok)&&location.hash==='#review')render();if(ok){const p=companionStats(state);pet?.answer({correct:r.result.correct,xp:p.xp-petBefore.xp,newDay:!petBefore.studiedToday&&p.studiedToday});if(!quiet&&r.format!=='flash'&&currentRound===r&&location.hash==='#review'){$('.write-result')?.scrollIntoView({block:'start',behavior:'instant'});$('[data-act="next-round"]')?.focus({preventScroll:true});}}return ok;}
async function checkWritten(form){if(!currentRound||currentRound.format!=='write'||currentRound.result||busy)return;const c=state.cards.find(c=>c.id===currentRound.cardId),d=state.decks.find(d=>d.id===activeSession.deckId),text=form.elements.answer.value.trim();if(!text||!c||!d)return;currentRound.result={correct:checkEnglish(text,c,d),text};await commitAnswer();}
let recallInFlight=false;
const cardSwipe=createCardSwipe({isBusy:()=>busy||recallInFlight,canAdvance:()=>!!currentRound&&!busy&&location.hash==='#review'&&!activeSession?.ended&&(currentRound.saved||(currentRound.format==='flash'&&!currentRound.result)),onAdvance:direction=>currentRound?.format==='flash'&&!currentRound.saved?swipeRecall(direction):continueRound(direction),onBlocked:()=>toast('Trả lời câu hỏi trước khi chuyển sang câu tiếp theo.')});
async function swipeRecall(direction){const r=currentRound;if(recallInFlight||busy||!r||r.format!=='flash'||r.result||location.hash!=='#review')return;recallInFlight=true;r.result={correct:direction>0};try{const ok=await commitAnswer({quiet:true});if(ok&&currentRound===r&&location.hash==='#review')await continueRound(direction);else cardSwipe.reset();}finally{recallInFlight=false;}}
async function continueRound(direction=-1){if(syncAtBoundary)return;const round=currentRound;syncAtBoundary=true;try{await cloud?.flush()}finally{syncAtBoundary=false}if(currentRound!==round||location.hash!=='#review')return;pet?.sound('swipe');await cardSwipe.next(direction,()=>{if(currentRound!==round||busy||location.hash!=='#review'||activeSession?.ended)return false;nextRound();render();return true;});}
document.addEventListener('keydown',e=>{if(location.hash==='#review'&&currentRound?.format==='mcq'&&!currentRound.result&&!busy&&!activeSession?.ended&&!e.isComposing&&e.keyCode!==229&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!document.querySelector('dialog[open]')&&!e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')){const key=e.key.toLowerCase(),index=/^[a-d]$/.test(key)?key.charCodeAt(0)-97:/^[1-4]$/.test(key)?Number(key)-1:-1;if(index>=0){e.preventDefault();if(!e.repeat)document.querySelector(`[data-act="answer-choice"][data-index="${index}"]:not(:disabled)`)?.click();return;}}if(e.key==='Enter'&&location.hash==='#review'&&!e.isComposing&&e.keyCode!==229&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&!document.querySelector('dialog[open]')){if(e.repeat){e.preventDefault();return;}const target=e.target,control=target.closest('button,a,input,textarea,select,[contenteditable="true"]');if(currentRound?.saved&&!busy&&!activeSession?.ended&&(!control||control.matches('[data-act="next-round"],#english-answer[readonly]'))){e.preventDefault();continueRound();return;}}if(!e.repeat&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.target.closest('input,textarea,select,button')&&location.hash==='#review'&&currentRound?.format==='flash'){e.preventDefault();swipeRecall(e.key==='ArrowRight'?1:-1);return;}if(e.target.id==='flip-card'&&(e.key===' '||e.key==='Enter')){e.preventDefault();flipCurrent()}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||busy)return;const {act,id}=b.dataset;if(act==='refresh-session'){nextRound();render()}if(act==='start-session')startContinuous(id);if(act==='answer-choice'&&currentRound?.format==='mcq'&&!currentRound.result){const index=Number(b.dataset.index),choice=currentRound.choices[index];if(!choice)return;currentRound.result={correct:choice.correct,selected:index};await commitAnswer()}if(act==='next-round')await continueRound();if(act==='retry-answer'){const r=currentRound;const ok=await commitAnswer();if(ok&&r===currentRound&&r.format==='flash')await continueRound(r.result.correct?1:-1);}if(act==='finish-session'){if(currentRound?.result&&!currentRound.saved){toast('Hãy lưu lại kết quả trước khi kết thúc.');return}pronunciation.stop();activeSession.ended=true;render()}});

const nextDock=createNextActionDock();
function render(){if(!state)return;nextDock.reset();const [page,id,scope,task]=(location.hash.slice(1)||'home').split('/');document.querySelectorAll('aside nav a').forEach(a=>{const active=a.hash==='#'+(['exercise','exercise-import','attempt'].includes(page)?'exercises':['deck','folder'].includes(page)?'decks':['roadmap','learn','english','grammar','comprehension','production'].includes(page)?'roadmap':['study','review'].includes(page)?'home' :page);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});$('#app').innerHTML=['exercises','exercise','exercise-import','attempt'].includes(page)?(page==='exercise'&&id?.startsWith('test-')?roadmap.toeic.view(id,scope):exercises.view(page,id)):page==='learn'?vocabulary.view(id):page==='roadmap'?roadmap.view(id,scope,task):page==='english'?(id==='retry-exercises'?roadmap.toeic.reviewMistakes():id==='retry-grammar'?roadmap.grammarMistakes(true):id==='retry-reading'?roadmap.readingMistakes(true):englishReview.view(id,scope)):page==='grammar'?roadmap.view('grammar-path'):page==='comprehension'?(id==='read'?roadmap.view('reading-a1'):id==='toeic'?roadmap.toeic.view(scope,task):comprehension.view(id,scope)):page==='production'?production.view(id,scope):page==='study'?studyChooser(id):page==='decks'?decks():page==='folder'?folderPage(id):page==='deck'?deckPage(id):page==='settings'?settings():page==='stats'?stats(id):page==='review'?review():home();math();cardSwipe.prepare();if(['study','review','learn'].includes(page))$('#app').insertAdjacentHTML('afterbegin',companionMini(state));pet?.paint();vocabulary.syncTyping();nextDock.refresh();void exercises.hydrateMedia();}
function dialog(html){$('#editor').innerHTML=html;$('#editor').showModal();math($('#editor'))}
function deckEditor(id,subject){const d=state.decks.find(d=>d.id===id)||{name:'',subject:subject||(location.hash.startsWith('#folder/')?decodeURIComponent(location.hash.slice(8)):''),description:''};dialog(`<form id="deck-form" data-id="${id||''}"><div class="dialog-top"><h2>${id?'Sửa':'Tạo'} bộ thẻ</h2><button type="button" data-act="close" aria-label="Đóng">✕</button></div><label>Tên bộ thẻ<input name="name" required maxlength="100" value="${esc(d.name)}" placeholder="Ví dụ: Tiếng Anh B1"></label><label>Môn học<input name="subject" maxlength="60" value="${esc(d.subject)}" placeholder="Ví dụ: Từ vựng"></label><label>Chế độ tiếng Anh<select name="englishSide"><option value="off" ${englishSide(d)==='off'?'selected':''}>Không dùng kiểm tra viết tiếng Anh</option><option value="front" ${englishSide(d)==='front'?'selected':''}>Mặt trước: tiếng Anh · Mặt sau: nghĩa tiếng Việt</option><option value="back" ${englishSide(d)==='back'?'selected':''}>Mặt trước: nghĩa tiếng Việt · Mặt sau: tiếng Anh</option></select></label><label>Mô tả<textarea name="description" maxlength="500">${esc(d.description)}</textarea></label><button class="primary">Lưu bộ thẻ</button></form>`)}
function cardEditor(id,deckId){const c=state.cards.find(c=>c.id===id)||{front:'',back:'',note:'',tags:'',deckId};dialog(`<form id="card-form" data-id="${id||''}"><div class="dialog-top"><h2>${id?'Sửa':'Thêm'} thẻ ghi nhớ</h2><button type="button" data-act="close" aria-label="Đóng">✕</button></div><label>Bộ thẻ<select name="deckId">${state.decks.map(d=>`<option value="${d.id}" ${d.id===c.deckId?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label><label>Mặt trước · Câu hỏi<textarea name="front" required maxlength="10000">${esc(c.front)}</textarea></label><label>Mặt sau · Đáp án<textarea name="back" required maxlength="10000">${esc(c.back)}</textarea></label><p class="sub">Công thức: đặt LaTeX trong $…$, ví dụ $x^2$ hoặc $\\frac{a}{b}$.</p><div class="preview" id="math-preview"></div><p class="sub">Để luyện theo câu, nhập mỗi dòng ví dụ theo mẫu <code>Ví dụ: She [[goes]] home. — Cô ấy về nhà.</code> Mẫu này cũng dùng trong cột ghi chú khi nhập CSV/TSV.</p><label>Ghi chú / ví dụ<textarea name="note" maxlength="10000">${esc(c.note)}</textarea></label><label>Nhãn (phân cách bằng dấu phẩy)<input name="tags" maxlength="300" value="${esc(c.tags)}"></label><label>Đáp án tiếng Anh tương đương (tùy chọn)<textarea name="acceptedEnglish" maxlength="3000" placeholder="Mỗi dòng một đáp án được chấp nhận, ví dụ: color và colour trên hai dòng">${esc(c.acceptedEnglish||'')}</textarea></label><p class="sub">Chỉ dùng khi luyện viết tiếng Anh. Không cần thêm bản dịch tiếng Việt vào đây.</p><label>Đường dẫn file nghe tiếng Anh (tùy chọn)<input name="audioUrl" maxlength="2048" value="${esc(c.vocabulary?.audioUrl||'')}" placeholder="https://…/tu-vung.mp3"></label>${c.vocabulary?.reviewNote?`<p class="sub">Ghi chú ôn lại: ${esc(c.vocabulary.reviewNote)}</p>`:''}<button class="primary">Lưu thẻ</button></form>`);preview()}
function preview(){const form=$('#card-form');if(!form)return;$('#math-preview').innerHTML=`<small>XEM TRƯỚC</small><p>${esc(form.elements.front.value||'Câu hỏi…')}</p><p>${esc(form.elements.back.value||'Đáp án…')}</p>`;math($('#math-preview'))}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||busy)return;const {act,id}=b.dataset;try{if(act==='close')$('#editor').close();if(act==='deck-new')deckEditor(undefined,b.dataset.subject);if(act==='deck-edit')deckEditor(id);if(act==='card-new')cardEditor(null,id);if(act==='card-edit')cardEditor(id);if(act==='deck-delete'&&await confirmAction({title:'Xóa bộ thẻ này?',message:'Bạn sắp xóa bộ “'+(state.decks.find(d=>d.id===id)?.name||'')+'” cùng '+state.cards.filter(c=>c.deckId===id).length+' thẻ bên trong.',detail:'Thao tác này không thể hoàn tác. Bạn có thể xuất bản sao JSON trong Cài đặt & sao lưu trước khi xóa.',confirmLabel:'Xóa bộ thẻ'})){if(await change(()=>{state.decks=state.decks.filter(d=>d.id!==id);state.cards=state.cards.filter(c=>c.deckId!==id)}))location.hash='decks'}if(act==='card-delete'&&await confirmAction({title:'Xóa thẻ này?',message:state.cards.find(c=>c.id===id)?.front||'',detail:'Thẻ và tiến độ ôn của thẻ sẽ bị xóa khỏi bộ. Thao tác này không thể hoàn tác.',confirmLabel:'Xóa thẻ'})){if(await change(()=>state.cards=state.cards.filter(c=>c.id!==id)))render()}if(act==='study')navigate(id?'study/'+id:'study');if(act==='flip')flipCurrent();
if(act==='export-preupgrade'){const prior=await new Promise((resolve,reject)=>{const q=db.transaction('data').objectStore('data').get('before-sm2-stage1');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});if(!prior){toast('Không có dữ liệu trước nâng cấp trên trình duyệt này.');return}const url=URL.createObjectURL(new Blob([JSON.stringify(prior,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='nho-truoc-sm2.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}if(act==='export'){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`nho-sao-luu-${dayKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Đã tạo bản sao lưu JSON.')}if(act==='import')$('#import-file').click()}catch(err){busy=false;toast('Có lỗi: '+err.message)}});

function searchCards(input){
  clearTimeout(searchTimer);
  const value=input.value;
  searchTimer=setTimeout(()=>{
    if(!input.isConnected)return;
    cardBrowse.query=value;
    cardBrowse.page=0;
    refreshCardList();
  },120);
}
document.addEventListener('compositionend',event=>{if(event.target.id==='search-cards')searchCards(event.target);});
document.addEventListener('input',event=>{
  const input=event.target;
  if(input.id==='search-decks'&&!event.isComposing)$('#deck-list').innerHTML=folderCards(input.value);
  if(input.id==='search-cards'&&!event.isComposing)searchCards(input);
  if(input.closest('#card-form'))preview();
});
document.addEventListener('change',event=>{
  if(event.target.id!=='mastery-filter')return;
  clearTimeout(searchTimer);
  cardBrowse.query=$('#search-cards').value;
  cardBrowse.filter=event.target.value;
  cardBrowse.page=0;
  refreshCardList();
});
document.addEventListener('click',event=>{
  const page=event.target.closest('#card-list [data-card-page]');
  if(page&&!page.disabled){
    clearTimeout(searchTimer);
    const query=$('#search-cards')?.value??cardBrowse.query;
    cardBrowse.page=query===cardBrowse.query?Number(page.dataset.cardPage):0;
    cardBrowse.query=query;
    const previous=page===page.parentElement.firstElementChild;
    refreshCardList();
    const controls=$('#card-list .card-pagination');
    const buttons=controls?.querySelectorAll('button:not(:disabled)');
    const next=previous?buttons?.[0]:buttons?.[buttons.length-1];
    next?.focus({preventScroll:true});
  }
  const subject=event.target.closest('[data-study-subject]');
  if(subject){
    const heading=$('#study-subject-'+subject.dataset.studySubject);
    heading?.focus({preventScroll:true});
    heading?.scrollIntoView({block:'start',behavior:'instant'});
  }
});

document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),id=f.dataset.id;if(f.id.startsWith('toeic-')||f.id.startsWith('roadmap-')||f.id.startsWith('production-')||f.id.startsWith('comprehension-')||f.id.startsWith('grammar-')||f.id.startsWith('vocab-')||f.id==='deadline-form'||f.id.startsWith('ex-')||f.id.startsWith('cloud-')||f.id.startsWith('github-'))return;if(busy)return;if(f.id==='write-form'){await checkWritten(f);return}if(f.id==='bulk-form'){await saveBulk(f);return}for(const k of Object.keys(v))v[k]=v[k].trim();if((f.id==='deck-form'&&!v.name)||(f.id==='card-form'&&(!v.front||!v.back))){toast('Vui lòng nhập nội dung, không chỉ khoảng trắng.');return}busy=true;let ok=false;if(f.id==='deck-form')ok=await change(()=>{if(id)Object.assign(state.decks.find(d=>d.id===id),v);else state.decks.push({id:uid(),...v})});if(f.id==='card-form'){const audioUrl=v.audioUrl??'';delete v.audioUrl;if(!validAudioUrl(audioUrl)){busy=false;toast('Hãy nhập đường dẫn HTTPS trực tiếp tới file âm thanh.');return;}ok=await change(()=>{let saved;if(id){const card=state.cards.find(c=>c.id===id);if(card.front!==v.front||card.back!==v.back||(card.acceptedEnglish||'')!==v.acceptedEnglish){delete card.proficiency;card.due=0;card.interval=0;card.reps=0;card.consecutiveLapses=0;}Object.assign(card,v);saved=card;}else{saved={...freshCard(v.deckId,v.front,v.back),...v};state.cards.push(saved);}if(saved.vocabulary||audioUrl){const {word,meaning_vi,...metadata}=vocabularyWord(saved,state.decks.find(d=>d.id===saved.deckId))||{};saved.vocabulary={ipa:'',pos:'',examples:[],collocations:[],mnemonic:'',...metadata,...saved.vocabulary,audioUrl};}});}if(f.id==='settings-form'){const englishNewLimit=Number(v.englishNewLimit);if(!validEnglishNewLimit(englishNewLimit)){busy=false;toast('Giới hạn từ mới Tiếng Anh phải từ 0 đến 1.000.');return;}ok=await change(()=>state.settings={...state.settings,englishNewLimit,goal:Number(v.goal),newLimit:Number(v.newLimit),reviewLimit:Number(v.reviewLimit)});}busy=false;if(ok){$('#editor').close();render();toast('Đã lưu trên thiết bị này.')}});
document.addEventListener('change',async e=>{if(e.target.id!=='import-file')return;const file=e.target.files[0];if(!file)return;try{if(file.size>20000000)throw Error('Tệp vượt giới hạn 20 MB.');const imported=validate(JSON.parse(await file.text()));if(await confirmAction({title:"Khôi phục bản sao lưu?",message:`Bản sao chứa ${imported.decks.length} bộ thẻ và ${imported.cards.length} thẻ.`,detail:"Dữ liệu hiện tại sẽ được thay thế. Hãy xuất bản sao hiện tại trước nếu bạn muốn giữ lại.",confirmLabel:"Khôi phục",danger:false})){if(await change(()=>state=applyCatalog(migrateStage1(migrateLearning(imported))))){render();toast('Đã khôi phục bộ thẻ và tiến độ.')}}}catch(err){toast(err.message)}e.target.value=''});
installLearningLayout();
installSkillRadar(document);
function navigate(route){if(location.hash==='#'+route)render();else location.hash=route;}
window.addEventListener('hashchange',event=>{
  render();
  const page=url=>url.split('#')[1]?.split('/')[0]||'home';
  if(page(event.oldURL)!==page(event.newURL)||new URL(event.newURL).hash.startsWith('#exercise/test-'))window.scrollTo({top:0,behavior:'instant'});
});
const exercises=createExercises({getState:()=>state,change,render,math,top,esc,confirmAction,toast,toeicCards:()=>roadmap.toeic.cards('exercise')});
cloud=createSync({getDB:()=>db,getState:()=>state,apply:applyCloud,refreshLocal:async expected=>{const latest=await readKey(db,'state');if(!busy&&!syncApplying&&same(state,expected)&&latest){state=reconcileCompanion(latest);render();}},
canApply:()=>!!state&&(!busy||syncAtBoundary)&&!syncApplying&&(!['review','learn','attempt','exercise-import'].includes(location.hash.slice(1).split('/')[0])||syncAtBoundary)&&!/^#roadmap\/(?:placement$|[a-z0-9-]+\/)/i.test(location.hash)&&!/^#production\/(lesson|speaking)\//.test(location.hash)&&!$('#editor').open&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches('input,textarea,select'),
validate,normalize:next=>reconcileCompanion(migrateVocabulary(next)),esc,confirmAction,toast});
pet=createCompanion({getState:()=>state,change,render,toast});
installUI();
installNativeUI({toast});
window.addEventListener('nho-native-background',()=>cloud?.sync().catch(()=>{}));
// Update only when returning to an idle screen; never replace a lesson or an open editor.
window.nhoUpdateSafe=(manual=false)=>{
  if(busy||syncApplying||syncAtBoundary||document.querySelector('dialog[open]'))return false;
  if(manual){
    if(location.hash!=='#settings')return false;
    return ![...document.querySelectorAll('#settings-form input,#github-connect input')].some(input=>input.value!==input.defaultValue);
  }
  return ['#home','#study','#stats','#stats/7','#stats/90','#english','#roadmap','#grammar',''].includes(location.hash);
};
openDB().then(()=>{render();nativeCall('appReady').catch(()=>{});cloud.init();if(!inAndroid()&&/^https?:$/.test(location.protocol)&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});}).catch(()=>{$('#app').innerHTML='<div class="panel"><h1>Chưa thể mở nơi lưu dữ liệu</h1><p>Hãy bật quyền lưu dữ liệu trang web, kiểm tra dung lượng hoặc mở bằng trình duyệt thông thường rồi tải lại trang.</p></div>'});

function bulkEditor(deckId){dialog(`<form id="bulk-form" data-id="${deckId}"><div class="dialog-top"><h2>Thêm thẻ hàng loạt</h2><button type="button" data-act="close" aria-label="Đóng">✕</button></div><p class="sub">Thêm vào <b>${esc(state.decks.find(d=>d.id===deckId).name)}</b>. Các thẻ và tiến độ hiện tại được giữ nguyên.</p><p class="sub">Mỗi dòng là một thẻ, từ 2 đến 4 cột: <b>Câu hỏi → Đáp án → Ghi chú → Nhãn</b>. Sao chép các ô từ Excel/Google Sheets và dán bên dưới, hoặc dùng dấu | để phân cách.</p><label>Chọn tệp CSV, TSV hoặc TXT (UTF-8)<input id="bulk-file" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain"></label><label>Nội dung nhiều thẻ<textarea id="bulk-text" rows="8" placeholder="apple | quả táo | An apple a day | trái cây&#10;book | quyển sách" spellcheck="false"></textarea></label><label>Dấu phân cách<select id="bulk-format"><option value="auto">Tự nhận diện (Tab / | / dấu phẩy)</option><option value="tsv">Tab — sao chép từ bảng tính</option><option value="pipe">Dấu |</option><option value="csv">Dấu phẩy — CSV</option><option value="semicolon">Dấu chấm phẩy ;</option></select></label><label class="check-label"><input id="bulk-header" type="checkbox"> Bỏ dòng đầu tiên (tiêu đề cột)</label><label class="check-label"><input id="bulk-dedup" type="checkbox" checked> Bỏ qua thẻ trùng câu hỏi và đáp án trong bộ này hoặc danh sách nhập</label><p class="sub">Tối đa 1.000 thẻ/lần. Công thức LaTeX giữ nguyên. Với CSV, đặt ô có dấu phẩy hoặc xuống dòng trong dấu ngoặc kép.</p><button type="button" data-act="bulk-preview">Xem trước & kiểm tra</button><div id="bulk-preview" aria-live="polite"></div><button id="bulk-save" class="primary wide" disabled>Thêm thẻ vào bộ</button></form>`)}
function bulkData(){const f=$('#bulk-form');return parseBulk($('#bulk-text').value,{format:$('#bulk-format').value,header:$('#bulk-header').checked,skipDuplicates:$('#bulk-dedup').checked,existing:state.cards.filter(c=>c.deckId===f.dataset.id)})}
function bulkPreview(){const target=$('#bulk-preview'),button=$('#bulk-save');button.disabled=true;try{const result=bulkData();target.innerHTML=`<p><b>${result.cards.length} thẻ sẽ thêm</b> · ${result.errors} dòng lỗi · ${result.duplicates} thẻ trùng</p>${result.errors?'<p class="bulk-error">Hãy sửa tất cả dòng lỗi rồi xem trước lại. Chưa có thẻ nào được lưu.</p>':''}${!result.rows.length?'<p class="sub">Chưa có dữ liệu thẻ. Hãy dán ít nhất một câu hỏi và đáp án.</p>':''}<div class="bulk-rows">${result.rows.map(r=>`<article class="bulk-row ${r.status==='error'?'bulk-error':''}"><small>Dòng ${r.line} · ${esc(r.message)}</small><div>${esc(r.front)}</div><div>${esc(r.back)}</div>${r.note?`<small>Ghi chú: ${esc(r.note)}</small>`:''}${r.tags?`<small>Nhãn: ${esc(r.tags)}</small>`:''}</article>`).join('')}</div>`;button.textContent=`Thêm ${result.cards.length} thẻ vào bộ`;button.disabled=!!result.errors||!result.cards.length;return result}catch(err){target.innerHTML=`<p class="bulk-error">${esc(err.message)}</p>`;return null}}
function invalidateBulk(){if(!$('#bulk-form'))return;$('#bulk-preview').innerHTML='<p class="sub">Nội dung đã thay đổi. Bấm Xem trước & kiểm tra để cập nhật.</p>';$('#bulk-save').disabled=true}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||busy)return;if(b.dataset.act==='bulk-new')bulkEditor(b.dataset.id);if(b.dataset.act==='bulk-preview')bulkPreview()});
document.addEventListener('input',e=>{if(e.target.closest('#bulk-form')&&e.target.id!=='bulk-file')invalidateBulk()});
document.addEventListener('change',async e=>{if(e.target.id!=='bulk-file')return;const file=e.target.files[0],form=$('#bulk-form');if(!file)return;try{if(file.size>2000000)throw Error('Tệp vượt giới hạn 2 MB.');const content=await file.text();if(!form.isConnected)return;if(content.includes('\uFFFD'))throw Error('Không đọc được mã chữ. Hãy lưu tệp dưới dạng UTF-8.');$('#bulk-text').value=content;const format=$('#bulk-format');format.value=file.name.toLowerCase().endsWith('.csv')?'csv':file.name.toLowerCase().endsWith('.tsv')?'tsv':'auto';format.dispatchEvent(new Event('change',{bubbles:true}));invalidateBulk();toast('Đã đọc tệp. Hãy xem trước trước khi thêm.')}catch(err){toast(err.message)}e.target.value=''});
async function saveBulk(f){const result=bulkPreview();if(!result||result.errors||!result.cards.length)return;const deckId=f.dataset.id;if(!state.decks.some(d=>d.id===deckId)){toast('Bộ thẻ không còn tồn tại.');return}busy=true;$('#bulk-save').disabled=true;const ok=await change(()=>{state.cards.push(...result.cards.map(c=>({...freshCard(deckId,c.front,c.back,c.note),tags:c.tags})));});busy=false;if(ok){$('#editor').close();render();toast(`Đã thêm ${result.cards.length} thẻ vào bộ.`)}else bulkPreview()}
