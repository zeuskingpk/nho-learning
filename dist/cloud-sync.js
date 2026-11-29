import {syncConfig} from './sync-config.js';
import {same, syncPlan, validConfig, authRedirectUrl} from './sync-core.js';
import {readKey, listBackups, isCurrentSnapshot} from './sync-store.js';

export function createCloudSync({getDB,getState,apply,refreshLocal,canApply,validate,esc,confirmAction,toast}) {
  let client, user, running=false, timer, issue='', status='Chưa đăng nhập', remote=null, pendingEmail='', choice=false;
  const configured=validConfig(syncConfig);
  const owner=()=>syncConfig.url+'|'+user.id;
  const count=s=>s ? `${s.decks.length} bộ · ${s.cards.length} thẻ · ${s.logs.length} lượt học` : 'Chưa có dữ liệu';
  const download=(value,name)=>{const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  function paint() {
    const target=document.querySelector('#cloud-panel');
    if(!target)return;
    // Never remove a focused input while the user is entering an email or code.
    if(target.contains(document.activeElement)&&document.activeElement.matches('input')) {
      const s=target.querySelector('[data-cloud-status]');if(s)s.textContent=status;return;
    }
    target.innerHTML=panel();
  }
  function panel() {
    const head='<h2>Tài khoản & đồng bộ</h2>';
    if(!configured)return head+'<p>Đồng bộ chưa được kích hoạt. Thẻ và tiến độ vẫn được lưu trên thiết bị như trước.</p><p class="sub">Sau khi kết nối dịch vụ lưu trữ, bạn có thể đăng nhập cùng một email trên điện thoại và máy tính.</p>';
    if(!client)return head+'<p>Đang mở kết nối tài khoản… Bạn vẫn có thể học ngoại tuyến.</p><p class="sub">'+esc(issue)+'</p><button type="button" data-cloud="retry-init">Thử kết nối lại</button>';
    if(!user)return head+`<p>Đăng nhập cùng một email trên các thiết bị để dùng chung bộ thẻ, bài tập và tiến độ. Lần đầu đăng nhập, bạn chọn bản dữ liệu muốn dùng trước khi tải lên.</p><form id="cloud-login"><label>Email<input name="email" type="email" autocomplete="email" required value="${esc(pendingEmail)}"></label><button class="primary" ${running?'disabled':''}>Gửi liên kết đăng nhập</button></form>${pendingEmail?`<form id="cloud-code"><label>Mã trong email<input name="code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6,10}" minlength="6" maxlength="10" required></label><button class="primary" ${running?'disabled':''}>Xác nhận mã</button></form>`:''}<p data-cloud-status role="status">${esc(status)}</p><p class="sub cloud-error">${esc(issue)}</p>`;
    return head+`<p>Đã đăng nhập: <b>${esc(user.email)}</b></p><p data-cloud-status role="status">${esc(status)}</p><p class="sub cloud-error">${esc(issue)}</p><div class="actions"><button data-cloud="sync" ${running?'disabled':''}>Đồng bộ ngay</button><button data-cloud="backups">Tải các bản bảo vệ</button><button data-cloud="signout" ${running?'disabled':''}>Đăng xuất</button></div>${choice?`<div class="cloud-choice"><h3>Chọn dữ liệu để tiếp tục</h3><p>Thiết bị này: ${count(getState())}</p><p>Trên tài khoản: ${count(remote?.payload)}</p><p class="sub">Hai bản không được tự ghép để tránh nhân đôi hoặc phục hồi thẻ đã xóa. Bản trước khi thay đổi được lưu trong “Tải các bản bảo vệ”.</p><div class="actions"><button data-cloud="use-local" ${running?'disabled':''}>Dùng bản trên thiết bị này</button>${remote?`<button data-cloud="use-cloud" ${running?'disabled':''}>Dùng bản trên tài khoản</button><button data-cloud="export-remote">Tải bản trên tài khoản</button>`:''}</div></div>`:''}<p class="sub">Tự kiểm tra khi mở web, khi có mạng lại và mỗi 30 giây. Thay đổi lúc ngoại tuyến sẽ chờ gửi. Khi đang làm bài hoặc soạn thẻ, dữ liệu nhận về được áp dụng sau khi bạn rời màn hình đó.</p>`;
  }
  function fail(e) {
    status='Chưa đồng bộ · dữ liệu trên thiết bị vẫn còn';
    issue=e?.code==='40001'?'Thiết bị khác vừa cập nhật. Bấm Đồng bộ ngay để kiểm tra lại.':String(e?.message||'Không kết nối được. Kiểm tra mạng rồi thử lại.');paint();
  }
  async function fetchRemote(id) {
    const {data,error}=await client.from('nho_snapshots').select('revision,payload,updated_at').eq('user_id',id).maybeSingle();
    if(error)throw error;
    if(data){validate(data.payload);if(!Number.isSafeInteger(data.revision)||data.revision<1)throw Error('Phiên bản đám mây không hợp lệ.');}
    return data;
  }
  async function push(payload, revision) {
    validate(payload);
    if(new TextEncoder().encode(JSON.stringify(payload)).length>20000000)throw Error('Bản sao vượt 20 MB. Hãy giảm kích thước tệp bài tập trước khi đồng bộ.');
    const {data,error}=await client.rpc('nho_save',{expected_revision:revision,new_payload:payload});
    if(error)throw error;
    if(!Number.isSafeInteger(data)||data<=revision)throw Error('Máy chủ chưa xác nhận phiên bản mới.');
    return data;
  }
  async function runUnlocked(resolution) {
    if(!user||!client||!canApply())return;
    const id=user.id, scope=owner();
    const local=structuredClone(getState());
    remote=await fetchRemote(id);
    if(user?.id!==id)return;
    const meta=await readKey(getDB(),'sync-meta');
    // Another tab may have saved a newer state and baseline while this tab was idle.
    if(!await isCurrentSnapshot(getDB(),local)){if(canApply()&&same(local,getState()))await refreshLocal(local);schedule();return;}
    const plan=syncPlan(local,remote,meta,scope);
    if(!resolution&&(plan==='choose'||plan==='conflict')) {
      choice=true;status=plan==='choose'?'Chọn bản dữ liệu cho lần kết nối đầu tiên':'Có thay đổi trên cả hai thiết bị · cần chọn bản';paint();return;
    }
    if(!canApply()||!same(local,getState())){schedule();return;}
    if(resolution) {
      const useCloud=resolution==='cloud';if(useCloud&&!remote)throw Error('Tài khoản chưa có dữ liệu để tải về.');
      const accepted=await confirmAction({title:useCloud?'Dùng dữ liệu trên tài khoản?':'Đưa dữ liệu thiết bị lên tài khoản?',message:useCloud?count(remote.payload):count(local),detail:'Bản được chọn sẽ dùng chung cho các thiết bị đăng nhập tài khoản này. Bản cũ được lưu để khôi phục.',confirmLabel:useCloud?'Dùng bản tài khoản':'Dùng bản thiết bị',danger:false});
      if(!accepted)return;
      if(user?.id!==id||!same(local,getState())||!canApply())throw Error('Dữ liệu vừa thay đổi. Hãy chọn lại để dùng bản mới nhất.');
      // Persist both alternatives before any replace/upload; baseline remains unchanged here.
      await apply(local,{expected:local,backup:{local,remote:remote?.payload||null,time:Date.now(),email:user.email}});
    }
    const pull=resolution==='cloud'||(!resolution&&plan==='pull');
    if(pull) {
      const payload=structuredClone(remote.payload);
      await apply(payload,{expected:local,meta:{owner:scope,revision:remote.revision,base:payload},backup:{local,remote:payload,time:Date.now(),email:user.email}});
    } else if(resolution==='local'||plan==='push') {
      if(!await isCurrentSnapshot(getDB(),local)){await refreshLocal(local);schedule();return;}
      const revision=await push(local,remote?.revision||0);
      if(user?.id!==id)return;
      // A local edit during the request stays dirty against this acknowledged snapshot.
      const current=structuredClone(getState());
      await apply(current,{expected:current,meta:{owner:scope,revision,base:local}});
      if(!same(current,local))schedule();
    } else if(plan==='equal') {
      await apply(local,{expected:local,meta:{owner:scope,revision:remote.revision,base:local}});
    }
    choice=false;issue='';status='Đã đồng bộ lúc '+new Date().toLocaleTimeString('vi-VN');paint();
  }
  async function sync(resolution) {
    if(running||!client||!user)return;
    if(!canApply()){status='Chờ hoàn tất màn hình đang học hoặc soạn thẻ';paint();return;}
    running=true;status='Đang đồng bộ…';issue='';paint();
    try {
      // Serialize cloud operations between tabs, while local changes remain available offline.
      if(navigator.locks)await navigator.locks.request('nho-cloud-sync',()=>runUnlocked(resolution));
      else await runUnlocked(resolution);
    } catch(e){fail(e);} finally {running=false;paint();}
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(()=>sync(),1200);}
  async function init() {
    if(!configured||client)return;issue='';paint();
    try {
      const authCallback=/^#(?:access_token=|error=|error_code=)/.test(location.hash);
      const {createClient}=await import('./vendor/supabase.js');
      client=createClient(syncConfig.url,syncConfig.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'nho-auth-'+new URL(syncConfig.url).hostname}});
      const {data,error}=await client.auth.getSession();if(error)throw error;
      user=data.session?.user||null;
      if(authCallback)location.hash='settings';
      client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;choice=false;remote=null;setTimeout(()=>{paint();schedule();},0);});
      paint();schedule();
    } catch(e){client=null;fail(e);}
  }
  document.addEventListener('submit',async e=>{
    if(!['cloud-login','cloud-code'].includes(e.target.id))return;e.preventDefault();if(running||!client)return;
    const f=e.target, values=new FormData(f);running=true;issue='';
    try {
      if(f.id==='cloud-login') {
        const email=String(values.get('email')).trim();
        const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:authRedirectUrl(import.meta.url)}});if(error)throw error;
        pendingEmail=email;status='Đã gửi email. Mở liên kết đăng nhập trong email trên thiết bị này. Nếu email có mã, bạn cũng có thể nhập mã bên dưới.';
      } else {
        const {error}=await client.auth.verifyOtp({email:pendingEmail,token:String(values.get('code')).trim(),type:'email'});if(error)throw error;
        pendingEmail='';status='Đăng nhập thành công';schedule();
      }
      f.querySelector('input')?.blur();
    } catch(e){fail(e);toast(issue);}finally{running=false;paint();}
  });
  document.addEventListener('click',async e=>{
    const button=e.target.closest('[data-cloud]');if(!button)return;const action=button.dataset.cloud;
    try {
      if(action==='retry-init')await init();
      if(action==='sync')await sync();
      if(action==='use-local')await sync('local');
      if(action==='use-cloud')await sync('cloud');
      if(action==='export-remote'&&remote)download(remote.payload,'nho-ban-tai-khoan.json');
      if(action==='backups')download(await listBackups(getDB()),'nho-cac-ban-bao-ve.json');
      if(action==='signout'&&!running) {
        const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;
        user=null;choice=false;remote=null;status='Đã đăng xuất. Dữ liệu vẫn còn trên thiết bị.';paint();
      }
    } catch(e){fail(e);}
  });
  window.addEventListener('online',schedule);
  window.addEventListener('focus',schedule);
  window.addEventListener('hashchange',schedule);
  setInterval(()=>{if(document.visibilityState==='visible')sync();},30000);
  return {init,schedule,paint,panel};
}
