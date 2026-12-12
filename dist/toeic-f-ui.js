import {normalizeAnswer} from './vocabulary-grading.js';

const course='#toeic-f';
const files={exercises:'toeic-f-exercises.json',listening:'toeic-f-listening.json',library:'toeic-f-library.json'};
const labels={exercises:'Bài tập từ vựng',listening:'Nghe với audio gốc',library:'Thư viện tài liệu'};
const directory=new URL('./data/english/',import.meta.url);
const safeId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,119}$/.test(id);
export function courseAsset(url,type) {
  const prefix=type==='audio'||type==='image'?'./assets/toeic-f-listening/':'./assets/toeic-f-library/';
  const extension=type==='audio'?/^[a-z0-9_-]+\.mp3$/i:type==='image'?/^[a-z0-9_-]+\.(?:png|jpe?g|webp)$/i:/^[a-z0-9_-]+\.pdf$/i;
  return typeof url==='string'&&url.startsWith(prefix)&&extension.test(url.slice(prefix.length))?url:'';
}
const choiceText=item=>typeof item==='string'?item:item?.text??item?.label??'';
function expected(q){return q.answerStatus==='ai'||q.answerStatus==='unverified'||q.answer==null?[]:Array.isArray(q.answer)?q.answer:[q.answer];}
export function checkCourseAnswer(question,value) {
  const answers=expected(question);
  if(!answers.length||typeof value!=='string'||!value.trim())return null;
  if(question.options?.length){
    const index=Number(value);
    if(!/^\d+$/.test(value)||!question.options[index])return null;
    return answers.some(a=>typeof a==='number'?a===index:/^[A-Z]$/i.test(a)?a.toUpperCase().charCodeAt(0)-65===index:normalizeAnswer(a)===normalizeAnswer(choiceText(question.options[index])));
  }
  return answers.some(a=>typeof a==='string'&&a.split(/\s+\/\s+/).some(v=>normalizeAnswer(v)===normalizeAnswer(value)));
}
const plain=x=>typeof x==='string'||typeof x==='number'?String(x):'';
const sectionQuestions=sections=>sections.flatMap(s=>s.questions||[]);
export function createToeicCourse({top,esc,render,fetchFile=fetch}){
  const cache=new Map();
  const localSets=new Map(),localAssets=new Map(),localUrls=new Map();
  let localNotice='',localBusy=false;
  const localInput=()=>`<section class="panel"><h2>Bộ nghe riêng trên thiết bị</h2><p>Giải nén bộ nghe rồi chọn thư mục. Nhớ không tải lên hay đồng bộ tệp. Sau khi tải lại trang, chọn lại thư mục để nghe tiếp.</p><label>Chọn thư mục đã giải nén<input type="file" id="toeic-local-listening" webkitdirectory multiple ${localBusy?'disabled':''}></label><p role="status">${esc(localNotice)}</p></section>`;
  function mediaUrl(raw,type,local){
    const sanitized=courseAsset(raw,type);
    if(!sanitized||!local)return sanitized;
    const name=sanitized.split('/').at(-1),file=localAssets.get(name);
    if(!file)return '';
    if(!localUrls.has(name))localUrls.set(name,URL.createObjectURL(file));
    return localUrls.get(name);
  }
  function listeningRows(rows=[]){return [...new Map([...rows,...localSets.values()].map(x=>[x.id,x])).values()];}
  document.addEventListener('change',async e=>{
    if(e.target.id!=='toeic-local-listening'||localBusy)return;
    const input=e.target,files=[...input.files];
    if(!files.length)return;
    localBusy=true;localNotice='Đang kiểm tra thư mục…';render();
    try{
      const candidates=files.filter(f=>f.name==='toeic-f-listening.json');
      const manifest=candidates.length===1?candidates[0]:null;
      if(!manifest||manifest.size>2_000_000)throw Error('Không tìm thấy dữ liệu bộ nghe hợp lệ trong thư mục.');
      const data=JSON.parse(await manifest.text());
      if(data.version!==1||!Array.isArray(data.sets)||!data.sets.length||data.sets.length>100||
        !data.sets.every(s=>safeId(s.id)&&typeof s.title==='string'&&courseAsset(s.audioUrl,'audio')&&Array.isArray(s.questions)&&s.questions.length<=100&&s.questions.every(q=>q&&typeof q==='object'))||new Set(data.sets.map(x=>x.id)).size!==data.sets.length)throw Error('Định dạng bộ nghe không hợp lệ.');
      const available=new Map();
      for(const file of files)if(/^[a-z0-9_-]+\.(?:mp3|png|jpe?g|webp)$/i.test(file.name)){
        if(available.has(file.name))throw Error('Có hai tệp cùng tên; hãy chọn đúng thư mục của bộ nghe.');
        available.set(file.name,file);
      }
      if(!data.sets.every(s=>available.has(s.audioUrl.split('/').at(-1))))throw Error('Thiếu tệp MP3 gốc. Hãy giải nén đầy đủ trước khi nhập.');
      for(const set of data.sets){
        const refs=[...(Array.isArray(set.materials)?set.materials.map(m=>m?.url):[]),...set.questions.map(q=>q.imageUrl)].filter(Boolean);
        if(refs.some(url=>!courseAsset(url,'image')||!available.has(url.split('/').at(-1))))throw Error('Thiếu hình gốc của bài nghe.');
      }
      for(const [key,file] of available){
        if(localUrls.has(key))URL.revokeObjectURL(localUrls.get(key));
        localUrls.delete(key);localAssets.set(key,file);
      }
      for(const set of data.sets)localSets.set(set.id,{...set,local:true});
      localNotice=`Đã mở ${localSets.size} bài nghe riêng cho phiên này.`;
    }catch(error){localNotice=error?.message||'Chưa mở được bộ nghe.';}
    finally{localBusy=false;if(location.hash.startsWith(course+'/listening'))render();}
  });
  globalThis.addEventListener?.('pagehide',()=>{
    for(const url of localUrls.values())URL.revokeObjectURL(url);
    localUrls.clear();
  });
  function read(kind){
    if(!cache.has(kind)){
      const entry={};cache.set(kind,entry);
      fetchFile(new URL(files[kind],directory)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(d=>{
        const rows=kind==='library'?d.items:d.sets;if(d.version!==1||!Array.isArray(rows)||!rows.every(x=>safeId(x.id))||new Set(rows.map(x=>x.id)).size!==rows.length)throw Error('Invalid course data');entry.rows=rows;
      }).catch(()=>{entry.error=true;}).finally(()=>{if(location.hash.startsWith(course+'/'+kind))render();});
    }
    return cache.get(kind);
  }
  function materialImage(m,local){
    const url=mediaUrl(m?.url??m?.imageUrl,'image',local);
    return url?`<figure><img src="${esc(url)}" alt="${esc(m.alt||'Hình đính kèm của bài')}" loading="lazy" style="max-width:100%"></figure>`:'';
  }
  function questionsHtml(questions,start,local){
    return questions.map((q,i)=>{
      const n=start+i, label=q.sourceNumber??n+1, text=q.prompt??q.text??'';
      const opts=Array.isArray(q.options)?q.options:[];
      const image=materialImage({url:q.imageUrl,alt:q.imageAlt||'Hình của câu hỏi'},local);
      return `<fieldset class="panel"><legend>Câu ${esc(plain(label))}</legend><p style="white-space:pre-wrap">${esc(text)}</p>${image}${opts.length?opts.map((o,j)=>`<label><input type="radio" name="q${n}" value="${j}"> ${esc(choiceText(o))}</label>`).join(''):`<label>Đáp án của bạn <input name="q${n}" type="text" autocomplete="off" maxlength="500"></label>`}<p class="sub" data-toeic-result="${n}" hidden></p></fieldset>`;
    }).join('');
  }
  function view(kind,id){
    if(!Object.hasOwn(files,kind))return top('TOEIC 650+','Học liệu theo khóa', '<a href="#roadmap">← Lộ trình tiếng Anh</a>')+`<section class="panel grid">${Object.entries(labels).map(([key,title])=>`<a class="vocab-entry" href="${course}/${key}">${title} <span>→</span></a>`).join('')}<a class="vocab-entry" href="#roadmap/lexicon">Từ vựng theo nhóm có sẵn <span>→</span></a></section>`;
    const header=(title,sub='')=>top(esc(title),esc(sub),`<a href="${course}${id?'/'+kind:''}">← ${id?labels[kind]:'TOEIC 650+'}</a>`);
    const {rows:remote,error}=read(kind);
    const rows=kind==='listening'&&(remote||localSets.size)?listeningRows(remote):remote;
    if(!rows)return header(labels[kind])+(`<section class="panel"><p>${error?'Học liệu chưa có hoặc tải chưa thành công.':'Đang tải học liệu…'}</p>${error?`<button type="button" data-toeic-retry="${kind}">Tải lại</button>`:''}</section>`)+(kind==='listening'?localInput():'');
    if(kind==='library')return header(labels[kind],'Tài liệu gốc và phần hướng dẫn')+`<section class="panel">${rows.map(x=>{const source=courseAsset(x.assetUrl,'file');return `<details><summary>${esc(x.title)}</summary><p style="white-space:pre-wrap">${esc(x.text||'')}</p>${source?`<a href="${esc(source)}" target="_blank" rel="noopener noreferrer">Mở tệp gốc</a>`:''}</details>`;}).join('')||'<p>Chưa có tài liệu được xuất bản.</p>'}</section>`;
    if(!id)return header(labels[kind])+`<section class="panel">${rows.map(x=>`<a class="vocab-entry" href="${course}/${kind}/${x.id}">${esc(x.title)} <span>→</span></a>`).join('')||'<p>Chưa có bài được xuất bản.</p>'}</section>`+(kind==='listening'?localInput():'');
    const lesson=rows.find(x=>x.id===id);
    if(!lesson)return header('Không tìm thấy bài này');
    const sections=lesson.sections??[{title:'Câu hỏi',instructions:lesson.instructions??lesson.instruction,questions:lesson.questions??[]}];
    const src=kind==='listening'?mediaUrl(lesson.audioUrl,'audio',lesson.local):'';
    const hasAudio=kind!=='listening'||Boolean(src);
    const original=courseAsset(lesson.worksheetAsset,'file');
    let offset=0;
    return header(lesson.title,(lesson.status==='partial'||lesson.complete===false)?'Chưa đối chiếu đủ nguồn':'')+
       (original?`<p><a href="${esc(original)}" target="_blank" rel="noopener noreferrer">Mở PDF gốc của đề và đáp án</a></p>`:'')+
       (kind==='listening'?`<section class="panel"><h2>Âm thanh gốc</h2>${src?`<audio controls preload="none" src="${esc(src)}"></audio><p class="sub" data-toeic-audio-note>Phát bản gốc trước khi làm bài.</p>`:'<p role="status">Chưa có âm thanh gốc; Nhớ không dùng giọng máy thay thế.</p>'}</section>`:'')+
       `<form id="toeic-course-form" data-toeic-kind="${kind}" data-toeic-id="${lesson.id}">${(lesson.materials??[]).map(x=>materialImage(x,lesson.local)).join('')}${sections.map(s=>{const qs=s.questions??[];const html=questionsHtml(qs,offset,lesson.local);offset+=qs.length;return `<section><h2>${esc(s.title||'Bài tập')}</h2><p style="white-space:pre-wrap">${esc(s.instructions||'')}</p>${Array.isArray(s.bank)&&s.bank.length?`<p>Ngân hàng từ: ${s.bank.map(plain).map(esc).join(' · ')}</p>`:''}${(s.materials??[]).map(x=>materialImage(x,lesson.local)).join('')}${html}</section>`;}).join('')}${offset?`<button type="submit" class="primary" ${kind==='listening'?'disabled':''}>Kiểm tra đáp án</button>`:'<p>Chưa có câu hỏi được xác minh.</p>'}<p role="status" data-toeic-score></p>
       ${hasAudio&&kind==='listening'&&Array.isArray(lesson.transcript)&&lesson.transcript.length?`<details data-toeic-transcript hidden><summary>${lesson.transcriptStatus==='fragments'?'Các đoạn lời được in trong đáp án (không phải transcript đầy đủ)':'Transcript'}</summary>${lesson.transcript.map(x=>`<p lang="en">${esc(typeof x==='string'?x:[x.speaker,x.text].filter(Boolean).join(': '))}</p>`).join('')}</details>`:''}</form>`;
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-toeic-retry]');if(button){cache.delete(button.dataset.toeicRetry);render();}
  });
  document.addEventListener('playing',e=>{
    if(!e.target.matches?.('#app audio')||!location.hash.startsWith(course+'/listening/'))return;
    const note=document.querySelector('[data-toeic-audio-note]');if(note)note.textContent='Đang phát âm thanh gốc.';
    const submit=document.querySelector('#toeic-course-form button[type="submit"]');if(submit)submit.disabled=false;
  },true);
  document.addEventListener('error',e=>{
    if(!e.target.matches?.('#app audio')||!location.hash.startsWith(course+'/listening/'))return;
    const note=document.querySelector('[data-toeic-audio-note]');if(note)note.textContent='Không mở được bản thu gốc. Nhớ không phát giọng máy.';
  },true);
  document.addEventListener('submit',e=>{
    const f=e.target;if(f.id!=='toeic-course-form')return;e.preventDefault();
    const {toeicKind:kind,toeicId:id}=f.dataset;
    const lesson=(kind==='listening'?localSets.get(id):null)||cache.get(kind)?.rows?.find(x=>x.id===id);if(!lesson)return;
    if(kind==='listening'&&f.querySelector('button[type="submit"]')?.disabled)return;
    const q=lesson.sections?sectionQuestions(lesson.sections):lesson.questions??[];
    let correct=0,graded=0;const data=new FormData(f);
    q.forEach((x,i)=>{
      const result=checkCourseAnswer(x,data.get('q'+i));const el=f.querySelector(`[data-toeic-result="${i}"]`);
      if(result!==null){graded++;correct+=+result;}
      el.hidden=false;const fragments=Array.isArray(x.blanks)&&x.blanks.every(b=>typeof b==='string')?x.blanks:[];
      el.textContent=(result===true?'Đúng.':result===false?'Chưa đúng.':!expected(x).length?'Chưa có đáp án nguồn đã xác minh.':'Chưa trả lời.')+(result!==null&&x.explanation?' '+x.explanation:'')+(fragments.length?' Đáp án điền từ gốc: '+fragments.join(' / '):'');
    });
    f.querySelector('[data-toeic-score]').textContent=`Đúng ${correct}/${graded} câu đã chấm · ${q.length-graded} câu chưa chấm.`;
    const transcript=f.querySelector('[data-toeic-transcript]');if(transcript)transcript.hidden=false;
  });
  return {view};
}
