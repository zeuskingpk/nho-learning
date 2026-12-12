import {compactLink,icon,labeled} from './learning-layout.js';
import {hasNative,inAndroid,nativeCall} from './native-host.js';
import {latestToeicAttempt,legacyToeicAttempts} from './toeic-progress.js';
import {matchingRounds,matchingBoard,mountMatchingBoard} from './toeic-matching.js';

const tracks={
  vocabulary:{title:'Từ vựng',symbol:'vocabulary',indices:[0],detail:'Nối từ và cụm từ với nghĩa tiếng Việt'},
  structures:{title:'Cấu trúc',symbol:'grammar',indices:[1,2],detail:'Điền từ, vận dụng mẫu câu và dịch'}
};
const hasTrack=track=>Object.hasOwn(tracks,track);
const examTrack=(unit,track,part)=>'#exercise/'+unit.id+'/'+track+(part?'/'+part:'');
const exerciseTrack=track=>'#exercises/'+track;
export function exercisePages(unit,track){
  return tracks[track].indices.flatMap(index=>{
    const {questions}=unit.groups[index];
    if(index===0)return matchingRounds(questions).map(round=>({index,questions:round}));
    const pages=[];
    for(let i=0;i<questions.length;i+=4)pages.push({index,questions:questions.slice(i,i+4)});
    return pages;
  });
}

const mediaURL=url=>inAndroid()?
  new URL(url,'https://zeuskingpk.github.io/nho-learning/').href:url;
const wordKey=text=>String(text||'').normalize('NFKC').trim().toLowerCase().replace(/[.!?,;:/]+/g,' ').replace(/\s+/g,' ').trim();

export function createToeicPractice({read,missing,top,esc,render,state,change,toast,isBusy,setBusy}){
  const file='toeic-practice.json';
  const listeningRoot='#comprehension/listen';
  const backLinks={listen:listeningRoot,exercise:'#exercises'};
  const progress=new Map();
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
  function cards(kind,track){
    const data=dataReady();
    if(kind==='exercise'&&!hasTrack(track))return `<nav class="exercise-track-grid" aria-label="Bài tập tiếng Anh">
      ${Object.entries(tracks).map(([id,item])=>compactLink(exerciseTrack(id),item.symbol,item.title,item.detail)).join('')}</nav>`;
    if(!data)return missing(file);
    const listening=kind==='listen';
    const complete=(unit,groups)=>groups.every((_,i)=>latestToeicAttempt(state()?.toeicAttempts,unit.id+'/'+i));
    if(listening)return `<div class="compact-grid">${data.listening.map(unit=>
      compactLink(paths(unit),'listening',esc(unit.title),esc(unit.topic+' · '+unit.tracks.length+' phần'+(complete(unit,unit.tracks)?' · Đã xong':'')))).join('')}</div>`;
    const sections=[['grammar','Công việc và cấu trúc câu',0,12],['reading','Mô tả tranh',12,16],['cards','Công việc và dịch vụ',16,25],['topic','Đi lại và thời tiết',25,27]];
    const {indices,title:trackTitle}=tracks[track];
    return `<nav class="learn-segments exercise-track-tabs" aria-label="Bài tập tiếng Anh">${Object.entries(tracks).map(([id,item])=>
      `<a href="${exerciseTrack(id)}" ${id===track?'aria-current="page"':''}>${labeled(item.symbol,item.title)}</a>`).join('')}</nav>
      <div class="toeic-test-library" data-learn-library><label class="compact-search">${icon('search')}<input data-learn-filter type="search" aria-label="Tìm đề tiếng Anh" placeholder="Tìm chủ đề hoặc số đề"></label>
      ${sections.map(([symbol,title,from,end],index)=>`<details class="compact-group" data-filter-group ${index===0?'open':''}><summary>${labeled(symbol,title)}<small>${end-from} đề</small></summary>
      <div class="compact-group-body compact-grid">${data.tests.slice(from,end).map((unit,i)=>{
        const number=from+i+1,count=indices.reduce((n,index)=>n+unit.groups[index].questions.length,0);
        return `<div data-learn-match="${esc(unit.topic+' '+title+' '+trackTitle+' đề '+number+' TOEIC')}">${compactLink(examTrack(unit,track),tracks[track].symbol,esc(unit.topic),`Đề ${number} · ${count} câu${indices.every(index=>attempt(unit,index))?' · Đã nộp':''}`)}</div>`;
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
    const form=field.closest('#toeic-practice-form,#toeic-mini-test');
    if(!form||!field.name)return;
    const key=field.closest('[data-key]')?.dataset.key;
    const draft=progress.get(key);
    if(!draft)return;
    const number=field.name;
    save(key,{...draft,done:false,answers:{...resultFor(key,draft).answers,[number]:field.value}});
    if(form.id==='toeic-mini-test')refreshMiniProgress(form);
  });
  const sectionState=(unit,index)=>{
    const key=unit.id+'/'+index,group=unit.groups[index];
    return {key,group,active:resultFor(key,saved(key,group))};
  };
  const countAnswered=sections=>sections.reduce((n,{group,active})=>
    n+group.questions.filter(q=>active.answers[q.number]?.trim()).length,0);
  let repaint;
  const boardResize=typeof ResizeObserver==='function'?new ResizeObserver(()=>repaint?.()):null;
  window.addEventListener('hashchange',()=>{boardResize?.disconnect();repaint=null;});
  function mountMiniMatching(boardId,key,active){
    queueMicrotask(()=>{
      const board=document.querySelector('#toeic-mini-test .match-board');
      const form=board?.closest('form');
      if(form?.dataset.board!==boardId)return;
      boardResize?.disconnect();
      repaint=mountMatchingBoard(board,active.answers,answers=>{
        save(key,{...progress.get(key),answers,done:false});
        refreshMiniProgress(form);
      });
      boardResize?.observe(board);
    });
  }
  function refreshMiniProgress(form){
    const unit=read(file).data.tests.find(row=>row.id===form.dataset.unit);
    const sections=tracks[form.dataset.track].indices.map(index=>sectionState(unit,index));
    const answered=countAnswered(sections);
    form.querySelector('[data-mini-count]').textContent=answered+'/'+form.dataset.total+' đã trả lời';
    form.querySelector('progress').value=answered;
  }
  async function submitMini(form,button){
    const {unit:id,track}=form.dataset;
    const unit=read(file).data.tests.find(row=>row.id===id);
    const sections=tracks[track].indices.map(index=>sectionState(unit,index));
    if(button?.value==='reset'){
      for(const {key} of sections)save(key,{answers:{},done:false,retryFrom:latestToeicAttempt(state().toeicAttempts,key)?.id});
      const route=examTrack(unit,track);
      if(location.hash!==route){location.hash=route;return;}
    }else{
      if(button?.value!=='submit')return;
      const time=Date.now();
      const attempts=sections.filter(({active})=>!active.done).map(({key,group,active})=>{
        const answers=Object.fromEntries(group.questions.map(({number})=>[number,active.answers[number]||''])
          .filter(([,value])=>value.trim()).map(([number,value])=>[number,value.slice(0,500)]));
        return {version:1,id:crypto.randomUUID(),key,time,answers};
      });
      if(!attempts.some(row=>Object.keys(row.answers).length)){toast('Hãy trả lời ít nhất một câu trước khi nộp.');return;}
      setBusy(true);
      button.disabled=true;
      let ok;
      try{ok=await change(()=>{(state().toeicAttempts??=[]).push(...attempts);});}
      finally{setBusy(false);button.disabled=false;}
      if(!ok)return;
      for(const {key} of attempts)save(key,{answers:{},done:false});
    }
    if(form.isConnected){
      render();
      document.getElementById('toeic-mini-result')?.focus({preventScroll:true});
      document.getElementById('toeic-mini-test')?.scrollIntoView({block:'start'});
    }
  }
  function miniOverview(unit){
    return top(esc(unit.topic),'Mini test TOEIC','<a href="#exercises">← Bài tập</a>')+
      `<nav class="exercise-track-grid" aria-label="Các phần của mini test">${Object.entries(tracks).map(([id,{title,symbol,indices}])=>{
        const done=indices.every(index=>attempt(unit,index));
        const total=indices.reduce((n,index)=>n+unit.groups[index].questions.length,0);
        return compactLink(examTrack(unit,id),symbol,title,total+' câu'+(done?' · Đã nộp':''));
      }).join('')}</nav>`;
  }
  function miniTest(unit,track,part){
    const pages=exercisePages(unit,track);
    const step=Math.max(1,Math.min(/^[1-9]\d*$/.test(part||'')?Number(part):1,pages.length));
    const {index,questions}=pages[step-1];
    const {title,indices}=tracks[track];
    const sections=indices.map(groupIndex=>sectionState(unit,groupIndex));
    const {key,group,active}=sections[indices.indexOf(index)];
    const done=sections.every(section=>section.active.done);
    const total=sections.reduce((n,section)=>n+section.group.questions.length,0);
    const answered=countAnswered(sections);
    const checks=done?sections.flatMap(section=>section.group.questions.map(q=>checkAnswer(q,section.active.answers[q.number])).filter(value=>value!==null)):[];
    const board=unit.id+'/'+track+'/'+step;
    if(index===0)mountMiniMatching(board,key,active);
    const menu=`<nav class="learn-segments exercise-track-tabs" aria-label="Các phần của mini test">
      ${Object.entries(tracks).map(([id,item])=>`<a href="${examTrack(unit,id)}" ${id===track?'aria-current="page"':''}>${labeled(item.symbol,item.title)}</a>`).join('')}</nav>`;
    const summary=done?`<div id="toeic-mini-result" class="hint" tabindex="-1" role="status"><strong>${checks.length?checks.filter(Boolean).length+'/'+checks.length+' câu đúng':'Tự đối chiếu đáp án mẫu'}</strong>${checks.length&&checks.length<total?' · Xem đáp án mẫu ở các câu tự luận':''}</div>`:'';
    const navigation=`<nav aria-label="Trang bài tập" class="exercise-steps">
      ${pages.map((_,i)=>`<a href="${examTrack(unit,track,i+1)}" aria-label="Trang ${i+1}" ${i+1===step?'aria-current="page"':''}>${i+1}</a>`).join('')}
    </nav>`;
    return top(esc(unit.topic),'Đề '+unit.id.slice(5)+' · '+title,`<a href="${exerciseTrack(track)}">← Danh sách đề</a>`)+menu+
      `<form id="toeic-mini-test" class="panel exercise-session" data-unit="${esc(unit.id)}" data-track="${track}" data-total="${total}" data-board="${board}">
        <div class="exercise-status">
          <div><h2>${index===0?'Nối từ':esc(group.title)}</h2><p class="sub">Trang ${step}/${pages.length} · ${questions.length} câu</p></div>
          <div class="exercise-meter"><progress class="learn-meter" max="${total}" value="${answered}" aria-label="Số câu đã trả lời"></progress><span data-mini-count>${answered}/${total} đã trả lời</span></div>
        </div>
        ${summary}
        <section class="exercise-page" data-key="${esc(key)}">
          ${(group.warnings||[]).map(warning=>`<p class="hint">${esc(warning)}</p>`).join('')}
          ${index===0?matchingBoard(questions,active.answers,active.done,esc):sheet({questions},active)}
        </section>
        ${navigation}
        <div class="exercise-continue">
          ${step>1?`<a href="${examTrack(unit,track,step-1)}">← Trang trước</a>`:''}
          ${done?`<button type="submit" class="primary" value="reset">Làm lại</button>`:''}
          ${step<pages.length?`<a class="exercise-next" href="${examTrack(unit,track,step+1)}">Trang tiếp theo →</a>`:!done?'<button type="submit" class="primary" value="submit">Nộp bài</button>':''}
        </div>
      </form>`;
  }
  document.addEventListener('submit',async event=>{
    if(!['toeic-practice-form','toeic-mini-test'].includes(event.target.id))return;
    event.preventDefault();
    if(isBusy())return;
    const form=event.target;
    if(form.id==='toeic-mini-test'){await submitMini(form,event.submitter);return;}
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
  function view(id,part,step){
    const data=dataReady();
    if(!data)return missing(file);
    const unit=[...data.tests,...data.listening].find(row=>row.id===id);
    if(!unit)return top('Luyện TOEIC','Chọn bài trong mục hiện có.')+
      '<p><a href="#comprehension/listen">Bài luyện nghe</a> · <a href="#exercises">Bài tập Tiếng Anh</a></p>';
    const listening=!!unit.tracks, groups=unit.tracks||unit.groups;
    if(!listening){
      const track=hasTrack(part)?part:part==='1'?'vocabulary':['2','3'].includes(part)?'structures':'';
      const legacyStep=part==='3'?exercisePages(unit,track).findIndex(page=>page.index===2)+1:undefined;
      return track?miniTest(unit,track,step||legacyStep):miniOverview(unit);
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
  return {view,cards};
}
