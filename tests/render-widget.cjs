// Run from project root after changing domArt.js.
const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:fs.readFileSync('src/domArt.js','utf8').replace('export function renderDom','function renderDom')})
  const res='android/app/src/main/res/'
  const svg=fs.readFileSync('public/icon.svg','utf8')
  for(const [density,ratio] of Object.entries({mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4})){
   for(const type of ['','_round','_foreground']){
    const data=await page.evaluate(async({svg,type,ratio})=>{
     const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
     const adaptive=type==='_foreground',round=type==='_round'
     const n=canvas.width=canvas.height=ratio*(adaptive?108:48)
     const image=new Image()
     if(adaptive)svg=svg.replace(/<rect[^>]+\/>/,'')
     if(round)svg=svg.replace('rx="28"','rx="50"')
     image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
     await image.decode()
     const inset=adaptive?ratio*17:0
     ctx.drawImage(image,inset,inset,n-2*inset,n-2*inset)
     return canvas.toDataURL().split(',')[1]
    },{svg,type,ratio})
    fs.writeFileSync(res+'mipmap-'+density+'/ic_launcher'+type+'.png',Buffer.from(data,'base64'))
   }
  }
  for(const state of [0,4]){
   const data=await page.evaluate(state=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=160
    c=canvas.getContext('2d')
    c.setTransform(.39,0,0,.39,-53,-28)
    c.lineCap=c.lineJoin='round'
    draw(state,.53,-1,0,-1,false)
    return canvas.toDataURL().split(',')[1]
   },state)
   fs.writeFileSync(res+'drawable/dom_'+(state?'awake':'rest')+'.png',Buffer.from(data,'base64'))
  }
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
