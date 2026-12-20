export type Schedule={repetitions:number,ease:number,interval:number,due:string}
export interface Scheduler {
 next(previous:Schedule|undefined,quality:0|1|2|3|4|5,day:string):Schedule
}
export const sm2:Scheduler={
 next(previous,q,day){
  const old=previous??{repetitions:0,ease:2.5,interval:0}
  const repetitions=q<3?0:old.repetitions+1
  const interval=repetitions<=1?1:repetitions===2?6:Math.round(old.interval*old.ease)
  const ease=Math.max(1.3,old.ease+.1-(5-q)*(.08+(5-q)*.02))
  const date=new Date(day+'T00:00:00Z')
  date.setUTCDate(date.getUTCDate()+interval)
  return {repetitions,interval,ease,due:date.toISOString().slice(0,10)}
 }
}
