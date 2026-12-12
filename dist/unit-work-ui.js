import {normalizeAnswer} from './vocabulary-grading.js';
import {createLearningAudio} from './learning-audio.js';
import {countWords,grammarComparison,itemResult,pendingQuiz,quizBreakdown,rubric,skillNames} from './unit-work-model.js';
import {unitRoute} from './roadmap-model.js';

const names={model:'Viết và tự đối chiếu',choice:'Chọn đáp án',tfng:'Đúng / Sai / Không được đề cập',fill:'Điền từ',
  heading:'Nối tiêu đề',short:'Trả lời ngắn',order:'Sắp xếp từ',translation:'Dịch Việt → Anh',
  correction:'Sửa câu sai',rewrite:'Viết lại câu',spoken:'Tự đánh giá bài nói'};
const date=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short'});
const pct=(part,whole)=>Math.round(part/whole*100);

export function createUnitWork({esc,toast,rows,save,addWords,wordActions}){
  const audio=createLearningAudio({notify:toast});
  let current,audioUsed=false;
  const root=()=>document.querySelector('#unit-work');
  const form=()=>root()?.querySelector('form');
  function moveOn(){
    current=null;
    if(audioUsed){audioUsed=false;audio.stop();}
  }
  window.addEventListener('hashchange',()=>{
    if(!current||current.route===location.hash)return;
    const theoryRoute=`#roadmap/grammar-path/${current.unit.id}/theory-`;
    if(current.result&&current.unit.grammarPart&&location.hash.startsWith(theoryRoute))return;
    moveOn();
  });
  window.addEventListener('pagehide',moveOn);
  function speak(text){
    if(text){audioUsed=true;void audio.play({word:text});}
  }
  function passage(task,evidence=[]){
    const vocab=new Map(current.unit.vocabulary.map(word=>[normalizeAnswer(word.word),word]));
    return `<div class="unit-passage" lang="en">${task.paragraphs.map(paragraph=>`<p>${paragraph.map(sentence=>{
      const words=sentence.text.split(/([\p{L}]+(?:['’][\p{L}]+)?)/gu).map(text=>{
        const token=vocab.get(normalizeAnswer(text));
        return token?`<button type="button" class="unit-word" data-unit-word="${esc(token.id)}">${esc(text)}</button>`:esc(text);
      }).join('');
      return evidence.includes(sentence.id)?`<mark>${words}</mark>`:`<span>${words}</span>`;
    }).join(' ')}</p>`).join('')}</div><div data-unit-gloss role="status"></div>`;
  }
  function question(item){
    const id=esc(item.id);
    let input;
    if(item.kind==='model'){
      input=`<label>Câu trả lời<textarea required name="${id}" lang="en" maxlength="2000" rows="3"></textarea></label>`;
    }else if(item.kind==='order'){
      input=`<div class="unit-order" data-unit-order="${id}"><div class="unit-order-tiles">${item.tokens.map((word,i)=>
        `<button type="button" data-unit-tile="${i}" lang="en">${esc(word)}</button>`).join('')}</div>
        <p data-unit-ordered aria-live="polite" lang="en">…</p><input type="hidden" name="${id}">
        <button type="button" data-unit-action="undo">Bỏ từ cuối</button></div>`;
    }else if(item.kind==='spoken'){
      input=`<p>Nói thành tiếng, rồi tự xác nhận mức độ hoàn thành.</p>
        <label><input required type="radio" name="${id}" value="done"> Mình nói được các ý yêu cầu</label>
        <label><input required type="radio" name="${id}" value="retry"> Mình cần luyện lại</label>`;
    }else if(item.kind==='heading'){
      input=`<label>Tiêu đề<select required name="${id}" data-ui-ready><option value="">Chọn một tiêu đề</option>
        ${item.options.map((text,i)=>`<option value="${i}">${esc(text)}</option>`).join('')}</select></label>`;
    }else if(item.options){
      input=item.options.map((text,i)=>`<label><input required type="radio" name="${id}" value="${i}"> ${esc(text)}</label>`).join('');
    }else{
      input=`<label>Câu trả lời<input required name="${id}" lang="en" maxlength="500" autocomplete="off" spellcheck="false"></label>`;
    }
    return `<fieldset class="roadmap-question"><legend>${item.sourceNumber?`Câu ${item.sourceNumber} · `:''}${names[item.kind]} · ${esc(item.prompt)}</legend>
      ${item.passageEn?`<p lang="en">${esc(item.passageEn)}</p>`:''}
      ${item.audioEn?`<p><button type="button" data-unit-hear="${id}">▶ Nghe câu</button></p>`:''}
      ${input}</fieldset>`;
  }
  function paragraph(task){
    return `<fieldset class="roadmap-question"><legend>${esc(task.title)}</legend><p>${esc(task.promptVi)}</p>
      <p>Gợi ý · <span lang="en">${task.hints.map(esc).join(' · ')}</span></p>
      <label>Đoạn viết<textarea name="paragraph" rows="6" required maxlength="4000" lang="en"></textarea></label>
      <p><output data-unit-count>0</output> từ · Gợi ý ${task.minWords}–${task.maxWords} từ</p>
      <h3>Tự đánh giá</h3>${Object.entries(rubric).map(([key,label])=>
        `<label><input type="checkbox" name="rubric-${key}"><span><strong>${label}</strong> · ${esc(task.rubricVi[key])}</span></label>`).join('')}</fieldset>`;
  }
  function grammar(unit){
    const point=unit.grammar;
    if(point.expandedTheory){
      const {sections,mistakes,sources}=point.expandedTheory;
      return `<section class="grammar-theory"><h2>Lý thuyết chi tiết</h2>
        ${sections.map(({title,form,explanation,example,translation},index)=>`<section class="grammar-theory-point" id="grammar-theory-${index+1}" tabindex="-1">
          <h3>${esc(title)}</h3><p class="grammar-theory-form"><strong>Mẫu câu</strong><br>${esc(form)}</p>
          <p>${esc(explanation)}</p><div class="grammar-theory-example">
            <p lang="en">${esc(example)}</p><p class="sub">${esc(translation)}</p>
          </div></section>`).join('')}
        <h3>Lỗi thường gặp</h3><ul>${mistakes.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
        <details><summary>Tài liệu tham khảo và bản gốc</summary><ul>
          ${sources.map(source=>`<li><a href="${esc(source.url)}">${esc(source.label)}</a></li>`).join('')}</ul>
          <h3>${esc(point.theorySource)}</h3>${point.theory.map(paragraph=>`<p>${esc(paragraph)}</p>`).join('')}
        </details></section>`;
    }
    if(point.theory)return `<section><h2>Lý thuyết</h2><p class="sub">${esc(point.theorySource)}</p>
      ${point.theory.map(paragraph=>`<p>${esc(paragraph)}</p>`).join('')}</section>`;
    return `<section><h2>${esc(point.title)}</h2>
      ${point.cloze?`<h3>Quan sát ví dụ</h3><ul>${point.formula.map(row=>`<li lang="en">${esc(row[2])}</li>`).join('')}</ul><h3>Quy tắc</h3>`:''}<p>${esc(point.explanationVi)}</p>
      <div class="unit-table"><table><thead><tr><th>Trường hợp</th><th>Công thức</th><th>Ví dụ</th></tr></thead>
      <tbody>${point.formula.map(row=>`<tr>${row.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h3>Lỗi thường gặp</h3><ul>${point.commonErrorsVi.map(error=>`<li>${esc(error)}</li>`).join('')}</ul></section>`;
  }
  function quizLinks(unit){
    const count=pendingQuiz(rows(),unit.id).size;
    return `<p><a href="${unitRoute(unit.id,'quiz')}/retry">Luyện lại câu sai · ${count} câu cần ôn</a></p>`;
  }
  function archive(unit){
    const history=rows().filter(row=>row.unitId===unit.id&&row.writingText).sort((a,b)=>b.time-a.time);
    return `<section class="panel"><h2>Bài viết đã lưu</h2>${history.length?history.map(row=>`<details>
      <summary>${date.format(row.time)} · ${countWords(row.writingText)} từ</summary>
      <p class="unit-written" lang="en">${esc(row.writingText)}</p><p>Tiêu chí đã chọn · ${(row.writingRubric||[]).map(key=>rubric[key]).join(', ')||'Chưa chọn'}</p></details>`).join(''):'<p>Chưa có đoạn viết đã nộp.</p>'}</section>`;
  }
  function highlight(text,matches,tag){
    let end=0,output='';
    for(const match of matches){
      const start=match.index;
      output+=esc(text.slice(end,start))+`<${tag}>${esc(match[0])}</${tag}>`;
      end=start+match[0].length;
    }
    return output+esc(text.slice(end));
  }
  function grammarFeedback({item,correct,answer,submitted},unit){
    const {section,reason}=item.feedback;
    const topic=unit.grammar.expandedTheory.sections[section];
    const comparison=correct===false&&submitted?grammarComparison(submitted,item.answers||[answer]):null;
    const heading=correct===null?'Đối chiếu':correct?'✓ Đúng':'✕ Cần sửa';
    return `<article class="roadmap-feedback grammar-feedback ${correct===null?'':correct?'correct':'incorrect'}">
      <h3>${heading} · Câu ${item.sourceNumber}</h3><p>${esc(item.prompt)}</p>
      <dl><dt>Bạn trả lời</dt><dd class="unit-written" lang="${submitted?'en':'vi'}">${comparison?highlight(submitted,comparison.removed,'del'):esc(submitted||'Chưa trả lời')}</dd>
      <dt>${correct===null?'Bài mẫu':comparison?'Đáp án gần nhất':'Đáp án'}</dt><dd lang="en">${comparison?highlight(comparison.answer,comparison.added,'ins'):esc(answer)}</dd></dl>
      ${comparison?.changes?'<p class="sub">Gạch bỏ phần cần sửa hoặc bỏ. Gạch dưới phần cần thêm hoặc thay.</p>':''}
      ${comparison&&!comparison.changes?'<p class="sub">Kiểm tra chữ hoa, dấu câu và khoảng trắng theo đáp án.</p>':''}
      <p><strong>${correct===null?'Điểm cần tự soát':'Vì sao'}</strong> · ${esc(reason)}</p>
      <a href="#roadmap/grammar-path/${unit.id}/theory-${section+1}">Xem lý thuyết · ${esc(topic.title)} →</a></article>`;
  }
  function scorePanel(session){
    const {result,section,unit,retry}=session;
    const evidence=[...new Set(result.items.filter(({item})=>item.evidence).flatMap(({item})=>item.evidence))];
    return `<section class="unit-results"><h2 tabindex="-1">${result.total?`${result.correct}/${result.total} điểm · ${pct(result.correct,result.total)}%`:'Đối chiếu với bài mẫu'}</h2>
      ${result.earned?'<p>+10 XP</p>':''}
      ${result.reading?`<p>Tốc độ đọc · ${result.reading.wpm} từ/phút (${result.reading.seconds} giây)</p>`:''}
      ${section==='reading'?`<h3>Đoạn chứa đáp án</h3>${passage(unit.reading[0],evidence)}`:''}
      ${section==='quiz'?`<h3>Kết quả theo kỹ năng</h3><ul>${Object.entries(quizBreakdown(result.items)).map(([skill,score])=>
        `<li>${skillNames[skill]} · ${score.correct}/${score.total} ${score.correct===score.total?'':`<a href="${unitRoute(unit.id,skill)}">Ôn lại →</a>`}</li>`).join('')}</ul>
        ${retry?`<p>Cần ôn · ${pendingQuiz(rows(),unit.id).size} câu</p>`:quizLinks(unit)}`:''}
      ${result.items.map(entry=>{
        const {item,correct,answer,self,submitted}=entry;
        if(section==='grammar'&&item.feedback&&unit.grammar.expandedTheory)return grammarFeedback(entry,unit);
        return item.kind==='model'?`<div class="roadmap-feedback">
        <strong>Câu ${item.sourceNumber} · ${esc(item.prompt)}</strong>
        <p>Bài của bạn</p><p class="unit-written" lang="en">${esc(submitted)}</p><p>Bài mẫu</p><p lang="en">${esc(answer)}</p></div>`:`<div class="roadmap-feedback ${correct?'correct':'incorrect'}">
        <strong>${correct?'✓ Đạt':'✕ Cần ôn'} · ${item.sourceNumber?`Câu ${item.sourceNumber} · `:''}${esc(item.prompt)}</strong>
        <p>${self?'Bài nói tự đánh giá · Câu mẫu':'Đáp án'} <span lang="en">${esc(answer)}</span></p>${item.explanationVi?`<p>${esc(item.explanationVi)}</p>`:''}
        ${item.audioEn?`<button type="button" data-unit-hear="${esc(item.id)}">▶ Nghe lại</button>`:''}</div>`;
      }).join('')}
      ${section==='reading'&&unit.reading[0].summaryModel?`<h3>Tóm tắt mẫu</h3>
        ${result.summaryText?`<p>Bài của bạn</p><p class="unit-written" lang="en">${esc(result.summaryText)}</p>`:''}
        <p lang="en">${esc(unit.reading[0].summaryModel)}</p>`:''}
      ${result.writingText?`<h3>Bài viết của bạn</h3><p class="unit-written" lang="en">${esc(result.writingText)}</p>
        <h3>Bài mẫu để đối chiếu</h3><p lang="en">${esc(unit.writing[1].modelEn)}</p>`:''}
      ${unit.grammarPart&&unit.grammarParts.findIndex(part=>part.id===unit.grammarPart)<unit.grammarParts.length-1?
        `<p><a class="english-start" href="#roadmap/grammar-path/${unit.id}/${unit.grammarParts[unit.grammarParts.findIndex(part=>part.id===unit.grammarPart)+1].id}">Bài luyện tiếp theo →</a></p>`:''}
      ${retry?`<div class="unit-tools">${pendingQuiz(rows(),unit.id).size?'<button type="button" data-unit-action="again">Luyện lại câu còn sai</button>':''}
        <a href="${unitRoute(unit.id,'quiz')}">Về bài kiểm tra đầy đủ</a></div>`:'<button type="button" data-unit-action="again">Làm lại</button>'}</section>`;
  }
  function content(session){
    const {unit,section,retry,items,result}=session;
    if(result)return scorePanel(session);
    if(retry&&!items.length)return `<p>Bạn đã ôn hết các câu sai của unit này.</p><a href="${unitRoute(unit.id,'quiz')}">Về bài kiểm tra đầy đủ</a>`;
    const latest=section==='reading'?rows().filter(row=>row.unitId===unit.id&&row.reading).reduce((last,row)=>!last||row.time>last.time?row:last,null):null;
    return `${retry?'<h2>Cần ôn</h2>':''}${section==='reading'?`<h2>${esc(unit.reading[0].title)}</h2>
      <button type="button" data-unit-action="timer">${session.started?'Dừng bấm giờ':'Bắt đầu bấm giờ đọc'}</button>
      <output data-unit-timer>${session.seconds?session.seconds+' giây':''}</output>
      ${latest?`<p>Lần bấm giờ gần nhất · ${latest.reading.wpm} từ/phút</p>`:''}
      ${unit.vocabulary.length?'<p>Chạm vào từ có gạch chân để tra nghĩa và nghe phát âm.</p>':''}${passage(unit.reading[0])}
      ${unit.reading[0].glossary?`<details><summary>Từ vựng gợi ý</summary><p>${esc(unit.reading[0].glossary)}</p></details><p class="sub">Tham khảo ${esc(unit.reading[0].reference)}</p>`:''}`:''}
      ${section==='grammar'?(unit.grammarPart?`<details><summary>Xem lý thuyết</summary>${grammar(unit)}</details>`:grammar(unit)):''}
      ${items[0]?.kind==='model'?'<p>Viết theo yêu cầu rồi đối chiếu với bài mẫu. Tài liệu chấp nhận nhiều cách diễn đạt đúng.</p>':''}
      ${section==='quiz'?(retry?'':quizLinks(unit))+'<p>Bài nói được tự đánh giá. Các câu còn lại có đáp án để đối chiếu.</p>':''}
      <form id="roadmap-unit-work">${items.map(question).join('')}
      ${section==='writing'?paragraph(unit.writing[1]):''}
      ${section==='reading'&&unit.reading[0].summaryPrompt?`<fieldset class="roadmap-question"><legend>Tóm tắt</legend>
        <p>${esc(unit.reading[0].summaryPrompt)}</p><label>Bài tóm tắt (tự đối chiếu)<textarea name="summary" maxlength="2000" rows="3" lang="en"></textarea></label></fieldset>`:''}
      <button class="primary">Nộp bài</button></form>`;
  }
  function getItems(unit,section,retry){
    if(section==='reading')return unit.reading[0].questions;
    if(section==='writing')return unit.writing[0].questions;
    if(section==='grammar')return unit.grammar.questions;
    const pending=pendingQuiz(rows(),unit.id);
    return retry?unit.quiz.filter(item=>pending.has(item.id)):unit.quiz;
  }
  function start(unit,section,retry,route){
    moveOn();
    current={route,unit,section,retry,items:getItems(unit,section,retry),orders:new Map()};
  }
  function view(unit,section,mode,customRoute){
    const retry=section==='quiz'&&mode==='retry';
    const route=customRoute||unitRoute(unit.id,section)+(retry?'/retry':'');
    if(current?.route!==route)start(unit,section,retry,route);
    else if(!current.result&&form()){
      const session=current,body=root().querySelector('[data-unit-work-body]');
      const focused=body.contains(document.activeElement)?document.activeElement:null;
      queueMicrotask(()=>{
        if(current!==session||session.result||body.isConnected)return;
        root()?.querySelector('[data-unit-work-body]')?.replaceWith(body);
        focused?.focus({preventScroll:true});
      });
    }
    return `<section class="panel roadmap-panel" id="unit-work"><div data-unit-work-body>${content(current)}</div></section>
      ${section==='writing'?`<div data-unit-archive>${archive(unit)}</div>`:''}
      <div data-unit-work-cards>${current.result&&unit.vocabulary?wordActions(unit):''}</div>`;
  }
  function updateOrder(group,index){
    const id=group.dataset.unitOrder;
    const item=current.items.find(item=>item.id===id);
    const order=current.orders.get(id)||[];
    if(index===undefined)order.pop();
    else if(!order.includes(index))order.push(index);
    current.orders.set(id,order);
    for(const button of group.querySelectorAll('[data-unit-tile]'))button.disabled=order.includes(Number(button.dataset.unitTile));
    const text=order.map(i=>item.tokens[i]).join(' ');
    group.querySelector('[data-unit-ordered]').textContent=text||'…';
    group.querySelector('input').value=text;
  }
  function stopTimer(session){
    if(session.started){
      session.seconds=Math.max(1,Math.round((performance.now()-session.started)/1000));
      session.started=null;
    }
    return session.seconds;
  }
  function showWord(id){
    const word=current.unit.vocabulary.find(word=>word.id===id);
    const gloss=root()?.querySelector('[data-unit-gloss]');
    if(!word||!gloss)return;
    gloss.innerHTML=`<p><strong lang="en">${esc(word.word)}</strong> · ${esc(word.ipa)} · ${esc(word.meaningVi)}</p>
      <div class="unit-tools"><button type="button" data-unit-pronounce="${esc(id)}">▶ Phát âm</button>
      <button type="button" data-unit-add="${esc(id)}">Thêm vào Bộ thẻ</button></div>`;
  }
  document.addEventListener('input',event=>{
    if(event.target.name==='paragraph'&&form()?.contains(event.target))form().querySelector('[data-unit-count]').value=countWords(event.target.value);
  });
  document.addEventListener('click',async event=>{
    const button=event.target.closest('#unit-work button');
    if(!button||!current)return;
    const session=current,{unitWord,unitPronounce,unitAdd,unitHear,unitAction,unitTile}=button.dataset;
    if(unitWord)showWord(unitWord);
    if(unitPronounce)speak(session.unit.vocabulary.find(word=>word.id===unitPronounce)?.word);
    if(unitAdd){
      const word=session.unit.vocabulary.find(word=>word.id===unitAdd);
      if(word)await addWords(session.unit,[word],false);
    }
    if(unitHear)speak(session.items.find(item=>item.id===unitHear)?.audioEn);
    if(unitTile!==undefined||unitAction==='undo')updateOrder(button.closest('[data-unit-order]'),unitTile===undefined?undefined:Number(unitTile));
    if(unitAction==='timer'){
      if(session.started){
        root().querySelector('[data-unit-timer]').value=stopTimer(session)+' giây';
        button.textContent='Bấm giờ lại';
      }else{
        session.started=performance.now();
        session.seconds=undefined;
        root().querySelector('[data-unit-timer]').value='Đang bấm giờ';
        button.textContent='Dừng bấm giờ đọc';
      }
    }
    if(unitAction==='again'){
      start(session.unit,session.section,session.retry,session.route);
      root().querySelector('[data-unit-work-body]').innerHTML=content(current);
      document.querySelector('[data-unit-work-cards]').replaceChildren();
    }
  });
  document.addEventListener('submit',async event=>{
    const session=current;
    if(event.target.id!=='roadmap-unit-work'||!session||session.saving)return;
    event.preventDefault();
    const answers=new FormData(event.target);
    if(session.items.some(item=>!String(answers.get(item.id)||'').trim())){toast('Hãy trả lời đủ các câu trước khi nộp.');return;}
    const items=session.items.map(item=>itemResult(item,answers.get(item.id)));
    const writingText=String(answers.get('paragraph')||'').trim();
    if(session.section==='writing'&&!countWords(writingText)){toast('Hãy viết đoạn văn của bạn trước khi nộp.');return;}
    const writingRubric=Object.keys(rubric).filter(key=>answers.has('rubric-'+key));
    const total=items.filter(item=>item.correct!==null).length+(writingText?Object.keys(rubric).length:0);
    const correct=items.filter(item=>item.correct).length+writingRubric.length;
    const seconds=stopTimer(session);
    const words=seconds?session.unit.reading[0].paragraphs.flat().reduce((sum,line)=>sum+countWords(line.text),0):0;
    const reading=seconds?{seconds,wpm:Math.round(words*60/seconds)}:null;
    const row={unitId:session.unit.id,section:session.section,correct,total:total||items.length,
      ...(!total?{grammarPractice:true}:{}),
      ...(session.unit.grammarPart?{grammarPart:session.unit.grammarPart}:{}),
      missed:[...new Set(items.filter(item=>!item.correct).map(({item})=>item.wordId).filter(Boolean))],
      ...(reading?{reading}:{}),...(writingText?{writingText,writingRubric}:{}),
      ...(session.section==='quiz'?{review:items.map(({item,correct})=>({id:item.id,ok:correct})),...(session.retry?{retry:true}:{})}:{})};
    const previousPass=rows().some(old=>old.unitId===row.unitId&&old.section===row.section&&!old.retry&&old.correct/old.total>=.7);
    session.saving=true;
    try{
      if(await save(row)&&current===session){
        session.result={items,correct,total,reading,writingText,summaryText:String(answers.get('summary')||'').trim(),earned:!session.unit.grammarPart&&!session.retry&&!previousPass&&correct/total>=.7};
        root().querySelector('[data-unit-work-body]').innerHTML=content(session);
        if(session.unit.vocabulary)document.querySelector('[data-unit-work-cards]').innerHTML=wordActions(session.unit);
        const writingArchive=document.querySelector('[data-unit-archive]');
        if(writingArchive)writingArchive.innerHTML=archive(session.unit);
        root().scrollIntoView({block:'start'});
        root().querySelector('.unit-results h2').focus({preventScroll:true});
      }
    }finally{session.saving=false;}
  });
  return {view,grammar};
}
