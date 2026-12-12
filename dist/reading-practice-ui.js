import {studyDay} from './companion-core.js';
import {createLearningAudio} from './learning-audio.js';
import {meter} from './learning-layout.js';
import {normalizeAnswer} from './vocabulary-grading.js';
import {checkReadingAnswer,pendingReadingTurns,readingMistakeRoute,readingRun,readingRunSummary} from './reading-practice-model.js';

const mistakeList='#english/review/mistakes';
const date=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
const byTime=(a,b)=>a.time-b.time||a.id.localeCompare(b.id);

export function createReadingPractice({state,top,esc,change,render,toast,isBusy,setBusy,addWord,unitWords}){
  const audio=createLearningAudio({notify:toast});
  const turns=()=>state().readingTurns||[];
  const runs=new Map(),drafts=new Map();
  let current,feedback,reviewRun;
  window.addEventListener('hashchange',()=>{
    if(current)stopTimer();
    audio.stop();
    current=feedback=reviewRun=null;
  });

  function draftFor(source,run){
    const key=run+'/'+source.id;
    if(!drafts.has(key)){
      let before;
      try{if(source.classic)before=JSON.parse(localStorage.getItem('nho-comprehension-draft:'+source.id));}catch{}
      drafts.set(key,{open:true,answer:'',summary:typeof before?.summary==='string'?before.summary.slice(0,1500):'',
        notes:typeof before?.notes==='string'?before.notes.slice(0,1500):'',
        marks:Array.isArray(before?.marks)?[...new Set(before.marks.filter(i=>Number.isInteger(i)&&i>=0&&i<source.paragraphs.length))]:[]});
    }
    return drafts.get(key);
  }
  function history(source){
    const entries=source.classic?(state().comprehensionAttempts||[]).filter(row=>row.lessonId===source.id):
      (state().roadmapAttempts||[]).filter(row=>row.unitId===source.id&&row.section==='reading');
    return entries.sort((a,b)=>byTime(b,a));
  }
  function oldResult(source){
    const list=history(source);
    if(!list.length)return '';
    return `<details class="reading-history"><summary>Kết quả đã lưu · ${list.length} lượt</summary><ul>${list.slice(0,10).map(row=>{
      const score=(row.score??row.correct)+'/'+row.total+' đúng · '+date.format(row.time);
      return `<li>${source.classic?`<a href="#comprehension/result/${esc(row.id)}">${esc(score)}</a>`:esc(score)}
        ${row.reading?' · '+row.reading.wpm+' từ/phút':''}</li>`;
    }).join('')}</ul></details>`;
  }
  const stopTimer=()=>{
    const prefs=current.prefs;
    if(prefs?.start){
      prefs.seconds=Math.max(1,Math.round((performance.now()-prefs.start)/1000));
      prefs.start=0;
    }
  };
  function meterInfo(prefs){
    return prefs.start?'Đang bấm giờ':prefs.seconds?prefs.seconds+' giây':'';
  }

  function passage(source,prefs,question,result,review){
    const vocab=new Map(source.vocabulary.map(word=>[normalizeAnswer(word.word),word]));
    const renderWords=text=>text.split(/([\p{L}]+(?:['’][\p{L}]+)?)/gu).map(token=>{
      const word=vocab.get(normalizeAnswer(token));
      return word?`<button type="button" class="unit-word" data-reading-word="${esc(word.id)}">${esc(token)}</button>`:esc(token);
    }).join('');
    const matches=new Set(result?question.evidence.map(line=>line.number):[]);
    const glossary=source.classic?.glossary;
    return `<section class="panel reading-passage" aria-label="Đoạn đọc"><details id="reading-passage" ${prefs.open?'open':''}>
      <summary>Đoạn đọc · ${source.paragraphs.flat().length} câu</summary>
      <div class="reading-scroll unit-passage" tabindex="0" aria-label="Nội dung đoạn đọc">${source.paragraphs.map((paragraph,index)=>
        `<div class="reading-paragraph ${prefs.marks.includes(index)?'marked':''}">${paragraph.map(line=>
          `<span class="reading-line ${matches.has(line.number)?'evidence':''}" id="reading-line-${line.number}" tabindex="-1">
            <span class="reading-line-number" aria-label="Câu ${line.number}">${line.number}</span><span lang="en">${renderWords(line.text)}</span>
          </span>`).join('')}${source.classic&&!review?`<label class="reading-mark"><input type="checkbox" data-reading-mark="${index}" ${prefs.marks.includes(index)?'checked':''}> Đánh dấu đoạn ${index+1}</label>`:''}</div>`
      ).join('')}</div><div id="reading-gloss" role="status"></div>
      ${glossary?.length||source.task.glossary?`<details><summary>Từ gợi ý</summary>${glossary?
        `<dl>${glossary.map(([word,meaning])=>`<dt lang="en">${esc(word)}</dt><dd>${esc(meaning)}</dd>`).join('')}</dl>`:
        `<p>${esc(source.task.glossary)}</p>`}</details>`:''}
      ${source.task.reference?`<p class="sub">Tham khảo · ${esc(source.task.reference)}</p>`:''}
      <button type="button" class="reading-jump" data-reading-question>Về câu hỏi ↓</button>
      ${review||source.classic?'':`<div class="reading-timer"><button type="button" data-reading-timer>${prefs.start?'Dừng bấm giờ':'Bấm giờ đọc'}</button>
        <output id="reading-timer-status" role="status">${meterInfo(prefs)}</output></div>`}
    </details></section>`;
  }

  function inputs(question,result,prefs){
    const {item}=question;
    if(!item.options)return `<label class="toeic-lesson-field">Câu trả lời<input id="reading-turn-answer" name="answer" lang="en" value="${esc(result?.raw??prefs.answer)}"
      maxlength="${current.source.classic?300:500}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" ${result?'readonly':''}></label>`;
    return `<div class="toeic-lesson-options">${item.options.map((option,i)=>{
      const status=result?(i===item.answer?' correct':String(i)===result.raw?' incorrect':''):'';
      return `<button type="submit" class="toeic-lesson-option${status}" name="choice" value="${i}" ${result?'disabled':''}><span aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${esc(option)}</span></button>`;
    }).join('')}</div>`;
  }
  function answerFeedback(question,result){
    const {item,evidence}=question;
    return `<section class="toeic-lesson-feedback ${result.correct?'correct':'incorrect'}" aria-label="Phản hồi câu trả lời" aria-live="polite">
      <strong>${result.correct?'✓ Chính xác':'✗ Chưa đúng'}</strong>
      ${result.correct?'':`<p>Bạn trả lời · <b>${esc(result.submitted)}</b></p>`}
      <p>Đáp án · <b>${esc(result.answer)}</b></p><p><strong>Vì sao</strong> · ${esc(item.explanationVi)}</p>
      ${evidence.length?`<ul class="reading-evidence">${evidence.map(line=>`<li><button type="button" data-reading-evidence="${line.number}">Câu ${line.number} · Đoạn ${line.paragraph}</button>
        <q lang="en">${esc(line.text)}</q></li>`).join('')}</ul>`:'<p>Đoạn đọc không có câu nào nêu thông tin này.</p>'}
    </section>`;
  }
  function notes(source,prefs){
    if(!source.classic&&!source.task.summaryPrompt)return '';
    return `<details class="reading-notes" ${prefs.notesOpen?'open':''}><summary>Ghi chú và tóm tắt (tùy chọn)</summary>
      ${source.task.summaryPrompt?`<p>${esc(source.task.summaryPrompt)}</p>`:''}
      <label>Bài tóm tắt<textarea id="reading-summary" rows="3" lang="en" maxlength="1500">${esc(prefs.summary)}</textarea></label>
      ${source.classic?`<label>Ghi chú<textarea id="reading-note" rows="2" maxlength="1500">${esc(prefs.notes)}</textarea></label>`:''}</details>`;
  }
  function resultView(session){
    const review=session.mode==='mistakes';
    const {source,model,run}=session;
    const corrected=review?new Set(turns().filter(row=>row.run===run&&row.correct).map(row=>row.sourceId+'/'+row.itemId)).size:0;
    const sample=source?.task.summaryModel||source?.classic?.sample;
    const route=review?mistakeList:source.back;
    return top(review?'Ôn lại câu đọc hiểu sai':esc(source.task.title),'',`<a href="${route}">← Quay lại</a>`)+
      `<section class="panel exercise-session toeic-result reading-result"><h2>${review?'Đã xong lượt ôn':'Đã hoàn thành bài đọc'}</h2>
        <p>${review?corrected?corrected+' câu đã sửa và rời danh sách.':'Chưa có câu đọc hiểu nào cần ôn.':
          `<strong>${model.firstCorrect}/${model.graded}</strong> câu đúng ở lượt đầu.`}</p>
        ${source?.classic?.followUp?`<details><summary>Vận dụng</summary><p>${esc(source.classic.followUp[0])}</p><p>${esc(source.classic.followUp[1])}</p></details>`:''}
        ${sample?`<details><summary>So với bản tóm tắt mẫu</summary>${session.prefs?.summary?`<p lang="en">${esc(session.prefs.summary)}</p>`:''}
          <p lang="en">${esc(sample)}</p></details>`:''}
        <div class="exercise-continue">${review?'':'<button type="button" class="primary" data-reading-restart>Làm lại bài</button>'}
          <a href="${mistakeList}">Lỗi sai hôm nay →</a></div>${source?oldResult(source):''}</section>${source?.unit?unitWords(source.unit):''}`;
  }
  function screen(session){
    const result=feedback?.run===session.run?feedback:null;
    const question=result?.question||session.model.current;
    const review=session.mode==='mistakes';
    const source=review?(result?.source||question?.source):session.source;
    if(!source&&!question){current=session;return resultView(session);}
    const prefs=draftFor(source,session.run);
    if(prefs.questionId!==question?.id){prefs.questionId=question?.id;prefs.answer='';prefs.wordId=null;}
    current={...session,question,source,prefs};
    if(!question)return resultView(current);
    const {model}=session,retry=model.phase==='retry';
    const label=review?'Còn '+model.remaining+' câu cần ôn':retry?'Sửa lỗi · còn '+model.remaining+' câu':'Lượt đầu · '+model.seen+'/'+source.items.length;
    const next=model.phase==='done'?'Xem kết quả':retry&&result?.before==='first'?'Làm lại câu sai':'Câu tiếp theo';
    const back=review?mistakeList:source.back;
    return top(review?'Ôn lại câu đọc hiểu sai':esc(source.task.title),review?esc(source.task.title):esc(source.level||''),`<a href="${back}">← ${review?'Lỗi sai hôm nay':'Các bài đọc'}</a>`)+
      `<div class="reading-session">
        ${passage(source,prefs,question,result,review)}
        <form id="reading-turn" class="panel exercise-session toeic-lesson" data-question="${esc(question.id)}">
          <header class="toeic-lesson-header"><p class="sub">${label}</p>${review?'':meter(Math.round((retry?source.items.length-model.remaining:model.seen)*100/source.items.length),'Tiến độ bài đọc')}
          <h2>Câu ${question.item.sourceNumber||question.index+1}</h2><button type="button" class="reading-jump" data-reading-show>Xem đoạn đọc ↑</button></header>
          <div class="toeic-lesson-prompt">${esc(question.item.prompt)}</div>${inputs(question,result,prefs)}
          ${!result&&!review?notes(source,prefs):''}
          ${result?answerFeedback(question,result):''}
          ${result?.correct===false?'<p class="sub">Câu này sẽ được hỏi lại và đã lưu vào Lỗi sai hôm nay.</p>':''}
          ${retry&&result?.before==='first'?`<p class="hint">Lượt đầu · ${model.firstCorrect}/${model.graded} câu đúng</p>`:''}
          ${result?`<button type="submit" class="primary toeic-lesson-action" value="next">${next} →</button>`:
            question.item.options?'':'<button type="submit" class="primary toeic-lesson-action">Kiểm tra</button>'}
        </form>
      </div>${review?'':oldResult(source)}`;
  }

  function view(source){
    const events=turns().filter(row=>row.sourceId===source.id&&row.mode==='lesson');
    const latest=events.reduce((best,row)=>!best||byTime(best,row)<0?row:best,null);
    const run=runs.get(source.id)||latest?.run||crypto.randomUUID();
    runs.set(source.id,run);
    const history=events.filter(row=>row.run===run);
    return screen({run,source,mode:'lesson',history,model:readingRun(history,source.items)});
  }
  const pending=()=>[...pendingReadingTurns(turns()).values()].sort(byTime);
  function review(entries,sources){
    const remaining=entries.flatMap(row=>{
      const source=sources.get(row.sourceId),q=source?.items.find(item=>item.item.id===row.itemId);
      return q?[{...q,source}]:[];
    });
    const run=reviewRun??=crypto.randomUUID();
    return screen({run,mode:'mistakes',model:{phase:remaining.length?'retry':'done',current:remaining[0],remaining:remaining.length}});
  }
  function mistakePanel(entries,sources){
    const todayCount=entries.filter(row=>studyDay(row.time)===studyDay()).length;
    return `<section class="panel" id="reading-errors"><h2>Đọc hiểu</h2>${entries.length?
      `<p>${todayCount} câu sai hôm nay · ${entries.length} câu cần làm lại</p>
        <a class="english-start" href="${readingMistakeRoute}">Ôn lại câu đọc hiểu sai →</a><ul>${entries.slice(-5).reverse().map(row=>{
          const source=sources.get(row.sourceId),q=source?.items.find(q=>q.item.id===row.itemId);
          return q?`<li><strong>${esc(source.task.title)}</strong> · Câu ${q.item.sourceNumber||q.index+1}</li>`:'';
        }).join('')}</ul>`:'<p>Chưa có câu đọc hiểu nào cần làm lại.</p>'}</section>`;
  }

  function tryChoiceKey(event){
    const form=document.getElementById('reading-turn');
    if(!form||event.repeat||event.isComposing||event.altKey||event.ctrlKey||event.metaKey||feedback||
      document.activeElement?.matches('input,textarea,select'))return;
    const key=event.key.toLowerCase(),i=/^[1-9]$/.test(key)?Number(key)-1:/^[a-z]$/.test(key)?key.charCodeAt(0)-97:-1;
    if(i<0)return;
    const button=form.querySelector('[name="choice"][value="'+i+'"]');
    if(button){event.preventDefault();button.click();}
  }
  document.addEventListener('keydown',tryChoiceKey);
  document.addEventListener('toggle',event=>{
    if(current&&event.target.id==='reading-passage')current.prefs.open=event.target.open;
    if(current&&event.target.matches?.('.reading-notes'))current.prefs.notesOpen=event.target.open;
  },true);
  document.addEventListener('input',event=>{
    if(!current)return;
    const {prefs}=current, field=event.target;
    if(field.id==='reading-turn-answer')prefs.answer=field.value;
    if(field.id==='reading-summary')prefs.summary=field.value.slice(0,1500);
    if(field.id==='reading-note')prefs.notes=field.value.slice(0,1500);
    if(field.dataset.readingMark!==undefined&&field.closest('.reading-session')){
      const index=Number(field.dataset.readingMark);
      prefs.marks=field.checked?[...new Set([...prefs.marks,index])]:prefs.marks.filter(value=>value!==index);
      field.closest('.reading-paragraph')?.classList.toggle('marked',field.checked);
    }
  });
  document.addEventListener('click',event=>{
    if(!current)return;
    const control=event.target.closest('[data-reading-evidence],[data-reading-show],[data-reading-question],[data-reading-timer],[data-reading-word],[data-reading-say],[data-reading-add],[data-reading-restart]');
    if(!control)return;
    const {source,prefs}=current;
    if(control.hasAttribute('data-reading-restart')){
      if(isBusy()||!source)return;
      runs.set(source.id,crypto.randomUUID());
      feedback=null;
      render();
      return;
    }
    if(!control.closest('.reading-session'))return;
    if(control.hasAttribute('data-reading-question')){
      const form=document.getElementById('reading-turn');
      form.scrollIntoView({block:'start'});
      form.querySelector('[data-reading-show]')?.focus({preventScroll:true});
    }else if(control.hasAttribute('data-reading-evidence')||control.hasAttribute('data-reading-show')){
      const details=document.getElementById('reading-passage');
      const line=document.getElementById('reading-line-'+control.dataset.readingEvidence);
      details.open=true;
      prefs.open=true;
      details.scrollIntoView({block:'start'});
      const target=line||details.querySelector('summary');
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest'});
    }else if(control.hasAttribute('data-reading-timer')){
      if(prefs.start)stopTimer();
      else{prefs.start=performance.now();prefs.seconds=0;}
      control.textContent=prefs.start?'Dừng bấm giờ':'Bấm giờ đọc';
      document.getElementById('reading-timer-status').value=meterInfo(prefs);
    }else{
      const id=control.dataset.readingWord||control.dataset.readingSay||control.dataset.readingAdd;
      const word=source.vocabulary.find(entry=>entry.id===id);
      if(!word)return;
      if(control.hasAttribute('data-reading-say'))void audio.play({word:word.word});
      else if(control.hasAttribute('data-reading-add'))void addWord(source,word);
      else{
        const gloss=document.getElementById('reading-gloss');
        gloss.innerHTML=`<p><strong lang="en">${esc(word.word)}</strong> · ${esc(word.ipa)} · ${esc(word.meaningVi)}</p>
          <div class="unit-tools"><button type="button" data-reading-say="${esc(word.id)}">Nghe phát âm</button>
          <button type="button" data-reading-add="${esc(word.id)}">Thêm vào Bộ thẻ</button></div>`;
      }
    }
  });
  document.addEventListener('submit',async event=>{
    const form=event.target;
    if(form.id!=='reading-turn')return;
    event.preventDefault();
    if(!current?.question||form.dataset.question!==current.question.id||isBusy())return;
    if(event.submitter?.value==='next'){
      feedback=null;
      render();
      const next=document.querySelector('#reading-turn,.reading-result');
      next?.scrollIntoView({block:'start'});
      next?.querySelector('input,button')?.focus({preventScroll:true});
      return;
    }
    if(feedback)return;
    const raw=String(event.submitter?.name==='choice'?event.submitter.value:form.elements.answer?.value||'').trim();
    if(!raw){toast('Hãy trả lời trước khi kiểm tra.');return;}
    const {question,source,mode,run,model,history,prefs}=current;
    const result=checkReadingAnswer(source,question,raw);
    const time=Math.max(Date.now(),turns().reduce((max,row)=>row.run===run?Math.max(max,row.time+1):max,0));
    const row={version:1,id:crypto.randomUUID(),run,sourceId:source.id,itemId:question.item.id,time,mode,correct:result.correct,answer:raw};
    const updated=mode==='lesson'?readingRun([...history,row],source.items):null;
    if(updated&&(updated.phase==='done'||model.phase==='first'&&updated.phase==='retry'))stopTimer();
    const summary=updated&&readingRunSummary(updated,source,run,time,prefs);
    setBusy(true);
    let saved;
    try{saved=await change(()=>{
      (state().readingTurns??=[]).push(row);
      if(summary){
        const rows=source.classic?(state().comprehensionAttempts??=[]):(state().roadmapAttempts??=[]);
        if(!rows.some(attempt=>attempt.id===run))rows.push(summary);
      }
    });}finally{setBusy(false);}
    if(saved&&form.isConnected){
      feedback={...result,run,question,source,raw,before:model.phase};
      render();
      document.querySelector('#reading-turn .toeic-lesson-action')?.focus();
    }
  });
  return {view,pending,review,mistakePanel};
}
