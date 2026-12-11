import {alignSpeech,missedSpeechWords,practiceTasks} from './speech-practice-model.js';
import {availableVoices,createSpeechPlayer} from './speech-practice-audio.js';
import {createVoiceRecorder} from './voice-recorder.js';
import {inAndroid} from './native-host.js';

const kinds={choice:'Nghe và chọn',dictation:'Nghe và chép chính tả',gap:'Nghe và điền từ',dialogue:'Nghe hội thoại',
  shadow:'Nói theo mẫu',minimal:'Cặp âm dễ nhầm',stress:'Trọng âm',prompt:'Trả lời câu hỏi'};
const voices={'':'Giọng mặc định','en-US':'Anh–Mỹ','en-GB':'Anh–Anh'};
const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
const taskRoute=(unit,section,task)=>`#roadmap/${unit.id}/${section}${task?'/'+task.id:''}`;
const percent=(correct,total)=>Math.round(100*correct/total);
const micHelp='Hãy cho phép micro trong cài đặt trang rồi thử lại. Bạn vẫn có thể tự đánh giá sau khi luyện.';

export function createSpeechPractice({esc,toast,rows,save,wordActions}){
  let current,recording='idle',recognition=null,rate=1,lang='',listenOnly=false;
  const player=createSpeechPlayer(toast);
  const recorder=createVoiceRecorder({changed:status=>{recording=status;refreshSpeaking();}});
  const viewRoot=()=>document.querySelector('#speech-practice');
  const messages=()=>viewRoot()?.querySelector('[data-speech-message]');
  function inform(text){if(messages())messages().textContent=text;}
  function clearSession(){
    player.stop();
    if(recognition){const {engine,timer}=recognition;recognition=null;clearTimeout(timer);engine.abort();}
    recorder.stop();
    if(current?.clip)URL.revokeObjectURL(current.clip);
    current=null;
  }
  window.addEventListener('hashchange',()=>{if(current&&current.route!==location.hash)clearSession();});
  window.addEventListener('pagehide',clearSession);
  window.addEventListener('nho-native-background',()=>{player.stop();recorder.stop();if(recognition)recognition.engine.abort();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&current){player.stop();recorder.stop();if(recognition)recognition.engine.abort();}});

  function voiceOptions(){
    const installed=new Set(availableVoices().map(voice=>voice.lang.toLowerCase().replace('_','-')));
    return Object.entries(voices).filter(([key])=>!key||installed.has(key.toLowerCase())).map(([key,label])=>
      `<option value="${key}" ${key===lang?'selected':''}>${label}</option>`).join('');
  }
  globalThis.speechSynthesis?.addEventListener('voiceschanged',()=>{
    const select=viewRoot()?.querySelector('#speech-voice');
    if(select)select.innerHTML=voiceOptions();
  });
  function playerControls(listening){
    return `<div class="speech-controls">
      <label>Giọng đọc<select id="speech-voice" data-ui-ready data-speech-setting="voice">${voiceOptions()}</select></label>
      <label>Tốc độ<select data-ui-ready data-speech-setting="rate">${[.75,1,1.25].map(value=>`<option value="${value}" ${value===rate?'selected':''}>${String(value).replace('.',',')}×</option>`).join('')}</select></label>
      <button type="button" data-speech-action="play">▶ ${listening?'Phát bài nghe':'Phát câu mẫu'}</button>
      <button type="button" data-speech-action="replay">↻ Nghe lại</button>
    </div>`;
  }
  function comparison(result){
    const labels={right:'Đúng',wrong:'Sai',missing:'Thiếu',extra:'Thừa'};
    return `<ul class="speech-tokens" lang="en">${result.tokens.map(token=>`<li class="speech-${token.status}">
      <strong>${esc(token.actual||token.expected)}</strong>
      <small lang="vi">${labels[token.status]}${token.status==='wrong'?' · '+esc(token.expected):''}</small></li>`).join('')}</ul>`;
  }
  function transcript(task){
    return task.turns?.length?task.turns.map(turn=>`<p lang="en"><strong>${esc(turn.speaker)}</strong> · ${esc(turn.text)}</p>`).join(''):
      `<p lang="en">${esc(task.transcriptEn)}</p>`;
  }
  function listeningContent(task){
    const questions=(task.questions||[]).map(q=>`<fieldset class="roadmap-question"><legend>${esc(q.prompt)}</legend>
      ${q.options.map((option,i)=>`<label><input required type="radio" name="${esc(q.id)}" value="${i}">${esc(option)}</label>`).join('')}</fieldset>`).join('');
    const text=task.kind==='gap'?`<label><span lang="en">${esc(task.promptEn)}</span><input name="response" required maxlength="400" autocomplete="off" spellcheck="false" lang="en"></label>`:
      `<label>Gõ lại câu đã nghe<textarea name="response" required rows="3" maxlength="800" autocomplete="off" spellcheck="false" lang="en"></textarea></label>`;
    return `${playerControls(true)}<label class="speech-inline"><input type="checkbox" data-speech-setting="listen" ${listenOnly?'checked':''}> Chỉ nghe, không xem chữ</label>
      <p class="sub" data-speech-listen-note ${listenOnly?'':'hidden'}>Bỏ chọn chế độ chỉ nghe để nhập và nộp câu trả lời.</p>
      <form id="roadmap-speech-answer" ${listenOnly?'hidden':''}>${questions||text}<button class="primary">Nộp bài nghe</button></form>`;
  }
  function speakingTools(){
    if(!current||current.section!=='speaking')return '';
    const status=recognition?'Đang nhận diện':recording==='requesting'?'Đang chờ quyền micro':recording==='recording'?'Đang ghi âm':recording==='stopping'?'Đang xử lý bản ghi':'';
    const canRecognize=current.task.kind==='shadow'&&Recognition&&!current.fallback;
    return `<div class="speech-controls">
      ${canRecognize?`<button type="button" data-speech-action="recognize" ${recording!=='idle'?'disabled':''}>${recognition?'↳ Dừng nhận diện':'Nhận diện câu mình nói'}</button>`:''}
      ${recorder.supported?`<button type="button" data-speech-action="record" ${recognition||['requesting','stopping'].includes(recording)?'disabled':''}>${recording==='recording'?'■ Dừng ghi âm':'● Ghi âm'}</button>`:''}
    </div>
    <p class="sub" role="status">${status}</p>
    ${!recorder.supported?'<p>Trình duyệt chưa mở được chức năng ghi âm. Bạn có thể nói thành tiếng và tự đánh giá.</p>':''}
    ${current.task.kind==='shadow'&&!canRecognize?'<p>Nhận diện giọng nói chưa khả dụng. Hãy nghe mẫu, ghi âm nếu có thể, rồi tự chấm 1–3 sao.</p>':''}
    ${current.clip?`<label>Nghe lại bản ghi<audio controls src="${esc(current.clip)}"></audio></label>`:''}
    ${current.match?`<p><strong>${current.match.percent}% khớp từ</strong></p>${comparison(current.match)}`:''}`;
  }
  function refreshSpeaking(){
    const node=viewRoot()?.querySelector('[data-speech-tools]');
    if(node&&node.dataset.session===current?.route)node.innerHTML=speakingTools();
  }
  function speakingContent(task){
    return `<p>${esc(task.promptVi)}</p>
      ${task.kind==='shadow'?'<p class="sub">Điểm nhận diện phản ánh từ khớp với câu mẫu. Trình duyệt có thể dùng dịch vụ nhận diện trực tuyến khi bạn bấm nút.</p>':''}
      ${task.kind==='minimal'?`<ul class="speech-pair">${task.pair.map((item,i)=>`<li><button type="button" data-speech-pair="${i}">▶ <span lang="en">${esc(item.word)}</span> <span>${esc(item.ipa)}</span></button></li>`).join('')}</ul>`:''}
      ${task.ipa?`<p>IPA · ${esc(task.ipa)}</p>`:''}
      ${task.hints?.length?`<p>Cụm gợi ý · <span lang="en">${task.hints.map(esc).join(' · ')}</span></p>`:''}
      ${task.kind==='prompt'?'<details><summary>Xem câu mẫu</summary>':''}<p lang="en">${esc(task.modelEn)}</p>${task.kind==='prompt'?'</details>':''}
      <p>${esc(task.explanationVi)}</p>
      ${playerControls(false)}
      <p class="sub">Nhớ chỉ giữ bản ghi âm trong phiên luyện này. Bản ghi sẽ biến mất khi đổi bài hoặc tải lại trang. Nhớ không tải tệp ghi âm lên mạng.</p>
      <div data-speech-tools data-session="${esc(current.route)}">${speakingTools()}</div>
      <form id="roadmap-speech-answer"><fieldset class="roadmap-question"><legend>Tự đánh giá</legend>
        ${['Cần luyện thêm','Đã nói được phần lớn','Nói rõ và đủ ý'].map((text,i)=>`<label><input type="radio" name="rating" value="${i+1}">${i+1} sao · ${text}</label>`).join('')}
      </fieldset><button class="primary">Lưu lượt luyện nói</button></form>`;
  }
  function resultContent({task,result,section}){
    return `<div class="speech-result"><h2>${result.correct}/${result.total} điểm · ${percent(result.correct,result.total)}%</h2>
      <p>${result.earned?'+'+result.earned+' XP':'XP thưởng khi đạt bài lần đầu'}</p>
      ${result.graded.map(({q,ok})=>`<p class="roadmap-feedback ${ok?'correct':'incorrect'}">${ok?'✓ Đúng':'✕ Chưa đúng'} · ${esc(q.options[q.answer])}. ${esc(q.explanationVi)}</p>`).join('')}
      ${result.match?comparison(result.match):''}${task.explanationVi?`<p>${esc(task.explanationVi)}</p>`:''}
      ${section==='listening'?`<details><summary>Xem transcript · Lời thoại</summary>${transcript(task)}</details>`:''}
      <button type="button" data-speech-action="again">Làm lại bài này</button></div>`;
  }
  function body(){
    const {task,section,result}=current;
    if(result)return resultContent(current)+(section==='speaking'?playerControls(false)+`<div data-speech-tools data-session="${esc(current.route)}">${speakingTools()}</div>`:'');
    return section==='listening'?listeningContent(task):speakingContent(task);
  }
  function view(unit,section,taskId){
    const tasks=practiceTasks(unit,section),task=tasks.find(item=>item.id===taskId);
    const latest=rows().filter(row=>row.unitId===unit.id&&row.section===section);
    if(!task)return `<section class="panel roadmap-panel"><p>Đạt 70% để nhận 10 XP lần đầu và ghi nhận bài trong tiến độ kỹ năng.</p><div class="roadmap-grid">${tasks.map(item=>{
      const scores=latest.filter(row=>row.taskId===item.id).map(row=>percent(row.correct,row.total));
      return `<a class="deck" href="${taskRoute(unit,section,item)}"><strong>${esc(item.title)}</strong>
        <span>${kinds[item.kind]} · ${scores.length?'Cao nhất '+Math.max(...scores)+'%':'Chưa luyện'}</span></a>`;
    }).join('')}</div></section>`+wordActions(unit);
    const route=taskRoute(unit,section,task);
    if(current?.route!==route){clearSession();current={route,unit,section,task,taskCount:tasks.length};}
    return `<a class="folder-back" href="${taskRoute(unit,section)}">← Danh sách bài</a>
      <section class="panel roadmap-panel" id="speech-practice"><h2>${esc(task.title)}</h2><p data-speech-message role="status"></p>
      ${section==='speaking'&&inAndroid()?`<p data-speech-browser ${recorder.supported?'hidden':''}><a href="https://zeuskingpk.github.io/nho-learning/${route}">Mở bài này trong trình duyệt để dùng micro →</a></p>`:''}
      <div data-speech-body>${body()}</div></section><div data-speech-word-actions>${wordActions(unit)}</div>`;
  }
  function repaint(){
    const root=viewRoot();
    if(!root||!current)return;
    root.querySelector('[data-speech-body]').innerHTML=body();
    document.querySelector('[data-speech-word-actions]').innerHTML=wordActions(current.unit);
  }
  function play(task,index){
    viewRoot()?.querySelector('audio')?.pause();
    const lines=index!==undefined?[{text:task.pair[index].word}]:
      task.turns?.length?task.turns:[{text:task.transcriptEn||task.modelEn}];
    player.play(lines,{lang:lang||'en-US',rate});
  }
  function recognize(session){
    if(recognition){recognition.engine.stop();return;}
    if(!Recognition||recording!=='idle')return;
    player.stop();
    viewRoot()?.querySelector('audio')?.pause();
    let engine;
    try{engine=new Recognition();}catch{session.fallback=true;refreshSpeaking();return;}
    engine.lang=lang||'en-US';
    engine.interimResults=false;
    engine.continuous=false;
    const active={engine};
    recognition=active;
    const finish=message=>{
      if(recognition!==active)return;
      clearTimeout(active.timer);
      recognition=null;
      if(current!==session)return;
      if(message)session.fallback=true;
      refreshSpeaking();
      if(message)inform(message);
    };
    engine.onresult=event=>{
      const text=event.results[0]?.[0]?.transcript;
      if(recognition===active&&current===session&&text)session.match=alignSpeech(session.task.modelEn,text);
      finish(text?'':'Chưa nghe rõ. Bạn có thể tự đánh giá.');
    };
    engine.onerror=event=>finish(['not-allowed','service-not-allowed'].includes(event.error)?micHelp:'Chưa nhận diện được lời nói. Bạn có thể tự đánh giá.');
    engine.onend=()=>finish('Chưa có kết quả nhận diện. Bạn có thể tự đánh giá.');
    try{
      engine.start();
      active.timer=setTimeout(()=>{finish('Đã hết thời gian nhận diện. Bạn có thể tự đánh giá.');engine.abort();},30000);
      refreshSpeaking();
    }catch{finish('Nhận diện giọng nói chưa khả dụng. Bạn có thể tự đánh giá.');}
  }
  async function record(session){
    if(recording==='recording'){recorder.stop();return;}
    if(recording!=='idle'||recognition)return;
    player.stop();
    viewRoot()?.querySelector('audio')?.pause();
    const {take,error}=await recorder.start();
    if(current!==session)return;
    if(error){
      inform(error);
      const browserLink=viewRoot()?.querySelector('[data-speech-browser]');
      if(browserLink)browserLink.hidden=false;
      return;
    }
    if(take){if(session.clip)URL.revokeObjectURL(session.clip);session.clip=URL.createObjectURL(take.blob);refreshSpeaking();}
  }
  document.addEventListener('change',event=>{
    const target=event.target;
    if(!viewRoot()?.contains(target))return;
    if(target.dataset.speechSetting==='voice')lang=target.value;
    if(target.dataset.speechSetting==='rate')rate=Number(target.value);
    if(target.dataset.speechSetting==='listen'){
      listenOnly=target.checked;
      viewRoot().querySelector('form').hidden=listenOnly;
      viewRoot().querySelector('[data-speech-listen-note]').hidden=!listenOnly;
    }
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('#speech-practice button');
    const session=current;
    if(!button||!session)return;
    const {speechAction:action,speechPair}=button.dataset;
    if(action==='play'||action==='replay'||speechPair!==undefined){
      if(recording==='idle'&&!recognition)play(session.task,speechPair===undefined?undefined:Number(speechPair));
    }
    if(action==='recognize')recognize(session);
    if(action==='record')void record(session);
    if(action==='again'){session.result=null;session.match=null;inform('');repaint();}
  });
  document.addEventListener('submit',async event=>{
    if(event.target.id!=='roadmap-speech-answer'||!current||current.saving||recording!=='idle'||recognition)return;
    event.preventDefault();
    const session=current,{unit,task,section}=session,form=new FormData(event.target);
    let correct,total,missed=[],match;
    const graded=(task.questions||[]).map(q=>({q,ok:form.get(q.id)===String(q.answer)}));
    if(section==='speaking'){
      const rating=Number(form.get('rating'));
      match=session.match;
      if(!rating&&!match){inform('Hãy tự chấm 1–3 sao hoặc dùng kết quả nhận diện câu mẫu.');return;}
      ({correct,total}=match||{correct:rating,total:3});
    }else if(graded.length){
      correct=graded.filter(item=>item.ok).length;
      total=graded.length;
      missed=graded.filter(item=>!item.ok).map(item=>item.q.wordId).filter(Boolean);
    }else{
      const typed=String(form.get('response')||'');
      if(!/[\p{L}\p{N}]/u.test(typed)){inform('Hãy nhập nội dung bạn nghe được.');return;}
      match=alignSpeech(task.answerEn||task.transcriptEn,typed);
      ({correct,total}=match);
    }
    if(match)missed.push(...missedSpeechWords(unit,match));
    if(correct<total&&task.wordIds)missed.push(...task.wordIds);
    session.saving=true;
    try{
      const existing=rows().some(row=>row.unitId===unit.id&&row.section===section&&row.taskId===task.id&&row.correct/row.total>=.7);
      const earned=correct/total>=.7&&!existing?10:0;
      if(await save({unitId:unit.id,section,taskId:task.id,taskCount:session.taskCount,correct,total,missed:[...new Set(missed)].slice(0,total)})){
        session.result={correct,total,earned,graded,match};
        if(current===session){repaint();viewRoot()?.scrollIntoView({block:'start'});}
      }
    }finally{session.saving=false;}
  });
  return {view};
}
