const clean=(s:string)=>s.normalize('NFKC').replace(/[’‘]/g,"'").toLowerCase().replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'')
// A completed quiz from the previous bundle must retain its original grading.
const extended=['v5-3:43','v14-3:39','v16-3:34','v26-3:36','v26-3:46']
export function matchesAnswer(name:string,num:number,answer:string,input:string,legacy=false){
 const key=legacy&&extended.includes(name+':'+num)?answer.split('/')[0]:answer
 return !!input?.trim()&&key.replace('product(s)','product/products').split('/').some(v=>clean(v)===clean(input))
}
export const hasNewAnswers=(name:string)=>extended.some(key=>key.startsWith(name+':'))
