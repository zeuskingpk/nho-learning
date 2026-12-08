// The caller decides whether a gesture records recall or advances an answered question.
export function createCardSwipe({canAdvance,onAdvance,onBlocked,isBusy=()=>false}) {
  let drag=null,transitioning=false,suppressUntil=0;
  const reduced=()=>document.body?.classList.contains('pet-reduced')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reset=el=>{if(el){el.style.transform='';el.style.opacity='';el.classList.remove('is-dragging');delete el.dataset.swipeDirection;}};
  const animate=async(el,frames,options)=>{if(!el||reduced())return;const a=el.animate(frames,options);try{await a.finished;}catch{}finally{a.cancel();}};
  function cancel(){if(drag){reset(drag.el);drag=null;}}
  document.addEventListener('pointerdown',e=>{
    if(transitioning||isBusy()||!e.isPrimary||e.button!==0)return;
    const surface=e.target.closest('.swipe-surface');
    if(!surface||e.target.closest('button,input,textarea,select,a')||getSelection()?.toString())return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,el:surface.closest('.review'),surface,active:false};
  });
  document.addEventListener('pointermove',e=>{
    const d=drag;if(!d||e.pointerId!==d.id)return;
    if(!d.el.isConnected){cancel();return;}
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.active){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){cancel();return;}if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.3)return;d.active=true;d.el.classList.remove('enter-card');d.surface.setPointerCapture(e.pointerId);d.el.classList.add('is-dragging');}
    d.dx=dx;d.el.dataset.swipeDirection=dx>0?'right':'left';e.preventDefault();
    if(!reduced()){d.el.style.transform='translateX('+dx+'px) rotate('+(dx/35)+'deg)';d.el.style.opacity=String(Math.max(.45,1-Math.abs(dx)/900));}
  },{passive:false});
  document.addEventListener('pointerup',async e=>{
    const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;
    if(!d.active)return;suppressUntil=Date.now()+400;
    if(d.surface.hasPointerCapture(e.pointerId))d.surface.releasePointerCapture(e.pointerId);
    const threshold=Math.min(100,Math.max(50,d.el.clientWidth*.18));
    if(Math.abs(d.dx)>=threshold&&canAdvance()){onAdvance(d.dx<0?-1:1);return;}
    const from=d.el.style.transform,opacity=d.el.style.opacity;reset(d.el);
    await animate(d.el,[{transform:from,opacity},{transform:'none',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.8,.2,1)'});
    if(Math.abs(d.dx)>=threshold&&!canAdvance())onBlocked();
  });
  document.addEventListener('pointercancel',cancel);
  // Touch devices first capture the touched child; moving capture to the surface
  // emits lostpointercapture on that child. Only loss from our surface cancels.
  document.addEventListener('lostpointercapture',e=>{if(drag&&e.pointerId===drag.id&&e.target===drag.surface)cancel();});
  window.addEventListener('hashchange',cancel);
  document.addEventListener('click',e=>{if(e.target.closest('.review')&&(transitioning||Date.now()<suppressUntil)){e.preventDefault();e.stopImmediatePropagation();}},true);
  return {
    reset(){cancel();reset(document.querySelector('.review'));},
    prepare(){document.querySelectorAll('.review .flip-scene,.review .quiz-panel,.review .writing-card,.review .recall-gesture').forEach(el=>{el.classList.add('swipe-surface');});},
    async next(direction,advance){
      if(transitioning||!canAdvance())return;
      transitioning=true;cancel();const el=document.querySelector('.review');
      const from=el?.style.transform||'none',opacity=el?.style.opacity||1;
      try{
        const distance=Math.max(420,(el?.clientWidth||400)+80)*direction;
        await animate(el,[{transform:from,opacity},{transform:'translateX('+distance+'px) rotate('+(direction*12)+'deg)',opacity:0}],{duration:230,easing:'cubic-bezier(.4,0,.8,.2)',fill:'forwards'});
        reset(el);
        if(!advance())return;
        const next=document.querySelector('.review');
        if(next){next.classList.remove('enter-card');await animate(next,[{transform:'translateX('+(-direction*100)+'px) scale(.97)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)'});const focus=next.querySelector('#flip-card,input,.quiz-option');focus?.focus({preventScroll:true});}
      }finally{reset(el);transitioning=false;}
    }
  };
}
