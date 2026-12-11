export function createNextActionDock(){
  const phone=matchMedia('(max-width:700px)');
  const nav=document.querySelector('aside');
  const dock=document.createElement('div');
  dock.id='review-next-dock';
  dock.hidden=true;
  document.body.append(dock);
  let button=null,marker=null,frame=0;

  function position(){
    if(dock.hidden)return;
    const viewport=window.visualViewport;
    const covered=viewport?Math.max(0,innerHeight-viewport.height-viewport.offsetTop):0;
    const bottom=Math.max(covered,nav?.offsetHeight||0)+10;
    const value=bottom+'px';
    if(dock.style.bottom!==value)dock.style.bottom=value;
  }
  function refresh(){
    const active=location.hash==='#review'||location.hash.startsWith('#learn/')||
      /^#english\/(listen|mixed|retry|due|plan)(\/|$)/.test(location.hash)||location.hash.startsWith('#grammar/');
    if(phone.matches&&active&&!button){
      button=document.querySelector('#app .next-answer');
      if(button){
        marker=document.createComment('inline study action');
        button.before(marker);
        dock.append(button);
      }
    }else if(button&&(!phone.matches||!active)){
      marker.replaceWith(button);
      button=marker=null;
    }
    dock.hidden=!button;
    document.body.classList.toggle('has-mobile-next',!!button);
    position();
  }
  function schedulePosition(){
    if(frame||dock.hidden)return;
    frame=requestAnimationFrame(()=>{frame=0;position();});
  }
  phone.addEventListener('change',refresh);
  window.addEventListener('resize',schedulePosition);
  window.visualViewport?.addEventListener('resize',schedulePosition);
  window.visualViewport?.addEventListener('scroll',schedulePosition);
  if(nav&&typeof ResizeObserver!=='undefined')new ResizeObserver(schedulePosition).observe(nav);
  return {refresh,reset(){if(marker)marker.remove();if(button)button.remove();button=marker=null;}};
}
