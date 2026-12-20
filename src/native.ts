import {Capacitor,registerPlugin} from '@capacitor/core'
import {useEffect} from 'react'
import {applies} from './daily'
import type {Store} from './db'
import type {useDaily} from './Home'
export const native=Capacitor.getPlatform()==='android'
export const study=registerPlugin<{update(o:{summary:string}):Promise<void>,save(o:{name:string,mime:string,content:string}):Promise<void>}>('Study')
export function useWidget(store:Store,{today,log,chain}:ReturnType<typeof useDaily>){
 const goals=store.plan.goals.filter(g=>applies(g,today)&&g.period==='day').map(g=>log.value(g,today)).filter(r=>r.target>0)
 const summary=today.split('-').reverse().join('/')+' · '+chain+' ngày liên tiếp\n'+goals.filter(r=>r.done).length+'/'+goals.length+' mục tiêu ngày'
 useEffect(()=>{if(native)study.update({summary}).catch(()=>console.warn('Không cập nhật được widget'))},[summary])
}
