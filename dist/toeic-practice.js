const mediaURL=url=>location.hostname==='appassets.androidplatform.net'?
  new URL(url,'https://zeuskingpk.github.io/nho-learning/').href:url;
const wordKey=text=>String(text||'').normalize('NFKC').trim().toLowerCase().replace(/[.!?]+$/,'');

export function createToeicPractice({read,missing,top,esc,render}){
  const root='#roadmap/toeic-practice';
  const back=`<a href="${root}">← Bộ luyện TOEIC</a>`;
  const documents=new Map();
  const progress=new Map();
  function saved(key){
    if(!progress.has(key)){
      let value;
      try{value=JSON.parse(localStorage.getItem('nho:toeic-650:'+key));}catch{}
      progress.set(key,value||{answers:{},done:false});
    }
    return progress.get(key);
  }
  function save(key,value){
    progress.set(key,value);
    try{localStorage.setItem('nho:toeic-650:'+key,JSON.stringify(value));}catch{}
  }
  function documentFor(url){
    if(!documents.has(url)){
      const task=import('./vendor/pdf.min.mjs').then(pdf=>{
        pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
        return pdf.getDocument({url:mediaURL(url),isEvalSupported:false}).promise;
      });
      documents.set(url,task);
      task.catch(()=>documents.delete(url));
    }
    return documents.get(url);
  }
  async function draw(container){
    if(container.dataset.loading||container.dataset.loaded)return;
    container.dataset.loading='true';
    try{
      const doc=await documentFor(container.dataset.pdfUrl);
      const fragment=document.createDocumentFragment();
      for(const [number,top,bottom] of JSON.parse(container.dataset.pdfPages)){
        if(!container.isConnected)return;
        const page=await doc.getPage(number);
        const viewport=page.getViewport({scale:1.5});
        const canvas=document.createElement('canvas');
        canvas.width=Math.ceil(viewport.width);
        canvas.height=Math.ceil((bottom-top)*1.5);
        canvas.setAttribute('aria-label','PDF · Trang '+number);
        await page.render({canvasContext:canvas.getContext('2d'),viewport,transform:[1,0,0,1,0,-top*1.5]}).promise;
        fragment.append(canvas);
      }
      container.replaceChildren(fragment);
      container.dataset.loaded='true';
    }catch{
      container.textContent='Chưa mở được trang PDF. Hãy kiểm tra kết nối và tải lại trang.';
    }finally{delete container.dataset.loading;}
  }
  const pdf=(url,pages)=>`<div class="toeic-pdf" data-pdf-url="${esc(url)}" data-pdf-pages="${esc(JSON.stringify(pages))}">Đang mở trang PDF…</div>`;
  const reveal=(title,url,pages)=>`<details class="panel toeic-source"><summary>${title}</summary>${pdf(url,pages)}</details>`;
  function sheet(rows,key,kind,auto){
    if(!rows.length)return '<p>Phần này dùng đề gốc để làm và mở bảng đáp án sau khi nộp.</p>';
    const state=saved(key);
    let graded=0,correct=0;
    const fields=rows.map(([number,answer],i)=>{
      const entered=state.answers[i]||'';
      const comparable=!!answer&&(auto===true||(Array.isArray(auto)&&auto.includes(number)));
      if(comparable){graded++;correct+=Number(wordKey(entered)===wordKey(answer));}
      const input=kind==='write'?`<textarea name="${i}" rows="2" ${state.done?'disabled':''}>${esc(entered)}</textarea>`:
        `<select name="${i}" data-ui-ready ${state.done?'disabled':''}><option value="">Chưa chọn</option>${[...kind].map(letter=>
          `<option ${wordKey(entered)===wordKey(letter)?'selected':''}>${letter}</option>`).join('')}</select>`;
      return `<label>Câu ${number} ${input}${state.done&&comparable?`<small>${wordKey(entered)===wordKey(answer)?'✓ Đúng':'Đáp án '+esc(answer)}</small>`:''}</label>`;
    }).join('');
    return `<div class="toeic-sheet">${fields}</div>${state.done&&graded?`<p>${correct}/${graded} câu có đáp án đã kiểm tra.</p>`:''}`;
  }

  document.addEventListener('toggle',event=>{
    if(event.target.matches('.toeic-source[open]'))void draw(event.target.querySelector('.toeic-pdf'));
  },true);
  document.addEventListener('input',event=>{
    const form=event.target.closest('#toeic-practice-form');
    if(!form||!event.target.name)return;
    const key=form.dataset.key, state=saved(key);
    if(!state.done)save(key,{...state,answers:{...state.answers,[event.target.name]:event.target.value}});
  });
  document.addEventListener('submit',event=>{
    if(event.target.id!=='toeic-practice-form')return;
    event.preventDefault();
    const form=event.target,key=form.dataset.key;
    const reset=event.submitter?.value==='reset';
    save(key,{answers:reset?{}:Object.fromEntries(new FormData(form)),done:!reset});
    render();
  });
  return function view(id,part){
    const data=read('toeic-practice.json').data;
    if(!data)return top('Luyện TOEIC 650+','',back)+missing('toeic-practice.json');
    const unit=[...data.tests,...data.listening].find(row=>row.id===id);
    if(!unit){
      return top('Luyện TOEIC 650+','Học liệu gốc của cô Nhung Anna · Miễn phí','<a href="#roadmap/library">← Thư viện</a>')+
        `<section class="panel"><h2>Bài nghe kèm audio gốc</h2><div class="toeic-library-grid">${data.listening.map(row=>
        `<a class="deck" href="${root}/${row.id}"><h3>${esc(row.title)}</h3><span>${row.tracks.length} phần nghe</span></a>`).join('')}</div></section>
        <section class="panel"><h2>Bài kiểm tra từ vựng</h2><div class="toeic-library-grid">${data.tests.map((row,i)=>
        `<a class="deck" href="${root}/${row.id}"><h3>Test Vocab ${i+1}</h3></a>`).join('')}</div></section>`;
    }
    const listening=!!unit.tracks;
    const groups=unit.tracks||unit.groups;
    const selected=/^[1-9]\d*$/.test(part||'')?Math.min(Number(part),groups.length)-1:0;
    const group=groups[selected],key=unit.id+'/'+selected,state=saved(key);
    const kind=listening?group.kind:['abcdefghijklmnopqrst','ABCD','write'][selected];
    const header=top(esc(unit.title),'Cô Nhung Anna · Học liệu miễn phí',back);
    const menu=`<nav class="learn-segments" aria-label="Chọn phần bài tập">${groups.map((item,i)=>
      `<a href="${root}/${unit.id}/${i+1}" ${selected===i?'aria-current="page"':''}>${esc(item.title)}</a>`).join('')}</nav>`;
    const question=`<section class="panel"><h2>${esc(group.title)}</h2><p><a href="${esc(mediaURL(unit.pdf))}" target="_blank" rel="noopener">Xem toàn bộ đề PDF ↗</a></p>${listening?`<audio preload="none" controls src="${esc(mediaURL(group.audio))}"></audio>`:''}${pdf(unit.pdf,group.pages)}</section>`;
    const review=state.done?(listening?reveal('Mở transcript và đáp án gốc',unit.keyPdf,group.transcript)+reveal('Mở toàn bộ đáp án · transcript',unit.keyPdf,unit.fullKey):
      reveal('Mở bảng đáp án và lời giải gốc',unit.pdf,unit.key)):'';
    const theory=listening?'':reveal('Từ vựng trong tài liệu gốc',unit.pdf,unit.theory);
    const form=`<form id="toeic-practice-form" data-key="${esc(key)}" class="panel"><h2>Phiếu trả lời</h2>${!listening&&selected!==1?'<p>Đối chiếu phiếu của bạn với đáp án gốc sau khi nộp.</p>':''}
      ${sheet(group.keys,key,kind,listening?kind!=='write':group.verified)}
      <button class="primary" name="action" value="${state.done?'reset':'submit'}">${state.done?'Làm lại':'Nộp để xem đáp án'}</button></form>`;
    queueMicrotask(()=>{const current=document.querySelector('.toeic-practice');if(current)void draw(current.querySelector('.toeic-pdf'));});
    return header+menu+`<div class="toeic-practice">${question}${form}${review}${theory}</div>`;
  };
}
