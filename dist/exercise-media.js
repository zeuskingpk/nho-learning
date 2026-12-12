// Audio and transcripts stay in a separate, device-local database.
const audioTypes=/\.(mp3|m4a|wav|ogg|opus|aac|flac)$/i;
const transcriptTypes=/\.(txt|pdf)$/i;

export function listeningRange(first,last,total){
  const start=Number(first),end=Number(last);
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end<start||end>total)throw Error('Khoảng câu không hợp lệ.');
  return {start,end};
}
function open(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('nho-exercise-media',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('tracks');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function transact(mode,action){
  const db=await open();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('tracks',mode),request=action(tx.objectStore('tracks'));
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=()=>reject(tx.error||Error('Không lưu được tệp trên thiết bị.'));
    });
  }finally{db.close();}
}
export function createExerciseMedia({toast,esc}){
  let generation=0;
  const urls=[];
  function objectURL(blob){
    const url=URL.createObjectURL(blob);
    urls.push(url);
    return url;
  }
  function reset(){
    generation++;
    for(const url of urls.splice(0))URL.revokeObjectURL(url);
  }
  const get=id=>transact('readonly',store=>store.get(id));
  const remove=id=>transact('readwrite',store=>store.delete(id));
  function settings(exam){
    return `<section class="panel"><h2>Audio và transcript gốc</h2>
      <p>Chọn tệp gốc và khoảng câu tương ứng trong bài. Tệp được lưu riêng trên thiết bị này.</p>
      <form id="ex-media-form" data-exam="${esc(exam.id)}" data-total="${exam.questions.length}">
        <div class="exercise-fields"><label>Từ câu<input name="first" type="number" min="1" max="${exam.questions.length}" required></label>
        <label>Đến câu<input name="last" type="number" min="1" max="${exam.questions.length}" required></label></div>
        <label>Audio gốc<input type="file" name="audio" accept=".mp3,.m4a,.wav,.ogg,.opus,.aac,.flac,audio/*" required></label>
        <label>Transcript gốc (TXT hoặc PDF)<input type="file" name="transcript" accept=".txt,.pdf"></label>
        <button class="primary">Lưu tệp cho khoảng câu</button></form>
      <ul data-ex-media-list="${esc(exam.id)}"></ul></section>`;
  }
  function slot(exam,index,done){
    return `<div data-ex-media="${esc(exam.id)}" data-media-index="${index}" data-media-done="${done}" hidden></div>`;
  }
  async function hydrate(){
    reset();
    const current=generation,form=document.querySelector('[data-ex-media-list]');
    const slots=[...document.querySelectorAll('[data-ex-media]')];
    const id=form?.dataset.exMediaList||slots[0]?.dataset.exMedia;
    if(!id)return;
    try{
      const tracks=(await get(id))||[];
      if(generation!==current)return;
      if(form)form.innerHTML=tracks.map(track=>`<li>Câu ${track.start}–${track.end} · ${esc(track.audio.name)}${track.transcript?' · Có transcript':''}
        <button type="button" data-ex-media-delete="${track.start}">Gỡ</button></li>`).join('');
      for(const el of slots){
        const track=tracks.find(row=>row.start===Number(el.dataset.mediaIndex));
        if(!track)continue;
        el.hidden=false;
        el.innerHTML=`<p>Audio gốc cho câu ${track.start}–${track.end}</p><audio controls preload="none" src="${objectURL(track.audio)}"></audio>`;
        if(el.dataset.mediaDone==='true'&&track.transcript){
          const detail=document.createElement('details'),summary=document.createElement('summary');
          summary.textContent='Transcript gốc';
          detail.append(summary);
          const file=track.transcript;
          if(/\.pdf$/i.test(file.name)){
            const pointer=document.createElement('iframe');
            pointer.title='Transcript gốc';
            pointer.src=objectURL(new Blob([file],{type:'application/pdf'}));
            pointer.loading='lazy';
            pointer.style.cssText='width:100%;min-height:380px';
            detail.append(pointer);
          }else{
            const transcript=document.createElement('pre');
            transcript.style.whiteSpace='pre-wrap';
            transcript.textContent=await file.text();
            detail.append(transcript);
          }
          if(generation===current)el.append(detail);
        }
      }
    }catch{if(generation===current)toast('Không mở được tệp bài nghe trên thiết bị này.');}
  }
  document.addEventListener('submit',async event=>{
    if(event.target.id!=='ex-media-form')return;
    event.preventDefault();
    const form=event.target, data=new FormData(form), id=form.dataset.exam;
    const button=form.querySelector('button');
    button.disabled=true;
    try{
      const range=listeningRange(data.get('first'),data.get('last'),Number(form.dataset.total));
      const audio=data.get('audio'),transcript=data.get('transcript');
      if(!audio?.size||!audioTypes.test(audio.name)||audio.size>100*1024*1024)throw Error('Chọn tệp audio tối đa 100 MB.');
      if(transcript?.size&&(!transcriptTypes.test(transcript.name)||transcript.size>10*1024*1024))throw Error('Transcript phải là TXT hoặc PDF tối đa 10 MB.');
      const existing=(await get(id))||[];
      const rest=existing.filter(row=>row.start!==range.start||row.end!==range.end);
      if(rest.some(row=>row.start<=range.end&&range.start<=row.end))throw Error('Khoảng câu bị trùng với một tệp đã lưu.');
      await transact('readwrite',store=>store.put([...rest,{...range,audio,transcript:transcript?.size?transcript:null}].sort((a,b)=>a.start-b.start),id));
      form.reset();
      toast('Đã lưu audio và transcript trên thiết bị.');
      await hydrate();
    }catch(error){toast(error.message);}
    finally{button.disabled=false;}
  });
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-ex-media-delete]');
    if(!button)return;
    const id=button.closest('[data-ex-media-list]').dataset.exMediaList;
    try{
      const tracks=(await get(id))||[];
      await transact('readwrite',store=>store.put(tracks.filter(row=>row.start!==Number(button.dataset.exMediaDelete)),id));
      await hydrate();
    }catch{toast('Không gỡ được tệp trên thiết bị này.');}
  });
  return {settings,slot,hydrate,remove};
}
