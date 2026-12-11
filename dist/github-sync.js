import {nativeInitialConfig,nativeConfig,nativePublished} from './native-host.js';
import {mergeGitHubAuthority} from './github-authority.js';
import {writeSnapshot} from './sync-store.js';
import {companionStats} from './companion-core.js';
import {readKey,isCurrentSnapshot,listBackups} from './sync-store.js';
import {same} from './sync-core.js';
import {githubConfigKey,githubMetaKey,putGitHubConfig,acknowledgeGitHub} from './github-store.js';
import {validGitHubConfig,githubScope,githubPlan,mergeGitHubSnapshots,createGitHubTransport} from './github-core.js';
export function createGitHubSync({getDB,getState,apply,refreshLocal,canApply,validate,normalize=s=>s,esc,confirmAction,toast,onConnectionChange,otherBusy}){
 let config=null,transport=null,running=false,timer=null,firstQueued=null,status='Chưa kết nối GitHub',issue='',remote=null,stopped=false,pendingRemote=null;
 const connected=()=>!!config;
 const count=s=>s?`${s.decks.length} bộ · ${s.cards.length} thẻ · ${s.logs.length} lượt học · ${companionStats(s).xp} EXP · ${companionStats(s).streak} ngày lửa`:'Chưa có dữ liệu';
 function panel(){
  const intro='<h2>Một bản chung trên GitHub</h2><p>Máy tính và điện thoại cùng dùng dữ liệu trong kho riêng tư. Thẻ, bài tập, tiến độ, EXP và chuỗi lửa tự cập nhật; không cần chọn bản máy hay bản GitHub.</p>';
  if(!config)return intro+`<p><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">Tạo khóa GitHub cho thiết bị này ↗</a></p><form id="github-connect"><label>Tài khoản GitHub<input name="owner" value="zeuskingpk" autocomplete="off" required></label><label>Kho dữ liệu riêng tư<input name="repo" value="nho-data" autocomplete="off" required></label><label>Khóa truy cập GitHub<input name="token" type="password" autocomplete="off" spellcheck="false" required placeholder="Dán khóa chỉ có quyền truy cập nho-data"></label><p class="sub">Dùng khóa fine-grained, chọn duy nhất kho nho-data và quyền Contents: Read and write. Khóa được lưu riêng trên trình duyệt này, không nằm trong bản sao dữ liệu hay mã nguồn. Khi khóa hết hạn hoặc bị thu hồi, cần kết nối lại.</p><button class="primary" ${running?'disabled':''}>Kết nối & đồng bộ</button></form><p data-github-status role="status">${esc(status)}</p><p class="cloud-error">${esc(issue)}</p>`;
  return intro+`<p>Kho dữ liệu chung: <b>${esc(config.owner+'/'+config.repo)}</b></p><p data-github-status role="status">${esc(status)}</p><p class="cloud-error">${esc(issue)}</p><p class="sub">${count(remote?.payload||getState())}</p><div class="actions"><button data-github="sync" ${running?'disabled':''}>Cập nhật ngay</button><button data-github="backups">Tải bản bảo vệ</button><button data-github="disconnect" ${running?'disabled':''}>Ngắt kết nối thiết bị này</button></div><p class="sub">Tự gửi sau khoảng 2 giây ngừng thao tác, tối đa 10 giây khi học liên tục; kiểm tra cập nhật mỗi 15 giây khi mở web. Lượt học vẫn được gửi trong lúc làm bài. Nội dung nhận về tự áp dụng khi kết thúc câu đang học hoặc rời màn hình soạn.</p><p class="sub">Mất mạng vẫn học được: máy chỉ giữ dữ liệu tạm và hàng chờ gửi. Khi có mạng sẽ tự gửi tiếp. Nếu cùng sửa một nội dung khác nhau, ưu tiên nội dung trên GitHub; lịch sử học được ghép và dữ liệu trước khi ghép được giữ trong bản bảo vệ. Mỗi thiết bị cần kết nối kho này một lần.</p>`;
 }
 function paint(){window.dispatchEvent(new CustomEvent('nho-github-status',{detail:{connected:!!config,running,status,issue,choice:false,pending:firstQueued!==null}}));const target=document.querySelector('#github-panel');if(!target)return;if(target.contains(document.activeElement)&&document.activeElement.matches('input')){const label=target.querySelector('[data-github-status]');if(label)label.textContent=status;return;}target.innerHTML=panel();}
 function fail(e){status='Chưa đồng bộ · dữ liệu trên thiết bị vẫn còn';issue=e?.message||'Không kết nối được GitHub. Có mạng web sẽ thử lại.';paint();}
 async function configMatches(c){return same(c,await readKey(getDB(),githubConfigKey));}
 async function perform(){
  const c=config,scope=githubScope(c),api=transport;
  if(!await configMatches(c))return;
  const local=structuredClone(getState());
  if(!await isCurrentSnapshot(getDB(),local)){if(canApply())await refreshLocal(local);schedule();return;}
  const found=await api.read();if(found)validate(found.payload);remote=found;
  if(!same(config,c)||!await configMatches(c)||!same(getState(),local)){schedule();return;}
  const meta=await readKey(getDB(),githubMetaKey),plan=githubPlan(local,remote,meta,scope);
  let fallback=false;let target=plan==='push'?local:remote.payload;
  if(plan==='merge'){const merged=mergeGitHubSnapshots(meta?.base,local,remote.payload);fallback=!merged;target=merged||mergeGitHubAuthority(meta?.base,local,remote.payload);}
  target=normalize(target);validate(target);
  // Protect both inputs before automatically resolving conflicts or replacing the cache.
  if(!same(target,local)&&(fallback||!meta||meta.owner!==scope)&&!(pendingRemote&&same(pendingRemote.local,local)&&same(pendingRemote.remote.payload,target)))await writeSnapshot(getDB(),local,{expected:local,backup:{local,remote:remote?.payload||null,time:Date.now(),reason:'github-automatic'}});
  if(!await isCurrentSnapshot(getDB(),local)||!await configMatches(c)||!same(getState(),local)){schedule();return;}
  if(!remote||!same(target,remote.payload)){
   const revision=await api.push(target,remote?.revision);remote={revision,payload:target};
  }
  if(!same(config,c)||!await configMatches(c))return;
  // Refreshing the widget may wait behind Android background work. The shared snapshot is already written.
  void nativePublished(remote.payload).catch(()=>{});
  const baseline={owner:scope,revision:remote.revision,base:remote.payload};
  if(!same(getState(),local)||!await isCurrentSnapshot(getDB(),local)){schedule();return;}
  if(!same(local,remote.payload)){
   if(!canApply()){pendingRemote={config:c,local,remote:structuredClone(remote)};status='Đã gửi lên GitHub · nội dung mới sẽ hiện sau câu đang học';return;}
   await apply(structuredClone(remote.payload),{expected:local,metaKey:githubMetaKey,meta:baseline});
   if(!same(getState(),remote.payload))schedule();
  }else await acknowledgeGitHub(getDB(),baseline,meta);
  pendingRemote=null;issue='';status='Đã đồng bộ lúc '+new Date().toLocaleTimeString('vi-VN')+' · '+count(remote.payload);
 }
 async function flush(){
  if(running||!pendingRemote||!canApply())return;
  running=true;
  try{
   const pending=pendingRemote;if(!same(config,pending.config)||!await configMatches(config)){pendingRemote=null;return;}
   const local=structuredClone(getState());if(!await isCurrentSnapshot(getDB(),local))return;
   const merged=mergeGitHubSnapshots(pending.local,local,pending.remote.payload);
   const target=normalize(merged||mergeGitHubAuthority(pending.local,local,pending.remote.payload));validate(target);
   await apply(target,{expected:local,metaKey:githubMetaKey,meta:{owner:githubScope(config),revision:pending.remote.revision,base:pending.remote.payload},...(!merged?{backup:{local,remote:pending.remote.payload,time:Date.now(),reason:'github-boundary'}}:{})});pendingRemote=null;
  }catch(e){fail(e);}finally{running=false;schedule();paint();}
 }
 async function sync(){
  if(running||!config||stopped)return;clearTimeout(timer);timer=null;firstQueued=null;running=true;status='Đang cập nhật dữ liệu chung trên GitHub…';issue='';paint();
  try{if(navigator.locks)await navigator.locks.request('nho-cloud-sync',()=>perform());else await perform();}catch(e){fail(e);if([409,422].includes(e.status))schedule();}finally{running=false;arm();paint();}
 }
 function arm(){
  clearTimeout(timer);
  timer=null;
  if(running||!config||stopped||firstQueued===null)return;
  const delay=Math.max(0,Math.min(2000,10000-(Date.now()-firstQueued)));
  timer=setTimeout(()=>{timer=null;void sync();},delay);
 }
 function schedule(){
  if(!config||stopped)return;
  firstQueued??=Date.now();
  arm();
  paint();
 }
 async function init(){config=await readKey(getDB(),githubConfigKey);if(!validGitHubConfig(config))config=null;try{const native=await nativeInitialConfig();if(!config&&validGitHubConfig(native?.config)){config=native.config;await putGitHubConfig(getDB(),config);}if(config)await nativeConfig(config);}catch{}if(config){transport=createGitHubTransport(config);status='Đã kết nối · đang kiểm tra dữ liệu';schedule();}paint();}
 document.addEventListener('submit',async e=>{
  if(e.target.id!=='github-connect')return;e.preventDefault();if(running)return;
  if(otherBusy()){toast('Đồng bộ email đang chạy. Chờ vài giây rồi kết nối lại.');return;}
  const form=e.target,values=new FormData(form),candidate={owner:String(values.get('owner')).trim(),repo:String(values.get('repo')).trim(),token:String(values.get('token')).trim()};
  running=true;try{const api=createGitHubTransport(candidate);await api.repository();await putGitHubConfig(getDB(),candidate);try{await nativeConfig(candidate);}catch(e){toast(e.message);}config=candidate;transport=api;stopped=false;remote=null;form.reset();onConnectionChange();schedule();status='Đã kết nối kho riêng tư · đang chờ đồng bộ';issue='';}catch(error){fail(error);}finally{running=false;paint();}
 });
 document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-github]');if(!button)return;
  const action=button.dataset.github;
  if(action==='sync')await sync();
  if(action==='backups'){const copies=await listBackups(getDB()),url=URL.createObjectURL(new Blob([JSON.stringify(copies,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='nho-ban-bao-ve.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  if(action==='disconnect'&&!running){await putGitHubConfig(getDB(),null);try{await nativeConfig(null);}catch(e){toast(e.message);}config=null;transport=null;pendingRemote=null;stopped=true;clearTimeout(timer);timer=null;firstQueued=null;status='Đã ngắt kết nối. Dữ liệu học vẫn còn trên thiết bị.';issue='';onConnectionChange();paint();}
 });
 async function refreshConfig(){const stored=await readKey(getDB(),githubConfigKey);if(!same(stored,config)&&!(stored===undefined&&config===null)){config=validGitHubConfig(stored)?stored:null;transport=config?createGitHubTransport(config):null;stopped=false;onConnectionChange();paint();}schedule();}
 window.addEventListener('online',refreshConfig);window.addEventListener('focus',refreshConfig);window.addEventListener('hashchange',schedule);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshConfig().catch(fail);else if(firstQueued!==null)void sync();});
 setInterval(()=>{if(document.visibilityState==='visible')refreshConfig().then(()=>sync()).catch(fail);},15000);
 return {panel,paint,init,schedule,sync,flush,connected,isRunning:()=>running};
}
