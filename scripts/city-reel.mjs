// Deterministic real-time capture of the public controls. Step the simulation
// at the recording rate so readback never speeds up or slows down playback.
import {chromium} from 'playwright-core'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('preview',{recursive:true});await mkdir('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
const video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','tmp/streets.mp4'],{stdio:['pipe','inherit','inherit']})
let frames=0
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>console.log(e))
  await p.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.g=await createGame')})
  })
  await p.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  const session=await p.context().newCDPSession(p)
  const snap=async(n=1)=>{
    const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:93,optimizeForSpeed:true})
    const frame=Buffer.from(data,'base64')
    for(let i=0;i<n;i++){
      if(!video.stdin.write(frame))await once(video.stdin,'drain')
      frames++
    }
  }
  const clip=async(n,hook=()=>{})=>{
    for(let i=0;i<n;i++){
      await p.evaluate(hook,i)
      await p.evaluate(()=>step(1/24))
      await snap()
    }
  }
  const press=k=>p.keyboard.press(k)
  const still=async n=>{await p.waitForTimeout(280);await snap(n)}
  await still(33)
  await p.click('#free');await p.waitForSelector('#hud',{timeout:22000})
  await p.evaluate(()=>{window.step=g.frame;g.frame=()=>{}})
  await clip(25)
  await press('f')
  await clip(14)
  await p.evaluate(()=>{
    window.pedestrian=g.traffic.walkers.filter(w=>w.visible&&w.position.y<.1).sort((a,b)=>a.position.distanceTo(g.pos)-b.position.distanceTo(g.pos))[0]
    window.ready=false
  })
  for(let i=0;i<100;i++){
    const done=await p.evaluate(()=>{
      const p=g.pos,m=pedestrian.position,a=Math.atan2(p.x-m.x,p.z-m.z)-g.camYaw,d=p.distanceTo(m)
      const dif=Math.atan2(Math.sin(a),Math.cos(a))
      g.clearKeys()
      if(Math.abs(dif)>.061)g.input(dif>0?'ArrowLeft':'ArrowRight',true)
      if(d>5)g.input('ShiftLeft',true)
      if(Math.abs(dif)<.33&&d>1.16)g.input('KeyW',true)
      step(1/24)
      return d<1.17&&g.canHit
    })
    await snap()
    if(done)break
  }
  await p.evaluate(()=>g.clearKeys())
  await clip(4)
  await p.mouse.click(640,331)
  await clip(8)
  await p.keyboard.down('j');await clip(23);await p.keyboard.up('j')
  await p.keyboard.down('k');await clip(14);await p.keyboard.up('k')
  const hits=await p.evaluate(()=>g.hits)
  console.log('hits',hits)
  assert.ok(hits>=2)
  await press('b');await clip(5);await press('b');await clip(14)
  await press('f')
  await clip(2)
  await press('m');await still(32)
  await p.click('#centre');await still(31)
  await p.selectOption('#destination',{label:'Uttara'});await still(35)
  await p.selectOption('#destination',{label:'Hatirjheel'});await still(35)
  await press('m');await p.waitForTimeout(120)
  // Pick the same bike from the garage for the next driving shot.
  await press('Escape');await p.click('[data-id=menu]');await p.click('#garage')
  await p.waitForSelector('#takeRide');await p.selectOption('#startLocation','Hatirjheel')
  await p.click('#takeRide');await p.waitForSelector('#hud')
  await clip(18)
  await p.keyboard.down('w');await clip(69);await p.keyboard.up('w')
  await press('f');await clip(43)
  assert.equal(await p.evaluate(()=>g.type),'foot')
  await p.keyboard.down('w');await clip(55)
  await p.keyboard.down('Shift');await clip(36)
  await p.keyboard.up('w');await p.keyboard.up('Shift')
  console.log('frames',frames)
}finally{
  await browser.close();video.stdin.end();await once(video,'close')
}
const duration=frames/24
execFileSync('ffmpeg',['-loglevel','error','-y','-i','tmp/streets.mp4','-i','public/audio/theme.mp3','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-af','afade=t=out:st='+(duration-1.2)+':d=1.2','-t',String(duration),'-movflags','+faststart','preview/Dhaka-Streets.mp4'])
