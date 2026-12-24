// From the repository root on a foreground desktop with Google Chrome installed:
// npm run build
// node experiments/old-dhaka/measure-web.mjs chrome 2
// For an A/B run package the matching desktop build first, then replace chrome
// with "both". The script does not edit the game or use an existing profile.
// Keep the window focused. Outputs go in tmp/compare12/baseline by default.
import {_electron,chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {join,resolve,dirname} from 'node:path'
import {mkdir,mkdtemp,rm,writeFile,readFile,readdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {cpus,totalmem,release} from 'node:os'
import {readCity} from '../../src/city.js'
import {shopSites} from '../../src/shop-stock.js'

const [mode='chrome',count='2',destination='tmp/compare12/baseline',quality='High',scale='default']=process.argv.slice(2)
assert.ok(['High','Ultra'].includes(quality))
assert.ok(scale==='default'||(scale==='1x'&&mode==='chrome'&&quality==='Ultra'),'1x control requires chrome and Ultra')
assert.ok(quality!=='Ultra'||resolve(destination)!==resolve('tmp/compare12/baseline'),'Keep Ultra separate from High captures')
const repeats=Number(count)
assert.ok(['chrome','electron','both'].includes(mode)&&Number.isInteger(repeats)&&repeats>0,
  'Usage: node experiments/old-dhaka/measure-web.mjs [chrome|electron|both] [passes] [output directory] [High|Ultra] [default|1x]')
const out=resolve(destination)
await mkdir(out,{recursive:true})
const width=1600,height=900
const buffer=quality==='Ultra'&&scale!=='1x'?[2880,1620]:[width,height]
const settings={volume:95,voices:95,music:0,quality,weather:'Daylight',festival:'Calendar',camera:'Chase',subtitle:'English'}
const mac=process.platform==='darwin',win=process.platform==='win32'
const app=resolve('release/DHAKA 1212-'+process.platform+'-'+process.arch)
const executablePath=resolve(process.env.DHAKA_EXECUTABLE||
  join(app,mac?'DHAKA 1212.app/Contents/MacOS/DHAKA 1212':win?'DHAKA 1212.exe':'DHAKA 1212'))
const assets=resolve(dirname(executablePath),mac?'../Resources/app/dist':'resources/app/dist')
if(mode!=='chrome'){
  // Reject stale packaged builds before timing.
  for(const file of await readdir('dist',{recursive:true,withFileTypes:true})){
    if(!file.isFile())continue
    const path=resolve(file.parentPath,file.name).slice(resolve('dist').length+1)
    const [a,b]=await Promise.all([readFile(join('dist',path)),readFile(join(assets,path))])
    assert.ok(a.equals(b),'Packaged assets differ from dist in '+path)
  }
}
const city=readCity(JSON.parse(await readFile('dist/dhaka/streets.json','utf8')))
const {x,z,yaw,edge}=city.spawn(0)
const tea=shopSites(city).find(s=>s.id==='tea')
const scene={spawn:{x,z,yaw,street:edge.name,road:edge.id,width:edge.width},tea:{door:tea.door,yaw:tea.yaw}}
const host={platform:process.platform,kernel:release(),cpu:cpus()[0].model,ramBytes:totalmem()}
try{host.git=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()}catch{}
const args=['--mute-audio','--enable-gpu',...(mac?['--use-angle=metal']:[])]
const round=(v,p=2)=>+v.toFixed(p)
const save=(file,data)=>writeFile(join(out,file+'.json'),JSON.stringify(data,null,2)+'\n')
function summarize(name,intervals,elapsed){
  const a=intervals.slice().sort((a,b)=>a-b)
  const quantile=q=>a[Math.ceil(q*a.length)-1]
  return {name,ms:round(elapsed),frames:a.length,fps:round(1000*a.length/elapsed,1),
    p50:quantile(.5),p95:quantile(.95),p99:quantile(.99),worst:quantile(1),over50:a.filter(n=>n>50).length}
}

// Use browser frame timestamps and separately count default-framebuffer clears.
// This distinguishes a running animation callback from a newly submitted scene.
// Neither measurement can reveal GPU completion or monitor presentation time.
function installCounters(){
  const stats=window.__bench={viewports:{},clears:0,voices:[]}
  const gl=WebGL2RenderingContext.prototype
  const bound=new WeakMap()
  const wrap=(proto,key,observe)=>{
    const orig=proto[key]
    proto[key]=function(...args){
      observe.call(this,...args)
      return orig.apply(this,args)
    }
  }
  wrap(gl,'viewport',function(x,y,w,h){
    const key=w+'x'+h
    stats.viewports[key]=(stats.viewports[key]||0)+1
  })
  wrap(gl,'bindFramebuffer',function(target,fb){
    if(target!==this.READ_FRAMEBUFFER)bound.set(this,fb)
  })
  wrap(gl,'clear',function(bits){
    if(!bound.get(this)&&(bits&this.COLOR_BUFFER_BIT))stats.clears++
  })
  wrap(AudioBufferSourceNode.prototype,'start',function(when,offset,duration){
    if(duration)stats.voices.push({when,offset,duration})
  })
}
async function sampleFrames(ms){
  const stats=window.__bench
  const frame=()=>new Promise(r=>requestAnimationFrame(r))
  const start=await frame()
  stats.viewports={}
  const first=stats.clears,panel=document.getElementById('panel'),intervals=[]
  let now=start
  while(now-start<ms){
    const t=await frame()
    if(document.hidden||!panel.hidden)throw Error('Focus lost or paused during benchmark')
    intervals.push(Math.round((t-now)*100)/100)
    now=t
  }
  return {intervals,elapsed:now-start,draws:stats.clears-first,viewports:stats.viewports}
}

async function run(runtime,n){
  const packaged=runtime==='electron',id='tea-'+runtime+'-'+n
  let engine,site,page
  const temp=await mkdtemp(join(out,'profile-'))
  const result={id,runtime,date:new Date(),host,settings,scene,data:{},errors:[],summary:[]}
  console.log(id,result.date)
  try{
    if(packaged){
      engine=await _electron.launch({executablePath,args:['--user-data-dir='+temp,...args],timeout:60000})
      page=await engine.firstWindow()
      await engine.evaluate(({BrowserWindow},size)=>BrowserWindow.getAllWindows()[0].setContentSize(...size),[width,height])
      result.version=await engine.evaluate(()=>({electron:process.versions.electron,chromium:process.versions.chrome,arch:process.arch}))
    }else{
      site=await preview({preview:{port:0,host:'127.0.0.1',open:false},logLevel:'silent'})
      engine=await chromium.launch({channel:'chrome',headless:false,args:[...args,'--window-size='+width+','+(height+100)]})
      page=await engine.newPage({viewport:{width,height},deviceScaleFactor:scale==='1x'?1:mac||quality==='Ultra'?2:1})
      await page.goto(site.resolvedUrls.local[0])
      result.version={chrome:engine.version()}
    }
    page.on('pageerror',e=>result.errors.push(e.message))
    page.setDefaultTimeout(60000)
    await page.waitForSelector('#free')
    await page.evaluate(s=>localStorage.setItem('dhaka-settings',JSON.stringify(s)),settings)
    await page.reload()
    const visible=s=>page.waitForSelector(s),wait=t=>page.waitForTimeout(t)
    const key=k=>page.keyboard.press(k),hit=s=>page.locator(s).click()
    const shot=name=>page.screenshot({path:join(out,id+'-'+name+'.jpg'),quality:94,scale:'css'})
    const sample=async(name,ms)=>{
      const data=await page.evaluate(sampleFrames,ms)
      const row=summarize(name,data.intervals,data.elapsed)
      result.data[name]=data
      result.summary.push(row)
      console.log(JSON.stringify(row),'draws',data.draws,JSON.stringify(data.viewports))
      assert.ok(Math.abs(data.draws-row.frames)<=2,'Unexpected number of rendered frames')
    }
    await visible('#free')
    await page.bringToFront()
    await page.evaluate(installCounters)
    const begun=Date.now()
    await hit('#free')
    await visible('#hud #speed strong')
    result.enterMs=Date.now()-begun
    await key('f')
    await visible('#speed span:has-text("On foot")')
    result.renderer=await page.evaluate(()=>{
      const c=document.querySelector('#game canvas'),gl=c.getContext('webgl2')
      const ex=gl.getExtension('WEBGL_debug_renderer_info')
      return {innerWidth,innerHeight,dpr:devicePixelRatio,buffer:[c.width,c.height],
        gpu:ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):'unavailable',
        settings:JSON.parse(localStorage.getItem('dhaka-settings'))}
    })
    console.log(JSON.stringify([result.version,result.renderer,result.enterMs]))
    assert.deepEqual(result.renderer.buffer,buffer)
    assert.equal(result.renderer.settings.quality,quality)
    await wait(3300)
    await sample('street',5000)
    await shot('street')
    await page.keyboard.down('w')
    await sample('walk',4000)
    await page.keyboard.up('w')
    await shot('walk')
    await page.keyboard.down('ArrowLeft')
    await sample('pan',4742)
    await page.keyboard.up('ArrowLeft')
    // Standardise the entry position even when pedestrians interrupt our walk.
    await key('m')
    await page.selectOption('#destination','tea')
    await hit('#travel')
    await visible('.store-marker.enter')
    await key('e')
    await visible('.visit .clerk')
    assert.equal(await page.textContent('.nameplate strong'),'Haji Tea House')
    await wait(1200)
    await sample('interior',4000)
    await shot('interior')
    await key('e')
    await visible('.counter')
    await hit('[data-tip]')
    await hit('[data-question=local]')
    await page.waitForFunction(()=>window.__bench.voices.length>=4)
    await sample('conversation',5500)
    await hit('[data-question=local]')
    await page.waitForFunction(()=>document.querySelector('.live-caption:not([hidden]) b')?.textContent==='Haji Karim')
    await wait(500)
    await shot('conversation')
    result.voices=await page.evaluate(()=>window.__bench.voices)
    assert.deepEqual(result.errors,[])
    await save(id,result)
    return result
  }catch(e){
    if(page)await page.screenshot({path:join(out,id+'-error.jpg'),quality:75}).catch(()=>{})
    throw e
  }finally{
    await engine?.close()
    await site?.close()
    await rm(temp,{force:true,recursive:true,maxRetries:3})
  }
}
const results=[]
for(let n=1;n<=repeats;n++){
  const order=mode==='both'?['chrome','electron']:[mode]
  if(!(n%2))order.reverse()
  for(const runtime of order)results.push(await run(runtime,n))
}
const summary=[]
for(const runtime of new Set(results.map(r=>r.runtime))){
  const runs=results.filter(r=>r.runtime===runtime)
  for(const name of Object.keys(runs[0].data)){
    const samples=runs.map(r=>r.data[name])
    summary.push({runtime,...summarize(name,samples.flatMap(s=>s.intervals),samples.reduce((v,s)=>v+s.elapsed,0))})
  }
}
console.table(summary)
await save('tea-'+mode+'-summary',{host,settings,scene,repeats,summary})
