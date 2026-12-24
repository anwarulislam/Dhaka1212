// Deterministic real-time capture of the public controls. Step the simulation
// at the recording rate so readback never speeds up or slows down playback.
import {chromium} from 'playwright-core'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('preview',{recursive:true});await mkdir('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
const video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','tmp/neighborhoods.mp4'],{stdio:['pipe','inherit','inherit']})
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
  const run=async(key,n)=>{
    await p.keyboard.down(key);await clip(n);await p.keyboard.up(key)
  }
  const travel=async name=>{
    await press('m')
    await p.selectOption('#destination',{label:name})
    await p.click('#travel')
    assert.equal(await p.evaluate(()=>g.city.district(g.pos)),name)
  }
  const around=async n=>{
    await press('l');await press('h')
    for(let i=0;i<n;i++){
      await press('d')
      await p.evaluate(()=>step(1/24))
      await snap()
    }
    await press('Escape')
  }
  await still(23)
  await p.click('#free');await p.waitForSelector('#hud',{timeout:60000})
  await p.evaluate(()=>{window.step=g.frame;g.frame=()=>{}})
  await clip(13);await run('w',36);await press('f');await clip(21)
  assert.equal(await p.evaluate(()=>g.type),'foot')
  await run('w',43)
  console.log('Tatibazar',frames)
  await press('Escape');await p.click('[data-id=menu]');await p.click('#garage')
  await p.click('#crewTab');await p.click('#closeUp')
  for(let i=0;i<3;i++){await still(21);await press('ArrowRight')}
  await press('ArrowRight');await p.click('#vehiclesTab')
  for(let i=0;i<5;i++){await still(19);await press('ArrowRight')}
  await press('ArrowRight')
  await p.selectOption('#startLocation','Gulshan')
  await p.click('#takeRide');await p.waitForSelector('#hud')
  await clip(5);await around(41)
  console.log('Gulshan',frames)
  await run('w',34);await press('f');await clip(23)
  await run('w',30)
  await travel('Mirpur');await clip(24)
  await run('ArrowRight',11);await clip(18)
  await run('ArrowLeft',25)
  await p.keyboard.down('Shift');await run('w',57);await p.keyboard.up('Shift')
  console.log('Mirpur',frames,await p.evaluate(()=>g.pos.toArray()))
  await press('3')
  await travel('Old Dhaka')
  await press('v');await press('v');await press('v')
  await p.evaluate(()=>{for(let i=0;i<20;i++)step(.075)})
  await run('w',54)
  console.log('frames',frames)
}finally{
  await browser.close();video.stdin.end();await once(video,'close')
}
const duration=frames/24
execFileSync('ffmpeg',['-loglevel','error','-y','-i','tmp/neighborhoods.mp4','-i','public/audio/theme.mp3','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-af','afade=t=out:st='+(duration-1.2)+':d=1.2','-t',String(duration),'-movflags','+faststart','preview/Dhaka-Free-Roam.mp4'])
