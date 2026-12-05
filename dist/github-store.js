import {same} from './sync-core.js';
export const githubConfigKey='github-config',githubMetaKey='github-sync-meta';
export function putGitHubConfig(db,config){return new Promise((resolve,reject)=>{const tx=db.transaction('data','readwrite');if(config)tx.objectStore('data').put(config,githubConfigKey);else tx.objectStore('data').delete(githubConfigKey);tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(Error('Không lưu được kết nối GitHub.'));});}
export function acknowledgeGitHub(db,meta,expected){return new Promise((resolve,reject)=>{
 const tx=db.transaction('data','readwrite'),store=tx.objectStore('data'),r=store.get(githubMetaKey);
 r.onsuccess=()=>{if(!same(r.result,expected)){tx.abort();return;}store.put(meta,githubMetaKey);};
 tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(Error('Mốc đồng bộ vừa thay đổi. Web sẽ kiểm tra lại.'));
});}
