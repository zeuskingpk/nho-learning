// Only the app's packaged origin can see this narrowly scoped native channel.
export const appOrigin='https://appassets.androidplatform.net';
export const inAndroid=()=>globalThis.location?.origin===appOrigin;
export const hasNative=()=>inAndroid()&&typeof globalThis.NhoNative?.postMessage==='function';
let sequence=0,attached=false;
const waiting=new Map();
export function nativeCall(action,data={},timeout=30000){
 if(!hasNative())return Promise.resolve(null);
 if(!attached){attached=true;globalThis.NhoNative.onmessage=e=>{try{const result=JSON.parse(e.data),p=waiting.get(result.id);if(!p)return;waiting.delete(result.id);clearTimeout(p.timer);result.error?p.reject(Error(result.error)):p.resolve(result.data);}catch{}};}
 return new Promise((resolve,reject)=>{const id=String(++sequence),timer=setTimeout(()=>{waiting.delete(id);reject(Error('Ứng dụng chưa phản hồi. Hãy thử lại.'));},timeout);waiting.set(id,{resolve,reject,timer});globalThis.NhoNative.postMessage(JSON.stringify({id,action,data}));});
}
export async function nativeInitialConfig(){return hasNative()?nativeCall('bootstrap'):null;}
export async function nativeConfig(config){if(hasNative())await nativeCall('config',{config});}
export async function nativePublished(payload){if(hasNative())await nativeCall('published',{payload});}
export function installNativeUI({toast}){
 if(!inAndroid())return;
 document.documentElement.classList.add('native-app');
 let updateInProgress=false;
 document.addEventListener('click',async e=>{
  if(e.target.closest('#manual-app-update')){
   if(updateInProgress)return;
   const status=text=>{const node=document.querySelector('#manual-app-update-status');if(node)node.textContent=text;};
   const button=e.target.closest('#manual-app-update');
   updateInProgress=true;
   button.disabled=true;
   status('Đang kiểm tra và tải bản cập nhật…');
   try{
    const info=await nativeInitialConfig();
    if(!info?.capabilities?.manualUpdate){
     status('Cài bản Android 2.4.0 để bật nút cập nhật trong app.');
     document.querySelector('#manual-app-update-download')?.removeAttribute('hidden');
     return;
    }
    const result=await nativeCall('checkUpdate',{},90000);
    if(result==='ready'){
     status('Đã tải bản mới. Đang áp dụng…');
     if(await nativeCall('applyUpdate')!==true)status('Bản mới đã sẵn sàng. Hãy lưu các thay đổi đang mở rồi bấm Cập nhật ứng dụng.');
    }else if(result==='unsupported'){
     status('Bản cập nhật cần phiên bản Android mới hơn của Nhớ.');
     document.querySelector('#manual-app-update-download')?.removeAttribute('hidden');
    }else if(result==='current')status('Ứng dụng đã dùng bản mới nhất.');
    else if(result==='reverted')status('Bản mới chưa khởi động được. Nhớ đang dùng lại bản trước.');
    else status('Chưa tải được bản cập nhật. Kiểm tra mạng rồi thử lại.');
   }catch(error){status(error.message);}
   finally{
    updateInProgress=false;
    const current=document.querySelector('#manual-app-update');
    if(current)current.disabled=false;
   }
   return;
  }
  const button=e.target.closest('[data-native]');
  if(button){e.preventDefault();try{await nativeCall(button.dataset.native);}catch(error){toast(error.message);}return;}
  const a=e.target.closest('a');if(!a)return;const url=new URL(a.href,location.href);
  if(a.hasAttribute('download')&&url.protocol==='blob:'){
   e.preventDefault();try{const blob=await (await fetch(a.href)).blob();if(blob.size>20*1024*1024)throw Error('Bản sao lưu vượt 20 MB.');const bytes=new Uint8Array(await blob.arrayBuffer());let text='';for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768));await nativeCall('saveFile',{name:a.download||'nho-sao-luu.json',mime:blob.type||'application/json',base64:btoa(text)});}catch(error){toast(error.message);}return;
  }
  if(url.protocol==='https:'&&url.origin!==appOrigin){e.preventDefault();nativeCall('external',{url:url.href}).catch(error=>toast(error.message));}
 },true);
 // Programmatic download links are often detached from document; capture their click too.
 const original=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download')&&this.href.startsWith('blob:')&&!this.isConnected){this.hidden=true;document.body.append(this);original.call(this);this.remove();}else original.call(this);};
}
