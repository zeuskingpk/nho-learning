import {same,canonical} from './sync-core.js';
import {mergeIndependent,untouchedCatalog} from './sync-auto.js';
import {recordAnswer} from './adaptive.js';
export const githubFile='nho-data.json';
export function validGitHubConfig(c){return !!c&&/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(c.owner||'')&&/^[a-zA-Z0-9._-]{1,100}$/.test(c.repo||'')&&typeof c.token==='string'&&c.token.length>=20&&!/\s/.test(c.token);}
export const githubScope=c=>'github:'+c.owner.toLowerCase()+'/'+c.repo.toLowerCase();
export function githubPlan(local,remote,meta,scope){
 if(remote&&same(local,remote.payload))return 'equal';
 if(!meta){if(!remote)return 'push';return untouchedCatalog(local)?'pull':'merge';}
 if(meta.owner!==scope)return remote?'pull':'push';
 if(!remote)return 'push';
 const dirty=!same(local,meta.base);
 return remote.revision===meta.revision?(dirty?'push':'equal'):(dirty?'merge':'pull');
}
const progress=new Set(['seen','due','ease','reps','interval','lapses','consecutiveLapses','schedulerVersion','proficiency']);
const content=c=>Object.fromEntries(Object.entries(c).filter(([k])=>!progress.has(k)));
const logKey=l=>l.eventId||canonical(l);
export function mergeGitHubSnapshots(base,local,remote){
 const independent=mergeIndependent(base,local,remote);if(independent)return independent;
 if(!base)return null;
 const bm=new Map(base.cards.map(c=>[c.id,c])),lm=new Map(local.cards.map(c=>[c.id,c])),rm=new Map(remote.cards.map(c=>[c.id,c]));
 const baseLogs=new Map(base.logs.map(l=>[logKey(l),l])),allLogs=new Map();
 for(const logs of [local.logs,remote.logs]){
  const keys=new Map(logs.map(l=>[logKey(l),l]));
  for(const [k,l]of baseLogs)if(!keys.has(k)||!same(keys.get(k),l))return null;
  for(const l of logs){const key=logKey(l);if(allLogs.has(key)&&!same(allLogs.get(key),l))return null;allLogs.set(key,l);}
 }
 const delta=[...allLogs].filter(([k])=>!baseLogs.has(k)).map(([,l])=>l).sort((a,b)=>a.time-b.time||logKey(a).localeCompare(logKey(b)));
 const left=structuredClone(local),right=structuredClone(remote);
 for(const [id,b]of bm){const l=lm.get(id),r=rm.get(id);if(!l||!r||same(l,r)||same(b,l)||same(b,r))continue;
  if(!same(content(b),content(l))||!same(content(b),content(r)))return null;
  const additions=delta.filter(e=>e.cardId===id);
  if(!additions.length||additions.some(e=>e.scheduler!=='adaptive'||typeof e.correct!=='boolean'||!['flash','write','mcq'].includes(e.format)))return null;
  // Replay only when each branch's changed progress is fully explained by its logs.
  const replay=logs=>logs.filter(e=>e.cardId===id&&!baseLogs.has(logKey(e))).sort((a,b)=>a.time-b.time||logKey(a).localeCompare(logKey(b))).reduce((c,e)=>recordAnswer(c,{correct:e.correct,format:e.format,optionCount:e.optionCount??4,now:e.time}),b);
  if(!same(replay(local.logs),l)||!same(replay(remote.logs),r))return null;
  const merged=replay(delta);left.cards[left.cards.findIndex(c=>c.id===id)]=merged;right.cards[right.cards.findIndex(c=>c.id===id)]=merged;
 }
 return mergeIndependent(base,left,right);
}
export function createGitHubTransport(config,fetcher=fetch){
 if(!validGitHubConfig(config))throw Error('Tên tài khoản, kho hoặc khóa GitHub chưa hợp lệ.');
 const root='https://api.github.com/repos/'+encodeURIComponent(config.owner)+'/'+encodeURIComponent(config.repo);
 async function request(path='',options={}){
  const {accept,...rest}=options;
  const response=await fetcher(root+path,{...rest,cache:'no-store',redirect:'error',headers:{Accept:accept||'application/vnd.github+json',Authorization:'Bearer '+config.token,'X-GitHub-Api-Version':'2022-11-28',...(rest.body?{'Content-Type':'application/json'}:{})}});
  if(response.status===404&&path.startsWith('/contents/'))return null;
  if(!response.ok){const error=Error(response.status===401?'Khóa GitHub không còn hợp lệ. Hãy kết nối lại.':response.status===403?'GitHub từ chối yêu cầu. Kiểm tra quyền Contents: Read and write hoặc thử lại sau nếu hết hạn mức API.':response.status===404?'Không tìm thấy kho riêng tư hoặc khóa chưa được cấp quyền truy cập.':[409,422].includes(response.status)?'Thiết bị khác vừa cập nhật. Web sẽ đọc và ghép lại.':'Không kết nối được GitHub ('+response.status+').');error.status=response.status;throw error;}
  return response;
 }
 async function repository(){const response=await request(),repo=await response.json();if(repo.private!==true)throw Error('Kho dữ liệu phải là riêng tư (Private). Không tải dữ liệu học lên kho công khai.');return repo;}
 async function read(){
  const repo=await repository(),branch=repo.default_branch||'main',path='/contents/'+githubFile+'?ref='+encodeURIComponent(branch);
  const response=await request(path);if(!response)return null;
  const file=await response.json();if(file.type!=='file'||!file.sha||file.size>20000000)throw Error('Tệp đồng bộ không hợp lệ hoặc vượt 20 MB.');
  let raw;if(file.encoding==='base64'){const bytes=Uint8Array.from(atob(file.content.replace(/\s/g,'')),c=>c.charCodeAt(0));raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}else{const blobResponse=await request('/git/blobs/'+encodeURIComponent(file.sha)),blob=await blobResponse.json();if(blob.encoding!=='base64'||blob.size>20000000)throw Error('Tệp đồng bộ không hợp lệ.');raw=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(blob.content.replace(/\s/g,'')),c=>c.charCodeAt(0))); }
  const data=JSON.parse(raw);if(data.schema!==1||!data.payload)throw Error('Tệp trên GitHub không đúng định dạng Nhớ.');
  return {revision:file.sha,payload:data.payload};
 }
 async function push(payload,revision){
  const repo=await repository(),json=JSON.stringify({schema:1,payload}),bytes=new TextEncoder().encode(json);
  if(bytes.length>20000000)throw Error('Dữ liệu vượt 20 MB. Giảm dung lượng tệp bài tập trước khi đồng bộ.');
  let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
  const response=await request('/contents/'+githubFile,{method:'PUT',body:JSON.stringify({message:'Đồng bộ dữ liệu học Nhớ',content:btoa(binary),branch:repo.default_branch||'main',...(revision?{sha:revision}:{})})});
  if(!response)throw Error('Không lưu được tệp dữ liệu.');const result=await response.json();if(!result.content?.sha)throw Error('GitHub chưa xác nhận bản lưu.');return result.content.sha;
 }
 return {read,push,repository};
}
