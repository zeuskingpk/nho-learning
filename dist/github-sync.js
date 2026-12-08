import {companionStats} from './companion-core.js';
import {readKey,isCurrentSnapshot,listBackups} from './sync-store.js';
import {same} from './sync-core.js';
import {githubConfigKey,githubMetaKey,putGitHubConfig,acknowledgeGitHub} from './github-store.js';
import {validGitHubConfig,githubScope,githubPlan,mergeGitHubSnapshots,createGitHubTransport} from './github-core.js';
export function createGitHubSync({getDB,getState,apply,refreshLocal,canApply,validate,esc,confirmAction,toast,onConnectionChange,otherBusy}){
 let config=null,transport=null,running=false,timer=null,firstQueued=0,status='Chưa kết nối GitHub',issue='',choice=false,remote=null,stopped=false;
 const connected=()=>!!config;
 const count=s=>s?`${s.decks.length} bộ · ${s.cards.length} thẻ · ${s.logs.length} lượt học · ${companionStats(s).xp} EXP · ${companionStats(s).streak} ngày lửa`:'Chưa có dữ liệu';
 function panel(){
  const intro='<h2>Đồng bộ qua GitHub</h2><p>Tự lưu bộ thẻ, bài tập, tiến độ, EXP tiếng Anh, từ đã thuần thục và chuỗi lửa vào kho riêng tư. Kết nối một lần trên mỗi thiết bị; không cần email đăng nhập mỗi buổi học.</p>';
  if(!config)return intro+`<p><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">Tạo khóa GitHub cho thiết bị này ↗</a></p><form id="github-connect"><label>Tài khoản GitHub<input name="owner" value="zeuskingpk" autocomplete="off" required></label><label>Kho dữ liệu riêng tư<input name="repo" value="nho-data" autocomplete="off" required></label><label>Khóa truy cập GitHub<input name="token" type="password" autocomplete="off" spellcheck="false" required placeholder="Dán khóa chỉ có quyền truy cập nho-data"></label><p class="sub">Dùng khóa fine-grained, chọn duy nhất kho nho-data và quyền Contents: Read and write. Khóa được lưu riêng trên trình duyệt này, không nằm trong bản sao dữ liệu hay mã nguồn. Khi khóa hết hạn hoặc bị thu hồi, cần kết nối lại.</p><button class="primary" ${running?'disabled':''}>Kết nối & đồng bộ</button></form><p data-github-status role="status">${esc(status)}</p><p class="cloud-error">${esc(issue)}</p>`;
  return intro+`<p>Kho riêng tư: <b>${esc(config.owner+'/'+config.repo)}</b></p><p data-github-status role="status">${esc(status)}</p><p class="cloud-error">${esc(issue)}</p><p class="sub">Trên thiết bị: ${count(getState())}${remote?' · Trên GitHub: '+count(remote.payload):''}</p><div class="actions"><button data-github="sync" ${running?'disabled':''}>Đồng bộ ngay</button><button data-github="backups">Tải bản bảo vệ</button><button data-github="disconnect" ${running?'disabled':''}>Ngắt kết nối thiết bị này</button></div>${choice?`<div class="cloud-choice"><h3>Cần chọn bản dữ liệu</h3><p>Thiết bị: ${count(getState())}</p><p>GitHub: ${count(remote?.payload)}</p><p class="sub">Chưa thể tự ghép an toàn. Hai bản sẽ được lưu bảo vệ trên thiết bị trước khi thay thế. Hãy kiểm tra số thẻ và lượt học trước khi chọn.</p><div class="actions"><button data-github="local" ${running?'disabled':''}>Dùng bản thiết bị</button>${remote?`<button data-github="remote" ${running?'disabled':''}>Dùng bản GitHub</button>`:''}</div></div>`:''}<p class="sub">Tự gửi sau khi bạn ngừng thao tác khoảng 5 giây, hoặc sau tối đa 30 giây khi học liên tục. Kiểm tra dữ liệu mới mỗi 30 giây khi mở web. Khi đang học hoặc soạn thẻ, bản nhận về sẽ áp dụng lúc bạn rời màn hình đó. Ngoại tuyến vẫn học được; có mạng sẽ gửi tiếp. Đồng bộ email tạm ngừng khi dùng GitHub.</p>`;
 }
 function paint(){window.dispatchEvent(new CustomEvent('nho-github-status',{detail:{connected:!!config,running,status,issue,choice,pending:!!firstQueued}}));const target=document.querySelector('#github-panel');if(!target)return;if(target.contains(document.activeElement)&&document.activeElement.matches('input')){const label=target.querySelector('[data-github-status]');if(label)label.textContent=status;return;}target.innerHTML=panel();}
 function fail(e){status='Chưa đồng bộ · dữ liệu trên thiết bị vẫn còn';issue=e?.message||'Không kết nối được GitHub. Có mạng web sẽ thử lại.';paint();}
 async function configMatches(c){return same(c,await readKey(getDB(),githubConfigKey));}
 async function perform(resolution){
  const c=config,scope=githubScope(c),api=transport;
  if(!await configMatches(c))return;
  const local=structuredClone(getState());
  if(!await isCurrentSnapshot(getDB(),local)){if(canApply())await refreshLocal(local);schedule();return;}
  const found=await api.read();if(found)validate(found.payload);remote=found;
  if(!same(config,c)||!await configMatches(c)||!same(getState(),local)){schedule();return;}
  const meta=await readKey(getDB(),githubMetaKey);let plan=githubPlan(local,remote,meta,scope);
  if(!resolution&&plan==='merge'){
   const merged=mergeGitHubSnapshots(meta.base,local,remote.payload);
   if(merged){if(!canApply()){status='Đã lưu trên máy · rời màn hình học để nhận và ghép dữ liệu mới';return;}
    validate(merged);await apply(merged,{expected:local,metaKey:githubMetaKey,meta:{owner:scope,revision:remote.revision,base:remote.payload},backup:{local,remote:remote.payload,time:Date.now(),reason:'github-merge'}});schedule();status='Đã ghép tiến độ · đang chờ gửi lên GitHub';return;
   }plan='conflict';
  }
  if(!resolution&&['choose','conflict'].includes(plan)){choice=true;status='Có dữ liệu khác nhau · cần chọn bản trước khi tiếp tục';return;}
  if((resolution||plan==='pull')&&!canApply()){status='Đã lưu trên máy · rời màn hình học để nhận dữ liệu mới';return;}
  if(resolution){
   const accepted=await confirmAction({title:resolution==='remote'?'Dùng dữ liệu trên GitHub?':'Đưa dữ liệu thiết bị lên GitHub?',message:count(resolution==='remote'?remote?.payload:local),detail:'Bản chọn sẽ dùng chung cho các thiết bị. Hai bản hiện tại được lưu bảo vệ trên máy này.',confirmLabel:'Dùng bản này',danger:false});if(!accepted)return;
   if(!same(config,c)||!await configMatches(c)||!same(local,getState())||!canApply())throw Error('Dữ liệu vừa thay đổi. Hãy đồng bộ lại.');
   await apply(local,{expected:local,backup:{local,remote:remote?.payload||null,time:Date.now(),reason:'github-choice'}});
  }
  if(resolution==='remote'||(!resolution&&plan==='pull')){
   if(!remote)throw Error('Kho chưa có dữ liệu để tải.');
   await apply(structuredClone(remote.payload),{expected:local,metaKey:githubMetaKey,meta:{owner:scope,revision:remote.revision,base:remote.payload},backup:{local,remote:remote.payload,time:Date.now(),reason:'github-pull'}});
  }else if(resolution==='local'||plan==='push'){
   if(!await isCurrentSnapshot(getDB(),local)||!await configMatches(c)){schedule();return;}
   const revision=await api.push(local,remote?.revision);await acknowledgeGitHub(getDB(),{owner:scope,revision,base:local},meta);
   remote={revision,payload:local};if(!same(local,getState()))schedule();
  }else if(plan==='equal'&&remote){await acknowledgeGitHub(getDB(),{owner:scope,revision:remote.revision,base:local},meta);}
  choice=false;issue='';status='Đã đồng bộ lúc '+new Date().toLocaleTimeString('vi-VN')+' · '+count(remote?.payload||local);
 }
 async function sync(resolution){
  if(running||!config||stopped)return;clearTimeout(timer);firstQueued=0;running=true;status='Đang đồng bộ với GitHub…';issue='';paint();
  try{if(navigator.locks)await navigator.locks.request('nho-cloud-sync',()=>perform(resolution));else await perform(resolution);}catch(e){fail(e);if([409,422].includes(e.status))schedule();}finally{running=false;paint();}
 }
 function schedule(){if(!config||stopped)return;if(!firstQueued)firstQueued=Date.now();clearTimeout(timer);timer=setTimeout(()=>sync(),Math.max(0,Math.min(5000,30000-(Date.now()-firstQueued))));paint();}
 async function init(){config=await readKey(getDB(),githubConfigKey);if(!validGitHubConfig(config))config=null;if(config){transport=createGitHubTransport(config);status='Đã kết nối · đang kiểm tra dữ liệu';schedule();}paint();}
 document.addEventListener('submit',async e=>{
  if(e.target.id!=='github-connect')return;e.preventDefault();if(running)return;
  if(otherBusy()){toast('Đồng bộ email đang chạy. Chờ vài giây rồi kết nối lại.');return;}
  const form=e.target,values=new FormData(form),candidate={owner:String(values.get('owner')).trim(),repo:String(values.get('repo')).trim(),token:String(values.get('token')).trim()};
  running=true;try{const api=createGitHubTransport(candidate);await api.repository();await putGitHubConfig(getDB(),candidate);config=candidate;transport=api;stopped=false;choice=false;remote=null;form.reset();onConnectionChange();schedule();status='Đã kết nối kho riêng tư · đang chờ đồng bộ';issue='';}catch(error){fail(error);}finally{running=false;paint();}
 });
 document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-github]');if(!button)return;
  const action=button.dataset.github;
  if(action==='sync')await sync();
  if(action==='local'||action==='remote')await sync(action);
  if(action==='backups'){const copies=await listBackups(getDB()),url=URL.createObjectURL(new Blob([JSON.stringify(copies,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='nho-ban-bao-ve.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  if(action==='disconnect'&&!running){await putGitHubConfig(getDB(),null);config=null;transport=null;stopped=true;clearTimeout(timer);status='Đã ngắt kết nối. Dữ liệu học vẫn còn trên thiết bị.';issue='';choice=false;onConnectionChange();paint();}
 });
 async function refreshConfig(){const stored=await readKey(getDB(),githubConfigKey);if(!same(stored,config)&&!(stored===undefined&&config===null)){config=validGitHubConfig(stored)?stored:null;transport=config?createGitHubTransport(config):null;choice=false;stopped=false;onConnectionChange();paint();}schedule();}
 window.addEventListener('online',refreshConfig);window.addEventListener('focus',refreshConfig);window.addEventListener('hashchange',schedule);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshConfig();});
 setInterval(()=>{if(document.visibilityState==='visible')refreshConfig().then(()=>sync()).catch(fail);},30000);
 return {panel,paint,init,schedule,sync,connected,isRunning:()=>running};
}
