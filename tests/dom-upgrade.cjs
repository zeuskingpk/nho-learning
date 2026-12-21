const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:370,height:816},serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.androidBridge={}
  window.updates=[]
  window.Capacitor={PluginHeaders:[{name:'Study',methods:['update','speak','silence'].map(name=>({name,rtype:'promise'}))}],
   nativePromise:async(_,method,options)=>{if(method==='update')window.updates.push(options)}
  }
 })
 p.setDefaultTimeout(5500)
 const url='http://127.0.0.1:49417/#/'
 let root=process.env.NHO_PREVIOUS_PUBLIC
 assert(root)
 const path=require('node:path')
 await p.route('http://127.0.0.1:49417/**',route=>{
   const rel=new URL(route.request().url()).pathname.slice(1)||'index.html'
   const file=path.resolve(root,rel)
   if(!file.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(file))return route.abort()
   return route.fulfill({path:file})
 })
 const snapshot=()=>p.evaluate(async()=>{
  const db=await new Promise(resolve=>{let req=indexedDB.open('nho');req.onsuccess=()=>resolve(req.result)})
  const rows=await Promise.all(Array.from(db.objectStoreNames).map(name=>new Promise(resolve=>{
    let req=db.transaction(name).objectStore(name).getAll()
    req.onsuccess=()=>resolve([name,req.result])
  })))
  db.close()
  return {rows,local:{...localStorage}}
 })
 await p.goto(url+'lo-trinh?bai=b1')
 const read=async()=>p.evaluate(()=>JSON.parse(window.updates.at(-1).cards))
 await p.waitForFunction(()=>window.updates.length)
 assert.equal((await read()).length,0)
 await p.locator('.roadStep button').first().click()
 for(let n=1;n<6;n++){
  await p.locator('.turnCard').first().click()
  await p.locator('.studybox .primary').first().click()
  await p.waitForFunction(n=>JSON.parse(window.updates.at(-1).cards).length===n,n)
 }
 const initial=await read()
 assert(initial.every(c=>c.word&&c.meaning&&c.id))
 assert.equal(new Set(initial.map(c=>c.id)).size,5)
 console.log('sample Android bridge',initial.map(c=>c.word))
 await p.goto(url)
 await p.locator('.domScene').waitFor()
 await p.goto(url+'lo-trinh?bai=r101')
 await p.getByRole('button',{name:'Học',exact:true}).first().click()
 const paper=JSON.parse(fs.readFileSync('src/lessons/G1-1.json','utf8'))
 const i='ABCD'.indexOf(paper.questions[0].answer)
 await p.locator('.answers button').nth(i).click()
 await p.getByRole('button',{name:'Lưu và thoát'}).click()
 await p.goto(url)
 await p.locator('.domScene').waitFor()
 await p.waitForTimeout(750)
 const before=await snapshot()
 root='android/app/src/main/assets/public'
 await p.reload()
 await p.waitForFunction(()=>window.updates.length)
 assert.deepEqual(await read(),initial)
 assert.deepEqual(await snapshot(),before)
 console.log('Upgrade preserved localStorage and IndexedDB',before.rows.map(([key,rows])=>[key,rows.length]))
 await p.goto(url)
 await p.locator('.domScene').waitFor()
 await p.waitForTimeout(350)
 await p.locator('.winterHero').screenshot({path:'../camp-awake.png'})
 await p.goto(url+'lo-trinh?bai=r101')
 const btn=name=>p.getByRole('button',{name,exact:true}).first().click()
 await btn('Làm tiếp')
 await p.locator('.domReply canvas').waitFor()
 await btn('Nộp bài');await btn('Xác nhận nộp')
 await p.locator('.domMeal button').click()
 await p.waitForTimeout(850)
 await p.locator('.domMeal').screenshot({path:'../camp-dinner.png'})
 await p.waitForTimeout(3150)
 await p.locator('.domMeal').screenshot({path:'../camp-burst.png'})
 assert.deepEqual(errors,[])
 console.log('5 words preserved after reload, scored and replayed')
 }finally{await b.close()}
})()
