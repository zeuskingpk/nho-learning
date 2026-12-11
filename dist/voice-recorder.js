export function createVoiceRecorder({media=globalThis.navigator?.mediaDevices, Recorder=globalThis.MediaRecorder,
  changed=()=>{}, now=Date.now, timer=setTimeout, clear=clearTimeout}={}){
  let active=null;
  const supported=!!(media?.getUserMedia&&Recorder);
  const release=stream=>stream?.getTracks().forEach(track=>track.stop());
  function finish(session,error,take){
    if(active!==session)return;
    clear(session.timeout);
    release(session.stream);
    active=null;
    changed('idle');
    session.resolve({error,take});
  }
  async function request(session){
    let stream;
    try {
      stream=await media.getUserMedia({audio:true});
      if(active!==session||session.cancelled){release(stream);finish(session);return;}
      session.stream=stream;
      const recorder=session.recorder=new Recorder(stream,{audioBitsPerSecond:48000});
      const chunks=[];
      let bytes=0;
      recorder.ondataavailable=({data})=>{
        if(active!==session||!data.size||session.overflow)return;
        bytes+=data.size;
        if(bytes>4*1024*1024){session.overflow=true;stop();return;}
        chunks.push(data);
      };
      recorder.onerror=()=>finish(session,'Thiết bị gặp lỗi khi ghi âm. Hãy thử lại.');
      recorder.onstop=()=>{
        if(session.overflow){finish(session,'Bản ghi vượt quá 4 MB. Hãy ghi đoạn ngắn hơn.');return;}
        const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0]?.type||'audio/webm'});
        if(!blob.size){finish(session,'Chưa thu được âm thanh. Hãy thử lại.');return;}
        const seconds=Math.max(1,Math.min(120,Math.round(((session.ended??now())-session.started)/1000)));
        finish(session,undefined,{blob,seconds});
      };
      recorder.start(1000);
      session.started=now();
      session.timeout=timer(stop,120000);
      changed('recording');
    }catch(error){
      finish(session,session.cancelled?undefined:error?.name==='NotAllowedError'?'Hãy cho phép truy cập micro rồi thử lại.':'Không mở được micro. Kiểm tra thiết bị và thử lại.');
    }
  }
  function stop(){
    const session=active;
    if(!session)return;
    if(!session.recorder){session.cancelled=true;return;}
    if(session.recorder.state==='inactive')return;
    clear(session.timeout);
    session.ended=now();
    changed('stopping');
    try{session.recorder.stop();release(session.stream);session.stream=null;}
    catch{finish(session,'Không thể hoàn tất bản ghi. Hãy thử lại.');}
  }
  function start(){
    if(!supported||active)return Promise.resolve({error:'Micro chưa sẵn sàng.'});
    return new Promise(resolve=>{
      const session=active={resolve};
      changed('requesting');
      void request(session);
    });
  }
  return {supported,start,stop};
}

let voiceDb;
function database(){
  voiceDb??=new Promise((resolve,reject)=>{
    const request=indexedDB.open('nho-voice',1);
    request.onupgradeneeded=()=>{
      request.result.createObjectStore('takes',{keyPath:'id'}).createIndex('lessonId','lessonId');
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  }).catch(error=>{voiceDb=undefined;throw error;});
  return voiceDb;
}
async function voiceTransaction(mode,operation){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('takes',mode);
    const request=operation(tx.objectStore('takes'));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error||new Error('Không lưu được bản ghi.'));
  });
}
export const saveTake=take=>voiceTransaction('readwrite',store=>store.add(take));
export const getTake=id=>voiceTransaction('readonly',store=>store.get(id));
export const latestTake=lessonId=>voiceTransaction('readonly',store=>store.index('lessonId').getAllKeys(lessonId)).then(async ids=>{
  if(!ids.length)return;
  // IDs start with the recording time so the index orders takes chronologically.
  return getTake(ids.at(-1));
});
