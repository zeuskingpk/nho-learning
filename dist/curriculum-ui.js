import {CEFR,priorities,curriculumCards,findCurriculumCard,wordSelection,wordProgress,importCurriculumWords,grammarSchedule,clozeCards,placementResult,publishedWords} from './curriculum-model.js';
import {createLearningAudio} from './learning-audio.js';
const root='#roadmap/lexicon';
const grammarRoot='#roadmap/grammar-path';
const reportKey='nho-curriculum-reports-v1';
const date=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
const getReports=()=>{try{return JSON.parse(localStorage.getItem(reportKey)||'[]');}catch{return [];}};
export const curriculumCredits=`<section class="panel"><h2>Nguồn dữ liệu &amp; ghi công</h2>
  <p>CEFR-J Wordlist Version 1.5 &amp; Grammar Profile — Tono Laboratory, Tokyo University of Foreign Studies (cefr-j.org).</p>
  <p><a href="https://github.com/openlanguageprofiles/olp-en-cefrj">Nguồn CSV CEFR-J và Octanove</a> · Dữ liệu C1/C2 dùng để đối chiếu: Octanove Vocabulary Profile v1.0, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
  <button type="button" data-cefr="export">Xuất báo lỗi nội dung đã lưu</button></section>`;

export function createCurriculum({state,read,missing,change,render,top,esc,toast,freshCard,isBusy,setBusy,learn,review,work,rows}){
  const data=()=>read('curriculum.json').data;
  const audio=createLearningAudio({notify:toast});
  const back='<a href="#roadmap">← Lộ trình tiếng Anh</a>';
  let placement=null;
  window.addEventListener('hashchange',()=>{if(!location.hash.startsWith(root))audio.stop();});
  function sourceReport(id){
    return `<details class="cefr-report"><summary>Báo lỗi nội dung</summary>
      <form class="cefr-report-form" id="roadmap-cefr-report-${esc(id)}" data-context="${esc(id)}"><label>Mô tả lỗi<textarea name="note" required maxlength="800" rows="2"></textarea></label>
      <button type="submit">Lưu báo lỗi trên thiết bị</button></form></details>`;
  }
  function cell(topic,level,words,index){
    const query=words.filter(word=>word.cefr===level&&word.topics.includes(topic.id));
    if(!query.length)return '<td><span aria-label="Chưa có dữ liệu">—</span></td>';
    const {percent,known,total}=wordProgress(query,index);
    return `<td><a href="${root}/topic/${topic.id}-${level.toLowerCase()}" class="cefr-cell"
      style="--known:${percent}%" aria-label="${esc(topic.name)} ${level}, ${known}/${total} từ thuộc">${percent}%</a></td>`;
  }
  function matrix(catalog,index){
    const words=publishedWords(catalog);
    return `<section class="panel"><h2>Bản đồ từ vựng</h2><p>Tỉ lệ thuộc dựa trên mức nhớ từ 85% trong Bộ thẻ.</p>
      <div class="unit-table"><table><thead><tr><th scope="col">Chủ đề</th>${CEFR.map(level=>`<th scope="col">${level}</th>`).join('')}</tr></thead>
      <tbody>${catalog.topics.map(topic=>`<tr><th scope="row">${esc(topic.name)}</th>${CEFR.map(level=>cell(topic,level,words,index)).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  function settings(catalog){
    const saved=state().settings,goal=saved.curriculumTargets||catalog.targets;
    return `<details class="panel"><summary>Cài đặt học từ vựng</summary><form id="roadmap-cefr-settings">
      <div class="roadmap-grid"><label>Từ mới mỗi ngày<select name="quota">${[...new Set([5,10,15,saved.englishNewLimit??10])].map(n=>`<option value="${n}" ${n===(saved.englishNewLimit??10)?'selected':''}>${n}</option>`).join('')}</select></label>
      <label>Ưu tiên<select name="priority">${Object.entries(priorities).map(([id,label])=>`<option value="${id}" ${id===(saved.curriculumPriority||'mixed')?'selected':''}>${label}</option>`).join('')}</select></label>
      <label>Cấp độ đang học<select name="level">${CEFR.map(level=>`<option ${level===saved.curriculumLevel?'selected':''}>${level}</option>`).join('')}</select></label>
      <label>Chủ đề đang học<select name="topic">${catalog.topics.map(topic=>`<option value="${topic.id}" ${topic.id===saved.curriculumTopic?'selected':''}>${esc(topic.name)}</option>`).join('')}</select></label></div>
      <h3>Mục tiêu tích lũy từ cốt lõi</h3><div class="roadmap-grid">${Object.keys(catalog.targets).map(level=>`<label>${level}<input required type="number" min="1" max="20000" name="goal-${level}" value="${goal[level]??catalog.targets[level]}"></label>`).join('')}</div>
      <button class="primary">Lưu cài đặt học từ</button></form></details>`;
  }
  function slice(catalog,mode,key){
    if(mode==='pack'){
      const pack=catalog.packs.find(item=>item.id===key);
      return pack?pack.words.map(id=>catalog.words[id]):[];
    }
    if(mode==='topic'){
      const topic=key?.slice(0,-3),level=key?.slice(-2).toUpperCase();
      return wordSelection(catalog,{priority:'topic',topic}).filter(word=>word.cefr===level);
    }
    const {curriculumPriority='mixed',curriculumLevel='A1',curriculumTopic='identity'}=state().settings;
    return wordSelection(catalog,{priority:curriculumPriority,level:curriculumLevel,topic:curriculumTopic}).slice(0,20);
  }
  function packet(catalog,mode,key){
    const words=slice(catalog,mode,key);
    const index=curriculumCards(state());
    return `<section class="panel"><h2>${mode==='priority'?'Từ theo ưu tiên':esc(catalog.packs.find(pack=>pack.id===key)?.title||'Từ theo chủ đề')}</h2>
      ${words.length?`<div class="actions"><button type="button" class="primary" data-cefr="learn" data-mode="${mode}" data-key="${esc(key||'')}">Học từ mới</button>
      <button type="button" data-cefr="review" data-mode="${mode}" data-key="${esc(key||'')}">Ôn những từ đã học</button></div>
      <ul class="roadmap-words cefr-words">${words.map(word=>{
        const card=findCurriculumCard(index,word);
        const pos={noun:'danh từ',verb:'động từ',adjective:'tính từ',adverb:'trạng từ',phrase:'cụm từ'};
        return `<li><h3 lang="en">${esc(word.headword)}</h3><p>${esc(word.ipa)} · ${esc(pos[word.pos]||word.pos)} · ${word.cefr}</p><p>${esc(word.viMeaning)}</p>
          ${word.examples.map(example=>`<p><span lang="en">${esc(example.en)}</span><br>${esc(example.vi)}</p>`).join('')}
          ${[word.collocations,word.wordFamily].filter(list=>list.length).map(list=>`<p lang="en">${esc(list.join(' · '))}</p>`).join('')}
          ${word.note?`<p>${esc(word.note)}</p>`:''}
          <p><button type="button" data-cefr="speak" data-key="${word.id}">Phát âm</button>
          ${card?`<a href="#deck/${card.deckId}">Mở Bộ thẻ · ${wordProgress([word],index).known?'Đã thuộc':card.seen||card.learning?.state!=='new'?'Đang học':'Đã thêm'}</a>`:`<button type="button" data-cefr="add" data-key="${word.id}">Thêm vào Bộ thẻ</button>`}</p>
          ${word.reviewed?'':'<small>Chưa duyệt nội dung</small>'}${sourceReport(word.id)}</li>`;
      }).join('')}</ul>`:'<p>Gói này chưa có từ đã soạn.</p>'}</section>`;
  }
  function quiz(catalog){
    if(placement)return `<section class="panel"><h2>Gợi ý bắt đầu từ ${placement.suggestion}</h2>
      <p>Bài này đo nhận diện mặt chữ tiếng Anh. Bạn vẫn có thể tự chọn cấp độ.</p>
      <ul>${Object.entries(placement.result).map(([level,value])=>`<li>${level} · ${value.correct}/${value.total}</li>`).join('')}</ul>
      <button type="button" data-cefr="reset">Làm lại</button></section>`;
    return `<form class="panel" id="roadmap-cefr-placement"><p>Đánh dấu mục bạn tin là từ tiếng Anh thật. Bài gồm 40 mục trộn, có cả chữ giả. Chọn “Không chắc” nếu chưa nhận ra.</p>
      ${catalog.placement.map((row,i)=>`<fieldset class="roadmap-question"><legend>${i+1}. <span lang="en">${esc(row.word)}</span></legend>
        ${['Từ tiếng Anh','Chữ giả','Không chắc'].map((text,j)=>`<label><input required type="radio" name="q${i}" value="${j}">${text}</label>`).join('')}</fieldset>`).join('')}
      <button class="primary">Xem cấp độ gợi ý</button></form>`;
  }
  function vocabulary(mode,key){
    const catalog=data();
    const header=top('Kho từ vựng CEFR','Học cùng một bộ thẻ theo cấp độ hoặc theo chủ đề.',mode?`<a href="${root}">← Kho từ vựng</a>`:back);
    if(!catalog)return header+missing('curriculum.json');
    if(mode==='placement')return header+quiz(catalog);
    if(mode)return header+packet(catalog,mode,key);
    return header+`<div class="roadmap-shortcuts"><a class="english-start" href="${root}/priority">Học theo ưu tiên</a>
      <a href="${root}/placement">Thử xếp trình độ · 40 mục</a><a href="${grammarRoot}">Lộ trình ngữ pháp</a></div>
      <section class="panel"><h2>Từ vựng theo CEFR</h2><div class="roadmap-grid">${CEFR.map(level=>`<div class="deck"><h3>${level}</h3>
        ${catalog.packs.filter(pack=>pack.level===level).map(pack=>`<p><a href="${root}/pack/${pack.id}">${esc(pack.title)} · ${pack.words.length} từ</a></p>`).join('')||'<p>Đang soạn</p>'}</div>`).join('')}</div></section>
      ${matrix(catalog,curriculumCards(state()))}${settings(catalog)}`;
  }
  function grammar(id){
    const catalog=data();
    const heading=(name,description='')=>top(name,description,id?`<a href="${grammarRoot}">← Lộ trình ngữ pháp</a>`:back);
    if(!catalog)return heading('Lộ trình ngữ pháp')+missing('curriculum.json');
    const lesson=catalog.grammar.find(item=>item.id===id&&item.questions);
    const schedule=row=>grammarSchedule(rows(),row.id);
    if(lesson){
      const status=schedule(lesson);
      return heading(esc(lesson.title),lesson.level)+`<section class="panel">
        <p>${status.attempts?'Ôn tiếp · '+date.format(status.due)+' · Tốt nhất '+Math.round(status.best*100)+'%':'Quan sát ví dụ, rồi làm bài để mở lịch ôn.'}</p>
        <p>Ứng dụng trong ${lesson.unitIds.map((unit,i)=>`<a href="#roadmap/${unit}">Unit ${Number(unit.slice(-2))}</a>`).join(' · ')}</p>
        <button type="button" data-cefr="cloze" data-key="${lesson.id}">Tạo ${lesson.cloze.length} thẻ điền chỗ trống</button>
        ${lesson.reviewed?'':'<p class="sub">Chưa duyệt nội dung</p>'}${sourceReport(lesson.id)}</section>`+
        work.view({id:lesson.id,grammar:lesson},'grammar','',location.hash);
    }
    const due=catalog.grammar.filter(item=>item.questions).map(item=>({item,...schedule(item)}))
      .filter(item=>item.attempts&&item.due<=Date.now()).sort((a,b)=>b.wrong-a.wrong||a.due-b.due);
    return heading('Lộ trình ngữ pháp','Làm bài theo thứ tự gợi ý hoặc chọn bài mình cần.')+
      `<section class="panel"><h2>Đến hạn ôn</h2>${due.length?due.map(({item})=>`<p><a href="${grammarRoot}/${item.id}">${esc(item.title)}</a></p>`).join(''):'<p>Chưa có bài đến hạn.</p>'}
      <p><a href="#grammar">Mở các bài luyện ngữ pháp đã có</a></p></section>`+
      CEFR.filter(level=>level!=='C2').map(level=>`<section class="panel"><h2>${level}</h2><ol>${catalog.grammar.filter(item=>item.level===level).map((item,i,list)=>{
        const current=schedule(item),recommended=item.questions&&!current.attempts&&(!i||schedule(list[i-1]).best>=.7);
        return `<li>${item.questions?`<a href="${grammarRoot}/${item.id}">${esc(item.title)}</a>`:`${esc(item.title)} <small>· Đang soạn</small>`}
          ${recommended?' <strong>· Nên học</strong>':''}${current.attempts?` · ${Math.round(current.best*100)}%`:''}</li>`;
      }).join('')}</ol></section>`).join('');
  }
  function stats(){
    const catalog=data();
    if(!catalog)return '';
    const index=curriculumCards(state());
    const words=publishedWords(catalog);
    const progress=(label,items)=>{
      const {percent,total,known}=wordProgress(items,index);
      return `<li>${esc(label)} · ${total?`${percent}% (${known}/${total} từ)`:'chưa có gói'}</li>`;
    };
    const goals=state().settings.curriculumTargets||catalog.targets;
    return `<section class="panel"><h2>Tiến độ kho từ vựng</h2><ul>${CEFR.map(level=>progress(level,words.filter(word=>word.cefr===level))).join('')}</ul>
      <h3>Mục tiêu cốt lõi tích lũy</h3><ul>${Object.entries(catalog.targets).map(([level,target])=>{
        const inclusive=words.filter(word=>word.tier==='core'&&CEFR.indexOf(word.cefr)<=CEFR.indexOf(level));
        return `<li>${level} · ${wordProgress(inclusive,index).known}/${goals[level]??target} từ</li>`;
      }).join('')}</ul>
      <h3>Theo chủ đề có gói</h3><ul>${catalog.topics.filter(topic=>words.some(w=>w.topics.includes(topic.id))).map(topic=>progress(topic.name,words.filter(word=>word.topics.includes(topic.id)))).join('')}</ul>
      <a href="${root}">Mở bản đồ từ vựng →</a></section>`;
  }
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-cefr]');
    if(!button)return;
    const {cefr:action,key,mode}=button.dataset;
    if(action==='export'){
      const url=URL.createObjectURL(new Blob([JSON.stringify(getReports(),null,2)],{type:'application/json'}));
      const link=document.createElement('a');link.href=url;link.download='nho-bao-loi-noi-dung.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);return;
    }
    const catalog=data();
    if(!catalog||isBusy())return;
    if(action==='reset'){placement=null;render();return;}
    if(action==='speak'){void audio.play({word:catalog.words[key].headword});return;}
    const entries=action==='add'?[catalog.words[key]]:slice(catalog,mode,key);
    let ids=[],ok=false,n=0;
    if(action==='review'){
      const index=curriculumCards(state());
      review(entries.map(word=>findCurriculumCard(index,word)?.id).filter(Boolean));return;
    }
    setBusy(true);
    try{
      if(action==='cloze')ok=await change(()=>{n=clozeCards(state(),catalog.grammar.find(item=>item.id===key),freshCard);});
      else ok=await change(()=>{ids=importCurriculumWords(state(),entries,freshCard);});
    }finally{setBusy(false);}
    if(!ok)return;
    if(action==='learn')await learn('cefr-'+mode+'-'+(key||'current'),ids);
    else {toast(action==='cloze'?`Đã thêm ${n} thẻ điền chỗ trống.`:'Đã lưu từ vào Bộ thẻ.');render();}
  });
  document.addEventListener('submit',async event=>{
    const form=event.target;
    if(form.classList.contains('cefr-report-form')){
      event.preventDefault();
      const note=String(new FormData(form).get('note')||'').trim();
      if(!note)return;
      try{
        const reports=getReports();
        reports.push({id:form.dataset.context,note,time:new Date().toISOString()});
        localStorage.setItem(reportKey,JSON.stringify(reports));form.reset();toast('Đã lưu báo lỗi trên thiết bị.');
      }catch{toast('Thiết bị chưa lưu được báo lỗi.');}
      return;
    }
    if(!['roadmap-cefr-settings','roadmap-cefr-placement'].includes(form.id))return;
    event.preventDefault();
    const catalog=data(),values=new FormData(form);
    if(form.id==='roadmap-cefr-placement'){
      const answers=catalog.placement.map((_,i)=>{const answer=values.get('q'+i);return answer==='0'?true:answer==='1'?false:null;});
      placement=placementResult(catalog.placement,answers);render();window.scrollTo(0,0);return;
    }
    if(isBusy())return;
    setBusy(true);
    try{
      if(await change(()=>Object.assign(state().settings,{englishNewLimit:Number(values.get('quota')),
        curriculumPriority:values.get('priority'),curriculumLevel:values.get('level'),curriculumTopic:values.get('topic'),
        curriculumTargets:Object.fromEntries(Object.keys(catalog.targets).map(level=>[level,Number(values.get('goal-'+level))]))}))){
        toast('Đã lưu cài đặt học từ.');render();
      }
    }finally{setBusy(false);}
  });
  return {vocabulary,grammar,stats};
}
