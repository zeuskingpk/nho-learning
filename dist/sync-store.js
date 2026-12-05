import {same} from './sync-core.js';
export function readKey(db, key) {
  return new Promise((resolve, reject) => {
    const r = db.transaction('data').objectStore('data').get(key);
    r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
  });
}
// A single IndexedDB transaction checks and replaces state + baseline atomically.
// Old tabs cannot silently overwrite data saved by another tab or a cloud pull.
export function writeSnapshot(db, next, options = {}) {
  const {expected, meta, backup, beforeUpgrade, metaKey='sync-meta'} = options;
  if(!['sync-meta','github-sync-meta'].includes(metaKey))return Promise.reject(Error('Mốc đồng bộ không hợp lệ.'));
  return new Promise((resolve, reject) => {
    const tx = db.transaction('data', 'readwrite'), store = tx.objectStore('data');
    let conflict = false;
    const r = store.get('state');
    r.onsuccess = () => {
      if (Object.hasOwn(options, "expected") && !same(r.result, expected)) { conflict = true; tx.abort(); return; }
      if (backup) store.put(backup, 'sync-backup-' + Date.now() + '-' + crypto.randomUUID());
      if (beforeUpgrade) store.put(beforeUpgrade, 'before-sm2-stage1');
      if (meta !== undefined) store.put(meta, metaKey);
      store.put(next, 'state');
    };
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(new Error(conflict ? 'Dữ liệu đã đổi ở tab khác. Đã giữ bản mới nhất; vui lòng thử lại.' : 'Không thể lưu dữ liệu trên thiết bị.'));
  });
}
export function listBackups(db) {
  return new Promise((resolve,reject) => {
    const r=db.transaction('data').objectStore('data').openCursor(), result=[];
    r.onsuccess=()=>{const c=r.result;if(!c){resolve(result);return;}if(String(c.key).startsWith('sync-backup-'))result.push({key:c.key,...c.value});c.continue();};
    r.onerror=()=>reject(r.error);
  });
}

export async function isCurrentSnapshot(db, snapshot) {
  return same(snapshot, await readKey(db, "state"));
}

// Acknowledge the exact uploaded snapshot without replacing concurrent local edits.
export function acknowledgeSnapshot(db,meta,expectedOwner=meta.owner){return new Promise((resolve,reject)=>{
  const tx=db.transaction('data','readwrite'),store=tx.objectStore('data'),r=store.get('sync-meta');
  r.onsuccess=()=>{const current=r.result;if(current&&current.owner!==expectedOwner){tx.abort();return;}if(!current||current.owner!==meta.owner||current.revision<=meta.revision)store.put(meta,'sync-meta');};
  tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(Error('Phiên đồng bộ đã thay đổi. Hãy thử lại.'));
});}
