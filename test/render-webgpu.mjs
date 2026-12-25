// Optional, local test. Run node test/render-webgpu.mjs on a GPU machine.
// No game state, protocol handler, account or remote page is required.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'

const dir='tmp/immersive/graphics'
await mkdir(dir,{recursive:true})
const vite=await createServer({
  cacheDir:dir+'/.vite',
  optimizeDeps:{exclude:['three','three/webgpu','three/addons']},
  plugins:[{name:'render-lab',configureServer(server){
    server.middlewares.use('/__renderlab',(_,res)=>{
      res.setHeader('Content-Type','text/html')
      res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>body{margin:0}</style><body></body>')
    })
  }}],
  server:{host:'127.0.0.1',port:4146,hmr:false}
})
await vite.listen()
let browser
try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const results=[]
  for(const preferGPU of [false,true]){
    const page=await browser.newPage({viewport:{width:1280,height:720}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1024))})
    await page.goto(vite.resolvedUrls.local[0]+'__renderlab')
    const result=await page.evaluate(async preferGPU=>{
      await import('/src/style.css')
      document.body.style.cssText='margin:0;display:block'
      await document.fonts.load('900 43px "Noto Sans Bengali"','ঢাকা')
      const {compareOldDhaka}=await import('/src/render-comparison.js')
      return compareOldDhaka({preferGPU})
    },preferGPU)
    await page.screenshot({path:dir+'/'+result.requested+'.jpg',quality:92})
    console.log(result)
    assert.deepEqual(errors,[])
    assert.ok(result.medianMs>0&&result.triangles>50000)
    results.push(result)
    await page.close()
  }
  await writeFile(dir+'/backends.json',JSON.stringify(results,null,2))
  if(results[1].api==='WebGPU'){
    // Three's WebGPU display transform uses a fullscreen triangle. The
    // WebGL backend includes that transform in each material shader.
    const delta=results[1].triangles-results[0].triangles
    assert.ok(delta===0||delta===1,'Backends must render the same geometry')
    assert.equal(results[1].calls-results[0].calls,delta)
  }
  else console.warn('WebGPU unavailable. Both runs used WebGL2.')
}finally{await browser?.close();await vite.close()}
