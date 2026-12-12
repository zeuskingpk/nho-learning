import {compactLink,icon,labeled} from './learning-layout.js';
import {hasNative,inAndroid,nativeCall} from './native-host.js';
import {latestToeicAttempt,legacyToeicAttempts} from './toeic-progress.js';
import {createToeicLesson} from './toeic-lesson.js';

const mediaURL=url=>inAndroid()?
  new URL(url,'https://zeuskingpk.github.io/nho-learning/').href:url;
const wordKey=text=>String(text||'').normalize('NFKC').trim().toLowerCase().replace(/[.!?,;:/]+/g,' ').replace(/\s+/g,' ').trim();

export function createToeicPractice({read,missing,top,esc,render,state,change,toast,isBusy,setBusy}){
  const file='toeic-practice.json';
  const listeningRoot='#comprehension/listen';
  const backLinks={listen:listeningRoot,exercise:'#exercises'};
  const progress=new Map();
  const training=createToeicLesson({state,top,esc,render,change,toast,isBusy,setBusy,
    draftAnswer:question=>{
      const [unitId,index]=question.key.split('/');
      const group=read(file).data.tests.find(unit=>unit.id===unitId).groups[Number(index)];
      const draft=saved(question.key,group);
      return draft.done?'':draft.answers[question.number]||'';
    }
  });
  let migrated=false, migrating=false;
  function dataReady(){
    const data=read(file).data;
    if(data&&!migrated&&!migrating&&!isBusy()){
      migrating=true;
      queueMicrotask(async()=>{
        try{
          const legacy=await legacyToeicAttempts(data,localStorage);
          const known=new Set((state().toeicAttempts||[]).map(row=>row.id));
          const pending=legacy.filter(row=>!known.has(row.id));
          if(!pending.length){migrated=true;return;}
          if(isBusy())return;
          setBusy(true);
          try{
            migrated=await change(()=>{
              const rows=state().toeicAttempts??=[];
              const currentIds=new Set(rows.map(row=>row.id));
              rows.push(...pending.filter(row=>!currentIds.has(row.id)));
            });
          }finally{setBusy(false);}
        }finally{migrating=false;}
      });
    }
    return data;
  }
  function openNativeAudio(root){
    const player=root.querySelector('[data-native-toeic-audio]');
    if(!player||player.dataset.opened)return;
    player.dataset.opened='true';
    const message=player.nextElementSibling;
    const url=player.dataset.nativeToeicAudio;
    const permit=()=>nativeCall('allowAudio',{url},8000).then(()=>{
      if(!player.isConnected)return;
      player.src=url;
      message.hidden=true;
    }).catch(()=>{
      if(!player.isConnected)return;
      delete player.dataset.opened;
      message.querySelector('span').textContent='Chưa mở được audio gốc.';
      message.querySelector('button').hidden=false;
    });
    if(hasNative())void permit();
    else message.querySelector('span').textContent='Hãy cập nhật Android System WebView để nghe trong app.';
  }
  function resultFor(key,local){
    const latest=latestToeicAttempt(state()?.toeicAttempts,key);
    const openDraft=!local.done&&(local.retryFrom===latest?.id||Object.values(local.answers).some(Boolean));
    if(latest&&!openDraft)return {...latest,done:true};
    return local;
  }
  function saved(key,group){
    if(!progress.has(key)){
      let value;
      try{
        value=JSON.parse(localStorage.getItem('nho:toeic-650:v2:'+key));
        if(!value){
          const legacy=JSON.parse(localStorage.getItem('nho:toeic-650:'+key));
          if(legacy)value={...legacy,answers:Object.fromEntries(group.keys.map(([number],index)=>[number,legacy.answers?.[index]||'']))};
        }
      }catch{}
      progress.set(key,value||{answers:{},done:false});
    }
    return progress.get(key);
  }
  function save(key,value){
    progress.set(key,value);
    try{localStorage.setItem('nho:toeic-650:v2:'+key,JSON.stringify(value));}catch{}
  }
  const paths=(unit,section)=> `${unit.tracks?'#comprehension/toeic':'#exercise'}/${unit.id}${section?'/'+section:''}`;
  const attempt=(unit,index)=>latestToeicAttempt(state()?.toeicAttempts,unit.id+'/'+index);
  function cards(kind){
    const data=dataReady();
    if(!data)return missing(file);
    const listening=kind==='listen';
    const complete=(unit,groups)=>groups.every((_,i)=>latestToeicAttempt(state()?.toeicAttempts,unit.id+'/'+i));
    if(listening)return `<div class="compact-grid">${data.listening.map(unit=>
      compactLink(paths(unit),'listening',esc(unit.title),esc(unit.topic+' · '+unit.tracks.length+' phần'+(complete(unit,unit.tracks)?' · Đã xong':'')))).join('')}</div>`;
    const sections=[['grammar','Công việc và cấu trúc câu',0,12],['reading','Mô tả tranh',12,16],['cards','Công việc và dịch vụ',16,25],['topic','Đi lại và thời tiết',25,27]];
    return `<div class="toeic-test-library" data-learn-library><label class="compact-search">${icon('search')}<input data-learn-filter type="search" aria-label="Tìm đề tiếng Anh" placeholder="Tìm chủ đề hoặc số đề"></label>
      ${sections.map(([symbol,title,from,end],index)=>`<details class="compact-group" data-filter-group ${index===0?'open':''}><summary>${labeled(symbol,title)}<small>${end-from} đề</small></summary>
      <div class="compact-group-body compact-grid">${data.tests.slice(from,end).map((unit,i)=>{
        const number=from+i+1,count=unit.groups.reduce((n,group)=>n+group.questions.length,0);
        const status=training.status(unit)||(unit.groups.some((_,index)=>attempt(unit,index))?'Có lượt trước':'');
        return `<div data-learn-match="${esc(unit.topic+' '+title+' đề '+number+' TOEIC')}">${compactLink(paths(unit),'quiz',esc(unit.topic),`Đề ${number} · ${count} câu${status?' · '+status:''}`)}</div>`;
      }).join('')}</div></details>`).join('')}<p data-learn-empty hidden>Chưa tìm thấy đề phù hợp.</p></div>`;
  }
  const imageList=(paths,label)=>paths?.length?`<div class="toeic-figures">${paths.map((url,i)=>
    `<img src="${esc(url)}" alt="${esc(label)} ${i+1}" loading="lazy">`).join('')}</div>`:'';
  const checkAnswer=(question,entered)=>{
    const {options,answer,gradeText}=question;
    if(Object.keys(options).length)return Object.hasOwn(options,answer)?entered===answer:null;
    return gradeText&&answer?wordKey(entered)===wordKey(answer):null;
  };
  function sheet(group,state){
    let graded=0,correct=0;
    const fields=group.questions.map(({number,label,prompt,options,answer,picture,gradeText})=>{
      const entered=state.answers[number]||'';
      const select=Object.keys(options).length>0;
      const matches=checkAnswer({options,answer,gradeText},entered);
      const comparable=matches!==null;
      if(comparable){graded++;correct+=Number(matches);}
      const unavailable=state.done?'disabled':'';
      const input=select?`<div class="comprehension-choices">${Object.entries(options).map(([letter,text])=>
          `<label class="comprehension-option"><input type="radio" name="${number}" value="${esc(letter)}" ${entered===letter?'checked':''} ${unavailable}><span>${esc(text===letter?letter:letter+'. '+text)}</span></label>`).join('')}</div>`:
        `<label>${gradeText?'Điền phần còn thiếu':'Đáp án của bạn'}<input type="text" name="${number}" ${unavailable} lang="en" maxlength="500" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(entered)}"></label>`;
      return `<fieldset class="toeic-item"><legend>${esc(label||number)}. ${esc(prompt)}</legend>${picture?imageList([picture],'Hình minh họa câu '+number):''}${input}${state.done?`<p class="sub">${comparable?(matches?'✓ Đúng':`Đáp án: ${esc(answer)}${options[answer]&&options[answer]!==answer?' · '+esc(options[answer]):''}`):answer?`Đáp án mẫu: ${esc(answer)}`:'Tự so với đáp án gốc.'}</p>`:''}</fieldset>`;
    }).join('');
    return `${state.done&&graded?`<p role="status"><strong>${correct}/${graded} câu đúng</strong></p>`:''}${fields}`;
  }
  document.addEventListener('click',event=>{
    const jump=event.target.closest('[data-toeic-jump]');
    if(jump){
      const heading=document.getElementById('toeic-questions');
      heading?.focus({preventScroll:true});
      heading?.scrollIntoView({block:'start'});
    }
    const retry=event.target.closest('[data-toeic-audio-retry]');
    if(retry){
      retry.hidden=true;
      retry.previousElementSibling.textContent='Đang chuẩn bị audio gốc…';
      openNativeAudio(retry.closest('.toeic-practice'));
    }
  });
  document.addEventListener('input',event=>{
    const field=event.target;
    const form=field.closest('#toeic-practice-form');
    if(!form||!field.name)return;
    const key=field.closest('[data-key]')?.dataset.key;
    const draft=progress.get(key);
    if(!draft)return;
    const number=field.name;
    save(key,{...draft,done:false,answers:{...resultFor(key,draft).answers,[number]:field.value}});
  });
  document.addEventListener('submit',async event=>{
    if(event.target.id!=='toeic-practice-form')return;
    event.preventDefault();
    if(isBusy())return;
    const form=event.target;
    const key=form.dataset.key;
    if(event.submitter?.value==='reset'){
      save(key,{answers:{},done:false,retryFrom:latestToeicAttempt(state().toeicAttempts,key)?.id});
    }else{
      const answers=Object.fromEntries([...new FormData(form)].filter(([,value])=>value.trim()).map(([number,value])=>[number,value.slice(0,500)]));
      if(!Object.keys(answers).length){toast('Hãy trả lời ít nhất một câu trước khi nộp.');return;}
      const attempt={version:1,id:crypto.randomUUID(),key,time:Date.now(),answers};
      setBusy(true);
      if(event.submitter)event.submitter.disabled=true;
      let savedAttempt=false;
      try{savedAttempt=await change(()=>{(state().toeicAttempts??=[]).push(attempt);});}
      finally{setBusy(false);}
      if(!savedAttempt){if(event.submitter)event.submitter.disabled=false;return;}
      save(key,{answers:{},done:false});
    }
    if(form.isConnected){
      render();
      document.querySelector('#toeic-practice-form')?.scrollIntoView({block:'start'});
    }
  });
  function oldResults(unit){
    const content=unit.groups.map((group,index)=>{
      const row=attempt(unit,index);
      if(!row)return '';
      const answered=group.questions.filter(question=>row.answers[question.number]?.trim());
      if(!answered.length)return '';
      return `<details class="panel"><summary>${esc(group.title)} · ${answered.length} câu đã trả lời</summary>
        ${sheet({questions:answered},{answers:row.answers,done:true})}</details>`;
    }).join('');
    return top(esc(unit.topic),'Lượt làm trước đây',`<a href="${paths(unit)}">← Về bài luyện</a>`)+content;
  }
  function mistakePanel(){
    const data=dataReady();
    return data?training.mistakePanel(data):missing(file);
  }
  function reviewMistakes(){
    const data=dataReady();
    return data?training.review(data):missing(file);
  }
  function view(id,part){
    const data=dataReady();
    if(!data)return missing(file);
    const unit=[...data.tests,...data.listening].find(row=>row.id===id);
    if(!unit)return top('Luyện TOEIC','Chọn bài trong mục hiện có.')+
      '<p><a href="#comprehension/listen">Bài luyện nghe</a> · <a href="#exercises">Bài tập Tiếng Anh</a></p>';
    const listening=!!unit.tracks, groups=unit.tracks||unit.groups;
    if(!listening){
      if(part==='previous')return oldResults(unit);
      const previous=unit.groups.some((_,index)=>attempt(unit,index))?
        `<div class="toeic-previous"><a href="${paths(unit,'previous')}">Xem lượt làm trước đây →</a></div>`:'';
      return training.lesson(unit)+previous;
    }
    const selected=/^[1-9]\d*$/.test(part||'')?Math.min(Number(part),groups.length)-1:0;
    const group=groups[selected],key=unit.id+'/'+selected,active=resultFor(key,saved(key,group));
    const title=listening?unit.title:`TOEIC · ${unit.topic}`;
    const back=`<a class="folder-back" href="${backLinks[listening?'listen':'exercise']}">← ${listening?'Luyện nghe':'Bài tập'}</a>`;
    const menu=`<nav class="learn-segments" aria-label="Chọn phần bài tập">${groups.map((item,i)=>
      `<a href="${paths(unit,i+1)}" ${selected===i?'aria-current="page"':''}>${esc(item.title)}</a>`).join('')}</nav>`;
    const player=listening?`<section class="panel toeic-player" aria-label="Audio và bài tập">
      <div class="toeic-player-heading"><h2>${esc(group.title)} · ${group.questions.length} câu</h2>
      <button type="button" class="primary" data-toeic-jump>${active.done?'Xem kết quả':'Làm bài nghe'} ↓</button></div>
      <audio preload="none" controls aria-label="Audio gốc ${esc(group.title)}" ${inAndroid()?`data-native-toeic-audio="${esc(mediaURL(group.audio))}"`:`src="${esc(group.audio)}"`}></audio>
      <p class="sub" ${inAndroid()?'':'hidden'}><span>Đang chuẩn bị audio gốc…</span> <button type="button" data-toeic-audio-retry hidden>Thử lại</button></p></section>`:'';
    const transcript=listening&&active.done?`<details class="panel comprehension-panel"><summary>Transcript · Xem lời thoại</summary>${(group.transcriptText||[]).map(line=>`<p>${esc(line)}</p>`).join('')}${imageList(group.transcriptPictures,'Transcript và đáp án gốc')}</details>`:'';
    const source=listening&&active.done?`<p class="sub"><a href="${esc(mediaURL(unit.keyPdf))}" target="_blank" rel="noopener">Xem đáp án trong tài liệu gốc ↗</a></p>`:'';
    const notes=(group.warnings||[]).map(warning=>`<p class="hint">${esc(warning)}</p>`).join('');
    const form=`<form id="toeic-practice-form" data-key="${esc(key)}" class="panel comprehension-panel"><h2 id="toeic-questions" tabindex="-1">${listening?'Bài tập nghe':esc(group.title)}</h2>
      ${listening&&group.questions.some(q=>q.gradeText)?'<p class="sub">Chỉ nhập phần còn thiếu. Nếu câu có nhiều chỗ trống, ngăn cách các cụm bằng dấu /.</p>':''}${notes}${sheet(group,active)}
      <button class="primary" name="action" value="${active.done?'reset':'submit'}">${active.done?'Làm lại':'Nộp bài'}</button>${active.done&&selected+1<groups.length?` <a class="english-start" href="${paths(unit,selected+2)}">Phần tiếp theo →</a>`:''}</form>`;
    if(listening&&inAndroid())queueMicrotask(()=>{const root=document.querySelector('.toeic-practice');if(root)openNativeAudio(root);});
    return top(esc(title),'Cô Nhung Anna · Học liệu miễn phí',back)+menu+`<div class="toeic-practice">${player}${form}${transcript}${source}</div>`;
  }
  return {view,cards,mistakePanel,reviewMistakes};
}
