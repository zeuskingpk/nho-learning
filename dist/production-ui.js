import {icon} from './learning-layout.js';
import {productionLessons,productionById} from './production-content.js';
import {createProductionAttempt,wordCount} from './production-model.js';
import {createLearningAudio} from './learning-audio.js';
import {createVoiceRecorder,saveTake,getTake,latestTake} from './voice-recorder.js';
import {hasNative,nativeCall} from './native-host.js';

const labels={write:'Luyện viết',speak:'Luyện nói'};
const copy={write:'Lưu bản nháp · Tự soát theo tiêu chí',speak:'Audio mẫu · Ghi âm và nghe lại'};
const lessonHash=lesson=>`#production/${lesson.kind==='speak'?'speaking':'lesson'}/${lesson.id}`;
const date=time=>new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short'}).format(time);
const draftKey=id=>'nho-production-draft:'+id;

export function createProduction({getState,change,render,esc,top,toast,isBusy,setBusy}){
  let session=null, replay=null, replayUrl=null, listening=false, pendingSample=false, voiceStatus='idle';
  let microphone=hasNative()?null:true;
  const audio=createLearningAudio({notify:toast,changed:value=>{listening=value;updateAudio();}});
  const voice=createVoiceRecorder({changed:value=>{voiceStatus=value;updateAudio();}});
  if(hasNative())nativeCall('bootstrap').then(reply=>{
    microphone=reply?.capabilities?.microphone===true;
    updateAudio();
  }).catch(()=>{microphone=false;updateAudio();});

  const history=kind=>(getState().productionAttempts||[]).filter(row=>row.kind===kind)
    .sort((a,b)=>b.time-a.time);
  const links=(withIcons=false)=>Object.entries(labels).map(([kind,label])=>
    `<a class="vocab-entry" href="#production/${kind}">${withIcons?icon(kind==='speak'?'speaking':'writing'):''}${label} <span>${copy[kind]} →</span></a>`).join('');
  function index(kind){
    const attempts=history(kind);
    const lessons=productionLessons.filter(lesson=>lesson.kind===kind).map(lesson=>{
      const last=attempts.find(row=>row.lessonId===lesson.id);
      return `<a class="deck" href="${lessonHash(lesson)}"><span class="tag">${lesson.level} · ${esc(lesson.mode)}</span><h3>${esc(lesson.title)}</h3><p>${last?'Lần gần nhất '+date(last.time):kind==='write'?lesson.words.join('–')+' từ':esc(lesson.focus)}</p></a>`;
    }).join('');
    return top(labels[kind],copy[kind],'<a href="#english">← Tiếng Anh</a>')+
      `<div class="grid">${lessons}</div>${attempts.length?`<section class="panel comprehension-panel"><h2>Buổi luyện gần đây</h2><ul>${attempts.slice(0,10).map(row=>
      `<li><a href="#production/result/${esc(row.id)}">${esc(productionById.get(row.lessonId)?.title||'Bài đã lưu')}</a> · ${date(row.time)}</li>`).join('')}</ul></section>`:''}`;
  }
  function readDraft(lesson){
    let raw;
    try{raw=JSON.parse(localStorage.getItem(draftKey(lesson.id)));}catch{}
    return {text:typeof raw?.text==='string'?raw.text.slice(0,10000):'',
      notes:typeof raw?.notes==='string'?raw.notes.slice(0,1500):'',
      checked:Array.isArray(raw?.checked)?raw.checked.filter(i=>Number.isInteger(i)&&i>=0&&i<lesson.checklist.length):[]};
  }
  function storeDraft(current){
    const status=document.querySelector('#production-draft-status');
    try{
      localStorage.setItem(draftKey(current.lesson.id),JSON.stringify(current.draft));
      if(status)status.textContent='Bản nháp đã lưu trên thiết bị này.';
    }catch{if(status)status.textContent='Chưa lưu được bản nháp. Bạn vẫn có thể lưu buổi luyện.';}
  }
  function checklist(lesson,checked,editable){
    return lesson.checklist.map((item,i)=>editable?
      `<label class="comprehension-option"><input type="checkbox" name="check" value="${i}" ${checked.includes(i)?'checked':''}><span>${esc(item)}</span></label>`:
      `<li>${checked.includes(i)?'✓ Đã đạt':'○ Chưa đánh dấu'} · ${esc(item)}</li>`).join('');
  }
  function sample(lesson){
    return `<details><summary>${lesson.kind==='write'?'Xem bài viết tham khảo':'Xem lời mẫu'}</summary><p class="comprehension-preserve" lang="en">${esc(lesson.model)}</p></details>`;
  }
  const releasePlayback=()=>{if(replayUrl)URL.revokeObjectURL(replayUrl);replayUrl=null;replay=null;};
  function playback(region,take){
    if(!region)return;
    if(region.dataset.take===(take?.id||''))return;
    releasePlayback();
    region.dataset.take=take?.id||'';
    if(!take){region.textContent='';return;}
    replay=take.id;
    replayUrl=URL.createObjectURL(take.blob);
    region.innerHTML=`<p>Bản ghi · ${take.seconds} giây</p><audio controls preload="metadata" aria-label="Nghe lại bản ghi" style="width:100%" src="${replayUrl}"></audio>`;
  }
  function updateAudio(){
    const area=document.querySelector('#production-record-controls');
    if(!area||!session||location.hash!==lessonHash(session.lesson))return;
    const busy=voiceStatus!=='idle'||session.working;
    const sampleButton=area.querySelector('[data-production="play"]');
    sampleButton.textContent=listening?'Dừng mẫu':'▶ Nghe mẫu';
    sampleButton.disabled=busy||pendingSample;
    area.querySelector('[data-production="slow"]').disabled=busy||pendingSample;
    const record=area.querySelector('[data-production="record"]');
    record.textContent=voiceStatus==='recording'?'■ Dừng ghi':session.take?'● Ghi lại':'● Bắt đầu ghi';
    record.disabled=(busy&&voiceStatus!=='recording')||!voice.supported||microphone!==true;
    const message=microphone===null?'Đang kiểm tra micro…':microphone===false?'Cần cập nhật ứng dụng Android để dùng micro.':!voice.supported?'Trình duyệt này chưa hỗ trợ ghi âm. Hãy thử Chrome hoặc Edge.':
      voiceStatus==='requesting'?'Đang chờ quyền micro…':voiceStatus==='recording'?'Đang ghi âm · tối đa 120 giây':busy?'Đang lưu bản ghi…':'';
    area.querySelector('[role="status"]').textContent=message;
    area.querySelector('.production-upgrade').hidden=microphone!==false;
    const region=document.querySelector('#production-playback');
    if(session.take&&replay===session.take.id&&region&&!region.dataset.take)releasePlayback();
    playback(region,session.take);
    const submit=document.querySelector('#production-submit');
    if(submit)submit.disabled=busy||!session.take;
  }
  function loadLatest(current){
    latestTake(current.lesson.id).then(take=>{
      if(session===current&&!current.touched){current.take=take;updateAudio();}
    }).catch(()=>{});
  }
  function practice(lesson){
    const writing=lesson.kind==='write';
    if(session?.lesson!==lesson){
      session={lesson,draft:readDraft(lesson)};
      if(!writing)loadLatest(session);
    }
    const {draft}=session;
    if(!writing)queueMicrotask(updateAudio);
    return top(esc(lesson.title),`${lesson.level} · ${esc(lesson.mode)}`,`<a href="#production/${lesson.kind}">← ${labels[lesson.kind]}</a>`)+
      `<section class="panel comprehension-panel"><h2>Đề bài</h2><p>${esc(lesson.prompt)}</p><p class="sub">${esc(lesson.focus)}</p><details><summary>Cách luyện bài này</summary><p>${esc(lesson.guide)}</p></details>
      ${writing?'':`<div id="production-record-controls"><div class="vocab-audio"><button type="button" data-production="play">▶ Nghe mẫu</button>
      <button type="button" data-production="slow">Nghe chậm</button><button class="primary" type="button" data-production="record" disabled>● Bắt đầu ghi</button></div>
      <p role="status" class="sub"></p><p class="production-upgrade" hidden><a href="https://zeuskingpk.github.io/nho-learning/widget.html">Tải bản Android mới</a></p></div>
      <div id="production-playback"></div><p class="sub">Giọng mẫu do thiết bị đọc. Bản ghi chỉ lưu trên thiết bị này.</p>${sample(lesson)}`}</section>
      <form class="panel comprehension-panel" id="production-form">
      ${writing?`<label>Bài viết<textarea name="draft" lang="en" rows="8" maxlength="10000" required>${esc(draft.text)}</textarea></label>
        <p class="sub"><span id="production-count">${wordCount(draft.text)}</span> từ · Mục tiêu ${lesson.words.join('–')} từ</p>${sample(lesson)}`:''}
      <fieldset><legend>Tiêu chí tự soát</legend>${checklist(lesson,draft.checked,true)}</fieldset>
      <label>Ghi chú sau khi tự soát<textarea name="notes" rows="2" maxlength="1500">${esc(draft.notes)}</textarea></label>
      <p class="sub" id="production-draft-status" role="status"></p><button class="primary" id="production-submit" ${writing?'':'disabled'}>Lưu buổi luyện</button></form>`;
  }
  function result(row){
    const lesson=productionById.get(row.lessonId);
    const back=lesson?lessonHash(lesson):`#production/${row.kind}`;
    if(row.kind==='speak')queueMicrotask(async()=>{
      let take;
      try{take=await getTake(row.recordingId);}catch{}
      const region=document.querySelector('#production-result-audio');
      if(location.hash!==`#production/result/${row.id}`||region?.dataset.row!==row.id)return;
      if(take)playback(region,take);
      else region.textContent='Bản ghi không có trên thiết bị này.';
    });
    return top(esc(lesson?.title||'Bài đã lưu'),date(row.time),`<a href="#production/${row.kind}">← ${labels[row.kind]}</a>`)+
      `<section class="panel comprehension-panel"><h2>Buổi luyện đã lưu</h2>${row.kind==='write'?
      `<p>${wordCount(row.text)} từ</p><p class="comprehension-preserve" lang="en">${esc(row.text)}</p>`:
      `<div id="production-result-audio" data-row="${row.id}">Đang mở bản ghi…</div>`}
      ${lesson?`<h3>Tiêu chí tự soát</h3><ul>${checklist(lesson,row.checked,false)}</ul>`:''}
      ${row.notes?`<h3>Ghi chú</h3><p class="comprehension-preserve">${esc(row.notes)}</p>`:''}
      <a class="english-start" href="${back}">Luyện lại →</a></section>`;
  }
  function view(mode,id){
    if(Object.hasOwn(labels,mode))return index(mode);
    const lesson=productionById.get(id);
    if(lesson&&((mode==='lesson'&&lesson.kind==='write')||(mode==='speaking'&&lesson.kind==='speak')))return practice(lesson);
    if(mode==='result'){
      const row=getState().productionAttempts?.find(item=>item.id===id);
      if(row)return result(row);
    }
    return top('Luyện viết và nói','Chọn kỹ năng muốn luyện.','<a href="#english">← Tiếng Anh</a>')+`<section class="panel english-links">${links()}</section>`;
  }
  document.addEventListener('click',async event=>{
    const action=event.target.closest?.('[data-production]')?.dataset.production;
    const current=session;
    if(!action||current?.lesson.kind!=='speak'||location.hash!==lessonHash(current.lesson))return;
    if(action==='record'){
      if(voiceStatus==='recording'){voice.stop();return;}
      if(voiceStatus!=='idle'||current.working||microphone!==true)return;
      audio.stop();document.querySelector('#production-playback audio')?.pause();
      current.touched=true;current.working=true;
      try{
        const {take,error}=await voice.start();
        if(error&&session===current)toast(error);
        if(take){
          const saved={...take,id:`${Date.now()}-${crypto.randomUUID()}`,lessonId:current.lesson.id};
          try{await saveTake(saved);current.take=saved;}
          catch{toast('Không lưu được bản ghi. Bản ghi trước đó vẫn còn.');}
        }
      }finally{current.working=false;updateAudio();}
      return;
    }
    if(voiceStatus!=='idle'||current.working||pendingSample)return;
    if(listening&&action==='play'){audio.stop();return;}
    document.querySelector('#production-playback audio')?.pause();
    pendingSample=true;updateAudio();
    try{await audio.play({word:current.lesson.model},action==='slow');}
    finally{pendingSample=false;updateAudio();}
  });
  document.addEventListener('input',event=>{
    const form=event.target.closest?.('#production-form');
    if(!form||!session||location.hash!==lessonHash(session.lesson))return;
    session.draft={text:form.elements.draft?.value||'',notes:form.elements.notes.value,
      checked:[...form.querySelectorAll('input:checked')].map(input=>Number(input.value))};
    const count=document.querySelector('#production-count');
    if(count)count.textContent=wordCount(session.draft.text);
    storeDraft(session);
  });
  document.addEventListener('submit',async event=>{
    const current=session;
    if(event.target.id!=='production-form'||!current||location.hash!==lessonHash(current.lesson))return;
    event.preventDefault();
    if(isBusy()||current.working||voiceStatus!=='idle')return;
    if(current.lesson.kind==='write'&&!wordCount(current.draft.text)){toast('Hãy viết ít nhất một từ.');return;}
    if(current.lesson.kind==='speak'&&!current.take)return;
    setBusy(true);
    try{
      const row=createProductionAttempt(current.lesson,{...current.draft,id:crypto.randomUUID(),time:Date.now(),
        recordingId:current.take?.id,seconds:current.take?.seconds});
      if(await change(()=>{(getState().productionAttempts??=[]).push(row);})){
        if(location.hash===lessonHash(current.lesson))location.hash=`#production/result/${row.id}`;
      }
    }catch{toast('Chưa lưu được buổi luyện. Bản nháp vẫn còn.');}
    finally{setBusy(false);}
  });
  window.addEventListener('hashchange',()=>{
    if(replayUrl&&!document.querySelector(`audio[src="${replayUrl}"]`))releasePlayback();
    if(session&&location.hash!==lessonHash(session.lesson)){session=null;audio.stop();voice.stop();releasePlayback();}
  });
  const pause=()=>{if(session?.lesson.kind==='speak'){audio.stop();if(voiceStatus==='recording')voice.stop();}};
  window.addEventListener('nho-native-background',pause);
  window.addEventListener('pagehide',()=>{pause();voice.stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  return {view,links};
}
