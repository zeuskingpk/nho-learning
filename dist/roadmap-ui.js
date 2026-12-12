import {companionPath} from './companion.js';
import {compactLink,englishTabs,icon,learningPath,levelView,meter,readLayoutChoice,saveLayoutChoice,segments} from './learning-layout.js';
import {createToeicPractice} from './toeic-practice.js';
import {grammarBanks} from './grammar-turns.js';
import {createCurriculum} from './curriculum-ui.js';
import {migrateCurriculumUnit,importCurriculumWords,unitLexicalEntries} from './curriculum-model.js';
import {createReadingPractice} from './reading-practice-ui.js';
import {readingSource} from './reading-practice-model.js';
import {comprehensionById} from './comprehension-model.js';
import {createUnitWork} from './unit-work-ui.js';
import {createSpeechPractice} from './speech-practice-ui.js';
import {sections,skills,questionsFor,roadmapProgress,suggestWords,importRoadmapWords,unitRoute} from './roadmap-model.js';

const source=new URL('./data/english/',import.meta.url);
const readingRoute='#roadmap/reading-a1';
const DATE=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});

export function createRoadmap({state,change,render,top,esc,toast,freshCard,isBusy,setBusy,learn,review}){
  const catalog=new Map();
  const results=new Map();
  let liveSection;
  function read(file){
    if(!catalog.has(file)){
      const entry={};
      catalog.set(file,entry);
      fetch(new URL(file,source)).then(response=>{
        if(!response.ok)throw Error('HTTP '+response.status);
        return response.json();
      }).then(data=>{
        if(data.version!==1&&data.version!==2)throw Error('Unsupported lesson version');
        entry.data=data;
      }).catch(()=>{entry.error=true;}).finally(()=>{
        const hash=location.hash;
        if((grammarBanks.includes(file)&&(hash.startsWith('#stats')||/^#english\/(?:review\/mistakes|mistakes|retry-grammar)$/.test(hash)))||(file==='toeic-practice.json'&&(/^#exercises(?:\/|$)|^#exercise\/test-|^#comprehension\/(?:listen$|toeic\/)|^#english\/(?:review\/mistakes|mistakes|retry-exercises)$/.test(hash)))||(file==='reading-a1.json'&&hash==='#comprehension/read')||(file==='curriculum.json'&&(hash.startsWith('#stats')||hash==='#folder/'+encodeURIComponent('Tiếng Anh')))||(/^#english\/(?:review\/mistakes|mistakes|retry-reading)$/.test(hash)&&/^(?:reading-a1|index|curriculum)\.json$|\/unit-/.test(file))||hash.startsWith('#roadmap')||hash.startsWith('#grammar')||(file==='index.json'&&['','#home','#stats','#stats/7','#stats/90'].includes(hash)))render();
      });
    }
    return catalog.get(file);
  }
  const rows=()=>state().roadmapAttempts||[];
  async function saveAttempt(data){
    if(isBusy())return false;
    setBusy(true);
    try{
      const row={version:1,id:crypto.randomUUID(),time:Date.now(),...data};
      return await change(()=>{(state().roadmapAttempts??=[]).push(row);});
    }finally{setBusy(false);}
  }
  const speech=createSpeechPractice({esc,toast,rows,wordActions,save:saveAttempt});
  const readingPractice=createReadingPractice({state,top,esc,change,render,toast,isBusy,setBusy,
    addWord:(source,word)=>addWords(source.unit,[word],false),unitWords:wordActions});
  const work=createUnitWork({esc,toast,rows,wordActions,save:saveAttempt,addWords});
  const curriculum=createCurriculum({state,read,missing,change,render,top,esc,toast,freshCard,isBusy,setBusy,learn,review,work,rows});
  const index=()=>read('index.json').data;
  const units=()=>index()?.levels.flatMap(level=>level.units)||[];
  const available=()=>units().filter(unit=>unit.file);
  const activeUnit=id=>{
    const item=units().find(unit=>unit.id===id);
    const unit=item?.file&&read(item.file).data;
    if(!unit||unit.version===1)return unit;
    const pool=read('curriculum.json');
    return pool.data?migrateCurriculumUnit(unit,pool.data):undefined;
  };
  const back='<a class="folder-back" href="#roadmap">← Lộ trình tiếng Anh</a>';
  function missing(file){return`<section class="panel"><p>${read(file).error?'Chưa tải được nội dung bài học.':'Đang tải nội dung…'}</p>
    ${read(file).error?`<button type="button" data-roadmap-retry="${esc(file)}">Tải lại</button>`:''}</section>`;}
  const progress=(value,label)=>`<progress max="100" value="${value}" aria-label="${esc(label)}"></progress>`;
  const offeredSections=item=>item.sections||Object.keys(sections).filter(key=>key!=='listening');
  function roadmap(data,levelId,layout){
    const p=roadmapProgress(rows());
    const published=data.levels.filter(level=>level.units.some(unit=>unit.file));
    const level=published.find(level=>level.id===(levelId||readLayoutChoice('unit-level')))||published[0];
    saveLayoutChoice('unit-level',level.id);
    const units=level.units.filter(unit=>unit.file);
    const score=unit=>p.unit(unit.id,offeredSections(unit));
    const complete=unit=>!p.next(unit.id,offeredSections(unit));
    const next=units.find(unit=>!complete(unit));
    const levelURL='#roadmap/level/'+level.id;
    const choices=published.map(level=>{
      const items=level.units.filter(unit=>unit.file),completed=items.filter(complete).length;
      return {id:level.id,title:level.label,href:'#roadmap/level/'+level.id+(layout==='list'?'/list':''),summary:completed+'/'+items.length+' unit đạt',percent:Math.round(completed*100/items.length)};
    });
    const path=learningPath(units.map(unit=>{
      const activities=offeredSections(unit),done=activities.filter(key=>!p.next(unit.id,[key])).length;
      return {focus:unit===next,body:`${unit===next?companionPath(state()):''}<span class="learn-symbol">${icon('roadmap')}</span>
        <small>Unit ${Number(unit.id.split('-').at(-1))}${unit===next?' · Nên học tiếp':''}</small>
        <h3>${esc(unit.title.vi)}</h3><p lang="en">${esc(unit.title.en)}</p>
        ${meter(score(unit),'Tiến độ unit')}<p class="sub">${done}/${activities.length} hoạt động đạt · ${score(unit)}%</p>
        <a class="english-start" href="${unitRoute(unit.id)}">${complete(unit)?'Ôn lại':score(unit)?'Học tiếp':'Bắt đầu'} →</a>`};
    }),{label:'Hành trình học theo unit',list:layout==='list'});
    return top('Lộ trình tiếng Anh')+englishTabs('route')+levelView({choices,active:level.id,esc,
      content:`<section class="panel learn-banner"><div><h2>${esc(level.label)}</h2>
      ${meter(choices.find(row=>row.id===level.id).percent,'Tiến độ trình độ')}
      <p class="sub">${units.filter(complete).length}/${units.length} unit đạt</p>
      ${next?`<a class="english-start" href="${unitRoute(next.id)}">Học tiếp · ${esc(next.title.vi)} →</a>`:''}</div></section>
      ${segments([['map',levelURL,'Bản đồ'],['list',levelURL+'/list','Danh sách']],layout==='list'?'list':'map','Cách xem lộ trình')}
      ${path}${data.levels.some(level=>level.units.some(unit=>!unit.file))?`<details class="panel"><summary>Unit sắp ra mắt</summary>
      ${data.levels.filter(level=>level.units.some(unit=>!unit.file)).map(level=>`<h3>${esc(level.label)}</h3><ul>${level.units.filter(unit=>!unit.file).map(unit=>`<li>${esc(unit.title.vi)}</li>`).join('')}</ul>`).join('')}</details>`:''}`});
  }
  function skillsLibrary(){
    const activities=[
      ['speaking','#production/speak','Luyện nói','Nghe mẫu, ghi âm và nghe lại'],
      ['writing','#production/write','Luyện viết','Viết theo đề và tự đối chiếu'],
      ['listening','#comprehension/listen','Luyện nghe'],
      ['reading','#comprehension/library','Đọc hiểu A1–C2','Đọc văn bản, tìm bằng chứng và viết tóm tắt']
    ];
    return top('Luyện kỹ năng')+englishTabs('skills')+
      `<section class="panel"><div class="compact-grid">${activities.map(([symbol,route,title])=>compactLink(route,symbol,title)).join('')}</div></section>`;
  }
  function recent(){
    const valid=new Set(available().map(unit=>unit.id));
    const latest=rows().reduce((last,row)=>valid.has(row.unitId)&&(!last||row.time>last.time)?row:last,null);
    if(!latest)return '';
    const unit=available().find(unit=>unit.id===latest.unitId);
    const next=roadmapProgress(rows()).next(unit.id,offeredSections(unit));
    return `<section class="panel learn-recent"><div><h2>Tiếp tục bài học</h2><p>${esc(unit.title.vi)}${next?' · '+sections[next]:''}</p></div>
      <a class="english-start" href="${unitRoute(unit.id,next||'')}">${next?'Học tiếp':'Xem unit'} →</a></section>`;
  }
  function question(question){
    return `<fieldset class="roadmap-question"><legend>${esc(question.prompt)}</legend>
      ${question.options.map((option,i)=>`<label><input required type="radio" name="${esc(question.id)}" value="${i}"><span>${esc(option)}</span></label>`).join('')}</fieldset>`;
  }
  function questionsForm(questions,caption='Chấm bài'){
    return `<form class="panel roadmap-panel" id="roadmap-answer">${questions.map(question).join('')}
      <button class="primary">${caption}</button></form>`;
  }
  function examples(list){
    return `<dl class="roadmap-examples">${list.map(item=>`<div><dt lang="en">${esc(item.en)}</dt><dd>${esc(item.vi)}</dd></div>`).join('')}</dl>`;
  }
  function sectionContent(unit,key){
    if(key==='vocabulary')return `<section class="panel roadmap-panel"><h2>${unit.vocabulary.length} từ và cụm từ</h2><ul class="roadmap-words">${unit.vocabulary.map(item=>
      `<li><strong lang="en">${esc(item.word)}</strong> <small>${esc(item.ipa)} · ${esc(item.pos)}</small><p>${esc(item.meaningVi)}</p>${examples([item.example])}</li>`).join('')}</ul></section>`;
    return '';
  }
  function feedback(key){
    const result=results.get(key);
    if(!result)return '';
    return `<section class="panel roadmap-panel" role="status"><h2>${result.correct}/${result.total} câu đúng</h2>
      ${result.recommend?`<p>Điểm bắt đầu gợi ý <strong>${result.recommend}</strong>. Bài ngắn đo từ vựng, ngữ pháp và đọc câu. Bạn có thể tự chọn cấp độ.</p>`:''}
      ${result.items.map(({question,correct})=>`<div class="roadmap-feedback ${correct?'correct':'incorrect'}"><strong>${correct?'✓ Đúng':'✕ Chưa đúng'} · ${esc(question.prompt)}</strong>
        <p>Đáp án <b>${esc(question.options[question.answer])}</b>. ${esc(question.explanationVi)}</p></div>`).join('')}
      <button type="button" data-roadmap-again="${esc(key)}">Làm lại</button></section>`;
  }
  function wordActions(unit){
    if(unit.sourceUnitId)unit=activeUnit(unit.sourceUnitId)||unit;
    const suggestions=suggestWords(unit,rows());
    const deck=state().decks.find(deck=>deck.id==='cefr-vocabulary')||state().decks.find(deck=>deck.id==='roadmap-'+unit.id);
    return `<section class="panel roadmap-panel"><button class="primary" type="button" data-roadmap-words="all" data-unit="${unit.id}">Thêm từ của unit vào Bộ thẻ</button>
      ${deck?`<p><a href="#deck/${deck.id}">Mở bộ thẻ ôn tập →</a></p>`:''}
      ${suggestions.length?`<h3>Từ cần ôn thêm</h3><p>Từ đã trả lời sai · ${suggestions.map(word=>esc(word.word)).join(', ')}</p>
        <button type="button" data-roadmap-words="suggested" data-unit="${unit.id}">Thêm các từ được gợi ý</button>`:''}</section>`;
  }
  const classicReading=lesson=>readingSource({id:lesson.id,task:lesson,classic:lesson,
    back:'#comprehension/library',level:lesson.level});
  const documentReading=task=>readingSource({id:task.id,task,back:readingRoute,level:'A1'});
  function unitReading(unit,originalA1=false){
    const id=unit.id+(originalA1?'-reading-text':''),back=unitRoute(unit.id);
    return readingSource({id,task:unit.reading[0],back,level:unit.level,vocabulary:unit.vocabulary,unit});
  }
  function readingById(id){
    const classic=comprehensionById.get(id);
    if(classic?.kind==='read')return {source:classicReading(classic)};
    if(/^a1-doc-/.test(id)){
      const file='reading-a1.json',data=read(file).data;
      if(!data)return {file};
      const task=data.tasks.find(task=>task.id===id);
      return task?{source:documentReading(task)}:{};
    }
    const unitId=id.replace(/-reading-text$/,'');
    if(!read('index.json').data)return {file:'index.json'};
    const descriptor=units().find(row=>row.id===unitId&&row.file);
    if(!descriptor)return {};
    if(!read(descriptor.file).data)return {file:descriptor.file};
    const unit=activeUnit(unitId);
    return unit?{source:unitReading(unit,id!==unitId)}:{file:'curriculum.json'};
  }
  function readingMistakes(review=false){
    const entries=readingPractice.pending(),sources=new Map();
    for(const id of new Set(entries.map(row=>row.sourceId))){
      const {source,file}=readingById(id);
      if(file)return missing(file);
      if(source)sources.set(id,source);
    }
    const visible=entries.filter(row=>sources.get(row.sourceId)?.items.some(q=>q.item.id===row.itemId));
    return review?readingPractice.review(visible,sources):readingPractice.mistakePanel(visible,sources);
  }
  function readingLibrary(id){
    const data=read('reading-a1.json').data;
    if(!data)return top('Đọc hiểu A1','',back)+missing('reading-a1.json');
    const task=data.tasks.find(item=>item.id===id);
    if(task)return readingPractice.view(documentReading(task));
    const attempts=rows();
    return top('Đọc hiểu','Bài đọc và câu hỏi theo chủ đề.')+englishTabs('reading')+
      `<section class="panel learn-library" data-learn-library><div class="learn-library-head"><div><span class="tag">A1</span>
      <h2>${esc(data.source)}</h2><p>${data.tasks.length} bài đọc · <a href="#comprehension/library">Bài đọc theo cấp A1–C2</a></p></div>
      <label>Chủ đề<select data-learn-filter><option value="">Tất cả chủ đề</option>
      ${[...new Set(data.tasks.map(task=>task.topic))].map(topic=>`<option>${esc(topic)}</option>`).join('')}</select></label></div>
      <div class="roadmap-grid">${data.tasks.map((item,i)=>{
        const attemptsForTask=attempts.filter(row=>row.unitId===item.id&&row.section==='reading');
        const best=attemptsForTask.reduce((max,row)=>Math.max(max,row.correct/row.total),0);
        const percent=Math.round(best*100);
        return `<a class="deck learn-tile" data-learn-match="${esc(item.topic)}" href="${readingRoute}/${item.id}">
          ${icon('reading')}<small>Bài ${i+1} · ${esc(item.topic)}</small><h3>${esc(item.title)}</h3>
          <small>${item.questions.length} câu · ${attemptsForTask.length?'Tốt nhất '+percent+'%':'Chưa làm'}</small>
          ${meter(percent,'Kết quả tốt nhất')}<span>${attemptsForTask.length?'Làm lại':'Bắt đầu'} →</span></a>`;
      }).join('')}</div><p data-learn-empty hidden>Chưa có bài đọc phù hợp.</p></section>`;
  }
  function view(id,key,taskId){
    const page=activityView(id,key,taskId);
    if(!Object.hasOwn(sections,key))return page;
    const extension=activeUnit(id)?.extensions?.[key];
    if(!extension)return page;
    const [prompt,answer]=extension;
    return page+`<section class="panel"><details><summary>Vận dụng · ${sections[key]}</summary><p>${esc(prompt)}</p><details><summary>Gợi ý tự đối chiếu</summary><p>${esc(answer)}</p></details></details></section>`;
  }
  const toeic=createToeicPractice({read,missing,top,esc,render,state,change,toast,isBusy,setBusy});
  function activityView(id,key,taskId){
    liveSection=null;
    if(id==='toeic-practice')return key?toeic.view(key,taskId):toeic.cards('listen')+toeic.cards('exercise');
    if(id==='library')return top('Bài tập tiếng Anh')+`<div class="compact-grid">${compactLink('#exercises','quiz','Mini test TOEIC')}${compactLink('#comprehension/listen','listening','Luyện nghe')}</div>`;
    if(id==='skills')return skillsLibrary();
    if(id==='reading-a1')return readingLibrary(key);
    if(id==='lexicon')return curriculum.vocabulary(key,taskId);
    if(id==='grammar-path')return curriculum.grammar(key,taskId);
    const data=index();
    if(!data)return top('Lộ trình tiếng Anh','')+missing('index.json');
    if(!id||id==='level')return roadmap(data,key,taskId);
    if(id==='placement'){
      liveSection={id,key:'quiz',questions:data.placement};
      return top('Kiểm tra đầu vào','6 câu từ vựng, ngữ pháp và đọc câu. Kết quả chỉ gợi ý điểm bắt đầu; bạn vẫn có thể chọn mọi unit.',back)+
        (results.has(id)?feedback(id):questionsForm(data.placement,'Đối chiếu và xem gợi ý'));
    }
    const item=units().find(unit=>unit.id===id);
    if(!item)return roadmap(data);
    if(!item.file)return top(esc(item.title.vi),'Chủ đề dự kiến',back);
    const unit=activeUnit(id);
    if(!unit)return top(esc(item.title.vi),'',back)+missing(read(item.file).data?.version===2?'curriculum.json':item.file);
    const p=roadmapProgress(rows(),id),offered=offeredSections(item),next=p.next(id,offered);
    const extraListening=!offered.includes('listening')&&unit.listening?.length>0;
    if(!Object.hasOwn(sections,key))return top(esc(unit.title.vi),'Unit '+Number(id.split('-').at(-1))+' · '+esc(unit.level)+' · '+esc(unit.title.en),back)+
      `<section class="panel roadmap-panel"><div class="learn-unit-overview">${icon('roadmap')}<div><h2>Tiến độ unit</h2>
        ${meter(p.unit(id,offered),'Tiến độ unit')}<strong>${p.unit(id,offered)}%</strong><p class="sub">Hoàn thành mỗi phần khi đạt từ 70%.</p></div></div>
        <details><summary>Mục tiêu học tập</summary><ul>${unit.objectivesVi.map(line=>`<li>${esc(line)}</li>`).join('')}</ul></details>${extraListening?`<p><a href="${unitRoute(id,'listening')}">Nghe bổ sung bằng giọng đọc của thiết bị →</a></p>`:''}</section>
        <section class="learn-activity-grid" aria-label="Hoạt động của unit">${Object.entries(sections).filter(([section])=>section!=='listening'||offered.includes(section)).map(([section,label])=>offered.includes(section)?`<a class="deck learn-tile ${next===section?'learn-recommended':''}" href="${unitRoute(id,section)}">
          ${icon(section)}<h3>${label}</h3>${meter(p.points(section),label)}
          <small>${next===section?'Nên học tiếp · ':''}${p.points(section)}%</small><span>${!p.next(id,[section])?'Ôn lại':p.points(section)?'Tiếp tục':'Bắt đầu'} →</span></a>`:
          `<div class="deck speech-practice-planned"><strong>${label}</strong><span>Chủ đề dự kiến</span></div>`).join('')}</section>${unit.curriculumGrammarRefs?.length?`<section class="panel"><h2>Ngữ pháp đi cùng unit</h2><ul>${unit.curriculumGrammarRefs.map(id=>
      `<li><a href="#roadmap/grammar-path/${id}">${esc(read('curriculum.json').data?.grammar.find(item=>item.id===id)?.title||id)}</a></li>`).join('')}</ul></section>`:''}`+wordActions(unit);
    if(!offered.includes(key)&&!(extraListening&&key==='listening'))return top(sections[key],key==='listening'?'Bài nghe đoạn dài sẽ mở khi có tệp âm thanh.':'Chủ đề dự kiến',`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`);
    if(key==='listening'||key==='speaking')return top(sections[key],esc(unit.title.vi),`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`)+speech.view(unit,key,taskId);
    if(key==='reading'){
      if(unit.level!=='A1'||taskId==='unit-text')return readingPractice.view(unitReading(unit,unit.level==='A1'));
      const reading=read('reading-a1.json').data;
      if(!reading)return top('Đọc hiểu A1','',back)+missing('reading-a1.json');
      const index={'a1-unit-01':0,'a1-unit-02':1,'a1-unit-03':3};
      const task=reading.tasks[index[id]];
      if(!task)return readingLibrary();
      return readingPractice.view(documentReading(task))+
        `<p><a href="${unitRoute(id,'reading')}/unit-text">Bài đọc cùng chủ đề · ${esc(unit.reading[0].title)}</a></p>`;
    }
    if(key==='grammar'&&unit.curriculumGrammarRefs?.length)return top('Ngữ pháp',esc(unit.title.vi),`<a href="${unitRoute(id)}">← Về unit</a>`)+
      '<section class="panel"><h2>Bài ngữ pháp của unit</h2>'+unit.curriculumGrammarRefs.map(lesson=>`<p><a href="#roadmap/grammar-path/${lesson}">${esc(read('curriculum.json').data?.grammar.find(item=>item.id===lesson)?.title||lesson)}</a></p>`).join('')+'</section>'+(unit.version===1&&unit.grammar.theory?work.view(unit,key,taskId):'');
    if(['writing','grammar','quiz'].includes(key))return top(sections[key],esc(unit.title.vi),`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`)+work.view(unit,key,taskId);
    const token=id+'/'+key;
    liveSection={id,key,unit,questions:questionsFor(unit,key)};
    const practice=()=>questionsForm(liveSection.questions);
    return top(sections[key],esc(unit.title.vi),`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`)+
      sectionContent(unit,key)+(results.has(token)?feedback(token):practice())+
      (key==='vocabulary'||results.has(token)?wordActions(unit):'');
  }
  function stats(){
    const entries=rows(),p=roadmapProgress(entries);
    const names=new Map(units().map(unit=>[unit.id,unit.title.vi]));
    for(const lesson of read('curriculum.json').data?.grammar||[])names.set(lesson.id,lesson.title);
    const metadataByLevel=[['grammar-a1-focus.json',/^a1-g(?:0[89]|[1-3]\d)$/],['grammar-a2-c1-focus.json',/^(?:a2-g(?:1[1-9]|[2-9]\d)|b1-g(?:1[1-9]|[2-9]\d)|b2-g[1-9]\d|c1-g(?:0[2-9]|[1-9]\d))$/],['grammar-c2-focus.json',/^c2-g\d+$/]];
    for(const [file,matcher] of metadataByLevel){
      if(!entries.some(row=>matcher.test(row.unitId)))continue;
      for(const lesson of Object.values(read(file).data?.lessons||{}))names.set(lesson.id,lesson.title);
    }
    return `<section class="panel roadmap-panel"><h2>Tiến độ lộ trình tiếng Anh</h2>
      <p><strong>${p.xp} XP lộ trình</strong> · 10 XP mỗi phần đạt lần đầu</p>
      <div class="roadmap-grid">${skills.map(skill=>{
          const skillUnits=available().filter(unit=>!unit.sections||unit.sections.includes(skill));
          const total=skillUnits.length;
          const average=total?Math.round(skillUnits.reduce((sum,unit)=>sum+roadmapProgress(entries,unit.id).points(skill),0)/total):0;
          return `<div class="deck"><strong>${sections[skill]}</strong>
        ${progress(average,sections[skill])}<span>${average}% · ${skillUnits.filter(unit=>!roadmapProgress(entries,unit.id).next(unit.id,[skill])).length}/${total} unit đạt</span></div>`;}).join('')}</div>
      <h3>Lịch sử gần đây</h3>${entries.length?`<ul>${[...entries].sort((a,b)=>b.time-a.time).slice(0,8).map(row=>`
        <li><a href="${row.unitId==='placement'?'#roadmap/placement':row.unitId.endsWith('-reading-text')?unitRoute(row.unitId.slice(0,-13),'reading')+'/unit-text':row.unitId.startsWith('a1-doc-')?readingRoute+'/'+row.unitId:/^[a-c][12]-g\d+$/.test(row.unitId)?'#roadmap/grammar-path/'+row.unitId+(row.grammarPart?'/'+esc(row.grammarPart):''):unitRoute(row.unitId,row.section)+(row.taskId?'/'+esc(row.taskId):'')}">${row.unitId==='placement'?'Kiểm tra đầu vào':row.unitId.startsWith('a1-doc-')?'Bài đọc A1 · '+row.unitId.slice(-2):esc(names.get(row.unitId)||row.unitId)+' · '+sections[row.section]}</a>
        · ${row.grammarPractice?'Đã tự đối chiếu':row.correct+'/'+row.total} · ${DATE.format(row.time)}</li>`).join('')}</ul>`:'<p>Chưa có lượt luyện trong lộ trình.</p>'}</section>`;
  }
  document.addEventListener('click',async event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const {roadmapRetry,roadmapAgain,roadmapWords,unit:id}=button.dataset;
    if(roadmapRetry){catalog.delete(roadmapRetry);render();return;}
    if(roadmapAgain){results.delete(roadmapAgain);render();return;}
    if(!roadmapWords||isBusy())return;
    const unit=activeUnit(id);
    if(!unit)return;
    const words=roadmapWords==='all'?unit.vocabulary:suggestWords(unit,rows());
    await addWords(unit,words);
  });
  async function addWords(unit,words,redraw=true){
    if(unit.sourceUnitId)unit=activeUnit(unit.sourceUnitId)||unit;
    if(isBusy())return;
    let result;
    setBusy(true);
    try{
      if(await change(()=>{const catalog=read('curriculum.json').data;
        if(!catalog){result=importRoadmapWords(state(),unit,words,freshCard);return;}
        const before=state().cards.length;
        const ids=importCurriculumWords(state(),unitLexicalEntries(unit,words,catalog),freshCard);
        result={added:state().cards.length-before,matched:Math.min(ids.length,words.length)-(state().cards.length-before)};})){
        toast(`Đã thêm ${result.added} thẻ · ${result.matched} từ đã có thẻ.`);
        if(redraw&&location.hash.startsWith('#roadmap'))render();
      }
    }finally{setBusy(false);}
  }
  document.addEventListener('submit',async event=>{
    if(event.target.id!=='roadmap-answer'||!liveSection||isBusy())return;
    event.preventDefault();
    const session=liveSection,form=new FormData(event.target);
    const items=session.questions.map(question=>({question,correct:form.get(question.id)===String(question.answer)}));
    const correct=items.filter(item=>item.correct).length;
    const placement=session.id==='placement';
    const {unit,key='quiz'}=session;
    const result={items,correct,total:items.length};
    if(placement)result.recommend=['Nền tảng / A1','Nền tảng / A1','A1','A2','A2','B1','B2'][correct];
    const row={version:1,id:crypto.randomUUID(),unitId:session.id,section:key,time:Date.now(),correct:result.correct,total:result.total,
      missed:[...new Set(items.filter(item=>!item.correct&&item.question.wordId).map(item=>item.question.wordId))]};
    setBusy(true);
    try{
      if(await change(()=>{(state().roadmapAttempts??=[]).push(row);})){
        results.set(placement?'placement':unit.id+'/'+key,result);
        if(liveSection===session&&location.hash===unitRoute(session.id,placement?'':key)){render();document.querySelector('.roadmap-panel[role=status]')?.scrollIntoView({block:'start'});}
      }
    }finally{setBusy(false);}
  });
  return {view,recent,readingMistakes,classicReading:lesson=>readingPractice.view(classicReading(lesson)),grammarMistakes:curriculum.grammarMistakes,toeic,stats:()=>stats()+curriculum.stats()};
}
