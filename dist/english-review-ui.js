import {icon} from './learning-layout.js';
import {dailyVocabulary,dueVocabulary,isFreshVocabulary,recordIntroduction} from './vocabulary-daily.js';
import {createEnglishPlan,englishActivity,planEventId,planStatus,validPlanMinutes} from './english-plan.js';
import {assessmentFeedback} from './grading-feedback.js';
import {createLearningAudio} from './learning-audio.js';
import {englishReviewRows, practiceLog, reviewCandidates, vnStudyDay} from './english-review-model.js';
import {gradeVocabulary, normalizeAnswer} from './vocabulary-grading.js';
import {cardSignature,sameCardSignature} from './learning-session-store.js';

const titles = {review:'Ôn tập từ vựng',selected:'Ôn từ trong kho CEFR',listen:'Nghe rồi điền từ', mixed:'Ôn tổng hợp', retry:'Ôn lại từ sai', due:'Ôn từ đến hạn', plan:'Kế hoạch hôm nay'};

export function createEnglishReview({getState, change, render, esc, top, toast, isBusy, setBusy, sound, grammarLink=()=>'',comprehensionLinks=()=>'',productionLinks=()=>'',toeicMistakes=()=>'',grammarMistakes=()=>'',readingMistakes=()=>''}) {
  let session = null, playing = false, opening = false;
  let cachedState, cachedRows, cachedById, cachedAt = 0;
  const day = time => new Date(time).toLocaleDateString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'});
  const audio = createLearningAudio({notify:toast, changed:value => {
    playing = value;
    document.querySelectorAll('[data-eng="play"]').forEach(button => button.classList.toggle('speaking', value));
  }});
  function rows() {
    const state = getState(), now = Date.now();
    if (cachedState !== state || now - cachedAt >= 30000) {
      cachedRows = englishReviewRows(state, now); cachedById = new Map(cachedRows.map(row=>[row.card.id,row]));
      cachedState = state; cachedAt = now;
    }
    return cachedRows;
  }
  function links() {
    const quota=dailyVocabulary(getState(),Date.now(),rows());
    return `<section class="panel english-hub learn-quick"><h2>Luyện tiếng Anh</h2><p class="sub">Từ mới hôm nay: <b>${quota.used}/${quota.limit}</b> · <a href="#settings">Chỉnh giới hạn</a></p><div class="english-links learn-quick-grid">
      ${location.hash!=='#english'?'<a class="vocab-entry" href="#english">Kế hoạch và tiến độ <span>→</span></a>':''}
      ${location.hash.startsWith('#study')?'':`<a class="vocab-entry" href="#roadmap/lexicon">${icon('vocabulary')} Từ vựng <span>Theo chủ đề và CEFR</span></a>`}
      <a class="vocab-entry" href="#english/review">${icon('review')} Ôn tập từ vựng <span>${quota.due} đến hạn · ${reviewCandidates(rows(),'mistakes').length} từ sai →</span></a>
      ${grammarLink()}
      ${comprehensionLinks()}
      ${productionLinks()}

    </div></section>`;
  }
  function dashboard(period='0') {
    const state=getState(), now=Date.now(), all=rows(), today=vnStudyDay(now);
    const quota=dailyVocabulary(state,now,all);
    const plans=(state.englishPlans||[]).filter(plan=>plan.day===today).sort((a,b)=>a.createdAt-b.createdAt||a.id.localeCompare(b.id));
    const plan=plans[0], progress=plan&&planStatus(plan,state,all);
    const recent=[...(state.vocabularySessions||[])].filter(row=>row.queue.phase!=='complete'&&row.screen&&(row.deckId.startsWith('cefr-')||all.some(x=>x.deck.id===row.deckId))).sort((a,b)=>b.updatedAt-a.updatedAt)[0];
    const [daily,weekly,monthly]=englishActivity(state,all,now);
    const selected=period==='7'?weekly:period==='30'?monthly:daily;
    const weakness=all.filter(row=>row.pending).sort((a,b)=>b.pending.time-a.pending.time).slice(0,5);
    const minutes=Math.round(daily.minutes*10)/10;
    const summary=top('Tiếng Anh','Tiến độ và kế hoạch học của bạn');
    return summary+`<section class="panel english-dashboard">
      <div class="english-overview"><div><strong>${quota.used}</strong><span>Từ mới hôm nay</span></div><div><strong>${quota.due}</strong><span>Từ đến hạn</span></div><div><strong>${daily.answered}</strong><span>Câu đã chấm</span></div><div><strong>${minutes?minutes+' phút':'—'}</strong><span>Thời gian ghi nhận</span></div></div>
      <h2>Kế hoạch hôm nay</h2>
      ${plan?`<p>${progress.answered}/${plan.items.length} câu đã làm${progress.skipped?` · ${progress.skipped} câu bỏ qua`:''} · Dự kiến ${plan.minutes} phút</p>
          <progress aria-label="Tiến độ kế hoạch" value="${progress.answered+progress.skipped}" max="${plan.items.length}"></progress>
          ${progress.remaining.length?`<a class="english-start" href="#english/plan/${esc(plan.id)}">${progress.answered||progress.skipped?'Tiếp tục kế hoạch':'Bắt đầu kế hoạch'} →</a>`:'<p>Đã hết lượt hôm nay. Bạn vẫn có thể ôn thêm bên dưới.</p>'}
          ${plans.slice(1).map(other=>`<a class="vocab-entry" href="#english/plan/${esc(other.id)}">Kế hoạch tạo trên thiết bị khác →</a>`).join('')}`:
        `<form id="vocab-plan-form"><label>Thời lượng dự kiến (phút)<input name="minutes" type="number" list="english-plan-minutes" value="${state.englishPlans?.at(-1)?.minutes||20}" min="1" max="120" required><datalist id="english-plan-minutes"><option value="10"><option value="15"><option value="20"><option value="30"></datalist></label><button class="primary">Tạo và bắt đầu →</button></form><p class="sub">Ôn từ đến hạn trước, sau đó luyện từ sai và các dạng bài phù hợp. Bạn có thể đổi số phút trước khi tạo.</p>`}
      ${recent?`<a class="vocab-entry" href="#learn/${esc(recent.id)}">Tiếp tục nhóm từ đang học →</a>`:''}
    </section><section class="panel english-dashboard"><h2>Kết quả theo kỹ năng</h2>
      <div class="english-period"><a href="#english">Hôm nay</a><a href="#english/progress/7">7 ngày</a><a href="#english/progress/30">30 ngày</a></div>
      <ul>${Object.entries({meaning:'Nhận diện nghĩa',write:'Gõ từ theo nghĩa',listen:'Nghe và gõ'}).map(([key,label])=>{const data=selected.skills[key];return `<li>${label}<strong>${data.total?`${data.correct}/${data.total} đúng`:'Chưa có dữ liệu'}</strong></li>`;}).join('')}</ul>
      <p class="sub">Mục Tiến độ học có thống kê bổ sung cho ngữ pháp và các kỹ năng khác.</p>
      <a href="#stats">Xem kỹ năng khác và ghi nhớ lâu dài →</a>
    </section><section class="panel english-dashboard"><h2>Từ cần luyện lại</h2>
      ${weakness.length?`<ul>${weakness.map(row=>`<li><span lang="en">${esc(row.word.word)}</span><strong>${row.pending.learningKind==='L2'||row.pending.englishPractice?.format==='listen'?'Nghe và gõ':row.pending.learningKind==='L1'?'Nhận diện nghĩa':'Cần ôn lại'}</strong></li>`).join('')}</ul><a href="#english/review/mistakes">Xem danh sách từ sai →</a>`:'<p>Chưa có từ cần luyện lại.</p>'}
    </section>`+links();
  }
  const deckLink = () => '';
  function mistakes() {
    const pending = reviewCandidates(rows(), 'mistakes'), today = vnStudyDay(Date.now());
    const missedToday = pending.filter(row => vnStudyDay(row.pending.time) === today).length;
    return top('Lỗi sai hôm nay', `${missedToday} từ còn sai hôm nay · ${pending.length} từ cần làm lại`, '<a href="#english">← Luyện tiếng Anh</a>')+
      (pending.length ? `<section class="panel english-mistakes"><a class="english-start" href="#english/retry">↻ Làm lại các từ sai →</a><p class="sub">Từ gần đúng vẫn ở đây. Khi trả lời đúng, từ sẽ tự rời danh sách. Ghi chú vẫn lưu trên thẻ.</p>${pending.map(row => `
        <article><h3 lang="en">${esc(row.word.word)}</h3><p>${esc(row.word.meaning_vi)}</p>
          <small class="sub">Sai gần nhất · ${day(row.pending.time)} · ${esc(row.deck.name)}</small>
          <form class="english-note" id="vocab-review-note-${esc(row.card.id)}" data-review-note="${esc(row.card.id)}">
            <label>Ghi chú ôn lại<textarea name="note" maxlength="1000" rows="2" placeholder="Ví dụ: phân biệt cách viết và nghĩa…">${esc(row.word.reviewNote || '')}</textarea></label>
            <button type="submit">Lưu ghi chú</button>
          </form>
        </article>`).join('')}</section>` : '<section class="panel"><h2>Từ vựng</h2><p>Chưa có từ sai cần ôn.</p></section>')+toeicMistakes()+grammarMistakes()+readingMistakes();
  }
  function liveRow(id) { rows(); return cachedById.get(id); }
  function cardStatus(id) {
    const row=liveRow(id);
    if (!row) return '';
    const nextDate=row.due>0?day(row.due):'';
    return `<div class="mastery-block"><div class="mastery-caption"><span>Mức nhớ Tiếng Anh</span><b>${row.mastery}%</b></div><div class="mastery-track" role="meter" aria-label="Mức nhớ Tiếng Anh" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${row.mastery}"><i style="width:${row.mastery}%"></i></div>${nextDate?`<small>Ôn định kỳ: ${nextDate}</small>`:''}</div>${row.word.reviewNote?`<p class="english-word-note">Ghi chú ôn lại: ${esc(row.word.reviewNote)}</p>`:''}`;
  }
  function select(s) {
    const quota=s.mode==='listen'?dailyVocabulary(getState(),Date.now(),rows()):null;
    const items=s.plan&&planStatus(s.plan,getState(),rows()).remaining;
    if(items){
      const item=items[0],row=item&&liveRow(item.cardId);
      s.queue=items.map(next=>next.cardId);
      const quota=dailyVocabulary(getState(),Date.now(),rows());
      s.question=row?{row,fresh:isFreshVocabulary(row,quota),signature:cardSignature(row.card,row.deck),format:'write',id:planEventId(s.plan,item.index),listens:0,slow:false,input:'',result:null,startedAt:Date.now()}:null;
      return;
    }
    while (s.queue.length) {
      const row = liveRow(s.queue[0]);
      const limited=row&&quota&&isFreshVocabulary(row,quota)&&(quota.remaining===0||quota.backlog);
      if (limited)s.limited=true;
      if (row && !limited && (s.mode !== 'retry' || row.pending)) {
        s.question = {row, signature:cardSignature(row.card,row.deck), format:'write', id:crypto.randomUUID(), listens:0, slow:false, input:'', result:null};
        return;
      }
      s.queue.shift();
    }
    s.question = null;
  }
  function start(mode,deckId) {
    if(mode==='plan'){
      const plan=getState().englishPlans?.find(plan=>plan.id===deckId);
      session={route:location.hash,mode,plan,queue:[],question:null,turn:0,correct:0};
      if(plan)select(session);
      return;
    }
    const all=rows(),due=dueVocabulary(all,Date.now());
    const campaign=mode==='review'?[...due,...reviewCandidates(all,'mistakes'),...reviewCandidates(all,'mixed')]:[];
    const set=mode==='review'?[...new Map(campaign.map(row=>[row.card.id,row])).values()]:
      mode==='due'?due:reviewCandidates(all, mode === 'retry' ? 'mistakes' : mode, deckId);
    session = {route:location.hash, mode, queue:set.map(row=>row.card.id), turn:0, correct:0};
    select(session);
  }
  function startSelection(ids){
    const cards=new Set(ids);
    const candidates=rows().filter(row=>cards.has(row.card.id)&&(row.eligible||row.card.learning?.state==='review'||row.card.seen))
      .sort((a,b)=>a.due-b.due);
    if(!candidates.length){toast('Chưa có từ đã học trong gói này.');return;}
    session={route:'#english/selected',mode:'selected',queue:candidates.map(row=>row.card.id),turn:0,correct:0};
    select(session);location.hash=session.route;
  }
  function reviewHome(){
    const all=rows(),now=Date.now(),due=dueVocabulary(all,now).length,wrong=reviewCandidates(all,'mistakes').length;
    return top('Ôn tập từ vựng','Ôn từ đến hạn trước, rồi đến từ sai và từ đã học lâu chưa gặp.','<a href="#english">← Tiếng Anh</a>')+
      `<section class="panel"><div class="actions"><a class="english-start" href="#english/review/start">Bắt đầu ôn →</a></div>
      <p>${due} từ đến hạn · ${wrong} từ cần sửa</p><a href="#english/review/mistakes">Lỗi sai hôm nay →</a></section>`;
  }
  function view(mode,deckId) {
    if(mode==='listen'||(mode==='review'&&!deckId))return reviewHome();
    if(mode==='review'&&deckId==='mistakes')return mistakes();
    if(mode==='selected'&&session?.route!==location.hash)return top('Ôn từ trong kho CEFR','Chọn gói hoặc chủ đề để bắt đầu.')+
      '<a href="#roadmap/lexicon">Mở kho từ vựng →</a>';
    if (mode === 'mistakes') return mistakes();
    if (mode==='progress'||!Object.hasOwn(titles,mode)) return dashboard(deckId);
    if (session?.route !== location.hash) start(mode,deckId);
    if(session.plan&&session.question&&!session.question.result&&getState().logs.some(log=>log.eventId===session.question.id||log.eventId===session.question.id+':skip'))select(session);
    const {question:q,turn,correct,queue} = session;
    const back = mode==='selected'?'#roadmap/lexicon':mode==='retry'?'#english/review/mistakes':mode==='plan'?'#english':'#english/review';
    const header = top(titles[mode], mode==='plan'?'Chọn Tạm dừng để về bảng tiến độ. Kết quả đã làm được lưu.':mode==='due'?'Các từ đã đến hạn được xếp từ lâu chưa ôn nhất.':mode==='mixed'?'Từ đã đạt 30% được giữ để ôn. Từ lâu chưa ôn và đã đến hạn lên trước.':mode==='retry'?'Luyện lại đến khi gõ đúng từng từ.':'Nhìn nghĩa và gõ từ tiếng Anh.',`<a href="${back}">${mode==='plan'?'← Tạm dừng':'← Quay lại'}</a>`);
    if(!q&&mode==='plan'){
      const result=session.plan&&planStatus(session.plan,getState(),rows());
      return header+`<section class="panel"><h2>${result?'Đã hết lượt':'Kế hoạch không có trên thiết bị này'}</h2>
        ${result?`<p>${result.answered}/${session.plan.items.length} câu đã làm · ${result.skipped} câu bỏ qua</p>`:''}<a href="#english">Về bảng tiến độ →</a></section>`;
    }
    if (!q && mode==='due') {
      const quota=dailyVocabulary(getState(),Date.now(),rows());
      const target=deckId&&getState().decks.some(deck=>deck.id===deckId);
      return header+`<section class="panel empty"><h2>${quota.due?'Đã hết lượt ôn này':'Đã ôn hết từ đến hạn'}</h2><p>${turn?`${correct}/${turn} câu đúng. `:''}${quota.backlog?`Còn ${quota.due} từ đến hạn. Ôn bớt để mở từ mới.`:`Hôm nay còn ${quota.remaining} từ mới.`}</p>
        ${target&&!quota.backlog?`<button class="primary" data-vocab="start" data-deck="${esc(deckId)}" data-after-due="yes">Quay lại bộ để học từ mới →</button>`:''}
        ${quota.due?'<button data-eng="due-again">Ôn tiếp từ đến hạn</button>':''}<a class="vocab-entry" href="#study">Chọn bộ thẻ →</a></section>`;
    }
    if (!q && session.limited)return header+`<section class="panel empty"><h2>Tạm dừng mở từ mới</h2><p>Hạn mức đã hết hoặc còn nhiều từ đến hạn. Bạn vẫn có thể ôn từ đã học.</p><a class="vocab-entry" href="#english">Xem lượt ôn và hạn mức →</a></section>`;
    if (!q) return header+`<section class="panel empty"><h2>${turn?'Đã hết lượt này':mode==='mixed'?'Chưa có từ đạt 30%':'Chưa có từ cần luyện'}</h2><p>${turn?`${correct}/${turn} câu đúng. Xem các từ còn sai trong mục Từ sai cuối ngày.`:'Bạn có thể học thêm từ trong các bộ Tiếng Anh.'}</p><div class="english-links"><a class="vocab-entry" href="#english/review/mistakes">Từ sai cần ôn →</a><a class="vocab-entry" href="#study">Chọn bộ thẻ →</a></div></section>`;
    if(q.fresh)return header+`<section class="panel"><h2>Từ này chưa được học</h2>
      <p>Mở kho từ vựng để học đủ các bước trước khi đưa từ vào lượt ôn.</p><div class="actions">
      <a class="english-start" href="#roadmap/lexicon">Mở kho từ vựng</a><button type="button" data-eng="skip">Bỏ qua trong kế hoạch</button></div></section>`;
    const live = liveRow(q.row.card.id);
    if (!live || !sameCardSignature(q.signature,live.card,live.deck)) return header+'<section class="panel"><p>Thẻ đã thay đổi. Chuyển sang từ khác để tiếp tục.</p><button data-eng="skip">Chuyển câu →</button></section>';
    const listening = q.format==='listen', feedback = q.result && assessmentFeedback(q.result,esc);
    const label = `${esc(live.deck.name)} · ${queue.length} từ trong lượt`;
    let content;
    if (feedback) {
      content = `<section class="vocab-feedback ${feedback.className}" role="status">${feedback.body}<h3 lang="en">${esc(live.word.word)}</h3><p>${esc(live.word.meaning_vi)}</p>${live.word.reviewNote?`<p class="english-word-note">Ghi chú: ${esc(live.word.reviewNote)}</p>`:''}
        <p class="sub">${q.result.correct?'Đã lưu kết quả.':mode==='retry'?'Từ này sẽ xuất hiện lại trong lượt sửa lỗi.':'Đã thêm vào Từ sai cuối ngày.'}</p></section>`;
    } else {
      content = listening ? `<h2>Nghe và điền từ</h2><div class="vocab-audio">
        <button type="button" class="primary ${playing?'speaking':''}" data-eng="play" ${opening||q.listens>=4?'disabled':''}>♫ ${q.listens?'Nghe lại':live.word.audioUrl?'Phát file nghe':'Phát âm thanh'}</button>
        <button type="button" data-eng="play" data-slow="1" ${opening||q.listens>=4?'disabled':''}>Nghe chậm · 0,7×</button></div>
        <p class="sub">${q.listens?`Còn ${4-q.listens} lượt nghe lại`:'Bấm loa để mở ô điền từ.'}</p>` : `<p class="kicker">NGHĨA TIẾNG VIỆT</p><h2 class="vocab-prompt">${esc(live.word.meaning_vi)}</h2>`;
      if (!listening || q.listens) content += `<form id="vocab-review-form"><label>Từ tiếng Anh<input name="answer" id="english-practice-answer" maxlength="10000" value="${esc(q.input)}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" required placeholder="Gõ câu trả lời…"></label></form>`;
    }
    const action = feedback ? '<button class="primary next-answer" data-eng="next">Câu tiếp theo → <kbd>Enter ↵</kbd></button>' :
      (!listening || q.listens) ? '<button class="primary next-answer" type="submit" form="vocab-review-form">Kiểm tra → <kbd>Enter ↵</kbd></button>' : '';
    return header+`<section class="panel vocab-card english-practice"><p class="sub">${label}${mode==='mixed'?` · Mức nhớ ${live.mastery}%`:''}</p>${content}
      ${!feedback && (listening||mode==='plan') ? '<button class="link" data-eng="skip">Để từ này ôn sau</button>' : ''}<div class="answer-heading vocab-action">${action}</div></section>`;
  }

  async function play(slow) {
    const s = session, q = s?.question;
    if (!q || q.result || q.format !== 'listen' || opening || isBusy() || q.listens >= 4) return;
    const now=Date.now(),quota=dailyVocabulary(getState(),now,rows());
    const row=liveRow(q.row.card.id);
    if(!row||!sameCardSignature(q.signature,row.card,row.deck))return;
    const fresh=isFreshVocabulary(row,quota);
    if(fresh&&(quota.remaining===0||quota.backlog)){
      s.limited=true; toast('Hạn mức đang tạm khóa từ mới. Hãy ôn từ đã học.'); if(s.plan)skipPlan();else next(true); return;
    }
    opening = true;
    document.querySelectorAll('[data-eng="play"]').forEach(button => {button.disabled = true;});
    try {
      if (await audio.play(q.row.word,slow) && session===s && location.hash===s.route && s.question===q) {
        if(fresh && !q.listens){
          setBusy(true);
          try{
            const ok=await change(()=>recordIntroduction(getState(),{kind:'L0',token:q.id,cardId:row.card.id,wordKey:normalizeAnswer(row.word.word)},Date.now()));
            if(!ok){audio.stop();return;}
          }finally{setBusy(false);}
        }
        q.listens++; q.slow ||= slow;
      }
    } finally {
      opening = false;
      if (session===s && location.hash===s.route && s.question===q) {
        render();
        if (q.listens === 1) document.querySelector('#english-practice-answer')?.scrollIntoView({block:'nearest'});
      }
    }
  }
  async function skipPlan(){
    const q=session?.question;
    if(!q||q.result||isBusy())return;
    setBusy(true);
    try{
      if(await change(()=>{
        const logs=getState().logs;
        if(!logs.some(log=>log.eventId===q.id||log.eventId===q.id+':skip'))logs.push({eventId:q.id+':skip',cardId:q.row.card.id,time:Date.now(),grade:0,exposure:true,isNew:false,englishPlanSkipped:true});
      }))q.result={skipped:true};
    }finally{setBusy(false);}
    if(session?.question===q&&q.result)next(true);
  }
  function next(skip=false) {
    const s = session, q = s?.question;
    if (!q || isBusy() || !skip && !q.result) return;
    audio.stop();
    s.queue.shift();
    // Skipped words stay unresolved in the daily list and can be opened again there.
    if (!skip && ['retry','review'].includes(s.mode) && !q.result.correct && liveRow(q.row.card.id)?.pending&&s.queue.length>0) s.queue.push(q.row.card.id);
    select(s); render(); window.scrollTo(0,0);
  }

  document.addEventListener('click', event => {
    const action = event.target.closest?.('[data-eng]')?.dataset;
    if (!action || session?.route !== location.hash) return;
    if (action.eng === 'due-again') {start('due');render();}
    if (action.eng === 'next') next();
    if (action.eng === 'skip') session.plan?skipPlan():next(true);
    if (action.eng === 'play') play(action.slow === '1');
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'english-practice-answer' && session?.question) session.question.input = event.target.value;
  });
  document.addEventListener('submit', async event => {
    const form = event.target;
    if(form.id==='vocab-plan-form'){
      event.preventDefault();
      if(isBusy())return;
      const minutes=Number(new FormData(form).get('minutes')), now=Date.now();
      if(!validPlanMinutes(minutes))return toast('Chọn thời lượng từ 1 đến 120 phút.');
      const existing=getState().englishPlans?.find(plan=>plan.day===vnStudyDay(now));
      if(existing){location.hash=`#english/plan/${existing.id}`;return;}
      const plan=createEnglishPlan(getState(),rows(),{id:crypto.randomUUID(),minutes,now,newInPlan:false});
      if(!plan.items.length)return toast('Chưa có từ phù hợp với hạn mức và lịch ôn hôm nay.');
      setBusy(true);
      try{
        if(await change(()=>{(getState().englishPlans??=[]).push(plan);}))location.hash=`#english/plan/${plan.id}`;
      }finally{setBusy(false);}
      return;
    }
    if (form.id !== 'vocab-review-form'  && !form.dataset.reviewNote) return;
    event.preventDefault();
    if (isBusy()) return;
    if (form.dataset.reviewNote) {
      const note = new FormData(form).get('note').trim();
      if (note.length > 1000) return;
      setBusy(true);
      try {
        if (await change(() => {
          const card = getState().cards.find(card => card.id===form.dataset.reviewNote);
          if (!card?.vocabulary) throw Error('Không tìm thấy thẻ này.');
          card.vocabulary.reviewNote = note;
        })) toast('Đã lưu ghi chú trên thẻ.');
      } finally {setBusy(false);}
      return;
    }
    const s = session, q = s?.question;
    if (!q || q.result || s.route!==location.hash || (q.format==='listen'&&!q.listens)) return;
    q.input = new FormData(form).get('answer');
    if (!normalizeAnswer(q.input)) return toast('Bạn chưa điền từ.');
    setBusy(true);
    try {
      const row = liveRow(q.row.card.id);
      if (!row || !sameCardSignature(q.signature,row.card,row.deck)) throw Error('Thẻ đã thay đổi. Hãy chuyển câu.');
      const listening = q.format==='listen';
      const assessment = gradeVocabulary(q.input,{expected:row.word.word,acceptedEnglish:listening?'':row.card.acceptedEnglish||'',mode:listening?'listening':'meaning',listens:q.listens,slowUsed:q.slow});
      const now = Date.now();
      audio.stop();
      if (await change(() => {
        const logs = getState().logs;
        if (!logs.some(log => log.eventId===q.id)) {
          const log=practiceLog({id:q.id,row,assessment,format:q.format,now});
          if(row.pending&&assessment.correct)log.englishPractice.reviewedInWriting=true;
          if(s.plan)log.durationMs=Math.min(120000,Math.max(0,now-q.startedAt));
          logs.push(log);
        }
      })) {
        q.result = assessment; s.turn++; s.correct += Number(assessment.correct);
        sound(assessment.correct?'correct':'incorrect');
        document.activeElement?.blur();
      }
    } catch (error) {toast(error.message);} finally {setBusy(false); render();}
  });
  document.addEventListener('keydown', event => {
    if (event.key!=='Enter'||event.isComposing||event.keyCode===229||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return;
    if (session?.route===location.hash && event.repeat && event.target.closest?.('#vocab-review-form,[data-eng="next"]')) {event.preventDefault();return;}
    if (session?.route===location.hash && session.question?.result && !event.target.closest?.('a,button,input,select,textarea')) {
      event.preventDefault(); if(!event.repeat)next();
    }
  });
  window.addEventListener('hashchange', () => {
    if (session && session.route!==location.hash) {audio.stop(); session=null;}
    if(location.hash.startsWith('#english'))window.scrollTo(0,0);
  });
  document.addEventListener('visibilitychange', () => {if(document.hidden)audio.stop();});
  window.addEventListener('nho-native-background',()=>audio.stop());
  return {view,links,deckLink,cardStatus,startSelection};
}
