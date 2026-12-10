import {createGitHubSync} from './github-sync.js';
// GitHub is the sole active synchronization service. Legacy credentials are
// retained on disk for recovery, but email sync can no longer race this source.
export function createSync(options){
 const github=createGitHubSync({...options,otherBusy:()=>false,onConnectionChange:paint});
 function panel(){return `<section id="github-panel">${github.panel()}</section>`;}
 function paint(){const target=document.querySelector('#cloud-panel');if(target)target.innerHTML=panel();github.paint();}
 return {panel,paint,sync:()=>github.sync(),async init(){await github.init();paint();},flush:()=>github.flush(),schedule:()=>github.schedule()};
}
