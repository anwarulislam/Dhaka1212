// Run from the project root with node experiments/old-dhaka/export-scene.mjs.
// Use a fresh browser context and a private Vite server. No game changes on disk.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {mkdir,writeFile,appendFile,rename} from 'node:fs/promises'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
const out=resolve('tmp/compare12/assets')
await mkdir(out,{recursive:true})
const server=await createServer({
  logLevel:'error',server:{host:'127.0.0.1',port:1492,strictPort:false,hmr:false,open:false},
  plugins:[{name:'dhaka-test-view',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/main.js'))return code.replace("if(screen==='play'&&!dialog)game.frame(dt)","if(screen==='play'&&!dialog)window.dhaka=game")
    if(id.endsWith('/src/game.js'))return code.replace('return g\n}', 'g.capture={T,scene,cam,renderer};return g\n}')
  }}]
})
let browser
try{
 await server.listen()
 browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
 const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,240))})
 page.on('pageerror',e=>console.error(e.stack))
 await page.addInitScript(()=>{
   localStorage.setItem('dhaka-garage',JSON.stringify({type:'bike',location:0,walk:false,persona:0}))
   localStorage.setItem('dhaka-settings',JSON.stringify({music:0,mute:true,weather:'Daylight',festival:'Calendar',quality:'High'}))
   let seed=712
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 })
 await page.goto(server.resolvedUrls.local[0])
 await page.click('#free')
 await page.waitForFunction(()=>!!window.dhaka?.capture,undefined,{timeout:90000})
 const metadata={revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),units:'metres',axes:'Three.js x east, y up, z south. Unreal centimetres [-z,x,y]*100.',attribution:'Map data © OpenStreetMap contributors, ODbL 1.0, OpenFreeMap / OpenMapTiles. Keep public/dhaka/NOTICE.txt, public/licenses/credits.txt and public/humans/CREDITS.txt with this fixture.'}
 await page.exposeFunction('appendPart',async (id,payload)=>{
   if(!['tea','street'].includes(id))throw Error('bad output name')
   await appendFile(resolve(out,id+'.glb.partial'),Buffer.from(payload,'base64'))
 })
 for(const id of ['street','tea']){
   const info=await page.evaluate(async id=>{
     const g=window.dhaka,{scene,renderer,cam,T}=g.capture
     await document.fonts.ready
     const origin=g.city.spawn(0)
     if(id==='street'){
       g.toFoot()
       if(g.type!=='foot')throw Error('Dismount failed')
       for(let i=0;i<30;i++)g.frame(1/60)
       for(const hero of g.playerActors)hero.visible=false
       window.view={scene,camera:cam,T,origin:new T.Vector3(origin.x,0,origin.z),id,g}
     }else{
       const {createShopInterior}=await import('/src/shop-interior.js')
       const shop=g.shops.sites.find(s=>s.id==='tea')
       const room=createShopInterior('tea',shop)
       room.update(.5,{x:0,z:2.35,yaw:0},16/9)
       window.view={scene:room.scene,camera:room.camera,T,origin:new T.Vector3(),id,g}
     }
     const view=window.view
     for(const element of document.querySelectorAll('body *'))if(!element.contains(renderer.domElement))element.style.visibility='hidden'
     renderer.setRenderTarget(null)
     renderer.render(view.scene,view.camera)
     const {inspect}=await import('/experiments/old-dhaka/export/bake.mjs')
     return inspect(view)
   },id)
   await writeFile(resolve(out,id+'-input.json'),JSON.stringify(info,null,2))
   await page.screenshot({path:resolve(out,id+'-input.jpg'),quality:90})
   console.log(id,info.count)
   if(process.argv.includes('--inspect'))continue
   await writeFile(resolve(out,id+'.glb.partial'),'')
   const result=await page.evaluate(async()=>{
     const {bake}=await import('/experiments/old-dhaka/export/bake.mjs')
     return bake(window.view,window.appendPart)
   })
   await rename(resolve(out,id+'.glb.partial'),resolve(out,id+'.glb'))
   metadata[id]=result
   console.log(id,result.counts)
 }
 if(!process.argv.includes('--inspect'))await writeFile(resolve(out,'metadata.json'),JSON.stringify(metadata,null,2)+'\n')
}finally{await browser?.close();await server.close()}
