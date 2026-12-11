import {createCurriculum} from './curriculum-ui.js';
import {migrateCurriculumUnit,importCurriculumWords,unitLexicalEntries} from './curriculum-model.js';
import {createUnitWork} from './unit-work-ui.js';
import {createSpeechPractice} from './speech-practice-ui.js';
import {sections,skills,questionsFor,roadmapProgress,suggestWords,importRoadmapWords,unitRoute} from './roadmap-model.js';

const source=new URL('./data/english/',import.meta.url);
const readingRoute='#roadmap/reading-a1';
const mainSkills=['speaking','reading','writing'];
const estimate={vocabulary:5,grammar:5,listening:6,speaking:5,reading:5,writing:7,quiz:6};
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
        if((file==='reading-a1.json'&&hash==='#comprehension/read')||(file==='curriculum.json'&&(hash.startsWith('#stats')||hash==='#folder/'+encodeURIComponent('Tiếng Anh')))||hash.startsWith('#roadmap')||hash.startsWith('#grammar')||(file==='index.json'&&['','#home','#stats','#stats/7','#stats/90'].includes(hash)))render();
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
  function roadmap(data){
    const p=roadmapProgress(rows());
    return top('Lộ trình tiếng Anh','Chọn cấp độ và chủ đề phù hợp. Bạn có thể học các phần theo thứ tự riêng.')+
      `<div class="roadmap-shortcuts"><a class="english-start" href="#roadmap/lexicon">Kho từ vựng CEFR</a>
      <a class="english-start" href="#roadmap/grammar-path">Lộ trình ngữ pháp</a><a href="${readingRoute}">Đọc hiểu A1</a>
      <a class="folder-back" href="#english">Mở khu luyện tiếng Anh hiện có →</a></div>`+
      data.levels.map(level=>`<section class="panel roadmap-panel"><h2>${esc(level.label)}</h2><p>${esc(level.goal)}</p>
        <div class="roadmap-grid">${level.units.map(unit=>unit.file?
          `<a class="deck" href="${unitRoute(unit.id)}"><h3>${esc(unit.title.vi)}</h3><p lang="en">${esc(unit.title.en)}</p>
          ${progress(p.unit(unit.id,(unit.sections||Object.keys(sections)).filter(key=>key!=='listening')),unit.title.vi)}<strong>${p.unit(unit.id,(unit.sections||Object.keys(sections)).filter(key=>key!=='listening'))}% hoàn thành</strong></a>`:
          `<div class="deck roadmap-planned"><h3>${esc(unit.title.vi)}</h3><p lang="en">${esc(unit.title.en)}</p><span class="sub">Chủ đề dự kiến</span></div>`).join('')}</div></section>`).join('');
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
    const suggestions=suggestWords(unit,rows());
    const deck=state().decks.find(deck=>deck.id==='cefr-vocabulary')||state().decks.find(deck=>deck.id==='roadmap-'+unit.id);
    return `<section class="panel roadmap-panel"><button class="primary" type="button" data-roadmap-words="all" data-unit="${unit.id}">Thêm từ của unit vào Bộ thẻ</button>
      ${deck?`<p><a href="#deck/${deck.id}">Mở bộ thẻ ôn tập →</a></p>`:''}
      ${suggestions.length?`<h3>Từ cần ôn thêm</h3><p>Từ đã trả lời sai · ${suggestions.map(word=>esc(word.word)).join(', ')}</p>
        <button type="button" data-roadmap-words="suggested" data-unit="${unit.id}">Thêm các từ được gợi ý</button>`:''}</section>`;
  }
  function readingLibrary(id){
    const data=read('reading-a1.json').data;
    if(!data)return top('Đọc hiểu A1','',back)+missing('reading-a1.json');
    const task=data.tasks.find(item=>item.id===id);
    if(task)return top(esc(task.title),esc(task.topic),`<a href="${readingRoute}">← Các bài đọc A1</a>`)+
      work.view({id:task.id,reading:[task],vocabulary:[]},'reading','',location.hash);
    return top('Đọc hiểu A1','10 bài đọc, mỗi bài có 8 câu hỏi và một đề tóm tắt.',back)+
      `<section class="panel roadmap-panel"><h2>${esc(data.source)}</h2><div class="roadmap-grid">${data.tasks.map((item,i)=>
        `<a class="deck" href="${readingRoute}/${item.id}"><strong>${i+1}. ${esc(item.title)}</strong><small>${esc(item.topic)}</small></a>`).join('')}</div></section>`;
  }
  function view(id,key,taskId){
    liveSection=null;
    if(id==='reading-a1')return readingLibrary(key);
    if(id==='lexicon')return curriculum.vocabulary(key,taskId);
    if(id==='grammar-path')return curriculum.grammar(key,taskId);
    const data=index();
    if(!data)return top('Lộ trình tiếng Anh','')+missing('index.json');
    if(!id)return roadmap(data);
    if(id==='placement')return roadmap(data);
    const item=units().find(unit=>unit.id===id);
    if(!item)return roadmap(data);
    if(!item.file)return top(esc(item.title.vi),'Chủ đề dự kiến',back);
    const unit=activeUnit(id);
    if(!unit)return top(esc(item.title.vi),'',back)+missing(read(item.file).data?.version===2?'curriculum.json':item.file);
    const p=roadmapProgress(rows(),id),offered=(item.sections||Object.keys(sections)).filter(section=>section!=='listening'),next=p.next(id,offered);
    if(!Object.hasOwn(sections,key))return top(esc(unit.title.vi),esc(unit.title.en),back)+
      `<section class="panel roadmap-panel"><h2>Mục tiêu</h2><ul>${unit.objectivesVi.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>
        ${progress(p.unit(id,offered),'Tiến độ unit')}<strong>${p.unit(id,offered)}% hoàn thành</strong><p>Hoàn thành mỗi phần khi đạt từ 70%.</p>
        <div class="roadmap-grid">${Object.entries(sections).filter(([section])=>section!=='listening').map(([section,label])=>offered.includes(section)?`<a class="deck" href="${unitRoute(id,section)}">
          <strong>${label}</strong><span>${next===section?'→ Nên học tiếp · ':''}${p.points(section)}%</span></a>`:
          `<div class="deck speech-practice-planned"><strong>${label}</strong><span>Chủ đề dự kiến</span></div>`).join('')}</div></section>${unit.curriculumGrammarRefs?.length?`<section class="panel"><h2>Ngữ pháp đi cùng unit</h2><ul>${unit.curriculumGrammarRefs.map(id=>
      `<li><a href="#roadmap/grammar-path/${id}">${esc(read('curriculum.json').data.grammar.find(item=>item.id===id)?.title||id)}</a></li>`).join('')}</ul></section>`:''}`+wordActions(unit);
    if(!offered.includes(key))return top(sections[key],key==='listening'?'Bài nghe đoạn dài sẽ mở khi có tệp âm thanh.':'Chủ đề dự kiến',`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`);
    if(key==='listening'||key==='speaking')return top(sections[key],esc(unit.title.vi),`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`)+speech.view(unit,key,taskId);
    if(key==='reading'&&unit.level==='A1'){
      const reading=read('reading-a1.json').data;
      if(!reading)return top('Đọc hiểu A1','',back)+missing('reading-a1.json');
      const index={'a1-unit-01':0,'a1-unit-02':1,'a1-unit-03':3};
      const task=reading.tasks[index[id]];
      if(!task)return readingLibrary();
      return top(esc(task.title),esc(task.topic),`<a href="${readingRoute}">← Các bài đọc A1</a>`)+
        work.view({...unit,reading:[task]},'reading','',location.hash);
    }
    if(key==='grammar'&&unit.curriculumGrammarRefs?.length)return top('Ngữ pháp',esc(unit.title.vi),`<a href="${unitRoute(id)}">← Về unit</a>`)+
      '<section class="panel"><h2>Bài ngữ pháp của unit</h2>'+unit.curriculumGrammarRefs.map(lesson=>`<p><a href="#roadmap/grammar-path/${lesson}">${esc(read('curriculum.json').data.grammar.find(item=>item.id===lesson)?.title||lesson)}</a></p>`).join('')+'</section>';
    if(['reading','writing','grammar','quiz'].includes(key))return top(sections[key],esc(unit.title.vi),`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`)+work.view(unit,key,taskId);
    const token=id+'/'+key;
    liveSection={id,key,unit,questions:questionsFor(unit,key)};
    const practice=()=>questionsForm(liveSection.questions);
    return top(sections[key],esc(unit.title.vi),`<a class="folder-back" href="${unitRoute(id)}">← Về unit</a>`)+
      sectionContent(unit,key)+(results.has(token)?feedback(token):practice())+
      (key==='vocabulary'||results.has(token)?wordActions(unit):'');
  }
  function today(due){
    const p=roadmapProgress(rows());
    const suggestions=mainSkills.map(key=>{
      const unit=available().find(unit=>(!unit.sections||unit.sections.includes(key))&&p.next(unit.id,[key]));
      return unit?`<li><a href="${unitRoute(unit.id,key)}">${sections[key]} · ${esc(unit.title.vi)}</a><span>${estimate[key]} phút</span></li>`:'';
    }).filter(Boolean);
    return `<section class="panel roadmap-panel"><h2>Nhiệm vụ hôm nay</h2><p>Mục tiêu 15 phút</p>
      <ul class="roadmap-tasks"><li><a href="#study">Ôn thẻ đến hạn</a><span>${due} thẻ</span></li>${suggestions.join('')}</ul>
      <a href="#roadmap">Mở lộ trình tiếng Anh →</a></section>`;
  }
  function stats(){
    const entries=rows(),p=roadmapProgress(entries);
    const names=new Map(units().map(unit=>[unit.id,unit.title.vi]));
    return `<section class="panel roadmap-panel"><h2>Tiến độ lộ trình tiếng Anh</h2>
      <p><strong>${p.xp} XP lộ trình</strong> · 10 XP mỗi phần đạt lần đầu</p>
      <div class="roadmap-grid">${skills.map(skill=>{
          const skillUnits=available().filter(unit=>!unit.sections||unit.sections.includes(skill));
          const total=skillUnits.length;
          const average=total?Math.round(skillUnits.reduce((sum,unit)=>sum+roadmapProgress(entries,unit.id).points(skill),0)/total):0;
          return `<div class="deck"><strong>${sections[skill]}</strong>
        ${progress(average,sections[skill])}<span>${average}% · ${p.skill(skill)}/${total} unit đạt</span></div>`;}).join('')}</div>
      <h3>Lịch sử gần đây</h3>${entries.length?`<ul>${[...entries].sort((a,b)=>b.time-a.time).slice(0,8).map(row=>`
        <li><a href="${row.unitId==='placement'?'#roadmap/placement':row.unitId.startsWith('a1-doc-')?readingRoute+'/'+row.unitId:/^[a-c][12]-g\d+$/.test(row.unitId)?'#roadmap/grammar-path/'+row.unitId+(row.grammarPart?'/'+esc(row.grammarPart):''):unitRoute(row.unitId,row.section)+(row.taskId?'/'+esc(row.taskId):'')}">${row.unitId==='placement'?'Kiểm tra đầu vào':row.unitId.startsWith('a1-doc-')?'Bài đọc A1 · '+row.unitId.slice(-2):esc(names.get(row.unitId)||row.unitId)+' · '+sections[row.section]}</a>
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
  return {view,today,stats:()=>stats()+curriculum.stats()};
}
