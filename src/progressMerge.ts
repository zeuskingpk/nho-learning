import {z} from 'zod'
import {eventModel} from './schema'
const stamp=z.number().int().nonnegative()
const quizKey=z.string().regex(/^(v\d+-[123]|[1-4]\.\d+[a-z]?)$/)
const answer=z.object({grading:z.literal(2).optional(),values:z.array(z.string()),done:z.boolean(),at:stamp.default(0),times:z.array(stamp).default([])})
const pointer=z.object({lesson:z.string().regex(/^(?:[blrv]\d+|final)$/),queue:z.array(z.string()).optional(),quiz:quizKey.optional(),at:stamp.default(0)})
export const progressFile=z.object({version:z.literal(1),events:z.array(eventModel),mark:pointer.optional(),quizzes:z.record(quizKey,answer)})
export type ProgressFile=z.infer<typeof progressFile>
const newest=<T extends {at:number}>(a:T,b:T)=>a.at!==b.at?(a.at>b.at?a:b):(JSON.stringify(a)>JSON.stringify(b)?a:b)
export function mergeProgress(a:ProgressFile,b:ProgressFile):ProgressFile{
 const events=new Map<string,ProgressFile['events'][number]>()
 for(const row of [...a.events,...b.events]){
  const old=events.get(row.id)
  if(old&&JSON.stringify(old)!==JSON.stringify(row))throw Error('Lịch sử trùng mã nhưng khác nội dung. Đã dừng để giữ cả hai bản.')
  events.set(row.id,row)
 }
 const quizzes={...a.quizzes}
 for(const [id,y] of Object.entries(b.quizzes)){
  const x=quizzes[id]
  if(!x){quizzes[id]=y;continue}
  if(x.values.length!==y.values.length)throw Error('Hai thiết bị dùng phiên bản bài tập khác nhau.')
  const times:number[]=[]
  const values=x.values.map((value,i)=>{
   const left=x.times[i]??0,right=y.times[i]??0
   times.push(Math.max(left,right))
   return left===right?(value>y.values[i]?value:y.values[i]):left>right?value:y.values[i]
  })
  const latest=newest(x,y)
  quizzes[id]={...(latest.grading?{grading:latest.grading}:{}),values,times,at:latest.at,done:latest.done&&values.every((v,i)=>v===latest.values[i])}
 }
 return progressFile.parse({version:1,events:[...events.values()].sort((x,y)=>x.id.localeCompare(y.id)),
 mark:a.mark&&b.mark?newest(a.mark,b.mark):a.mark??b.mark,
 quizzes:Object.fromEntries(Object.entries(quizzes).sort(([x],[y])=>x.localeCompare(y)))})
}
