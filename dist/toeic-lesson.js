import {studyDay} from './companion-core.js';
import {icon,labeled,meter} from './learning-layout.js';
import {matchingBoard,mountMatchingBoard} from './toeic-matching.js';
import {checkToeicQuestion,getToeicLesson,pendingToeicMistakes,toeicAnswerLabel,toeicCorrectLabel,toeicQuestions} from './toeic-lesson-model.js';

const mistakeList='#english/review/mistakes';
const reviewRoute='#english/retry-exercises';
const labelFor={match:'Nối từ',choice:'Trắc nghiệm',write:'Điền từ hoặc cụm từ'};
const byTime=(a,b)=>a.time-b.time||a.id.localeCompare(b.id);

export function createToeicLesson({state,top,esc,change,render,toast,isBusy,setBusy,draftAnswer}){
  const runs=new Map();
  const bank=new WeakMap();
  const attempts=()=>state()?.toeicAttempts||[];
  let shown,reviewRun,repaint,feedback;
  const boardResize=typeof ResizeObserver==='function'?new ResizeObserver(()=>repaint?.()):null;
  window.addEventListener('hashchange',()=>{
    boardResize?.disconnect();
    shown=feedback=reviewRun=repaint=null;
  });

  function questions(unit){
    if(!bank.has(unit))bank.set(unit,toeicQuestions(unit));
    return bank.get(unit);
  }
  const lessonEvents=unit=>attempts().filter(row=>row.key.startsWith(unit.id+'/')&&row.practice?.mode==='lesson');
  function latestRun(events){
    return events.reduce((latest,row)=>!latest||byTime(latest,row)<0?row:latest,null)?.practice.run;
  }
  function status(unit){
    const events=lessonEvents(unit),run=latestRun(events);
    if(!run)return '';
    return getToeicLesson(events.filter(row=>row.practice.run===run),questions(unit)).phase==='done'?'Đã hoàn thành':'Đang làm';
  }

  function pending(data){
    const errors=pendingToeicMistakes(attempts());
    return data.tests.flatMap(unit=>questions(unit).filter(q=>errors.has(q.id)).map(q=>({question:q,event:errors.get(q.id)})))
      .sort((a,b)=>byTime(a.event,b.event));
  }
  function mistakePanel(data){
    const entries=pending(data), today=studyDay();
    const todayCount=entries.filter(({event})=>studyDay(event.time)===today).length;
    return `<section class="panel toeic-errors"><h2>Bài tập Tiếng Anh</h2>${entries.length?
      `<p>${todayCount} câu sai hôm nay · ${entries.length} câu cần làm lại</p>
        <a class="english-start" href="${reviewRoute}">${labeled('review','Làm lại các câu sai')} →</a>
        <ul>${entries.slice().reverse().slice(0,5).map(({question})=>`<li><strong>${esc(question.topic)}</strong> · Câu ${question.number}</li>`).join('')}</ul>`:
      '<p>Chưa có câu bài tập nào cần làm lại.</p>'}</section>`;
  }

  function setupBoard(question,result){
    queueMicrotask(()=>{
      const root=document.querySelector('#toeic-lesson');
      const board=root?.querySelector('.match-board');
      if(!board||root.dataset.question!==question.id||board.dataset.mounted)return;
      board.dataset.mounted='true';
      boardResize?.disconnect();
      const answers=result?{[question.number]:result.typed}:{};
      repaint=mountMatchingBoard(board,answers,pairs=>{
        const answer=pairs[question.number];
        if(answer)void submit(root,answer);
      });
      boardResize?.observe(board);
    });
  }
  function promptBlock(question,result){
    const {kind,choices,picture}=question;
    if(kind==='match'){
      setupBoard(question,result);
      return matchingBoard(question,!!result,esc);
    }
    const lead=`<div class="toeic-lesson-prompt" lang="en">${esc(question.prompt)}</div>
      ${picture?`<img class="toeic-lesson-image" src="${esc(picture)}" alt="Hình minh họa câu ${question.number}">`:''}`;
    if(kind==='choice')return lead+`<div class="toeic-lesson-options">${choices.map(([code,option])=>{
      const style=result?(question.answer===code?' correct':result.typed===code?' incorrect':''):'';
      return `<button type="submit" name="answer" value="${esc(code)}" class="toeic-lesson-option${style}" ${result?'disabled':''}>
        <span aria-hidden="true">${esc(code)}</span><span lang="en">${esc(option)}</span></button>`;
    }).join('')}</div>`;
    const value=result?.typed??(shown.mode==='lesson'&&shown.model.phase==='first'?draftAnswer(question):'');
    return lead+`<label class="toeic-lesson-field">Từ hoặc cụm từ tiếng Anh
      <input id="toeic-lesson-answer" name="text" lang="en" type="text" autocomplete="off" autocorrect="off" autocapitalize="none"
        spellcheck="false" maxlength="500" enterkeyhint="go" value="${esc(value)}" ${result?'readonly':''}></label>`;
  }

  function exerciseView({item,result,title,mode,model,total}){
    const back=mode==='mistakes'?mistakeList:'#exercises';
    const retry=model.phase==='retry';
    const count=mode==='mistakes'?model.remaining:retry?total-model.remaining:model.seen;
    const activity=mode==='mistakes'?'Còn '+model.remaining+' câu cần ôn':retry?'Sửa lỗi · còn '+model.remaining+' câu':'Lượt đầu · '+model.seen+'/'+total;
    const phase=result&&model.phase==='done'?'Xem kết quả':result&&retry&&!result.retry?'Làm lại câu sai':'Câu tiếp theo';
    const solution=result?toeicCorrectLabel(item):'';
    const resultBlock=result?`<div id="toeic-lesson-feedback" class="toeic-lesson-feedback ${result.correct===false?'incorrect':result.correct?'correct':''}" role="status" tabindex="-1">
      <strong>${result.correct===null?'Tự đối chiếu':result.correct?'✓ Chính xác':'✗ Chưa đúng'}</strong>
      ${result.correct!==true?`<p>Bạn trả lời: <b>${esc(toeicAnswerLabel(item,result.typed))}</b></p>`:''}
      ${solution?`<p>Đáp án: <b>${esc(solution)}</b></p>`:''}
      ${result.correct===false?'<p>Câu này sẽ xuất hiện lại và đã được lưu vào Lỗi sai hôm nay.</p>':''}
      ${!result.retry&&retry?`<p>Lượt đầu: ${model.firstCorrect}/${model.graded} câu đúng. Làm lại những câu chưa đúng để hoàn thành bài.</p>`:''}
    </div>`:'';
    return top(esc(title),'',`<a href="${back}">← ${mode==='mistakes'?'Lỗi sai hôm nay':'Bài tập'}</a>`)+
      `<form id="toeic-lesson" class="panel exercise-session toeic-lesson" data-question="${esc(item.id)}">
        <header class="toeic-lesson-header"><p class="sub">${esc(activity)}</p>${mode==='mistakes'?'':meter(total?count*100/total:0,'Tiến độ bài tập')}
          <h2>${labelFor[item.kind]}</h2>
          <p class="sub">${mode==='mistakes'?esc(item.topic)+' · ':''}Câu ${item.number}</p>
        </header>
        ${promptBlock(item,result)}${resultBlock}
        ${result?`<button class="primary toeic-lesson-action" type="submit" value="next">${phase} →</button>`:
          item.kind==='write'?'<button class="primary toeic-lesson-action" type="submit" value="check">Kiểm tra</button>':''}
      </form>`;
  }

  function resultView(title,model,mode,run){
    if(mode==='mistakes'){
      const corrected=attempts().filter(row=>row.practice?.run===run&&row.practice.mode==='mistakes'&&row.practice.correct).length;
      return top('Lỗi sai hôm nay','',`<a href="${mistakeList}">← Danh sách lỗi</a>`)+
        `<section class="panel exercise-session toeic-result"><h2>${corrected?'Đã hoàn thành lượt ôn':'Không còn câu sai cần ôn'}</h2>
          ${corrected?`<p>${corrected} câu đã sửa và rời danh sách.</p>`:''}<a class="english-start" href="${mistakeList}">Về Lỗi sai hôm nay →</a></section>`;
    }
    return top(esc(title),'','<a href="#exercises">← Bài tập</a>')+
      `<section class="panel exercise-session toeic-result"><h2>Đã hoàn thành bài</h2>
        <p><strong>${model.firstCorrect}/${model.graded}</strong> câu đúng ở lượt đầu</p><p>Bạn đã làm đúng toàn bộ câu có đáp án.</p>
        <div class="exercise-continue"><button type="button" data-toeic-restart class="primary">Làm lại cả bài</button>
          <a href="${mistakeList}">Lỗi sai hôm nay →</a></div></section>`;
  }

  function lesson(unit){
    const all=questions(unit),events=lessonEvents(unit);
    const run=runs.get(unit.id)||latestRun(events)||crypto.randomUUID();
    runs.set(unit.id,run);
    const thisRun=events.filter(row=>row.practice.run===run);
    const model=getToeicLesson(thisRun,all);
    const result=feedback?.run===run?feedback:null;
    shown={run,mode:'lesson',item:result?.question||model.current,model,unit};
    return shown.item?exerciseView({...shown,result,title:unit.topic,total:all.length}):resultView(unit.topic,model,'lesson',run);
  }

  function review(data){
    const entries=pending(data);
    const run=reviewRun??=crypto.randomUUID();
    const result=feedback?.run===run?feedback:null;
    const model={phase:entries.length?'retry':'done',remaining:entries.length};
    shown={run,mode:'mistakes',item:result?.question||entries[0]?.question,model};
    return shown.item?exerciseView({...shown,result,title:'Ôn lại câu sai'}):resultView('',model,'mistakes',run);
  }

  async function submit(form,typed){
    if(!form.isConnected||feedback||isBusy()||!typed.trim())return;
    const current=shown;
    const {item,run,mode,model}=current;
    if(!item||form.dataset.question!==item.id)return;
    typed=typed.trim().slice(0,500);
    const correct=checkToeicQuestion(item,typed);
    const time=Math.max(Date.now(),attempts().reduce((max,row)=>row.practice?.run===run?Math.max(max,row.time+1):max,0));
    const row={version:1,id:crypto.randomUUID(),key:item.key,time,answers:{[item.number]:typed},practice:{run,mode,correct}};
    setBusy(true);
    let ok;
    try{ok=await change(()=>{(state().toeicAttempts??=[]).push(row);});}
    finally{setBusy(false);}
    if(!form.isConnected)return;
    if(ok)feedback={run,question:item,typed,correct,retry:model.phase==='retry'};
    else if(item.kind==='match'){render();return;}
    if(ok){
      render();
      const action=document.querySelector('#toeic-lesson .toeic-lesson-action');
      action?.focus();
    }
  }
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(form.id!=='toeic-lesson')return;
    event.preventDefault();
    if(event.submitter?.value==='next'){
      feedback=null;
      render();
      document.querySelector('#toeic-lesson,.toeic-result')?.scrollIntoView({block:'start'});
      (document.getElementById('toeic-lesson-answer')||document.querySelector('#toeic-lesson button'))?.focus({preventScroll:true});
      return;
    }
    const entered=event.submitter?.name==='answer'?event.submitter.value:form.elements.text?.value||'';
    if(entered.trim())void submit(form,entered);
    else toast('Hãy nhập phần còn thiếu.');
  });
  document.addEventListener('click',event=>{
    if(!event.target.closest('[data-toeic-restart]')||isBusy()||!shown?.unit)return;
    feedback=null;
    runs.set(shown.unit.id,crypto.randomUUID());
    render();
  });
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.isComposing||event.altKey||event.ctrlKey||event.metaKey||feedback||shown?.item?.kind!=='choice')return;
    const form=document.getElementById('toeic-lesson');
    if(!form||document.activeElement?.matches('input,textarea,select'))return;
    const index='abcd'.indexOf(event.key.toLowerCase());
    const key=/^[1-4]$/.test(event.key)?'ABCD'[Number(event.key)-1]:event.key.length===1&&index>=0?'ABCD'[index]:'';
    if(!key)return;
    const option=[...form.querySelectorAll('[name=answer]')].find(button=>button.value===key);
    if(option){event.preventDefault();option.click();}
  });
  return {lesson,review,mistakePanel,status};
}
