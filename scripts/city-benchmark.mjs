// Public controls only. Runs the same journey through a browser build or the
// packaged Apple Silicon app, in a disposable profile with an empty wallet.
import {chromium,_electron} from 'playwright-core'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const url=process.argv[2]||'http://127.0.0.1:5399/',mac=url==='mac'
const dir='tmp/immersive/'+(mac?'desktop':'web')
await mkdir(dir,{recursive:true})
const profile=await mkdtemp(resolve('tmp/test-living-'))
const browser=mac?await _electron.launch({
  executablePath:resolve('release/DHAKA 1212-darwin-arm64/DHAKA 1212.app/Contents/MacOS/DHAKA 1212'),
  args:['--user-data-dir='+profile,'--mute-audio']
}):await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
const page=mac?await browser.firstWindow():await browser.newPage({viewport:{width:1280,height:720}})
const failures=[]
page.on('pageerror',e=>{console.log(e.stack);failures.push(e.message)})
page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,320))})
page.setDefaultTimeout(13000)
const key=k=>page.keyboard.press(k)
const tap=k=>page.locator('[data-id="'+k+'"]:visible').first().click()
const seconds=Number(process.argv[3])||900
const pause=ms=>page.waitForTimeout(ms)
const shot=async name=>{await pause(300);await page.screenshot({path:dir+'/'+name+'.jpg',quality:90});console.log(name)}
const start=async()=>{
  await page.click('#free')
  await page.waitForSelector('#hud',{timeout:70000})
  await pause(1000)
}
try{
  if(!mac)await page.goto(url)
  await start()
  const {appendFileSync,writeFileSync}=await import('node:fs')
  const capture=process.argv.includes('--record')
  if(capture){
    const dest=dir+'/tour.webm'
    writeFileSync(dest,'')
    await page.exposeFunction('saveChunk',data=>appendFileSync(dest,Buffer.from(data.split(',')[1],'base64')))
  }
  await page.evaluate(record=>{
    const canvas=document.querySelector('#game canvas')
    let last=0,total=0
    const frames=[]
    function tick(t){
      if(last){frames.push(t-last);total+=t-last}
      last=t;requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
    let rec,saved=Promise.resolve()
    if(record){
      rec=new MediaRecorder(canvas.captureStream(24),{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:3100000})
      rec.ondataavailable=e=>{
        saved=saved.then(()=>new Promise(resolve=>{
          const reader=new FileReader()
          reader.onload=async()=>{await window.saveChunk(reader.result);resolve()}
          reader.readAsDataURL(e.data)
        }))
      }
      rec.start(2500)
    }
    window.measure=async stop=>{
      if(stop&&rec){await new Promise(resolve=>{rec.onstop=resolve;rec.stop()});await saved}
      const sorted=frames.slice().sort((a,b)=>a-b)
      return {seconds:Math.round(total/1000),frames:sorted.length,fps:+(1000*sorted.length/total).toFixed(2),
        p95ms:+sorted[Math.floor(sorted.length*.95)].toFixed(1),over100ms:sorted.filter(v=>v>100).length,
        buffer:[canvas.width,canvas.height],viewport:[innerWidth,innerHeight],heapMB:Math.round(performance.memory?.usedJSHeapSize/1e6)}
    }
  },capture)
  const t0=Date.now(),elapsed=()=>(Date.now()-t0)/1000
  const hold=async(k,t)=>{await page.keyboard.down(k);await pause(t);await page.keyboard.up(k)}
  await shot('benchmark-start')
  await key('f');await pause(1200)
  await hold('w',3200);await hold('s',1700)
  await shot('walk')
  const lines=[['victor',17,23],['raida',7,25],['balaka',10,26],['bihanga',4,17],['brtc',0,23],['raida-dia',2,27]]
  for(let i=0;elapsed()<seconds-4;i++){
    const [id,start,end]=lines[i%lines.length]
    if(await page.locator('.alap').isVisible())await tap('exit')
    await key('p');await tap('ride');await tap('buses');await tap('line:'+id);await tap('from:'+start);await tap('passenger:'+end)
    if(await page.locator('.alap').isVisible()){
      console.log('Missed departure',id,await page.locator('.alap output').textContent())
      await tap('exit');await pause(5000);continue
    }
    const until=Math.min(seconds,elapsed()+Math.max(15,seconds/6-4))
    await pause(1300)
    await shot('benchmark-'+id)
    let turn=0
    while(elapsed()<until){
      await pause(Math.min((until-elapsed())*1000,20000))
      console.log(id,Math.floor(elapsed()),JSON.stringify(await page.evaluate(()=>window.measure(false))))
      if(elapsed()>=until)break
      if(!await page.locator('#hud').innerText().then(t=>t.includes('Passenger')))break
      await key('c');turn++
      if(turn%4===3)await shot('seat-'+id)
    }
    if((await page.locator('#hud').innerText()).includes('Passenger'))await key('e')
    await pause(400)
  }
  if(elapsed()<seconds)await pause((seconds-elapsed())*1000)
  const stats=await page.evaluate(()=>window.measure(true))
  console.log(JSON.stringify(stats))
  writeFileSync(dir+'/benchmark.json',JSON.stringify({stats,failures,capture},null,2))
  assert.deepEqual(failures,[])
}finally{await browser.close();await rm(profile,{recursive:true,force:true})}
