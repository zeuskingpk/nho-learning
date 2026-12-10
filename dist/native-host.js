// Only the app's packaged origin can see this narrowly scoped native channel.
export const appOrigin='https://appassets.androidplatform.net';
export const inAndroid=()=>globalThis.location?.origin===appOrigin;
export const hasNative=()=>inAndroid()&&typeof globalThis.NhoNative?.postMessage==='function';
let sequence=0,attached=false;
const waiting=new Map();
export function nativeCall(action,data={}){
 if(!hasNative())return Promise.resolve(null);
 if(!attached){attached=true;globalThis.NhoNative.onmessage=e=>{try{const result=JSON.parse(e.data),p=waiting.get(result.id);if(!p)return;waiting.delete(result.id);clearTimeout(p.timer);result.error?p.reject(Error(result.error)):p.resolve(result.data);}catch{}};}
 return new Promise((resolve,reject)=>{const id=String(++sequence),timer=setTimeout(()=>{waiting.delete(id);reject(Error('Ứng dụng chưa phản hồi. Hãy thử lại.'));},30000);waiting.set(id,{resolve,reject,timer});globalThis.NhoNative.postMessage(JSON.stringify({id,action,data}));});
}
export async function nativeInitialConfig(){return hasNative()?nativeCall('bootstrap'):null;}
export async function nativeConfig(config){if(hasNative())await nativeCall('config',{config});}
export async function nativePublished(payload){if(hasNative())await nativeCall('published',{payload});}
export function installNativeUI({toast}){
 if(!inAndroid())return;
 document.documentElement.classList.add('native-app');
 document.addEventListener('click',async e=>{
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
