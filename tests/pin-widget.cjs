const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.resolve(process.env.NHO_PUBLIC||'android/app/src/main/assets/public')
const base='http://127.0.0.1:49873/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [320,400,740]){
   const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block',colorScheme:width===400?'dark':'light'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/*',r=>{
    const url=new URL(r.request().url())
    const file=path.resolve(root,decodeURIComponent(url.pathname.slice(1))||'index.html')
    return url.origin+'/'===base&&file.startsWith(root+path.sep)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort()
   })
   await page.addInitScript(()=>{
    window.androidBridge={}
    window.pins=[]
    window.Capacitor={PluginHeaders:[{name:'Study',methods:['pinWidget','update'].map(name=>({name,rtype:'promise'}))}],
     nativePromise:async(plugin,method,args)=>{
      if(plugin==='Study'&&method==='pinWidget'){
       window.pins.push(args.kind)
       if(window.pins.length===3)throw Error('Unavailable')
       return {requested:window.pins.length===1}
      }
     }}
   })
   await page.goto(base)
   await page.getByRole('button',{name:'Cài đặt',exact:true}).click({timeout:7000})
   const panel=page.locator('.widgetPanel')
   await panel.waitFor({timeout:4000})
   assert.equal(await panel.locator('button').count(),2)
   assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth))
   assert.deepEqual(await page.evaluate(()=>window.pins),[])
   if(width===400)await panel.screenshot({path:'../../outputs/Nho-1.7-widget.png'})
   for(const [name,msg] of [['Thẻ từ hôm nay','Đã gửi yêu cầu'],['Lịch học gần nhất','chưa hỗ trợ'],['Thẻ từ hôm nay','Không mở được']]){
    await panel.getByRole('button',{name:'Thêm widget '+name+' vào màn hình chính'}).click()
    await panel.getByRole('status').filter({hasText:msg}).waitFor({timeout:3000})
    assert((await panel.getByRole('status').innerText()).includes(name))
   }
   assert.deepEqual(await page.evaluate(()=>window.pins),['flash','schedule','flash'])
   assert.deepEqual(errors,[])
   console.log(width,'Android bridge simulation passed')
   await page.close()
  }
 }finally{await browser.close()}
})()
