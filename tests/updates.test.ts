import {expect,it} from 'vitest'
import {newest} from '../src/updates'
const digest='c'.repeat(64)
function release(code:number){
 return {tag_name:'android-'+code,assets:[{name:'Nho-Android-'+code+'.apk',state:'uploaded',size:115712,digest:'sha256:'+digest}]}
}
it('offers only a higher stable Android build independent of publication order',()=>{
 expect(newest([release(5),release(4),{...release(6),draft:true},{...release(7),prerelease:true}],3)).toEqual({code:5,size:115712,digest})
 expect(newest([release(3),release(2)],3)).toBeUndefined()
})
it('rejects incompatible channels, oversized or unverified releases',()=>{
 expect(()=>newest([{...release(5),tag_name:'android-4'}],3)).toThrow()
 expect(()=>newest([],3)).toThrow()
 for(const extra of [{digest:null},{size:0},{size:104857601},{digest:'sha256:invalid'}]){
  const item=release(5)
  Object.assign(item.assets[0],extra)
  expect(()=>newest([item],3)).toThrow()
 }
})
