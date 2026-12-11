import {grammarLessons,grammarItems} from './grammar-catalog.js';
import {dueGrammar,gradeGrammar,grammarProgress} from './grammar-model.js';

const names={correct:'Sửa lỗi',rewrite:'Viết lại câu'};
const itemsById=new Map(grammarItems.map(item=>[item.id,item]));
const lessonsById=new Map(grammarLessons.map(lesson=>[lesson.id,lesson]));
const date=time=>new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'}).format(time);

export function createGrammar({getState,change,esc,top,render,toast,isBusy,setBusy}){
  let round=null;
  function summary(){
    const now=Date.now(),progress=grammarProgress(getState().grammarAttempts,now);
    const rows=[...progress].filter(([id])=>itemsById.has(id)).map(([,row])=>row);
    return {now,progress,due:dueGrammar(progress,now),answered:rows.reduce((sum,row)=>sum+row.attempts,0),
      correct:rows.reduce((sum,row)=>sum+row.correct,0)};
  }
  function dashboardLink(){
    const {answered,correct,due}=summary();
    return `<a class="vocab-entry" href="#grammar">Ngữ pháp <span>${due.length?due.length+' đến hạn':answered?correct+'/'+answered+' lượt đúng':'Bài học và luyện tập'} →</span></a>`;
  }
  function index(){
    const {due,progress,answered,correct}=summary();
    const groups=[...new Set(grammarLessons.map(lesson=>lesson.group))];
    const upcoming=grammarItems.filter(item=>progress.has(item.id)).map(item=>progress.get(item.id).due).sort((a,b)=>a-b)[0];
    return top('Ngữ pháp tiếng Anh','Hiểu quy tắc, luyện sửa lỗi và viết lại câu.','<a href="#english">← Tiếng Anh</a>')+
      `<section class="panel grammar-overview"><h2>Lịch ôn ngữ pháp</h2>
      <p>${due.length?`${due.length} câu đến hạn`:upcoming?`Lượt tiếp theo: ${date(upcoming)}`:'Hoàn thành câu đầu tiên để bắt đầu lịch ôn.'} ${answered?`· ${correct}/${answered} lượt đúng`:''}</p>
      ${due.length?`<a class="english-start" href="#grammar/review/${due[0].id}">Ôn câu đến hạn →</a>`:''}</section>`+
      groups.map(group=>`<section class="grammar-group"><h2>${esc(group)}</h2><div class="grid">${grammarLessons.filter(lesson=>lesson.group===group).map(lesson=>{
        const practiced=lesson.items.filter(item=>progress.has(item.id)).length;
        return `<a class="deck" href="#grammar/${lesson.id}"><h3>${esc(lesson.title)}</h3><p>${esc(lesson.concept)}</p><span class="tag">${practiced}/${lesson.items.length} câu đã luyện</span></a>`;
      }).join('')}</div></section>`).join('');
  }
  function lessonPage(lesson){
    const {progress}=summary();
    return top(esc(lesson.title),esc(lesson.group),'<a href="#grammar">← Ngữ pháp</a>')+
      `<section class="panel grammar-lesson"><h2>Hiểu quy tắc</h2><p>${esc(lesson.concept)}</p><p class="grammar-rule">${esc(lesson.rule)}</p><p>${esc(lesson.use)}</p>
      <h3>Ví dụ</h3><ul>${lesson.examples.map(example=>`<li lang="en">${esc(example)}</li>`).join('')}</ul>
      <h3>Dễ nhầm ở đâu?</h3><p>${esc(lesson.compare)}</p><p>${esc(lesson.mistake)}</p>
      <details><summary>Tự giải thích lại</summary><p>${esc(lesson.recall)}</p><p class="sub">Thử trả lời bằng lời của bạn trước khi quay lên xem quy tắc.</p></details>
      </section><section class="panel grammar-lesson"><h2>Luyện tập</h2><div class="english-links">${lesson.items.map((item,i)=>{
        const row=progress.get(item.id);
        return `<a class="vocab-entry" href="#grammar/${lesson.id}/${item.id}">${names[item.type]} ${i+1}<span>${row?(row.lastCorrect?'Đã đúng':'Cần luyện'):'Mở bài'} →</span></a>`;
      }).join('')}</div></section>`;
  }
  function nextItem(lesson,item,review){
    if(review)return summary().due.find(other=>other.id!==item.id);
    return lesson.items[lesson.items.findIndex(other=>other.id===item.id)+1];
  }
  function questionPage(lesson,item,review){
    if(round?.route!==location.hash)round={route:location.hash,id:crypto.randomUUID(),itemId:item.id,input:'',result:null};
    const result=round.result;
    const next=nextItem(lesson,item,review);
    const back=review?'#grammar':`#grammar/${lesson.id}`;
    const due=summary().progress.get(item.id)?.due;
    const nextLink=next?`#grammar/${review?'review':lesson.id}/${next.id}`:back;
    const header=top(names[item.type],esc(lesson.title),`<a href="${back}">← ${review?'Lịch ôn':'Bài học'}</a>`);
    const feedback=result?`<section class="vocab-feedback ${result.correct?'correct':'incorrect'}" role="status">
      <h2>${result.correct?'✓ Đúng':'Chưa khớp đáp án mẫu'}</h2><p>Bạn gõ <b lang="en">${esc(result.input)}</b></p>
      <p>Đáp án mẫu <b lang="en">${esc(item.answer)}</b></p><p>${esc(item.why)}</p><p>Ví dụ tương tự <span lang="en">${esc(item.example)}</span></p>
      ${!result.correct?`<p class="sub">Bài này so với các đáp án đã soạn. Hãy đối chiếu nếu bạn dùng một cách diễn đạt khác.</p>`:''}
      ${due!==undefined?`<p class="sub">Lần ôn tiếp theo: ${date(due)} (giờ Việt Nam)</p>`: ''}</section>`:'';
    return header+`<section class="panel vocab-card grammar-question"><h2 lang="en">${esc(item.prompt)}</h2>
      <p>${esc(item.instruction||'Sửa lỗi và gõ lại cả câu.')}</p>
      ${result?feedback:`<form id="grammar-answer-form"><label>Câu trả lời<input name="answer" lang="en" maxlength="500" value="${esc(round.input)}" autocomplete="off" autocorrect="off" spellcheck="false" required enterkeyhint="done"></label></form>`}
      <div class="answer-heading vocab-action">${result?`<a class="english-start next-answer" data-grammar-next href="${nextLink}">${next?'Câu tiếp theo':'Về '+(review?'lịch ôn':'bài học')} →</a>`:'<button type="submit" form="grammar-answer-form" class="primary next-answer">Kiểm tra →</button>'}</div></section>`;
  }
  function view(lessonId,itemId){
    if(!lessonId)return index();
    if(lessonId==='review'){
      const item=itemsById.get(itemId);
      return item?questionPage(lessonsById.get(item.lessonId),item,true):index();
    }
    const lesson=lessonsById.get(lessonId);
    if(!lesson)return index();
    const item=lesson.items.find(item=>item.id===itemId);
    return item?questionPage(lesson,item,false):lessonPage(lesson);
  }
  document.addEventListener('submit',async event=>{
    const form=event.target;
    if(form.id!=='grammar-answer-form')return;
    event.preventDefault();
    if(isBusy()||!round||round.result||round.route!==location.hash)return;
    const current=round;
    const item=itemsById.get(current.itemId);
    const input=String(new FormData(form).get('answer')||'').trim();
    if(!item||!input||input.length>500)return toast('Hãy gõ lại cả câu.');
    current.input=input;
    setBusy(true);
    try{
      const attempt={version:1,id:current.id,itemId:item.id,input,time:Date.now(),correct:gradeGrammar(item,input)};
      if(await change(()=>{
        const attempts=getState().grammarAttempts??=[];
        if(!attempts.some(row=>row.id===attempt.id))attempts.push(attempt);
      })){
        current.result=attempt;
        document.activeElement?.blur();
      }
    }finally{setBusy(false);render();}
  });
  document.addEventListener('input',event=>{
    if(round&&event.target.form?.id==='grammar-answer-form')round.input=event.target.value;
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Enter'||event.repeat||event.isComposing||event.altKey||event.ctrlKey||event.shiftKey||event.metaKey||!round?.result||round.route!==location.hash)return;
    if(event.target.closest?.('a,button,input,textarea,select'))return;
    const next=document.querySelector('[data-grammar-next]');
    if(next){event.preventDefault();next.click();}
  });
  window.addEventListener('hashchange',()=>{round=null;});
  return {view,dashboardLink,summary};
}
