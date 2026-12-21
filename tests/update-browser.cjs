const {chromium}=require('playwright'),http=require('node:http'),assert=require('node:assert/strict')
;(async()=>{
 let version=1
 const server=http.createServer(async(req,res)=>{
  const r=await fetch('http://127.0.0.1:48138'+req.url)
  res.writeHead(r.status,{'content-type':r.headers.get('content-type')||'text/plain','cache-control':'no-store'})
  res.write(Buffer.from(await r.arrayBuffer()))
  res.end(req.url==='/sw.js'?'\n// revision '+version:'')
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:360,height:780}})
  p.setDefaultTimeout(9000)
  const btn=name=>p.getByRole('button',{name,exact:true}).first().click()
  await p.goto('http://127.0.0.1:'+server.address().port+'/#/lo-trinh?bai=r101')
  await p.evaluate(async()=>{await navigator.serviceWorker.ready})
  await p.reload()
  await btn('Học')
  await p.locator('.answers button').first().click()
  await p.locator('.explain').first().waitFor()
  await btn('Lưu và thoát')
  await btn('Cài đặt')
  await btn('Kiểm tra cập nhật')
  await p.getByText(/đang dùng bản mới nhất/).waitFor()
  await p.context().setOffline(true)
  await btn('Kiểm tra cập nhật')
  await p.getByText(/Bạn đang ngoại tuyến/).first().waitFor()
  await p.context().setOffline(false)
  version++
  await btn('Kiểm tra cập nhật')
  await p.getByText('Cập nhật và tải lại').waitFor()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await Promise.all([p.waitForEvent('load'),btn('Cập nhật và tải lại')])
  await btn('Làm tiếp')
  await p.locator('.explain').first().waitFor()
  console.log('PWA current, offline, new worker, confirmation and saved answer passed')
  const phone=await browser.newPage({viewport:{width:360,height:780},serviceWorkers:'block'})
  phone.setDefaultTimeout(6000)
  await phone.addInitScript(()=>{
   window.androidBridge={}
   window.calls=[]
   window.Capacitor={
    PluginHeaders:[{name:'NhoUpdate',methods:['version','install'].map(name=>({name,rtype:'promise'}))}],
    nativePromise:async(_,method,options)=>{
     if(method==='version')return {code:3,name:'1.2'}
     window.calls.push(options)
     return {permission:window.calls.length===1}
    }
   }
  })
  await phone.route('https://api.github.com/**',r=>r.fulfill({json:[{tag_name:'android-4',assets:[
   {name:'Nho-Android-4.apk',size:1048576,digest:'sha256:'+'a'.repeat(64),state:'uploaded'}
  ]}]}))
  await phone.goto(p.url().split('#')[0])
  const tap=name=>phone.getByRole('button',{name,exact:true}).first().click()
  await tap('Cài đặt')
  await tap('Kiểm tra cập nhật')
  await tap('Cập nhật Android')
  await phone.getByText(/Nếu đồng ý/).waitFor()
  await tap('Cập nhật Android')
  await phone.getByText(/Đã mở trình cài đặt/).waitFor()
  assert.deepEqual(await phone.evaluate(()=>window.calls[1]),{code:4,digest:'a'.repeat(64),size:1048576})
  console.log('Android simulated release, permission and install handoff passed')
 }finally{await browser.close();server.close()}
})()
