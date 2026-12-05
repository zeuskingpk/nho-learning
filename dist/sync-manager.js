import {createCloudSync} from './cloud-sync.js';
import {createGitHubSync} from './github-sync.js';
export function createSync(options){
 let legacy,github;
 github=createGitHubSync({...options,otherBusy:()=>legacy?.isRunning(),onConnectionChange:()=>{paint();}});
 legacy=createCloudSync({...options,enabled:()=>!github.connected()&&!github.isRunning(),panelTarget:'#supabase-panel'});
 function panel(){return `<section id="github-panel">${github.panel()}</section>${github.connected()?'':`<details><summary>Đồng bộ email hiện có</summary><section id="supabase-panel">${legacy.panel()}</section></details>`}`;}
 function paint(){const target=document.querySelector('#cloud-panel');if(target)target.innerHTML=panel();}
 return {panel,paint,async init(){await github.init();await legacy.init();paint();},schedule(){if(github.connected())github.schedule();else legacy.schedule();}};
}
