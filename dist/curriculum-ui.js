import {CEFR,priorities,curriculumCards,findCurriculumCard,wordSelection,wordProgress,importCurriculumWords,grammarSchedule,clozeCards,publishedWords} from './curriculum-model.js';
import {createEnglishTopics} from './english-topic-ui.js';
import {createLearningAudio} from './learning-audio.js';
const root='#roadmap/lexicon';
const grammarRoot='#roadmap/grammar-path';
const date=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
export const curriculumCredits=`<section class="panel"><h2>Nguồn dữ liệu &amp; ghi công</h2>
  <p>CEFR-J Wordlist Version 1.5 &amp; Grammar Profile — Tono Laboratory, Tokyo University of Foreign Studies (cefr-j.org).</p>
  <p><a href="https://github.com/openlanguageprofiles/olp-en-cefrj">Nguồn CSV CEFR-J và Octanove</a> · Dữ liệu C1/C2 dùng để đối chiếu: Octanove Vocabulary Profile v1.0, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
  </section>`;

export function createCurriculum({state,read,missing,change,render,top,esc,toast,freshCard,isBusy,setBusy,learn,review,work,rows}){
  const topics=createEnglishTopics({state,esc});
  const data=()=>read('curriculum.json').data;
  const audio=createLearningAudio({notify:toast});
  const back='<a href="#roadmap">← Lộ trình tiếng Anh</a>';
  window.addEventListener('hashchange',()=>{if(!location.hash.startsWith(root))audio.stop();});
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
    const {curriculumPriority='mixed',curriculumLevel='A1',curriculumTopic='identity'}=state().settings;
    return wordSelection(catalog,{priority:curriculumPriority,level:curriculumLevel,topic:curriculumTopic}).slice(0,20);
  }
  function packet(catalog,mode,key){
    const words=slice(catalog,mode,key);
    const index=curriculumCards(state());
    return `<section class="panel"><h2>${mode==='priority'?'Từ theo ưu tiên':esc(catalog.packs.find(pack=>pack.id===key)?.title||'Từ theo chủ đề')}</h2>
      ${words.length?`<div class="actions"><button type="button" class="primary" data-cefr="learn" data-mode="${mode}" data-key="${esc(key||'')}">Học từ mới</button>
      <button type="button" data-cefr="review" data-mode="${mode}" data-key="${esc(key||'')}">Ôn những từ đã học</button></div>
      <ul class="roadmap-words cefr-words">${words.map(word=>wordCard(word,index)).join('')}</ul>`:'<p>Gói này chưa có từ đã soạn.</p>'}</section>`;
  }
  function wordCard(word,index){
    const card=findCurriculumCard(index,word);
    const pos={noun:'danh từ',verb:'động từ',adjective:'tính từ',adverb:'trạng từ',phrase:'cụm từ'};
    return `<li><h3 lang="en">${esc(word.headword)}</h3><p>${esc(word.ipa)} · ${esc(pos[word.pos]||word.pos)} · ${word.cefr}</p><p>${esc(word.viMeaning)}</p>
      ${word.examples.map(example=>`<p><span lang="en">${esc(example.en)}</span><br>${esc(example.vi)}</p>`).join('')}
      ${[word.collocations,word.wordFamily].filter(list=>list.length).map(list=>`<p lang="en">${esc(list.join(' · '))}</p>`).join('')}
      ${word.note?`<p>${esc(word.note)}</p>`:''}
      <p><button type="button" data-cefr="speak" data-key="${word.id}">Phát âm</button>
      ${card?`<a href="#deck/${card.deckId}">Mở Bộ thẻ · ${wordProgress([word],index).known?'Đã thuộc':card.seen||card.learning?.state!=='new'?'Đang học':'Đã thêm'}</a>`:`<button type="button" data-cefr="add" data-key="${word.id}">Thêm vào Bộ thẻ</button>`}</p>
      ${word.reviewed?'':'<small>Chưa duyệt nội dung</small>'}</li>`;
  }
  function vocabulary(mode,key){
    const catalog=data();
    const header=top('Kho từ vựng CEFR','Học cùng một bộ thẻ theo cấp độ hoặc theo chủ đề.',mode?`<a href="${root}">← Kho từ vựng</a>`:back);
    if(!catalog)return header+missing('curriculum.json');
    if(mode==='placement')mode='';
    if(mode==='topic'){
      const index=curriculumCards(state());
      return header+topics.view(catalog,key,word=>wordCard(word,index));
    }
    if(mode)return header+packet(catalog,mode,key);
    return header+`<div class="roadmap-shortcuts"><a class="english-start" href="${root}/priority">Học theo ưu tiên</a>
      <a href="${grammarRoot}">Lộ trình ngữ pháp</a></div>
      ${topics.grid(catalog)}<details class="panel"><summary>Từ vựng theo CEFR</summary><div class="roadmap-grid">${CEFR.map(level=>`<div class="deck"><h3>${level}</h3>
        ${catalog.packs.filter(pack=>pack.level===level).map(pack=>`<p><a href="${root}/pack/${pack.id}">${esc(pack.title)} · ${pack.words.length} từ</a></p>`).join('')||'<p>Đang soạn</p>'}</div>`).join('')}</div></details>
      ${topics.matrix(catalog)}${settings(catalog)}`;
  }
  function grammar(id,selectedPart){
    const catalog=data();
    const heading=(name,description='')=>top(name,description,id?`<a href="${grammarRoot}">← Lộ trình ngữ pháp</a>`:back);
    if(!catalog)return heading('Lộ trình ngữ pháp')+missing('curriculum.json');
    const course=read('grammar-course.json').data;
    if(!course)return heading('Lộ trình ngữ pháp')+missing('grammar-course.json');
    const lessons=catalog.grammar.map(({id,level,unitIds})=>({...course.lessons[id],id,level,unitIds}));
    const lesson=lessons.find(item=>item.id===id);
    const schedule=row=>grammarSchedule(rows(),row.id);
    if(lesson){
      const reference=/^theory-(\d+)$/.exec(selectedPart||'');
      if(reference){
        const route=location.hash;
        requestAnimationFrame(()=>{
          if(location.hash!==route)return;
          const target=document.getElementById('grammar-theory-'+reference[1]);
          target?.focus({preventScroll:true});
          target?.scrollIntoView({block:'start'});
        });
      }
      const status=schedule(lesson);
      const part=lesson.parts.find(item=>item.id===selectedPart);
      const unitLinks=(lesson.unitIds||[]).map(unit=>`<a href="#roadmap/${unit}">Unit ${Number(unit.slice(-2))}</a>`).join(' · ');
      return heading(esc(lesson.title),lesson.level)+`<section class="panel">
        <p>${status.due?'Ôn tiếp · '+date.format(status.due)+' · Tốt nhất '+Math.round(status.best*100)+'%':'Quan sát ví dụ, rồi làm bài để mở lịch ôn.'}</p>
        ${unitLinks?`<p>Ứng dụng trong ${unitLinks}</p>`:''}
        <h2>50 câu luyện tập</h2>
        ${lesson.exerciseSource?`<p class="sub">Đề và đáp án theo ${esc(lesson.exerciseSource)}.</p>`:''}
        <div class="roadmap-grid">${lesson.parts.map((item,i)=>`<a class="deck" href="${grammarRoot}/${lesson.id}/${item.id}" ${item.id===part?.id?'aria-current="page"':''}>
          <strong>${i+1}. ${item.title}</strong><small>${status.practice.has(item.id)?'Đã luyện tự đối chiếu':status.parts.has(item.id)?Math.round(status.parts.get(item.id)*100)+'% điểm cao nhất':item.questions[0].kind==='model'?'10 câu tự đối chiếu':'10 câu'}</small></a>`).join('')}</div>
        ${lesson.cloze.length?`<button type="button" data-cefr="cloze" data-key="${lesson.id}">Tạo ${lesson.cloze.length} thẻ điền chỗ trống</button>`:''}
      </section>`+
        (part?work.view({id:lesson.id,grammar:{...lesson,questions:part.questions},grammarPart:part.id,grammarParts:lesson.parts},'grammar','',location.hash):
          `<section class="panel">${work.grammar({grammar:lesson})}<a class="english-start" href="${grammarRoot}/${lesson.id}/p1">Bắt đầu bài 1 →</a></section>`);
    }
    const due=lessons.map(item=>({item,...schedule(item)}))
      .filter(item=>item.due>0&&item.due<=Date.now()).sort((a,b)=>b.wrong-a.wrong||a.due-b.due);
    return heading('Lộ trình ngữ pháp','Làm bài theo thứ tự gợi ý hoặc chọn bài mình cần.')+
      `<section class="panel"><h2>Đến hạn ôn</h2>${due.length?due.map(({item})=>`<p><a href="${grammarRoot}/${item.id}">${esc(item.title)}</a></p>`).join(''):'<p>Chưa có bài đến hạn.</p>'}
      <p>Các bài được xếp theo chương trình A1–B2 và phần C1 mở rộng.</p></section>`+
      CEFR.filter(level=>level!=='C2').map(level=>`<section class="panel"><h2>${level}</h2><ol>${lessons.filter(item=>item.level===level).map((item,i,list)=>{
        const current=schedule(item),recommended=!current.attempts&&(!i||schedule(list[i-1]).best>=.7);
        return `<li><a href="${grammarRoot}/${item.id}">${esc(item.title)}</a>
          ${recommended?' <strong>· Nên học</strong>':''}${current.attempts?` · ${Math.round(current.best*100)}%`:''}</li>`;
      }).join('')}</ol></section>`).join('');
  }
  function stats(){
    const catalog=data();
    if(!catalog)return '';
    const index=curriculumCards(state());
    const words=publishedWords(catalog);
    const goals=state().settings.curriculumTargets||catalog.targets;
    const grouped=[...topics.library(catalog).values()].filter(group=>group.rows.length);
    const all=grouped.flatMap(group=>group.rows);
    const current=(label,items)=>{
      const count=items.filter(row=>row.mastery>=85).length;
      return `<li>${esc(label)} · ${items.length?Math.round(count/items.length*100)+'% ('+count+'/'+items.length+' thẻ)':'chưa có thẻ'}</li>`;
    };
    return `<section class="panel"><h2>Tiến độ kho từ vựng</h2><ul>${[...CEFR,''].map(level=>current(level||'Chưa xếp cấp',all.filter(row=>row.level===level))).join('')}</ul>
      <h3>Mục tiêu cốt lõi tích lũy</h3><ul>${Object.entries(catalog.targets).map(([level,target])=>{
        const inclusive=words.filter(word=>word.tier==='core'&&CEFR.indexOf(word.cefr)<=CEFR.indexOf(level));
        return `<li>${level} · ${wordProgress(inclusive,index).known}/${goals[level]??target} từ</li>`;
      }).join('')}</ul>
      <h3>Theo chủ đề có gói</h3><ul>${grouped.map(group=>current(group.name,group.rows)).join('')}</ul>
      <a href="${root}">Mở bản đồ từ vựng →</a></section>`;
  }
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-cefr]');
    if(!button)return;
    const {cefr:action,key,mode}=button.dataset;
    const catalog=data();
    if(!catalog||isBusy())return;
    if(action==='speak'){void audio.play({word:catalog.words[key].headword});return;}
    const collection=mode==='topic'?topics.get(catalog,key).rows:[];
    const directIds=collection.filter(row=>row.word||row.entry&&row.card).map(row=>row.card.id);
    const entries=action==='add'?[catalog.words[key]]:mode==='topic'?collection.filter(row=>row.entry&&!row.card).map(row=>row.entry):slice(catalog,mode,key);
    let ids=[],ok=false,n=0;
    if(action==='review'){
      const index=curriculumCards(state());
      review([...new Set([...directIds,...entries.map(word=>findCurriculumCard(index,word)?.id).filter(Boolean)])]);return;
    }
    setBusy(true);
    try{
      if(action==='cloze'){
        const topic=catalog.grammar.find(item=>item.id===key),lesson=read('grammar-course.json').data?.lessons[key];
        if(topic&&lesson)ok=await change(()=>{n=clozeCards(state(),{...topic,...lesson},freshCard);});
      }
      else if(!entries.length)ok=true;
      else ok=await change(()=>{ids=importCurriculumWords(state(),entries,freshCard);});
    }finally{setBusy(false);}
    if(!ok)return;
    if(action==='learn')await learn('cefr-'+mode+'-'+(key||'current'),[...new Set([...ids,...directIds])]);
    else {toast(action==='cloze'?`Đã thêm ${n} thẻ điền chỗ trống.`:'Đã lưu từ vào Bộ thẻ.');render();}
  });
  document.addEventListener('submit',async event=>{
    const form=event.target;
    if(form.id!=='roadmap-cefr-settings')return;
    event.preventDefault();
    const catalog=data(),values=new FormData(form);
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
