import {Capacitor,registerPlugin} from '@capacitor/core'
import {todayCards} from './domState'
import {useEffect,useMemo} from 'react'
import {applies} from './daily'
import type {Store} from './db'
import type {useDaily} from './Home'
export const native=Capacitor.getPlatform()==='android'
export const study=registerPlugin<{pinWidget(o:{kind:"flash"|"schedule"}):Promise<{requested:boolean}>,speak(o:{text:string}):Promise<void>,silence():Promise<void>,update(o:{summary:string,schedule:string,studied:boolean,day:string,cards:string}):Promise<void>,save(o:{name:string,mime:string,content:string}):Promise<void>}>('Study')
export function useWidget(store:Store,{today,log,chain}:ReturnType<typeof useDaily>,ready:boolean){
 const goals=store.plan.goals.filter(g=>applies(g,today)&&g.period==='day').map(g=>log.value(g,today)).filter(r=>r.target>0)
 const studied=log.studied.has(today)
 const summary=today.split('-').reverse().join('/')+' · '+chain+' ngày liên tiếp\n'+goals.filter(r=>r.done).length+'/'+goals.length+' mục tiêu ngày'
 const schedule=useMemo(()=>native&&ready?JSON.stringify(store.slots.map(({subject,day,time,minutes})=>({
  subject,start:Date.parse(day+'T'+time+':00+07:00'),minutes
 }))):'[]',[ready,store.slots])
 const cards=useMemo(()=>native&&ready?JSON.stringify(todayCards(store,today)):'',[ready,store.events,store.entries,today])
 useEffect(()=>{if(native&&ready)study.update({summary,schedule,studied,cards,day:today}).catch(()=>console.warn('Không cập nhật được widget'))},[summary,schedule,studied,cards,today,ready])
}

export function useStudyBack(exit:()=>void){
 useEffect(()=>{
  if(!native)return
  const back=(event:Event)=>{event.preventDefault();exit()}
  window.addEventListener('nho-back',back)
  return ()=>window.removeEventListener('nho-back',back)
 },[exit])
}
