import {preview} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:49428,strictPort:true}})
const b=await chromium.launch({channel:'chrome'})
try{
 for(const [width,colorScheme] of [[400,'dark'],[320,'light'],[1366,'light'],[860,'dark']]){
  const p=await b.newPage({viewport:{width,height:815},colorScheme,serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto('http://127.0.0.1:49428/')
  const pet=p.locator('.domScene[data-resting=true]')
  await pet.waitFor({timeout:8000})
  await p.waitForTimeout(500)
  if(width===400){
   await pet.click()
   await p.waitForTimeout(13700)
   assert(await pet.isVisible())
  }
  await p.screenshot({path:'../fire'+width+'.jpg'})
  for(let link of await p.locator('nav a').all()){
   await link.click()
   await p.waitForTimeout(240)
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),p.url())
  }
  assert.deepEqual(errors,[])
  console.log(width,colorScheme,'OK')
  await p.close()
 }
}finally{await b.close();server.httpServer.close()}
