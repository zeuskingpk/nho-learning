type Bookmark={lesson:string,queue?:string[],quiz?:string}
const key='nho:course:resume'
export function remember(mark:Bookmark){
 try{localStorage.setItem(key,JSON.stringify({...mark,at:Date.now()}));window.dispatchEvent(new Event('nho-change'))}catch{/* Use saved events when storage is unavailable. */}
}
export function bookmark():Bookmark|undefined{
 try{
  const data=JSON.parse(localStorage.getItem(key)??'null')
  if(typeof data?.lesson==='string'&&(!data.queue||Array.isArray(data.queue)))return data
 }catch{/* Ignore invalid local state. */}
}
