import {compactLink,labeled} from './learning-layout.js';
import {comprehensionLessons} from './comprehension-catalog.js';
import {buildComprehensionAttempt,comprehensionById,comprehensionHistory,validChoice} from './comprehension-model.js';
import {createLearningAudio} from './learning-audio.js';
import {normalizeAnswer} from './vocabulary-grading.js';
import {isVocabularyDeck,vocabularyWord} from './vocabulary-model.js';

const titles={listen:'Nghe hiểu',read:'Đọc hiểu'};
const stamp=time=>new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'}).format(time);
const lineText=line=>typeof line==='string'?line:line.text;
const speechText=lesson=>lesson.transcript.map(line=>typeof line==='string'?line:`${line.speaker}. ${line.text}`).join(' ');

export function createComprehension({getState,change,render,esc,top,toast,isBusy,setBusy,makeCard,toeicCards=()=>'',readingView,audioFactory=createLearningAudio}){
  let active=null, playing=false, opening=false;
  const draftKey=id=>'nho-comprehension-draft:'+id;
  function readDraft(lesson){
    const empty={answers:lesson.questions.map(()=>null),notes:'',summary:'',marks:[],listens:0};
    try {
      const draft=JSON.parse(localStorage.getItem(draftKey(lesson.id)));
      if(!draft||!Array.isArray(draft.answers))return empty;
      return {answers:empty.answers.map((_,i)=>{
        const question=lesson.questions[i], answer=draft.answers[i];
        return question.type==='choice'?(validChoice(question,answer)?answer:null):typeof answer==='string'?answer.slice(0,300):null;
      }),notes:typeof draft.notes==='string'?draft.notes.slice(0,1500):'',summary:typeof draft.summary==='string'?draft.summary.slice(0,1500):'',
      marks:Array.isArray(draft.marks)?[...new Set(draft.marks.filter(i=>Number.isInteger(i)&&i>=0&&i<(lesson.paragraphs?.length||0)))]:[],
      listens:Number.isInteger(draft.listens)&&draft.listens>=0?Math.min(draft.listens,10000):0};
    } catch {return empty;}
  }
  function saveDraft(session){
    try {localStorage.setItem(draftKey(session.lesson.id),JSON.stringify(session.draft));}catch{/* Submission uses IndexedDB. */}
  }
  function clearDraft(id){try{localStorage.removeItem(draftKey(id));}catch{}}
  function audioUI(){
    const region=document.querySelector('#comprehension-player');
    if(region&&active&&region.dataset.lesson===active.lesson.id)region.innerHTML=playerControls(active.draft);
    const submit=document.querySelector('#comprehension-submit');
    if(submit&&active?.lesson.kind==='listen')submit.disabled=!active.draft.listens||opening;
  }
  const audio=audioFactory({notify:toast,changed:value=>{playing=value;audioUI();}});
  function playerControls(draft){
    return `<div class="vocab-audio"><button type="button" class="primary" data-comprehension="play" ${opening?'disabled':''}>♫ ${playing?'Dừng phát':draft.listens?'Nghe lại':'Phát bài nghe'}</button>
      <button type="button" data-comprehension="slow" ${opening?'disabled':''}>Nghe chậm · 0,7×</button></div><p class="sub" role="status">${opening?'Đang mở âm thanh…':`${draft.listens} lượt phát${playing?' · Đang phát':''}`}</p>`;
  }
  function links(){
    return Object.entries(titles).map(([kind,title])=>{
      const history=comprehensionHistory(getState(),kind);
      return `<a class="vocab-entry" href="#comprehension/${kind}">${title} <span>${history.length?history.length+' lượt đã nộp':kind==='listen'?'Câu và hội thoại':'Bài đọc ngắn'} →</span></a>`;
    }).join('');
  }
  function index(kind){
    const history=comprehensionHistory(getState(),kind);
    const lessons=comprehensionLessons.filter(lesson=>lesson.kind===kind);
    const cards=lessons.map(lesson=>{
      const latest=history.find(attempt=>attempt.lessonId===lesson.id);
      const info=kind==='listen'?(lesson.transcript.some(line=>line.speaker)?'Hội thoại':'Bài nghe'):`${lesson.paragraphs.length} đoạn`;
      return compactLink('#comprehension/lesson/'+lesson.id,kind==='listen'?'listening':'reading',esc(lesson.title),`${lesson.level} · ${info} · ${lesson.questions.length} câu${latest?` · ${latest.score}/${latest.total} đúng`:''}`);
    }).join('');
    return top(titles[kind],kind==='listen'?'Nghe rồi trả lời câu hỏi. Transcript mở sau khi nộp.':'Đọc, trả lời câu hỏi và tóm tắt bằng lời của bạn.','<a href="#english">← Tiếng Anh</a>')+
      `${kind==='listen'?`<section class="panel"><h2 class="subsection-title">${labeled('listening','Luyện nghe TOEIC')}</h2>${toeicCards()}</section><h2>Bài nghe ngắn</h2>`:''}<section class="compact-grid">${cards}</section>${history.length?`<section class="panel comprehension-panel"><h2>Kết quả gần đây</h2><ul>
        ${history.slice(0,10).map(attempt=>`<li><a href="#comprehension/result/${esc(attempt.id)}">${esc(comprehensionById.get(attempt.lessonId).title)} · ${attempt.score}/${attempt.total}</a><small> · ${stamp(attempt.time)}</small></li>`).join('')}</ul></section>`:''}`;
  }
  function terms(lesson,allowSave){
    const decks=getState().decks.filter(isVocabularyDeck);
    return `<details class="comprehension-terms"><summary>Từ và cụm từ trong bài</summary><dl>${lesson.glossary.map(([word,meaning],i)=>`<div><dt lang="en">${esc(word)}</dt><dd>${esc(meaning)}</dd>${allowSave&&decks.length?`
      <form id="comprehension-word-${i}" data-lesson="${lesson.id}" data-term="${i}"><label>Bộ thẻ<select name="deck">${decks.map(deck=>`<option value="${esc(deck.id)}">${esc(deck.name)}</option>`).join('')}</select></label><button>Thêm từ vào bộ</button></form>`:''}</div>`).join('')}</dl></details>`;
  }
  function readingText(lesson,draft,editable){
    return `<section class="panel comprehension-panel"><h2>Bài đọc</h2>${lesson.paragraphs.map((paragraph,i)=>`<div class="comprehension-paragraph ${draft.marks.includes(i)?'marked':''}"><p lang="en">${esc(paragraph)}</p>
      ${editable?`<label class="reading-mark"><input type="checkbox" data-reading-mark="${i}" ${draft.marks.includes(i)?'checked':''}> Đánh dấu đoạn ${i+1} cần đọc lại</label>`:''}</div>`).join('')}${editable?terms(lesson,false):''}</section>`;
  }
  function practice(lesson){
    if(active?.lesson!==lesson)active={lesson,draft:readDraft(lesson),id:crypto.randomUUID()};
    const {draft}=active;
    const isListen=lesson.kind==='listen', count=lesson.paragraphs?.join(' ').split(/\s+/).length||0;
    return top(esc(lesson.title),`${lesson.level} · ${isListen?(lesson.transcript.some(line=>line.speaker)?'Hội thoại':'Bài nghe'):`Khoảng ${Math.max(1,Math.ceil(count/110))} phút đọc`}`,`<a href="#comprehension/${lesson.kind==='read'?'library':lesson.kind}">← ${titles[lesson.kind]}</a>`)+
      (isListen?`<section class="panel comprehension-panel"><h2>Âm thanh</h2><div id="comprehension-player" data-lesson="${lesson.id}">${playerControls(draft)}</div><p class="sub">Giọng đọc tiếng Anh của thiết bị. Lời thoại hiện sau khi nộp bài.</p></section>`:readingText(lesson,draft,true))+
      `<form id="comprehension-answer" class="panel comprehension-panel">
        <h2>Câu hỏi</h2>${lesson.questions.map((question,i)=>`<fieldset><legend>${i+1}. ${esc(question.prompt)}</legend>
        ${question.type==='choice'?question.options.map((option,j)=>`<label class="comprehension-option"><input type="radio" name="q${i}" value="${j}" ${draft.answers[i]===j?'checked':''} required><span>${esc(option)}</span></label>`).join(''):
          `<label>Điền phần nghe được<input name="q${i}" lang="en" maxlength="300" required autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(draft.answers[i]||'')}"></label>`}</fieldset>`).join('')}
        ${isListen?'':`<label>Tóm tắt bằng lời của bạn (tùy chọn)<textarea name="summary" maxlength="1500" rows="4" lang="en">${esc(draft.summary)}</textarea></label>`}
        <label>Ghi chú (tùy chọn)<textarea name="notes" maxlength="1500" rows="2">${esc(draft.notes)}</textarea></label>
        <button id="comprehension-submit" class="primary" ${isListen&&(!draft.listens||opening)?'disabled':''}>Nộp bài →</button>
      </form>`;
  }
  function results(attempt,lesson){
    return top(esc(lesson.title),`${attempt.score}/${attempt.total} câu đúng · ${stamp(attempt.time)}`,`<a href="#comprehension/${lesson.kind==='read'?'library':lesson.kind}">← ${titles[lesson.kind]}</a>`)+
      `<section class="panel comprehension-panel"><h2>Kết quả</h2>${lesson.kind==='listen'?`<p>${attempt.listens} lượt phát · ${Math.max(0,attempt.listens-1)} lượt nghe lại</p>`:''}
      ${lesson.questions.map((question,i)=>{
        const input=question.type==='choice'?question.options[attempt.answers[i]]:attempt.answers[i];
        const expected=question.type==='choice'?question.options[question.answer]:question.answers[0];
        return `<article class="comprehension-result"><h3>${i+1}. ${esc(question.prompt)}</h3><p><strong>${attempt.checks[i]?'✓ Đúng':'Chưa đúng'}</strong> · Bạn trả lời ${esc(input)}</p>${!attempt.checks[i]?`<p>Đáp án ${esc(expected)}</p>`:''}<p>${esc(question.why)}</p></article>`;
      }).join('')}
      <h3>Vận dụng sau khi làm bài</h3><p>${esc(lesson.followUp[0])}</p><details><summary>Đối chiếu cách trả lời</summary><p>${esc(lesson.followUp[1])}</p></details>
      ${attempt.notes?`<p class="comprehension-preserve">Ghi chú: ${esc(attempt.notes)}</p>`:''}
      <a class="english-start" href="#comprehension/lesson/${lesson.id}">Làm lại bài →</a></section>`+
      (lesson.kind==='listen'?`<section class="panel comprehension-panel"><details><summary>Transcript · Xem lời thoại</summary>
        ${lesson.transcript.map(line=>`<p lang="en">${typeof line==='string'?'':`<strong>${esc(line.speaker)}:</strong> `}${esc(lineText(line))}</p>`).join('')}</details>${terms(lesson,false)}</section>`:
      readingText(lesson,attempt,false)+`<section class="panel comprehension-panel"><h2>Tự soát phần tóm tắt</h2>${attempt.summary?`<p class="comprehension-preserve" lang="en">${esc(attempt.summary)}</p>`:'<p>Bạn chưa viết phần tóm tắt.</p>'}<p>Kiểm tra xem bạn đã nêu ý chính, giữ chi tiết quan trọng và diễn đạt bằng lời riêng chưa.</p><details><summary>Xem bản tóm tắt tham khảo</summary><p lang="en">${esc(lesson.sample)}</p></details>${terms(lesson,true)}</section>`);
  }
  function view(mode,id){
    if(mode==='library')return index('read');
    if(Object.hasOwn(titles,mode))return index(mode);
    if(mode==='lesson'&&comprehensionById.has(id)){
      const lesson=comprehensionById.get(id);
      return lesson.kind==='read'&&readingView?readingView(lesson):practice(lesson);
    }
    if(mode==='result'){
      const attempt=getState().comprehensionAttempts?.find(attempt=>attempt.id===id);
      const lesson=attempt&&comprehensionById.get(attempt.lessonId);
      if(lesson)return results(attempt,lesson);
    }
    return top('Nghe và đọc hiểu','Chọn một bài đã tải sẵn.')+`<section class="panel english-links">${links()}</section>`;
  }

  document.addEventListener('click',async event=>{
    const button=event.target.closest?.('[data-comprehension]');
    const session=active;
    if(!button||!session||opening||isBusy()||location.hash!==`#comprehension/lesson/${session.lesson.id}`)return;
    if(playing&&button.dataset.comprehension==='play'){audio.stop();return;}
    if(session.draft.listens>=10000)return;
    opening=true;audioUI();
    try{
      const started=await audio.play({word:speechText(session.lesson)},button.dataset.comprehension==='slow');
      if(started&&active===session&&location.hash===`#comprehension/lesson/${session.lesson.id}`){
        session.draft.listens++;
        saveDraft(session);
      }
    }finally{opening=false;audioUI();}
  });
  document.addEventListener('input',event=>{
    const element=event.target;
    if(!active||location.hash!==`#comprehension/lesson/${active.lesson.id}`)return;
    const draft=active.draft;
    if(element.dataset.readingMark!==undefined){
      const index=Number(element.dataset.readingMark);
      draft.marks=element.checked?[...new Set([...draft.marks,index])]:draft.marks.filter(i=>i!==index);
      element.closest('.comprehension-paragraph')?.classList.toggle('marked',element.checked);
    }else if(element.form?.id==='comprehension-answer'){
      if(/^q\d+$/.test(element.name)){
        const index=Number(element.name.slice(1));
        if(active.lesson.questions[index])draft.answers[index]=element.type==='radio'?Number(element.value):element.value;
      }else if(['notes','summary'].includes(element.name))draft[element.name]=element.value;
    }else return;
    saveDraft(active);
  });
  document.addEventListener('submit',async event=>{
    const form=event.target;
    if(form.id!=='comprehension-answer'&&!form.id.startsWith('comprehension-word-'))return;
    event.preventDefault();
    if(isBusy())return;
    setBusy(true);
    try{
      const values=new FormData(form);
      if(form.id==='comprehension-answer'){
        const session=active;
        if(!session||opening||location.hash!==`#comprehension/lesson/${session.lesson.id}`)return;
        const answers=session.lesson.questions.map((q,i)=>{
          const input=values.get('q'+i);
          return q.type==='choice'&&input!==null?Number(input):input;
        });
        const attempt=buildComprehensionAttempt(session.lesson,{...session.draft,answers,id:session.id,now:Date.now(),summary:String(values.get('summary')||''),notes:String(values.get('notes')||'')});
        if(await change(()=>{
          const attempts=getState().comprehensionAttempts??=[];
          if(!attempts.some(saved=>saved.id===attempt.id))attempts.push(attempt);
        })){
          clearDraft(session.lesson.id);
          if(active===session){audio.stop();location.hash=`#comprehension/result/${attempt.id}`;}
        }
      }else{
        const lesson=comprehensionById.get(form.dataset.lesson);
        const term=lesson?.kind==='read'&&lesson.glossary[Number(form.dataset.term)];
        const deck=getState().decks.find(deck=>deck.id===values.get('deck'));
        if(!term||!isVocabularyDeck(deck))throw Error('Hãy chọn một bộ thẻ Tiếng Anh.');
        const [word,meaning]=term;
        if(getState().cards.some(card=>{
          if(card.deckId!==deck.id)return false;
          const old=vocabularyWord(card,deck);
          return normalizeAnswer(old.word)===normalizeAnswer(word)&&normalizeAnswer(old.meaning_vi)===normalizeAnswer(meaning);
        }))return toast('Từ này đã có trong bộ thẻ.');
        const faces=deck.englishSide==='back'?[meaning,word]:[word,meaning];
        if(await change(()=>{getState().cards.push(makeCard(deck.id,...faces,`Nguồn: ${lesson.title}`));}))toast('Đã thêm một từ vào bộ thẻ.');
      }
    }catch(error){toast(error.message);}finally{setBusy(false);}
  });
  window.addEventListener('hashchange',()=>{audio.stop();active=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});
  window.addEventListener('nho-native-background',()=>audio.stop());
  return {view,links};
}
