import {dailyVocabulary,dueVocabulary,isFreshVocabulary,recordIntroduction} from './vocabulary-daily.js';
import {assessmentFeedback} from './grading-feedback.js';
import {createLearningAudio} from './learning-audio.js';
import {englishReviewRows, practiceFormat, practiceLog, reviewCandidates, vnStudyDay} from './english-review-model.js';
import {gradeVocabulary, normalizeAnswer} from './vocabulary-grading.js';
import {cardSignature,sameCardSignature} from './learning-session-store.js';

const titles = {listen:'Nghe rồi điền từ', mixed:'Ôn tổng hợp', retry:'Ôn lại từ sai', due:'Ôn từ đến hạn'};

export function createEnglishReview({getState, change, render, esc, top, toast, isBusy, setBusy, sound}) {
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
    const eligible=reviewCandidates(rows(),'mixed'), quota=dailyVocabulary(getState(),Date.now(),rows());
    return `<section class="panel english-hub"><h2>Luyện tiếng Anh</h2><p class="sub">Từ mới hôm nay: <b>${quota.used}/${quota.limit}</b> · <a href="#settings">Chỉnh giới hạn</a></p><div class="english-links">
      ${quota.due?`<a class="vocab-entry" href="#english/due">✓ Ôn từ đến hạn <span>${quota.due} từ →</span></a>`:''}
      <a class="vocab-entry" href="#english/listen">♫ Nghe rồi điền từ <span>→</span></a>
      <a class="vocab-entry" href="#english/mixed">⟳ Ôn tổng hợp <span>${quota.due} đến hạn · ${eligible.length} từ</span></a>
      <a class="vocab-entry" href="#english/mistakes">✎ Từ sai cuối ngày <span>${reviewCandidates(rows(),'mistakes').length} từ còn sai</span></a>
    </div></section>`;
  }
  const deckLink = deck => `<a class="vocab-entry" href="#english/listen/${esc(deck.id)}">♫ Nghe rồi điền từ <span>→</span></a>`;
  function mistakes() {
    const pending = reviewCandidates(rows(), 'mistakes'), today = vnStudyDay(Date.now());
    const missedToday = pending.filter(row => vnStudyDay(row.pending.time) === today).length;
    return top('Từ sai cuối ngày', `${missedToday} từ còn sai hôm nay · ${pending.length} từ cần làm lại`, '<a href="#english">← Luyện tiếng Anh</a>')+
      (pending.length ? `<section class="panel english-mistakes"><a class="english-start" href="#english/retry">↻ Làm lại các từ sai →</a><p class="sub">Từ gần đúng vẫn ở đây. Khi trả lời đúng, từ sẽ tự rời danh sách. Ghi chú vẫn lưu trên thẻ.</p>${pending.map(row => `
        <article><h3 lang="en">${esc(row.word.word)}</h3><p>${esc(row.word.meaning_vi)}</p>
          <small class="sub">Sai gần nhất · ${day(row.pending.time)} · ${esc(row.deck.name)}</small>
          <form class="english-note" id="vocab-review-note-${esc(row.card.id)}" data-review-note="${esc(row.card.id)}">
            <label>Ghi chú ôn lại<textarea name="note" maxlength="1000" rows="2" placeholder="Ví dụ: phân biệt cách viết và nghĩa…">${esc(row.word.reviewNote || '')}</textarea></label>
            <button type="submit">Lưu ghi chú</button>
          </form>
        </article>`).join('')}</section>` : '<section class="panel empty"><h2>Không còn từ sai cần ôn</h2><p>Các từ cần luyện lại sẽ xuất hiện ở đây.</p></section>');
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
    while (s.queue.length) {
      const row = liveRow(s.queue[0]);
      const limited=row&&quota&&isFreshVocabulary(row,quota)&&(quota.remaining===0||quota.backlog);
      if (limited)s.limited=true;
      if (row && !limited && (s.mode !== 'retry' || row.pending)) {
        s.question = {row, signature:cardSignature(row.card,row.deck), format:practiceFormat(s.mode,row,s.turn), id:crypto.randomUUID(), listens:0, slow:false, input:'', result:null};
        return;
      }
      s.queue.shift();
    }
    s.question = null;
  }
  function start(mode,deckId) {
    const set = mode==='due'?dueVocabulary(rows(),Date.now()):reviewCandidates(rows(), mode === 'retry' ? 'mistakes' : mode, deckId);
    session = {route:location.hash, mode, queue:set.map(row=>row.card.id), turn:0, correct:0};
    select(session);
  }
  function view(mode,deckId) {
    if (mode === 'mistakes') return mistakes();
    if (!Object.hasOwn(titles,mode)) return links();
    if (session?.route !== location.hash) start(mode,deckId);
    const {question:q,turn,correct,queue} = session;
    const back = mode==='retry'?'#english/mistakes':'#english';
    const header = top(titles[mode], mode==='due'?'Các từ đã đến hạn được xếp từ lâu chưa ôn nhất.':mode==='mixed'?'Từ đã đạt 30% được giữ để ôn. Từ lâu chưa ôn và đã đến hạn lên trước.':mode==='retry'?'Luyện lại đến khi gõ đúng từng từ.':'Bấm phát âm thanh rồi gõ chính xác từ tiếng Anh bạn nghe được.',`<a href="${back}">← Quay lại</a>`);
    if (!q && mode==='due') {
      const quota=dailyVocabulary(getState(),Date.now(),rows());
      const target=deckId&&getState().decks.some(deck=>deck.id===deckId);
      return header+`<section class="panel empty"><h2>${quota.due?'Đã hết lượt ôn này':'Đã ôn hết từ đến hạn'}</h2><p>${turn?`${correct}/${turn} câu đúng. `:''}${quota.backlog?`Còn ${quota.due} từ đến hạn. Ôn bớt để mở từ mới.`:`Hôm nay còn ${quota.remaining} từ mới.`}</p>
        ${target&&!quota.backlog?`<button class="primary" data-vocab="start" data-deck="${esc(deckId)}" data-after-due="yes">Quay lại bộ để học từ mới →</button>`:''}
        ${quota.due?'<button data-eng="due-again">Ôn tiếp từ đến hạn</button>':''}<a class="vocab-entry" href="#study">Chọn bộ thẻ →</a></section>`;
    }
    if (!q && session.limited)return header+`<section class="panel empty"><h2>Tạm dừng mở từ mới</h2><p>Hạn mức đã hết hoặc còn nhiều từ đến hạn. Bạn vẫn có thể ôn từ đã học.</p><a class="vocab-entry" href="#english">Xem lượt ôn và hạn mức →</a></section>`;
    if (!q) return header+`<section class="panel empty"><h2>${turn?'Đã hết lượt này':mode==='mixed'?'Chưa có từ đạt 30%':'Chưa có từ cần luyện'}</h2><p>${turn?`${correct}/${turn} câu đúng. Xem các từ còn sai trong mục Từ sai cuối ngày.`:'Bạn có thể học thêm từ trong các bộ Tiếng Anh.'}</p><div class="english-links"><a class="vocab-entry" href="#english/mistakes">Từ sai cuối ngày →</a><a class="vocab-entry" href="#study">Chọn bộ thẻ →</a></div></section>`;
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
      ${!feedback && listening ? '<button class="link" data-eng="skip">Để từ này ôn sau</button>' : ''}<div class="answer-heading vocab-action">${action}</div></section>`;
  }

  async function play(slow) {
    const s = session, q = s?.question;
    if (!q || q.result || q.format !== 'listen' || opening || isBusy() || q.listens >= 4) return;
    const now=Date.now(),quota=dailyVocabulary(getState(),now,rows());
    const row=liveRow(q.row.card.id);
    if(!row||!sameCardSignature(q.signature,row.card,row.deck))return;
    const fresh=isFreshVocabulary(row,quota);
    if(fresh&&(quota.remaining===0||quota.backlog)){
      s.limited=true; toast('Hạn mức đang tạm khóa từ mới. Hãy ôn từ đã học.'); next(true); return;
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
  function next(skip=false) {
    const s = session, q = s?.question;
    if (!q || isBusy() || !skip && !q.result) return;
    audio.stop();
    s.queue.shift();
    // Skipped words stay unresolved in the daily list and can be opened again there.
    if (!skip && s.mode==='retry' && !q.result.correct && liveRow(q.row.card.id)?.pending) s.queue.push(q.row.card.id);
    select(s); render(); window.scrollTo(0,0);
  }

  document.addEventListener('click', event => {
    const action = event.target.closest?.('[data-eng]')?.dataset;
    if (!action || session?.route !== location.hash) return;
    if (action.eng === 'due-again') {start('due');render();}
    if (action.eng === 'next') next();
    if (action.eng === 'skip') next(true);
    if (action.eng === 'play') play(action.slow === '1');
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'english-practice-answer' && session?.question) session.question.input = event.target.value;
  });
  document.addEventListener('submit', async event => {
    const form = event.target;
    if (form.id !== 'vocab-review-form' && !form.dataset.reviewNote) return;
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
        if (!logs.some(log => log.eventId===q.id)) logs.push(practiceLog({id:q.id,row,assessment,format:q.format,now}));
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
  return {view,links,deckLink,cardStatus};
}
