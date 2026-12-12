import {studyDay} from './companion-core.js';
import {grammarFeedback} from './grammar-feedback.js';
import {grammarMistakeRoute,grammarRoot,grammarRun,grammarRunSummaries,grammarQuestions,pendingGrammarTurns} from './grammar-turns.js';
import {meter} from './learning-layout.js';
import {itemResult} from './unit-work-model.js';

const mistakeList='#english/review/mistakes';
const lessonRoute=lesson=>grammarRoot+'/'+lesson.id;
const byTime=(a,b)=>a.time-b.time||a.id.localeCompare(b.id);
const kinds={choice:'Chọn đáp án',fill:'Điền từ',correction:'Sửa câu sai',order:'Sắp xếp từ',translation:'Dịch Việt → Anh',short:'Trả lời ngắn',rewrite:'Viết lại câu',model:'Viết và tự đối chiếu'};

export function createGrammarPractice({state,render,top,esc,toast,change,isBusy,setBusy}){
  const turns=()=>state().grammarTurns||[];
  const runs=new Map();
  let shown,feedback,draft,reviewRun;
  window.addEventListener('hashchange',()=>{
    if(theoryReturnFor(feedback?.question.lesson.id))return;
    if(feedback?.route===location.hash)return;
    shown=feedback=draft=reviewRun=null;
  });

  function theoryReturnFor(id){
    if(!feedback||feedback.question.lesson.id!==id)return '';
    return location.hash.startsWith(lessonRoute(feedback.question.lesson)+'/theory-')?feedback.route:'';
  }
  function pending(){
    return [...pendingGrammarTurns(turns()).values()].sort(byTime);
  }
  function mistakePanel(entries,lessons){
    const today=studyDay();
    const todayCount=entries.filter(entry=>studyDay(entry.time)===today).length;
    return `<section class="panel grammar-errors" id="grammar-errors"><h2>Ngữ pháp</h2>${entries.length?
      `<p>${todayCount} câu sai hôm nay · ${entries.length} câu cần làm lại</p>
        <a class="english-start" href="${grammarMistakeRoute}">Ôn lại câu ngữ pháp sai →</a>
        <ul>${entries.slice(-5).reverse().map(entry=>{
          const lesson=lessons.get(entry.lessonId);
          return lesson?`<li><strong>${esc(lesson.title)}</strong> · Câu ${grammarQuestions(lesson,entry.partId).find(q=>q.item.id===entry.itemId)?.item.sourceNumber||'—'}</li>`:'';
        }).join('')}</ul>`:'<p>Chưa có câu ngữ pháp nào cần làm lại.</p>'}</section>`;
  }
  function inputFor(item,result){
    if(item.options)return `<div class="toeic-lesson-options">${item.options.map((option,index)=>{
      const checked=result&&!result.unconfirmed;
      const theme=checked&&(index===item.answer?' correct':String(index)===result.raw?' incorrect':'')||'';
      const letter=index<26?String.fromCharCode(65+index):String(index+1);
      return `<button type="submit" class="toeic-lesson-option${theme}" name="choice" value="${index}" ${checked?'disabled':''}><span aria-hidden="true">${letter}</span><span>${esc(option)}</span></button>`;
    }).join('')}</div>`;
    if(item.kind==='order'){
      const indices=draft.indices;
      return `<div class="grammar-tiles">${item.tokens.map((token,index)=>`<button type="button" data-grammar-tile="${index}" ${result||indices.includes(index)?'disabled':''}>${esc(token)}</button>`).join('')}</div>
        <p class="grammar-ordered" aria-live="polite" lang="en">${esc(result?.raw||indices.map(index=>item.tokens[index]).join(' '))||'Chọn các từ theo thứ tự.'}</p>
        ${!result&&indices.length?'<button type="button" data-grammar-undo>Bỏ từ cuối</button>':''}`;
    }
    const disabled=result?'readonly':'';
    const value=esc(result?.raw??draft.text);
    return `<label class="toeic-lesson-field">Câu trả lời
      ${item.kind==='model'?`<textarea id="grammar-turn-answer" name="answer" rows="3" maxlength="2000" lang="en" ${disabled}>${value}</textarea>`:
        `<input id="grammar-turn-answer" name="answer" lang="en" maxlength="500" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" value="${value}" ${disabled}>`}</label>`;
  }
  function activityView(session,result){
    const {item,lesson,partId}=session.question;
    const {model,questions,mode}=session;
    const reviewing=mode==='mistakes';
    const retry=model.phase==='retry';
    const info=reviewing?'Còn '+model.remaining+' câu cần ôn':retry?'Sửa lỗi · còn '+model.remaining+' câu':'Lượt đầu · '+model.seen+'/'+questions.length;
    const next=result&&model.phase==='done'?'Xem kết quả':result&&retry&&result.before==='first'?'Làm lại câu sai':'Câu tiếp theo';
    const resultBlock=result?grammarFeedback(result.entry,{id:lesson.id,grammar:lesson},esc,{showPrompt:false,compareWords:!item.options}):'';
    const score=result&&!result.unconfirmed&&result.before==='first'&&retry?`<p class="hint">Lượt đầu: ${model.graded?model.firstCorrect+'/'+model.graded+' câu đúng':'đã đối chiếu xong'}. Làm lại các câu cần sửa để hoàn thành.</p>`:'';
    const selfCheck=item.kind==='model'&&result&&!result.unconfirmed?
      `<p class="sub">Tự đánh giá · ${result.outcome?'Đã đúng':'Cần làm lại'}</p>`:'';
    const missed=result?.outcome===false?'<p class="sub">Câu này sẽ được hỏi lại và đã lưu vào Lỗi sai hôm nay.</p>':'';
    const controls=result?.unconfirmed?`<div class="exercise-continue grammar-self-check">
      <button type="submit" name="self" value="retry">Cần làm lại</button>
      <button type="submit" class="primary" name="self" value="correct">Mình đã viết đúng</button></div>`:
      result?`<button type="submit" class="primary toeic-lesson-action" value="next">${next} →</button>`:
      !item.options?`<button type="submit" class="primary toeic-lesson-action" value="check">${item.kind==='model'?'Xem bài mẫu':'Kiểm tra'}</button>`:'';
    return top(reviewing?'Ôn lại câu ngữ pháp sai':esc(lesson.title),reviewing?esc(lesson.title):esc(lesson.level),
      `<a href="${reviewing?mistakeList:lessonRoute(lesson)}">← ${reviewing?'Lỗi sai hôm nay':'Lý thuyết và các phần'}</a>`)+
      `<form id="grammar-turn" class="panel exercise-session toeic-lesson" data-question="${esc(session.question.id)}">
        <header class="toeic-lesson-header"><p class="sub">${info}</p>
          ${reviewing?'':meter(Math.round((retry?questions.length-model.remaining:model.seen)*100/questions.length),'Tiến độ bài luyện')}
          <h2>${kinds[item.kind]||'Câu hỏi'}</h2><p class="sub">Phần ${partId.slice(1)} · Câu ${item.sourceNumber}</p></header>
        <div class="toeic-lesson-prompt">${esc(item.prompt)}</div>${inputFor(item,result)}
        ${result?`<div class="grammar-turn-result" tabindex="-1">${resultBlock}${selfCheck}${missed}${score}</div>`:''}${controls}
      </form>`;
  }

  function doneView(session){
    const {mode,model,lesson,run}=session;
    const review=mode==='mistakes';
    const corrected=review?turns().filter(row=>row.run===run&&row.mode==='mistakes'&&row.correct).length:0;
    const summary=review?corrected?`<p>${corrected} câu đã sửa và rời danh sách.</p>`:'<p>Chưa có câu ngữ pháp nào cần ôn.</p>':
      `<p>${model.graded?`<strong>${model.firstCorrect}/${model.graded}</strong> câu đúng ở lượt đầu`:'Đã tự đối chiếu tất cả câu'}.</p>
        ${model.first.size>model.graded&&model.graded?`<p>Đã tự đối chiếu thêm ${model.first.size-model.graded} câu viết.</p>`:''}`;
    const next=!review&&session.scope!=='practice'?lesson.parts[lesson.parts.findIndex(part=>part.id===session.scope)+1]:null;
    return top(review?'Lỗi sai hôm nay':esc(lesson.title),'',`<a href="${review?mistakeList:lessonRoute(lesson)}">← Quay lại</a>`)+
      `<section class="panel exercise-session toeic-result grammar-turn-done"><h2>${review?'Đã xong lượt ôn':session.scope==='practice'?'Đã hoàn thành bài':'Đã hoàn thành phần'}</h2>
        ${summary}<div class="exercise-continue">
          ${review?'':'<button type="button" class="primary" data-grammar-restart>Làm lại</button>'}
          ${next?`<a href="${lessonRoute(lesson)}/${next.id}">Phần tiếp theo →</a>`:''}
          <a href="${mistakeList}">Lỗi sai hôm nay →</a></div></section>`;
  }
  function screen(session){
    const result=feedback?.run===session.run?feedback:null;
    const question=result?.question||session.model.current;
    shown={...session,question};
    if(!question)return doneView(shown);
    if(draft?.id!==question.id||draft?.run!==session.run)draft={id:question.id,run:session.run,text:'',indices:[]};
    return activityView(shown,result);
  }

  function view(lesson,scope){
    const questions=grammarQuestions(lesson,scope);
    if(!questions.length)return top(esc(lesson.title),'Chưa có câu luyện tập.');
    const route=lessonRoute(lesson)+'/'+scope;
    const events=turns().filter(row=>row.lessonId===lesson.id&&row.scope===scope&&row.mode==='lesson');
    const last=events.reduce((latest,row)=>!latest||byTime(latest,row)<0?row:latest,null);
    const run=runs.get(route)||last?.run||crypto.randomUUID();
    runs.set(route,run);
    const history=events.filter(row=>row.run===run);
    return screen({run,route,scope,lesson,questions,history,model:grammarRun(history,questions),mode:'lesson'});
  }
  function review(entries,lessons){
    const remaining=entries.flatMap(row=>{
      const lesson=lessons.get(row.lessonId);
      return lesson?grammarQuestions(lesson,row.partId).filter(question=>question.item.id===row.itemId):[];
    });
    const run=reviewRun??=crypto.randomUUID();
    return screen({run,route:grammarMistakeRoute,scope:'practice',mode:'mistakes',
      model:{phase:remaining.length?'retry':'done',remaining:remaining.length,current:remaining[0]}});
  }

  function focusAction(){
    const root=document.getElementById('grammar-turn');
    (root?.querySelector('.grammar-self-check button')||root?.querySelector('.toeic-lesson-action'))?.focus();
  }
  async function commit(form,entry,raw,correct){
    if(!shown?.question||isBusy())return;
    const session=shown,{question,run,route,scope,mode,history,questions}=session;
    const {lesson,partId,item}=question;
    const time=Math.max(Date.now(),turns().reduce((last,row)=>row.run===run?Math.max(last,row.time+1):last,0));
    const row={version:1,id:crypto.randomUUID(),run,mode,scope:mode==='mistakes'?partId:scope,lessonId:lesson.id,partId,itemId:item.id,
      time,correct,self:item.kind==='model'};
    const summaries=mode==='lesson'?grammarRunSummaries(grammarRun([...history,row],questions),questions,run,time):[];
    setBusy(true);
    let ok;
    try{ok=await change(()=>{
      (state().grammarTurns??=[]).push(row);
      if(summaries.length){
        const saved=state().roadmapAttempts??=[];
        saved.push(...summaries.filter(summary=>!saved.some(existing=>existing.id===summary.id)));
      }
    });}finally{setBusy(false);}
    if(!ok||!form.isConnected)return;
    feedback={run,route,question,entry,raw,outcome:correct,before:session.model.phase};
    render();
    focusAction();
  }

  document.addEventListener('submit',event=>{
    const form=event.target;
    if(form.id!=='grammar-turn')return;
    event.preventDefault();
    if(isBusy()||!shown?.question||form.dataset.question!==shown.question.id)return;
    const action=event.submitter;
    if(action?.value==='next'){
      feedback=null;
      draft=null;
      render();
      document.querySelector('#grammar-turn,.grammar-turn-done')?.scrollIntoView({block:'start'});
      (document.getElementById('grammar-turn-answer')||document.querySelector('#grammar-turn button'))?.focus({preventScroll:true});
      return;
    }
    if(feedback?.unconfirmed){
      if(action?.name==='self')void commit(form,feedback.entry,feedback.raw,action.value==='correct');
      return;
    }
    if(feedback)return;
    const {question,run,route}=shown,{item}=question;
    if(item.kind==='order'&&draft.indices.length!==item.tokens.length){toast('Hãy xếp đủ các từ.');return;}
    const value=action?.name==='choice'?action.value:item.kind==='order'?draft.indices.map(index=>item.tokens[index]).join(' '):form.elements.answer?.value||'';
    if(!value.trim()){toast('Hãy nhập câu trả lời.');return;}
    const raw=value.trim(),entry=itemResult(item,raw);
    if(item.kind==='model'){
      feedback={run,route,question,entry,raw,unconfirmed:true};
      render();
      focusAction();
    }else void commit(form,entry,raw,entry.correct);
  });
  document.addEventListener('input',event=>{
    if(event.target.id==='grammar-turn-answer'&&draft)draft.text=event.target.value;
  });
  document.addEventListener('click',event=>{
    if(isBusy())return;
    const button=event.target.closest('[data-grammar-tile],[data-grammar-undo],[data-grammar-restart]');
    if(!button)return;
    if(button.hasAttribute('data-grammar-restart')&&shown?.lesson){
      runs.set(shown.route,crypto.randomUUID());
      feedback=draft=null;
      render();
    }else if(draft&&!feedback&&button.closest('#grammar-turn')){
      if(button.hasAttribute('data-grammar-undo'))draft.indices.pop();
      else draft.indices.push(Number(button.dataset.grammarTile));
      render();
      document.querySelector('#grammar-turn [data-grammar-tile]:not(:disabled), #grammar-turn .toeic-lesson-action')?.focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.isComposing||event.altKey||event.ctrlKey||event.metaKey||feedback||!shown?.question?.item.options)return;
    const form=document.getElementById('grammar-turn');
    if(!form||document.activeElement?.matches('input,textarea,select'))return;
    const key=event.key.toLowerCase();
    const index=/^[1-9]$/.test(key)?Number(key)-1:/^[a-z]$/.test(key)?key.charCodeAt(0)-97:-1;
    const button=[...form.querySelectorAll('[name=choice]')].at(index);
    if(index>=0&&button){event.preventDefault();button.click();}
  });
  return {view,review,pending,mistakePanel,theoryReturnFor};
}
