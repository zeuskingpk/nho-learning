import {authoredSentences} from './sentence-examples.js';
import {createGrammarPractice} from './grammar-practice.js';
import {grammarBanks,grammarRoot} from './grammar-turns.js';
import {roadmapProgress} from './roadmap-model.js';
import {compactLink,englishTabs,icon,levelView,meter,readLayoutChoice,saveLayoutChoice,segments} from './learning-layout.js';
import {CEFR,cefrLessons,cefrLessonWords,priorities,curriculumCards,findCurriculumCard,wordSelection,wordProgress,importCurriculumWords,grammarSchedule,clozeCards,publishedWords} from './curriculum-model.js';
import {createEnglishTopics} from './english-topic-ui.js';
import {createLearningAudio} from './learning-audio.js';
const root='#roadmap/lexicon';
const date=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
export const curriculumCredits=`<section class="panel"><h2>Nguồn dữ liệu &amp; ghi công</h2>
  <p>Các bài từ cốt lõi do Nhớ biên soạn theo mục tiêu học từng cấp. Các nhóm chủ đề được chọn theo ngữ cảnh sử dụng.</p>
  <p>CEFR-J Wordlist Version 1.5 &amp; Grammar Profile — Tono Laboratory, Tokyo University of Foreign Studies (cefr-j.org).</p>
  <p><a href="https://github.com/openlanguageprofiles/olp-en-cefrj">Nguồn CSV CEFR-J và Octanove</a> · Dữ liệu C1/C2 dùng để đối chiếu: Octanove Vocabulary Profile v1.0, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
  </section>`;

export function createCurriculum({state,read,missing,change,render,top,esc,toast,freshCard,isBusy,setBusy,learn,review,work,rows}){
  const topics=createEnglishTopics({state,esc});
  const grammarPractice=createGrammarPractice({state,render,top,esc,toast,change,isBusy,setBusy});
  function grammarMistakes(review=false){
    const entries=grammarPractice.pending();
    const lessons=new Map();
    if(entries.length){
      const banks=grammarBanks.filter((file,index)=>index===0||entries.some(({lessonId})=>
        index===1?lessonId.startsWith('a1-'):index===3?lessonId.startsWith('c2-'):/^(?:a2|b1|b2|c1)-/.test(lessonId)));
      const unavailable=banks.find(file=>!read(file).data);
      if(unavailable)return missing(unavailable);
      for(const file of banks)for(const lesson of Object.values(read(file).data.lessons))lessons.set(lesson.id,lesson);
    }
    return review?grammarPractice.review(entries,lessons):grammarPractice.mistakePanel(entries,lessons);
  }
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
    if(mode==='lesson')return cefrLessonWords(catalog,key);
    if(mode==='pack'){
      const pack=catalog.packs.find(item=>item.id===key);
      return pack?pack.words.map(id=>catalog.words[id]):[];
    }
    const {curriculumPriority='mixed',curriculumLevel='A1',curriculumTopic='identity'}=state().settings;
    return wordSelection(catalog,{priority:curriculumPriority,level:curriculumLevel,topic:curriculumTopic}).slice(0,20);
  }
  function vocabActions(mode,key){
    const data=`data-mode="${mode}" data-key="${esc(key||'')}"`;
    return `<div class="actions lex-actions"><button type="button" class="primary" data-cefr="learn" ${data}>Học nhóm từ</button>
    <button type="button" data-cefr="review" ${data}>Ôn từ đã học</button></div>`;
  }
  function wordCard(word,index){
    const card=findCurriculumCard(index,word);
    const pos={noun:'danh từ',verb:'động từ',adjective:'tính từ',adverb:'trạng từ',phrase:'cụm từ',article:'mạo từ',
      determiner:'từ hạn định',conjunction:'liên từ',pronoun:'đại từ',preposition:'giới từ','modal verb':'động từ khuyết thiếu'};
    const progress=wordProgress([word],index).known?'Đã thuộc':card?.seen||card?.learning&&card.learning.state!=='new'?'Đang học':'Chưa học';
    return `<li class="lex-word" data-learn-match="${esc(word.headword+' '+word.viMeaning)}"><details>
      <summary><span><b lang="en">${esc(word.headword)}</b> <small>${esc(pos[word.pos]||word.pos)}</small></span><span>${esc(word.viMeaning)}</span></summary>
      <div class="lex-word-body"><small>${[word.ipa,word.cefr,word.editorial==='nho-topic'?(word.tier==='core'?'Thiết yếu':'Mở rộng'):'',progress].filter(Boolean).map(esc).join(' · ')}</small>
      ${(authoredSentences[word.id]||word.examples).map(example=>`<p><span lang="en">${esc(example.en)}</span><br>${esc(example.vi)}</p>`).join('')}
      ${[word.collocations,word.wordFamily].filter(list=>list.length).map(list=>`<p lang="en">${esc(list.join(' · '))}</p>`).join('')}
      ${word.note?`<p>${esc(word.note)}</p>`:''}
      <div class="actions"><button type="button" data-cefr="speak" data-key="${esc(word.id)}">Phát âm</button>
      ${card?`<a href="#deck/${esc(card.deckId)}">Mở thẻ đã lưu →</a>`:`<button type="button" data-cefr="add" data-key="${esc(word.id)}">Thêm vào Bộ thẻ</button>`}</div></div>
    </details></li>`;
  }
  function wordsTable(words,index,title='Toàn bộ từ'){
    return `<section class="panel lex-words" data-learn-library><div class="learn-library-head">
      <h2>${title}</h2><label>Tìm từ<input type="search" data-learn-filter placeholder="Từ tiếng Anh hoặc nghĩa"></label></div>
      <ul class="cefr-words lex-word-list">${words.map(word=>wordCard(word,index)).join('')}</ul>
      <p data-learn-empty hidden>Chưa tìm thấy từ phù hợp.</p></section>`;
  }
  function packet(catalog,mode,key,index){
    const words=slice(catalog,mode,key);
    const lesson=mode==='lesson'?cefrLessons(catalog).find(item=>item.id===key):catalog.packs.find(item=>item.id===key);
    const title=mode==='priority'?'Học theo ưu tiên':esc(lesson?.title||'Nhóm từ');
    const progress=wordProgress(words,index);
    return `<section class="panel learn-banner lex-banner">
      <div>${lesson?`<span class="tag">${lesson.level}</span>`:''}<h2>${title}</h2><p>${progress.known}/${progress.total} từ đã thuộc</p>
      ${meter(progress.percent,'Tiến độ nhóm từ')}${words.length?vocabActions(mode,key):'<p>Chưa có từ trong nhóm này.</p>'}
      ${mode==='lesson'?`<a href="${root}/levels/${lesson?.level||'A1'}">← Các bài cùng cấp</a>`:''}</div></section>
      ${lesson?.application?`<section class="panel"><h3>Vận dụng từ của bài</h3><p>${esc(lesson.application[0])}</p><details><summary>Tự đối chiếu</summary><p>${esc(lesson.application[1])}</p></details></section>`:''}${words.length?wordsTable(words,index):''}${mode==='priority'?settings(catalog):''}`;
  }
  function levelLibrary(catalog,key,index){
    const levels=CEFR.map(level=>{
      const lessons=cefrLessons(catalog).filter(lesson=>lesson.level===level);
      const words=lessons.flatMap(lesson=>cefrLessonWords(catalog,lesson.id));
      const progress=wordProgress(words,index);
      return {id:level,title:level,href:root+'/levels/'+level,summary:progress.known+'/'+progress.total+' từ thuộc',percent:progress.percent,lessons,words,progress};
    }).filter(row=>row.words.length);
    if(!levels.length)return '<p>Chưa có bài từ vựng trong lộ trình.</p>';
    const level=levels.find(row=>row.id===(key||readLayoutChoice('lex-level')))||levels[0];
    saveLayoutChoice('lex-level',level.id);
    const groups=level.lessons.map(lesson=>({lesson,progress:wordProgress(cefrLessonWords(catalog,lesson.id),index)}));
    const next=groups.find(group=>group.progress.known<group.progress.total);
    const content=`<section class="panel learn-banner lex-banner"><div><h2>Từ cốt lõi ${level.id}</h2>
      <p>${level.lessons.length} bài · ${level.progress.known}/${level.progress.total} từ đã thuộc</p>${meter(level.percent,'Tiến độ '+level.id)}
      <div class="actions">${next?`<a class="english-start lex-primary" href="${root}/lesson/${next.lesson.id}">Học tiếp →</a>`:''}
      <a class="english-start" href="${root}/all/${level.id}">Toàn bộ từ ${level.id}</a>${level.id==='A1'?'<a class="english-start" href="#roadmap/reading-a1">Bài đọc A1</a>':''}</div></div></section>
      ${catalog.packs.filter(pack=>pack.level===level.id&&!level.lessons.some(lesson=>lesson.id===pack.id)).map(pack=>`<p><a href="${root}/pack/${pack.id}">${esc(pack.title)} · ${pack.words.length} từ</a></p>`).join('')}
      <ol class="lex-lesson-list" aria-label="Bài học CEFR">${groups.map((group,i)=>{
        const {lesson,progress}=group;
        return `<li class="deck lex-lesson ${group===next?'learn-recommended':''}"><span class="lex-number" aria-hidden="true">${i+1}</span>
        <div><h3>${esc(lesson.title)}</h3><small>${progress.known}/${progress.total} từ thuộc${group===next?' · Nên học tiếp':''}</small>
        ${meter(progress.percent,esc(lesson.title))}</div>
        <a class="english-start" href="${root}/lesson/${lesson.id}">${progress.percent===100?'Ôn lại':progress.known?'Học tiếp':'Mở bài'} →</a></li>`;
      }).join('')}</ol>`;
    return levelView({choices:levels,active:level.id,content,esc});
  }
  function topicLibrary(catalog,key,index){
    const choices=topics.choices(catalog);
    const {group}=topics.get(catalog,key);
    if(!key||!group||!choices.some(row=>row.id===group.id))return topics.grid(catalog);
    return levelView({choices,active:group.id,label:'Chủ đề',esc,content:topics.view(catalog,key,word=>wordCard(word,index))});
  }
  function vocabulary(mode,key){
    const catalog=data();
    if(mode==='placement')mode='';
    const ce=mode==='levels'||mode==='lesson'||mode==='all'||mode==='pack';
    const tab=ce?'levels':mode==='priority'?'priority':'topics';
    const subtitle=ce?'Từ thông dụng và từ hỗ trợ các kỹ năng ở từng cấp độ.':'Chọn tình huống hoặc lĩnh vực bạn muốn học.';
    const header=top(ce?'Từ vựng CEFR':mode==='priority'?'Học theo ưu tiên':'Từ vựng theo chủ đề',subtitle,
      ce&&mode!=='levels'?`<a href="${root}/levels">← Lộ trình từ vựng</a>`:mode==='topic'?`<a href="${root}">← Tất cả chủ đề</a>`:back);
    const subnav=segments([['topics',root,'Theo chủ đề'],['levels',root+'/levels','Cốt lõi CEFR'],
      ['priority',root+'/priority','Ưu tiên'],['review','#english/review','Ôn tập']],tab,'Cách học từ vựng');
    const navigation=header+`<div class="lex-navigation">${englishTabs('words')}${subnav}</div>`;
    if(!catalog)return navigation+missing('curriculum.json');
    const index=curriculumCards(state());
    if(mode==='levels')return navigation+levelLibrary(catalog,key,index);
    if(mode==='all'){
      const level=CEFR.find(level=>level===key)||'A1';
      return navigation+wordsTable(publishedWords(catalog).filter(word=>word.cefr===level),index,'Toàn bộ từ '+level);
    }
    if(mode==='topic'||!mode)return navigation+topicLibrary(catalog,key,index);
    return navigation+packet(catalog,mode,key,index);
  }
  function grammar(id,selectedPart){
    const catalog=data();
    const heading=(name,description='')=>top(name,description,id&&!id.startsWith('level-')?`<a href="${grammarRoot}">← Lộ trình ngữ pháp</a>`:back);
    if(!catalog)return heading('Lộ trình ngữ pháp')+missing('curriculum.json');
    const course=read('grammar-course.json').data;
    if(!course)return heading('Lộ trình ngữ pháp')+missing('grammar-course.json');
    const base=catalog.grammar.map(({id,level,unitIds})=>({...course.lessons[id],id,level,unitIds}));
    const requestedLevel=id?.match(/^level-(.+)$/)?.[1]?.toUpperCase()||id?.match(/^([a-c][12])-g\d+$/i)?.[1].toUpperCase();
    const activeLevel=CEFR.find(level=>level===(requestedLevel||readLayoutChoice('grammar-level')))||'A1';
    const scopeFiles={'A1':'grammar-a1-focus.json',A2:'grammar-a2-c1-focus.json',B1:'grammar-a2-c1-focus.json',B2:'grammar-a2-c1-focus.json',C1:'grammar-a2-c1-focus.json',C2:'grammar-c2-focus.json'};
    const file=scopeFiles[activeLevel], focus=read(file).data;
    const original=base.find(item=>item.id===id);
    if(!original&&!focus)return heading('Ngữ pháp '+activeLevel)+englishTabs('grammar')+missing(file);
    const focused=Object.values(focus?.lessons||{});
    const lessons=[...focused,...base];
    const lesson=original||focused.find(item=>item.id===id);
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
      if(part||selectedPart==='practice')return grammarPractice.view(lesson,part?.id||'practice');
      const unitLinks=(lesson.unitIds||[]).map(unit=>`<a href="#roadmap/${unit}">Unit ${Number(unit.slice(-2))}</a>`).join(' · ');
      const backToQuestion=grammarPractice.theoryReturnFor(lesson.id);
      const count=lesson.parts.reduce((total,entry)=>total+entry.questions.length,0);
      return heading(esc(lesson.title),esc([lesson.level,lesson.titleEn].filter(Boolean).join(' · ')))+`<section class="panel">
        <p>${status.due?'Ôn tiếp · '+date.format(status.due)+' · Điểm cả bài '+Math.round(status.best*100)+'%':'Quan sát ví dụ, rồi làm bài để mở lịch ôn.'}</p>
        ${unitLinks?`<p>Ứng dụng trong ${unitLinks}</p>`:''}
        <a class="english-start" href="${backToQuestion||grammarRoot+'/'+lesson.id+'/practice'}">${backToQuestion?'Quay lại câu vừa làm':'Luyện cả bài · '+count+' câu'} →</a>
        <details class="grammar-part-picker"><summary>Luyện theo từng phần</summary>
          <div class="roadmap-grid">${lesson.parts.map((item,i)=>`<a class="deck" href="${grammarRoot}/${lesson.id}/${item.id}">
            <strong>${i+1}. ${esc(item.title)}</strong><small>${status.practice.has(item.id)?'Đã luyện tự đối chiếu':status.parts.has(item.id)?Math.round(status.parts.get(item.id)*100)+'% điểm cao nhất':item.questions[0].kind==='model'?'10 câu tự đối chiếu':'10 câu'}${status.finished.has(item.id)?' · Đã hoàn thành':''}</small></a>`).join('')}</div>
        </details>
        ${lesson.cloze.length?`<button type="button" data-cefr="cloze" data-key="${lesson.id}">Tạo ${lesson.cloze.length} thẻ điền chỗ trống</button>`:''}
      </section><section class="panel">${work.grammar({grammar:lesson})}</section>`;
    }
    saveLayoutChoice('grammar-level',activeLevel);
    const now=Date.now(), progress=roadmapProgress(rows());
    const done=row=>!progress.next(row.item.id,['grammar']);
    const due=row=>row.due>0&&row.due<=now;
    const current=lessons.filter(item=>item.level===activeLevel).map(item=>({item,...schedule(item)}));
    const completedRuns=new Set(rows().filter(row=>row.grammarComplete).map(row=>row.id.slice(0,-3)));
    const attemptedScopes=new Set();
    const ongoing=(state().grammarTurns||[]).filter(row=>row.mode==='lesson'&&row.lessonId.startsWith(activeLevel.toLowerCase()+'-'))
      .sort((a,b)=>b.time-a.time||b.id.localeCompare(a.id)).find(row=>{
        const scope=row.lessonId+'/'+row.scope;
        if(attemptedScopes.has(scope))return false;
        attemptedScopes.add(scope);
        return !completedRuns.has(row.run)&&current.some(({item})=>item.id===row.lessonId);
      });
    const choices=CEFR.map(level=>{
      const list=level===activeLevel?current:lessons.filter(item=>item.level===level).map(item=>({item}));
      const hasExtra=list.some(row=>row.item.theme);
      const count=list.filter(done).length;
      return {id:level,title:level,href:grammarRoot+'/level-'+level.toLowerCase(),
        summary:hasExtra||level===activeLevel?count+'/'+list.length+' bài hoàn thành':'Mở lộ trình',
        percent:hasExtra||level===activeLevel?Math.round(count*100/list.length):null};
    });
    const choice=choices.find(row=>row.id===activeLevel);
    const groups=new Map();
    for(const row of current){
      const label=row.item.theme||(activeLevel==='A1'?'Bài tổng hợp A1':'Bài nền tảng '+activeLevel);
      if(!groups.has(label))groups.set(label,[]);
      groups.get(label).push(row);
    }
    const listHtml=list=>list.map(row=>{
      const {item}=row;
      const status=due(row)?'Đến hạn':done(row)?'Hoàn thành':row.attempts?`${new Set([...row.parts.keys(),...row.practice]).size||'–'}/${item.parts.length} phần · ${Math.round(row.best*100)}% cả bài`:'';
      return compactLink(grammarRoot+'/'+item.id,'grammar',esc(item.title),esc([item.titleEn,status].filter(Boolean).join(' · ')));
    }).join('');
    const review=current.filter(due).sort((a,b)=>b.wrong-a.wrong||a.due-b.due)[0];
    const continuing=current.find(row=>row.attempts&&!done(row));
    const nextPart=continuing?.item.parts.find(part=>!continuing.parts.has(part.id)&&!continuing.practice.has(part.id));
    const resume=ongoing?grammarRoot+'/'+ongoing.lessonId+'/'+ongoing.scope:review?grammarRoot+'/'+review.item.id:continuing?grammarRoot+'/'+continuing.item.id+(nextPart?'/'+nextPart.id:''):'';
    return heading('Lộ trình ngữ pháp',activeLevel)+englishTabs('grammar')+levelView({choices,active:activeLevel,esc,
      content:`<section class="panel grammar-a1-summary"><div><h2>Ngữ pháp ${activeLevel}</h2><p class="sub">${choice.summary} · 50 câu mỗi bài</p></div>
      ${resume?`<a class="english-start" href="${resume}">${!ongoing&&review?'Ôn bài đến hạn':'Học tiếp bài đang làm'} →</a>`:''}</section>
      ${[...groups].map(([name,list])=>list[0].item.theme?`<section class="panel grammar-a1-group"><h2 class="subsection-title">${icon('grammar')}${esc(name)}</h2><div class="compact-grid">${listHtml(list)}</div></section>`:
        `<details class="panel compact-group" ${activeLevel==='A1'?'':'open'}><summary>${icon('backup')}<span>${esc(name)}</span><small>${list.filter(done).length}/${list.length} hoàn thành</small></summary><div class="compact-group-body compact-grid">${listHtml(list)}</div></details>`).join('')}`});
  }
  function stats(){
    const catalog=data();
    if(!catalog)return '';
    const index=curriculumCards(state());
    const words=publishedWords(catalog);
    const goals=state().settings.curriculumTargets||catalog.targets;
    const collections=topics.choices(catalog);
    return `<section class="panel"><h2>Tiến độ từ vựng</h2><div class="learn-topic-grid">${CEFR.map(level=>{
      const report=wordProgress(words.filter(word=>word.cefr===level),index);
      return `<div class="deck learn-tile"><h3>${level}</h3><p>${report.known}/${report.total} từ cốt lõi đã thuộc</p>
        ${meter(report.percent,'Tỷ lệ từ thuộc '+level)}<a href="${root}/levels/${level}">Mở lộ trình →</a></div>`;
    }).join('')}</div>
      <details><summary>Mục tiêu cốt lõi tích lũy</summary><ul>${Object.entries(catalog.targets).map(([level,target])=>{
        const inclusive=words.filter(word=>word.tier==='core'&&CEFR.indexOf(word.cefr)<=CEFR.indexOf(level));
        return `<li>${level} · ${wordProgress(inclusive,index).known}/${goals[level]??target} từ</li>`;
      }).join('')}</ul></details>
      <details><summary>Tiến độ theo chủ đề</summary><ul>${collections.map(row=>`<li><a href="${row.href}">${esc(row.title)}</a> · ${esc(row.summary)}</li>`).join('')}</ul></details></section>`;
  }
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-cefr]');
    if(!button)return;
    const {cefr:action,key,mode}=button.dataset;
    const catalog=data();
    if(!catalog||isBusy())return;
    if(action==='speak'){void audio.play({word:catalog.words[key].headword});return;}
    if(action==='learn')document.dispatchEvent(new CustomEvent('nho-start-vocabulary',{detail:'cefr-'+mode+'-'+(key||'current')}));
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
  return {vocabulary,grammar,grammarMistakes,stats};
}
