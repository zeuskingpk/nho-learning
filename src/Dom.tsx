import {useEffect,useRef,useState} from 'react'
import {renderDom} from './domArt'
import './dom.css'

type Props={state:number,scene?:boolean,idleAllowed?:boolean,meal?:{correct:number,total:number},pat?:number}
function Art({state,scene=false,idleAllowed=false,meal,pat=0}:Props){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const canvas=ref.current!
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0,last=-1,elapsed=0,visible=false
  function animate(now:number){
   if(!visible||document.hidden)return
   if(last<0)last=now-50
   if(now-last>=28){
    elapsed+=Math.min(100,now-last)/1000
    last=now
    const t=motion.matches ? 0.7 : elapsed
    const eating=meal&&meal.correct>0&&elapsed<6.25&&!motion.matches
    const idle=scene&&!meal&&!pat&&idleAllowed ? Math.floor(t/10)%6 : 0
    renderDom(canvas,idle?12+idle:state,t,eating?elapsed:-1,meal?.correct??0,meal?.total||1,pat?t:-1,scene)
   }
   if(!motion.matches)frame=requestAnimationFrame(animate)
  }
  function start(){cancelAnimationFrame(frame);last=-1;animate(performance.now())}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()})
  observer.observe(canvas)
  motion.addEventListener('change',start)
  document.addEventListener('visibilitychange',start)
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);motion.removeEventListener('change',start);document.removeEventListener('visibilitychange',start)}
 },[state,scene,idleAllowed,meal?.correct,meal?.total,pat])
 return <canvas ref={ref} width={scene?816:384} height={scene?576:384} aria-hidden="true"/>
}
export function DomScene({state,text,logs,focusing}:{state:number,text:string,logs:number,focusing:boolean}){
 const [pat,touch]=useState(0)
 const [reaction,say]=useState('')
 const prev=useRef({state,logs})
 const [fed,feed]=useState(0)
 useEffect(()=>{
  if(state!==0&&prev.current.logs<logs){feed(n=>n+1);say('Cảm ơn bạn đã tiếp lửa!')}
  prev.current={state,logs}
 },[state,logs])
 useEffect(()=>{
  if(!reaction)return
  const timer=setTimeout(()=>say(''),reaction.startsWith('Cảm')?6350:2400)
  return ()=>clearTimeout(timer)
 },[pat,reaction])
 const awake=state===0?0:reaction?6:state
 return <button className="domScene" data-resting={state===0} aria-label="Vuốt ve Đốm" onClick={()=>{touch(p=>p+1);say('Ấm quá! Cảm ơn bạn ♥')}}>
 <Art key={fed} state={awake} idleAllowed={!focusing&&[4,6].includes(state)} meal={state!==0&&reaction.startsWith('Cảm')?{correct:1,total:1}:undefined} pat={state!==0&&reaction.startsWith('Ấm')?pat:0} scene/>
 <span aria-live="polite">{reaction||text}</span>
 </button>
}
export function DomStudy({shown}:{shown:boolean}){return <span className="domReply"><Art state={shown?7:5}/></span>}
export function DomReply({right,hard=false}:{right:boolean,hard?:boolean}){
 return <span className="domReply"><Art state={right?6:hard?2:1}/></span>
}
export function DomMeal({correct,total}:{correct:number,total:number}){
 const [version,replay]=useState(0)
 const logs=Math.ceil(correct/4)
 return <div className="domMeal">
 <Art key={version} state={!correct?3:correct===total?10:12} meal={{correct,total}}/>
 <div><b>{correct?'Đốm nhận '+logs+' khúc gỗ':'Cùng Đốm thử lại nhé!'}</b>
 <small>{correct?(correct===total?'Đúng hết rồi! ':'')+'Mỗi nhóm 1–4 lượt đúng góp một khúc gỗ.':'Mình xem lại lời giải trước nhé.'}</small>
 {correct>0&&<button type="button" onClick={()=>replay(n=>n+1)}>Xem lại hiệu ứng</button>}</div>
 </div>
}
