// Bake the actual counter behind each storefront. This keeps the three rooms
// and their skinned shopkeepers out of the outdoor render loop.
import {chromium} from 'playwright-core'
import {writeFile} from 'node:fs/promises'

const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
try{
  const page=await browser.newPage()
  await page.goto(process.argv[2]||'http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  const renders=await page.evaluate(async()=>{
    await document.fonts.ready
    const module='/src/shop-interior.js'
    const source=await (await fetch(module)).text()
    const T=await import(source.match(/from ['"]([^'"]+three\.js[^'"]*)['"]/)[1])
    const {createShopInterior}=await import(module)
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25
    renderer.setSize(1152,720)
    const frames={}
    for(const kind of ['tea','tech','garage','pharmacy','books','tailor','bakery','gym','hotel']){
      const room=createShopInterior(kind),cam=room.camera
      room.update(0,{x:0,z:6},1.6)
      cam.position.set(0,1.52,3.95)
      cam.lookAt(0,1.39,-2.6)
      cam.fov=52;cam.updateProjectionMatrix()
      renderer.render(room.scene,cam)
      frames[kind]=renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]
      room.dispose()
    }
    renderer.dispose()
    return frames
  })
  for(const [kind,data] of Object.entries(renders)){
    await writeFile('public/texture/counter-'+kind+'.jpg',Buffer.from(data,'base64'))
  }
}finally{await browser.close()}
