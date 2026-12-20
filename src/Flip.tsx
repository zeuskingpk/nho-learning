import type {ReactNode} from 'react'
import {RotateCw} from 'lucide-react'
export function Flip({front,back,open,turn}:{front:ReactNode,back:ReactNode,open:boolean,turn:(v:boolean)=>void}){
 return <button type="button" className="turnCard" aria-pressed={open} onClick={()=>turn(!open)}>
 <span className="turnInside">
 <span className="turnFace" aria-hidden={open}>{front}<small><RotateCw size={16}/>Chạm để lật thẻ</small></span>
 <span className="turnFace turnBack" aria-hidden={!open}>{back}<small><RotateCw size={16}/>Lật lại</small></span>
 </span></button>
}
