// Run from project root after changing domArt.js.
const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:fs.readFileSync('src/domArt.js','utf8').replace('export function renderDom','function renderDom')})
  for(let i=0;i<10;i++){
   const data=await page.evaluate(index=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=184
    renderDom(canvas,12,index*.128,-1,0,1,-1,false)
    return canvas.toDataURL().split(',')[1]
   },i)
   const frame=['one','two'][i]||'frame_'+i
   fs.writeFileSync('android/app/src/main/res/drawable/dom_'+frame+'.png',Buffer.from(data,'base64'))
  }
 }finally{await browser.close()}
})()
