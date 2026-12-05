import test from 'node:test';
import assert from 'node:assert/strict';
import {createCardSwipe} from './dist/swipe.js';
function harness(run){
 const original=new Map(['document','window','matchMedia','getSelection'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const handlers=new Map(),out=[],classes=new Set();
 const review={style:{},dataset:{},classList:{add:n=>classes.add(n),remove:n=>classes.delete(n)},isConnected:true,clientWidth:360};
 const surface={closest:()=>review,classList:{contains:n=>n==='has-wide-content'},setPointerCapture(){},hasPointerCapture:()=>true,releasePointerCapture(){}};
 const child={closest:s=>s==='.swipe-surface'?surface:null};
 Object.assign(globalThis,{document:{addEventListener:(type,fn)=>handlers.set(type,fn),querySelector:()=>review},window:{addEventListener(){}},matchMedia:()=>({matches:true}),getSelection:()=>({toString:()=>''})});
 const event=(x,y,target=child)=>({target,pointerId:7,isPrimary:true,button:0,clientX:x,clientY:y,preventDefault(){}});
 createCardSwipe({canAdvance:()=>true,onAdvance:d=>out.push(d),onBlocked(){throw Error('unexpected block')}});
 try{run({emit:(type,e)=>handlers.get(type)(e),event,child,surface,out});}finally{for(const [key,desc]of original)if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key];}
}
test('touch capture moving from child to surface does not cancel a swipe on wide formula cards',()=>harness(({emit,event,child,out})=>{
 emit('pointerdown',event(100,100));emit('pointermove',event(190,102));emit('lostpointercapture',{pointerId:7,target:child});emit('pointerup',event(190,102));assert.deepEqual(out,[1]);
}));
test('left swipe answers exactly once; taps and vertical scrolling do not answer',()=>harness(({emit,event,out})=>{
 emit('pointerdown',event(180,100));emit('pointermove',event(90,102));emit('pointerup',event(90,102));emit('pointerup',event(90,102));assert.deepEqual(out,[-1]);
 emit('pointerdown',event(100,100));emit('pointerup',event(100,100));emit('pointerdown',event(100,100));emit('pointermove',event(105,140));emit('pointerup',event(105,140));assert.deepEqual(out,[-1]);
}));
test('losing capture from the surface itself cancels safely',()=>harness(({emit,event,surface,out})=>{
 emit('pointerdown',event(100,100));emit('pointermove',event(190,102));emit('lostpointercapture',{pointerId:7,target:surface});emit('pointerup',event(190,102));assert.deepEqual(out,[]);
}));
