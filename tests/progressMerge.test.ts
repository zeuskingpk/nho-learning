import {expect,it} from 'vitest'
import {mergeProgress,progressFile} from '../src/progressMerge'
const sample=(id:string,at:number)=>progressFile.parse({
 version:1,events:[{id,itemId:'items:path-b1-1',action:'learn',at:new Date(at).toISOString()}],
 mark:{lesson:id,at},quizzes:{'v1-3':{values:at===1?['x','']:['','y'],times:at===1?[1,0]:[0,2],done:false,at}}
})
it('preserves two offline histories and different blanks in either order',()=>{
 const a=sample('b1',1),b=sample('b2',2)
 const out=mergeProgress(a,b)
 expect(out).toEqual(mergeProgress(b,a))
 expect(out.events).toHaveLength(2)
 expect(out.mark?.lesson).toEqual('b2')
 expect(out.quizzes['v1-3'].values).toEqual(['x','y'])
 expect(mergeProgress(out,a)).toEqual(out)
})
it('stops on conflicting content for one history ID',()=>{
 expect(()=>mergeProgress(sample('b1',1),sample('b1',2))).toThrow()
})
it('rejects unexpected local storage keys',()=>{
 const data=sample('b1',1)
 expect(()=>progressFile.parse({...data,quizzes:{theme:data.quizzes['v1-3']}})).toThrow()
})
