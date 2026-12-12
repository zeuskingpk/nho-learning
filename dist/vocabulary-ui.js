import {matchesSentence,needsAudio} from './sentence-practice.js';
import {dailyVocabulary,recordIntroduction} from './vocabulary-daily.js';
import {assessmentFeedback} from './grading-feedback.js';
import {isVocabularyDeck,vocabularyWord} from './vocabulary-model.js';
import {learningSessionSummary,nextLearningQuestion} from './learning-queue.js';
import {sameCardSignature,openLearningRecord,setLearningListening,advanceLearningRecord,answerLearningRecord,persistLearningAnswer} from './learning-session-store.js';
import {createLearningAudio} from './learning-audio.js';

const stages={L0:'Làm quen',L1:'Chọn nghĩa',L2:'Nghe rồi gõ',L3:'Tự nhớ từ',final:'Chốt nhóm từ',review:'Ôn xen kẽ',practice:'Củng cố'};
export function letterHint(word,esc) {
  let first=true;
  return [...word.normalize('NFC')].map(c=>{
    if(/\s/.test(c))return '<span class="vocab-space"></span>';
    if(!/\p{L}/u.test(c))return `<span class="vocab-letter">${esc(c)}</span>`;
    const label=first?c:'·';first=false;return `<span class="vocab-letter">${esc(label)}</span>`;
  }).join('');
}
export function createVocabularyUI({getState,change,render,esc,toast,isBusy,setBusy,boundary,sound=()=>{}}) {
  let pending=false,audioPending=false,playing=false;
  const drafts=new Map(), orders=new Map(), selfChecks=new Map();
  let focusOnRender=false,typingToken=null;
  const choiceQuestion=screen=>screen?.question.kind==='L1'||screen?.question.format==='meaning'&&screen.choices.length>=2;
  const typingQuestion=screen=>screen&&screen.question.kind!=='L0'&&!choiceQuestion(screen)&&screen.exercise?.kind!=='order';
  function typingScreen(){
    const row=current(),screen=row?.screen;
    if(row?.queue.listening===undefined||selfChecks.has(screen?.question.token)||!typingQuestion(screen)||!document.querySelector('#app .vocab-study'))return null;
    return screen;
  }
  function positionTyping(){
    const form=document.querySelector('#vocab-answer-form');
    if(!form||form.hidden)return;
    const viewport=window.visualViewport;
    const covered=viewport?Math.max(0,innerHeight-viewport.height-viewport.offsetTop):0;
    const bottomNav=matchMedia('(max-width:767px)').matches?document.querySelector('aside.app-bar')?.offsetHeight||0:0;
    form.style.setProperty('--vocab-typing-bottom',Math.max(covered,bottomNav)+'px');
  }
  function focusTyping(){
    const form=document.querySelector('#vocab-answer-form');
    if(!form)return;
    focusOnRender=true;
    form.hidden=false;
    form.elements.answer.focus({preventScroll:true});
    positionTyping();
  }
  function syncTyping(){
    const form=document.querySelector('#vocab-answer-form');
    if(!form)return;
    const screen=typingScreen(),show=!!screen;
    form.hidden=!show;
    document.body.classList.toggle('has-vocab-typing',show);
    if(!show){typingToken=null;focusOnRender=false;return;}
    const input=form.elements.answer,token=screen.question.token;
    const button=form.querySelector('button');
    if(typingToken!==token){
      input.value=drafts.get(token)||'';
      typingToken=token;
      focusOnRender=true;
    }
    const label=screen.result?'Đã ghi nhận câu trả lời':screen.exercise?'Câu trả lời':'Từ tiếng Anh';
    form.querySelector('label').textContent=label;
    button.textContent=screen.result?'Câu tiếp theo →':'Kiểm tra';
    button.disabled=pending||(!screen.result&&needsAudio(screen)&&!screen.listens);
    if(focusOnRender&&!document.querySelector('dialog[open]'))input.focus({preventScroll:true});
    focusOnRender=false;
    positionTyping();
  }
  let dailyState,dailyTime=0,dailyInfo;
  function daily(){
    const state=getState(),now=Date.now();
    if(dailyState!==state||now-dailyTime>=1000){dailyState=state;dailyTime=now;dailyInfo=dailyVocabulary(state,now);}
    return dailyInfo;
  }
  const currentId=()=>location.hash.startsWith('#learn/')?location.hash.slice(7):null;
  const current=()=>getState()?.vocabularySessions?.find(r=>r.id===currentId());
  const audio=createLearningAudio({notify:toast,changed:value=>{playing=value;document.querySelectorAll('[data-vocab="audio"]').forEach(b=>b.classList.toggle('speaking',value));}});
  const button=deck=>isVocabularyDeck(deck)?`<button class="vocab-entry" data-vocab="start" data-deck="${esc(deck.id)}">✦ Học từ mới <span>Có chọn chế độ nghe</span></button>`:'';
  const audioButtons=(s,limit=false)=>`<div class="vocab-audio"><button type="button" data-vocab="audio" ${limit&&s.listens>=4?'disabled':''} aria-label="Nghe phát âm">♫ ${limit?(s.listens?'Nghe lại':s.exercise?.kind==='dictation'?'Nghe câu':'Nghe từ'):'Nghe phát âm'}</button><button type="button" data-vocab="audio" data-slow="yes" ${limit&&s.listens>=4?'disabled':''}>Nghe chậm · 0,7×</button></div>${limit?`<p class="sub" id="vocab-listens">${s.listens?`Còn ${4-s.listens} lượt nghe lại`:'1 lượt đầu + tối đa 3 lượt nghe lại'}</p>`:''}`;
  const details=v=>`<h2 class="vocab-word" lang="en">${esc(v.word)}</h2><p class="vocab-ipa">${esc([v.ipa,v.pos].filter(Boolean).join(' · '))}</p><p class="vocab-meaning">${esc(v.meaning_vi)}</p>${(v.sentenceExamples?.length||v.examples.length)?`<div class="vocab-examples"><h3>Đặt từ trong ngữ cảnh</h3>${v.sentenceExamples?.length?v.sentenceExamples.map(example=>`<p><span lang="en">${esc(example.en)}</span><br>${esc(example.vi)}</p>`).join(''):v.examples.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:'<p class="sub">Thẻ này chưa có câu ví dụ.</p>'}${v.collocations.length?`<p>Cụm từ: ${esc(v.collocations.join(' · '))}</p>`:''}${v.mnemonic?`<p>Mẹo nhớ: ${esc(v.mnemonic)}</p>`:''}`;
  function view(id) {
    const row=getState().vocabularySessions?.find(r=>r.id===id);
    if(!row)return '<section class="panel"><h1>Học từ mới</h1><p>Chọn một bộ Tiếng Anh để bắt đầu nhóm 5 từ.</p><a href="#study">Chọn bộ thẻ →</a></section>';
    const deck=getState().decks.find(d=>d.id===row.deckId),sum=learningSessionSummary(row.queue),s=row.screen,quota=daily();
    const curriculum=row.deckId.startsWith('cefr-'),back=curriculum?'#roadmap/lexicon':'#study';
    const header=`<header class="vocab-header"><a href="${back}">← Tạm dừng</a><span>${esc(deck?.name||(curriculum?'Kho từ vựng CEFR':'Bộ thẻ đã xóa'))}</span><b>${sum.graduates.length}/${row.queue.words.length} từ hoàn thành</b><span>Từ mới hôm nay: ${quota.used}/${quota.limit}</span></header>`;
    if(row.queue.listening===false&&row.screen?.question.kind==='L2'&&!row.screen.result)return header+
      '<section class="panel"><button type="button" class="primary" data-vocab="mode-silent">Tiếp tục học yên lặng</button></section>';
    if(row.queue.phase!=='complete'&&row.queue.words.length&&row.queue.listening===undefined)return header+
      '<section class="panel"><h1>Bạn muốn làm phần nghe không?</h1><p>Có nghe sẽ thêm bước nghe từ rồi gõ lại. Học yên lặng sẽ chuyển thẳng sang gõ từ theo nghĩa.</p><div class="actions"><button type="button" class="primary" data-vocab="mode-listen">Có, luyện nghe</button><button type="button" data-vocab="mode-silent">Học yên lặng</button></div></section>';
    const budgetMessage=quota.limit===0?'Giới hạn từ mới đang là 0.':quota.backlog?`Còn ${quota.due} từ đến hạn. Ôn bớt để mở từ mới.`:quota.remaining===0?'Bạn đã dùng hết số từ mới hôm nay. Hạn mức làm mới lúc 00:00 giờ Việt Nam.':'';
    const dueLink=`<a class="vocab-entry" href="#english/due/${esc(row.deckId)}">Ôn từ đến hạn <span>${quota.due} từ →</span></a>`;
    if(!s && budgetMessage && !row.queue.words.length)return header+`<section class="panel"><h1>Hạn mức từ mới</h1><p>${budgetMessage}</p>${quota.due?dueLink:''}<a href="#settings">Chỉnh giới hạn</a></section>`;
    if(s?.question.kind==='L0'&&!s.result&&!quota.introduced.has(s.question.wordKey))return header+`<section class="panel"><h1>Tiếp tục nhóm đang học</h1><p>${budgetMessage||`Hôm nay còn ${quota.remaining} từ mới.`}</p><button class="primary" data-vocab="resume-daily">${budgetMessage?'Tiếp tục phần đã học':'Mở từ tiếp theo'} →</button>${quota.due?dueLink:''}</section>`;
    if(!s){
      const next=nextLearningQuestion(row.queue),empty=!row.queue.words.length;
      return header+`<section class="panel vocab-finish"><div class="vocab-finish-icon">${empty?'✦':sum.completed?'✓':'↔'}</div><h1>${empty?'Chưa có từ mới sẵn sàng':sum.completed?'Bạn đã hoàn thành nhóm này!':'Đã lưu tiến trình nhóm'}</h1><p>${empty?'Các từ đã ôn vẫn nằm trong Học liên tục. Từ khó sẽ trở lại vào ngày mai.':sum.completed?`${sum.graduates.length} từ hoàn thành · ${sum.difficult.length} từ khó để học lại ngày mai.`:esc(next.notice)}</p><div class="actions">${deck?`<button class="primary" data-vocab="restart" data-deck="${esc(deck.id)}">Học nhóm tiếp theo →</button><a href="#study/${esc(deck.id)}">Ôn bộ này</a>`:''}<a href="${back}">${curriculum?'Chọn gói hoặc chủ đề':'Chọn bộ khác'}</a></div></section>`;
    }
    const q=s.question,card=getState().cards.find(c=>c.id===q.cardId),d=getState().decks.find(d=>d.id===card?.deckId),v=card&&vocabularyWord(card,d);
    if(!v)return header+'<section class="panel"><h1>Thẻ đã thay đổi</h1><p>Thẻ này không còn trong bộ Tiếng Anh. Hãy chọn lại nhóm học.</p><a href="#study">Chọn bộ thẻ →</a></section>';
    if(!s.result&&!sameCardSignature(s.signature,card,d))return header+`<section class="panel"><h1>Nội dung thẻ đã thay đổi</h1><p>Tiến trình cũ đã được giữ. Mở nhóm mới để học theo nội dung vừa sửa.</p><button class="primary" data-vocab="restart" data-deck="${esc(row.deckId)}">Mở lại nhóm học →</button></section>`;
    const order=['L0','L1','L2','L3'];
    const stageIndex=order.indexOf(q.kind);
    const progress=`<ol class="vocab-steps" aria-label="Các bước học">${order.filter(k=>k!=='L2'||row.queue.listening!==false).map(k=>`<li class="${k===q.kind?'current':order.indexOf(k)<stageIndex?'done':''}" ${k===q.kind?'aria-current="step"':''}><b title="${stages[k]}">${k}</b></li>`).join('')}</ol>`;
    let body='',action='';
    if(s.result){
      const assessment=s.result.assessment,feedback=assessment?assessmentFeedback(assessment,esc):null;
      body=`<section class="vocab-feedback ${feedback?.className||(s.result.correct?'correct':'incorrect')}" role="status">${feedback?feedback.body:`<h2>${s.result.correct?'✓ Chính xác!':'Cùng ghi nhớ lại nhé'}</h2>${s.result.input?`<p>Bạn trả lời: <b>${esc(s.result.input)}</b></p>`:''}`}<div class="vocab-result-word"><strong lang="en">${esc(v.word)}</strong><span>${esc(v.meaning_vi)}</span></div><details class="vocab-more"><summary>Ví dụ và phát âm</summary>${details(v)}${audioButtons(s)}</details>${s.result.deferred?'<p>Đã gặp khó 3 lần. Từ này được giữ lại để học tiếp vào ngày mai.</p>':s.result.graduated?'<p>✓ Đã hoàn thành lượt nhớ cuối cho từ này.</p>':!s.result.correct?'<p>Bạn sẽ gặp lại từ này sau các từ khác.</p>':''}</section>`;
      if(!typingQuestion(s))action='<button class="primary next-answer" data-vocab="next">Câu tiếp theo → <kbd>Enter ↵</kbd></button>';
    }else if(q.kind==='L0'){
      body=details(v)+audioButtons(s);
      action='<button class="primary next-answer" data-vocab="continue">Đã xem, học tiếp → <kbd>Enter ↵</kbd></button>';
    }else if(choiceQuestion(s)){
      body=`<h1 class="vocab-word" lang="en">${esc(v.word)}</h1><p>Chọn nghĩa phù hợp với từ này</p><div class="vocab-choices">${s.choices.map((choice,i)=>`<button data-vocab="choice" data-index="${i}" ${s.choices.length<2?'disabled':''}><b>${'ABCD'[i]}</b><span>${esc(choice)}</span><kbd>${i+1}</kbd></button>`).join('')}</div>${s.choices.length<2?'<p>Cần thêm thẻ có nghĩa khác để tạo lựa chọn. Tiến trình của bạn đã được giữ.</p><a href="#study">Chọn bộ khác →</a>':'<p class="sub">Bấm A–D hoặc 1–4 trên bàn phím để chọn.</p>'}`;
    }else if(s.exercise){
      const exercise=s.exercise,check=selfChecks.get(q.token);
      const intro={gap:'Điền từ vào câu',dictation:'Nghe và gõ lại cả câu',order:'Xếp từ thành câu',correct:'Sửa lỗi trong câu',translate:'Dịch sang tiếng Anh'};
      if(check)body=`<h1>Đối chiếu câu dịch</h1><p>Bạn viết <strong lang="en">${esc(check)}</strong></p>
        <p>Câu mẫu <strong lang="en">${esc(exercise.en)}</strong></p>
        <div class="actions"><button data-vocab="self-good">Đúng nghĩa và đúng ngữ pháp</button><button data-vocab="self-retry">Cần luyện lại</button></div>`;
      else {
        body=`<h1>${intro[exercise.kind]}</h1>${exercise.prompt?`<p class="vocab-sentence" lang="en">${esc(exercise.prompt)}</p>`:''}
          ${exercise.kind==='translate'||exercise.kind==='gap'?`<p>${esc(exercise.vi)}</p>`:''}
          ${exercise.kind==='dictation'?audioButtons(s,true):''}`;
        if(exercise.kind==='order'){
          const selected=orders.get(q.token)||[];
          body+=`<p class="vocab-sentence" role="status" lang="en">${esc(selected.map(i=>exercise.tokens[i]).join(' ')||'…')}</p>
            <div class="actions vocab-order">${exercise.tokens.map((word,i)=>`<button type="button" data-vocab="tile" data-index="${i}" ${selected.includes(i)?'disabled':''} lang="en">${esc(word)}</button>`).join('')}</div>
            <button type="button" data-vocab="undo-tile" ${selected.length?'':'disabled'}>Bỏ từ cuối</button>`;
          action=`<button class="primary next-answer" data-vocab="order-submit" ${selected.length===exercise.tokens.length?'':'disabled'}>Kiểm tra</button>`;
        }
      }
    }else{
      const listening=needsAudio(s);
      body=listening?`<div class="vocab-ear" aria-hidden="true">♫</div><h1>Nghe rồi viết từ bạn nghe</h1><p>Gợi ý chữ đầu và số chữ cái</p><div class="vocab-letters" aria-label="Gợi ý chữ cái">${letterHint(v.word,esc)}</div>${audioButtons(s,true)}`:`<span class="kicker">${q.kind==='final'?'LƯỢT NHỚ CUỐI NHÓM':'NGHĨA TIẾNG VIỆT'}</span><h1 class="vocab-prompt">${esc(v.meaning_vi)}</h1><p>Gõ từ tiếng Anh, không dùng gợi ý.</p>`;
    }
    if(s.result&&s.exercise){
      const caption=s.result.correct?'✓ Đã nhớ':'Cùng ôn lại';
      body=`<section class="vocab-feedback ${s.result.correct?'correct':'incorrect'}" role="status"><h2>${caption}</h2>
        <p>Bạn viết <b lang="en">${esc(s.result.input)}</b></p><p>Câu mẫu <b lang="en">${esc(s.exercise.en)}</b></p>
        <p>${esc(s.exercise.vi)}</p>${s.exercise.kind==='gap'?`<p>Từ cần điền <b lang="en">${esc(s.exercise.answers[0])}</b></p>`:''}</section>`;
    }
    if(row.queue.listening===false)body=body.replace(/<div class="vocab-audio">[\s\S]*?<\/div>/g,'');
    return `<div class="vocab-study" data-kind="${esc(q.kind)}" ${row.queue.listening===false?'data-quiet-session':''}>${header}<div class="vocab-study-toolbar">${progress}${row.queue.listening===true?'<button type="button" data-vocab="mode-silent">Tắt phần nghe</button>':''}</div><section class="panel vocab-card"><div class="vocab-stage">${esc(stages[q.kind])} <span>· Lượt ${row.queue.turn+(s.result?0:1)}</span></div>${body}<div class="answer-heading vocab-action">${action}</div></section>${q.shortened?'<p class="sub vocab-gap">Nhóm ít thẻ xen kẽ, khoảng cách lượt này được rút ngắn.</p>':''}</div>`;
  }
  async function run(task){if(pending||isBusy())return;pending=true;setBusy(true);try{await task();}catch(e){toast(e.message);}finally{pending=false;setBusy(false);render();}}
  async function saveQuestion(row,now,quota){
    return change(()=>{
      const state=getState(),sessions=state.vocabularySessions??=[];
      recordIntroduction(state,row.screen?.question,now,quota);
      const index=sessions.findIndex(saved=>saved.id===row.id);
      if(index<0)sessions.push(row);else sessions[index]=row;
    });
  }
  async function start(deckId,force=false,afterDue=false){
    if(!force&&getState().vocabularySessions?.some(row=>row.deckId===deckId&&typingQuestion(row.screen)&&row.queue.listening!==undefined))focusTyping();
    await run(async()=>{
    audio.stop();await boundary();
    const state=getState(),now=Date.now(),quota=dailyVocabulary(state,now);
    const deck=state.decks.find(d=>d.id===deckId);
    if(!isVocabularyDeck(deck))return;
    let row=!force&&state.vocabularySessions?.filter(r=>r.deckId===deckId&&r.queue.phase!=='complete').sort((a,b)=>b.updatedAt-a.updatedAt)[0];
    if(!row){
      row=openLearningRecord(state,{id:crypto.randomUUID(),deckId,now,daily:quota});
      const hasStarted=row.queue.words.some(word=>word.step!=='L0'||quota.introduced.has(word.wordKey));
      if(quota.due>0&&(!afterDue||quota.backlog)&&!hasStarted) {location.hash=`#english/due/${deckId}`;return;}
    }else if(row.screen?.question.kind==='L0'&&!row.screen.result&&!quota.introduced.has(row.screen.question.wordKey)){
      row=advanceLearningRecord(state,row,now,Math.random,quota);
    }else{location.hash=`#learn/${row.id}`;return;}
    if(await saveQuestion(row,now,quota))location.hash=`#learn/${row.id}`;
  });}
  async function startSelection(scope,cardIds){await run(async()=>{
    if(!cardIds.length){toast('Chưa có thẻ phù hợp để học.');return;}
    const state=getState(),now=Date.now(),quota=dailyVocabulary(state,now),selected=new Set(cardIds);
    const previous=(state.vocabularySessions||[]).filter(row=>row.deckId.startsWith('cefr-')&&row.queue.phase!=='complete'&&
      row.queue.words.every(word=>selected.has(word.cardId))).sort((a,b)=>b.updatedAt-a.updatedAt)[0];
    if(previous){location.hash=`#learn/${previous.id}`;return;}
    if(quota.backlog){toast('Ôn bớt từ đến hạn trước khi mở nhóm từ mới.');location.hash='#english/due';return;}
    const row=openLearningRecord(state,{id:crypto.randomUUID(),deckId:scope,now,daily:quota,cardIds});
    if(await saveQuestion(row,now,quota))location.hash=`#learn/${row.id}`;
  });}
  async function resumeDaily(){await run(async()=>{
    const id=currentId();await boundary();if(currentId()!==id)return;const row=current();if(!row)return;
    const state=getState(),now=Date.now(),quota=dailyVocabulary(state,now);
    await saveQuestion(advanceLearningRecord(state,row,now,Math.random,quota),now,quota);
  });}
  async function next(){await run(async()=>{
    audio.stop();const id=currentId();await boundary();if(currentId()!==id)return;
    const row=current();if(!row)return;
    // A remote device may already have advanced. Keep its current unanswered question.
    if(row.screen&&!row.screen.result)return;
    const state=getState(),now=Date.now(),quota=dailyVocabulary(state,now);
    if(await saveQuestion(advanceLearningRecord(state,row,now,Math.random,quota),now,quota)&&row.queue.listening!==false)sound('swipe');
  });}
  async function answer(choice=null,self=null){await run(async()=>{
    const row=current();if(!row||row.screen?.result)return;
    const s=row.screen,q=s.question;
    const input=self!==null?selfChecks.get(q.token)||'':s.exercise?.kind==='order'?
      (orders.get(q.token)||[]).map(i=>s.exercise.tokens[i]).join(' '):document.querySelector('#vocab-answer')?.value||'';
    if(self===null&&s.exercise?.kind==='translate'&&input.trim()&&!matchesSentence(input,s.exercise.answers)){
      selfChecks.set(q.token,input);return;
    }
    if(q.kind==='L0'&&!daily().introduced.has(q.wordKey))return;
    const updated=answerLearningRecord(getState(),row,{token:q.token,answer:input,choice,self,now:Date.now()});
    audio.stop();const ok=await change(()=>persistLearningAnswer(getState(),updated));
    if(ok){drafts.delete(q.token);selfChecks.delete(q.token);orders.delete(q.token);if(row.queue.listening!==false)sound((updated.screen.result.assessment?updated.screen.result.assessment.rating!=='again':updated.screen.result.correct)?'correct':'incorrect');}
    if(ok&&q.kind==='L0'){
      const state=getState(),now=Date.now(),quota=dailyVocabulary(state,now);
      await saveQuestion(advanceLearningRecord(state,updated,now,Math.random,quota),now,quota);
    }
  });}
  async function listen(slow){
    if(audioPending||pending||isBusy()||current()?.queue.listening!==true)return;
    const row=current(),s=row?.screen;if(!s)return;
    if(s.question.kind==='L0'&&!s.result&&!daily().introduced.has(s.question.wordKey))return;
    const limited=needsAudio(s)&&!s.result;if(limited&&s.listens>=4)return;
    const card=getState().cards.find(c=>c.id===s.question.cardId),deck=getState().decks.find(d=>d.id===card?.deckId),v=card&&vocabularyWord(card,deck);if(!v)return;
    audioPending=true;
    document.querySelectorAll('[data-vocab="audio"]').forEach(b=>b.disabled=true);
    try{
      const ok=await audio.play(s.exercise?.kind==='dictation'?{word:s.exercise.en}:v,slow);
      if(ok&&limited&&current()?.screen?.question.token===s.question.token&&!current()?.screen?.result){
        await run(()=>change(()=>{const live=current();if(live?.screen?.question.token!==s.question.token||live.screen.result)return;live.screen.listens=Math.min(4,live.screen.listens+1);if(slow)live.screen.slowUsed=true;live.updatedAt=Date.now();}));
      }
    }finally{audioPending=false;document.querySelectorAll('[data-vocab="audio"]').forEach(b=>{b.disabled=!!(needsAudio(current()?.screen)&&!current()?.screen?.result&&current().screen.listens>=4);b.classList.toggle('speaking',playing);});}
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-vocab]');if(!b)return;const {vocab,deck,index,slow,afterDue}=b.dataset;
    if((vocab==='mode-listen'||vocab==='mode-silent')&&typingQuestion(current()?.screen))focusTyping();
    if(vocab==='mode-listen'||vocab==='mode-silent')void run(async()=>{
      const row=current();if(!row)return;
      audio.stop();
      const now=Date.now(),state=getState(),quota=dailyVocabulary(state,now);
      await saveQuestion(setLearningListening(state,row,vocab==='mode-listen',now,quota),now,quota);
    });
    if((vocab==='audio'||vocab==='next'||vocab==='mode-silent')&&typingScreen())focusTyping();
    if(vocab==='next'&&!typingScreen()&&current()?.screen?.result){
      const question=nextLearningQuestion(current().queue).question;
      if(question&&!['L0','L1'].includes(question.kind)&&!['meaning','order'].includes(question.format))focusTyping();
    }
    if(vocab==='tile'||vocab==='undo-tile'){
      const q=current()?.screen?.question,token=q?.token;
      if(!token)return;
      const selected=orders.get(token)||[];
      if(vocab==='undo-tile')selected.pop();
      else if(!selected.includes(Number(index)))selected.push(Number(index));
      orders.set(token,selected);render();return;
    }
    if(vocab==='order-submit')answer();
    if(vocab==='self-good'||vocab==='self-retry')answer(null,vocab==='self-good');
    if(vocab==='resume-daily')resumeDaily();
    if(vocab==='start'||vocab==='restart')start(deck,vocab==='restart',afterDue==='yes');
    if(vocab==='continue')answer();if(vocab==='choice')answer(Number(index));if(vocab==='next')next();if(vocab==='audio')listen(slow==='yes');
  });
  document.addEventListener('submit',e=>{
    if(e.target.id!=='vocab-answer-form')return;
    e.preventDefault();
    const screen=typingScreen();
    if(!screen||pending)return;
    focusTyping();
    if(screen.result)next();
    else if(!needsAudio(screen)||screen.listens)answer();
  });
  document.addEventListener('input',e=>{if(e.target.id==='vocab-answer'&&current()?.screen)drafts.set(current().screen.question.token,e.target.value);});
  document.addEventListener('keydown',e=>{
    if(!currentId()||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||document.querySelector('dialog[open]'))return;
    const s=current()?.screen;if(!s||current().queue.listening===undefined)return;
    if(e.repeat&&e.key==='Enter'){e.preventDefault();return;}
    if(e.key==='Enter'&&e.target.id==='vocab-answer'){
      if(s.result){e.preventDefault();next();}
      else if(needsAudio(s)&&!s.listens)e.preventDefault();
      return;
    }
    if(e.key==='Enter'&&(s.result||s.question.kind==='L0')&&!e.target.closest?.('a,[data-vocab="audio"]')){e.preventDefault();if(!e.repeat)(s.result?next():answer());return;}
    if(e.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
    const key=e.key.toLowerCase(),i=/^[a-d]$/.test(key)?key.charCodeAt(0)-97:/^[1-4]$/.test(key)?Number(key)-1:-1;
    if(!s.result&&choiceQuestion(s)&&i>=0&&i<s.choices.length){e.preventDefault();if(!e.repeat)answer(i);}
  });
  document.addEventListener('nho-start-vocabulary',event=>{
    const prior=getState().vocabularySessions?.find(row=>row.deckId===event.detail&&row.queue.phase!=='complete');
    if(typingQuestion(prior?.screen)&&prior.queue.listening!==undefined)focusTyping();
  });
  window.addEventListener('hashchange',()=>audio.stop());
  window.addEventListener('resize',positionTyping);
  window.visualViewport?.addEventListener('resize',positionTyping);
  window.visualViewport?.addEventListener('scroll',positionTyping);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});
  window.addEventListener('nho-native-background',()=>audio.stop());
  return {view,button,start,startSelection,syncTyping};
}
