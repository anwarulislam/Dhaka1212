// Record short gameplay clips from the local Vite server, using a fixed time
// step for real-time playback even if JPEG readback takes longer than a frame.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
await mkdir('preview',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
const video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-i','public/audio/theme.mp3','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-af','afade=t=out:st=29.6:d=1.4','-t','31','-movflags','+faststart','preview/DHAKA-1212.mp4'],{stdio:['pipe','inherit','inherit']})
try {
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>console.log(e))
  await p.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game = await createGame','game = window.debugGame = await createGame').replace('game=await createGame','game=window.debugGame=await createGame')})
  })
  await p.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  const session=await p.context().newCDPSession(p)
  const snap=async()=>{
    const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:92,optimizeForSpeed:true})
    if(!video.stdin.write(Buffer.from(data,'base64')))await once(video.stdin,'drain')
  }
  for(let i=0;i<48;i++)await snap()
  await p.click('#garage')
  await p.waitForSelector('#showroom:not([hidden])')
  const orbit=async(seconds,v)=>{
    const x=836,y=340
    await p.mouse.move(x,y)
    await p.mouse.down()
    for(let i=0;i<seconds*24;i++){
      await p.mouse.move(x+(i+1)*v,y)
      await snap()
    }
    await p.mouse.up()
  }
  await orbit(1.5,-1.67)
  await p.click('#next')
  await p.click('[aria-label=Cobalt]')
  await orbit(1.5,-1.52)
  await p.click('#next')
  await orbit(1.5,-1.32)
  await p.click('#crewTab')
  await p.click('#closeUp')
  await orbit(1.5,-1.12)
  await p.click('#next')
  await orbit(1.5,1.26)
  await p.click('#next')
  await orbit(1.5,-1.28)
  await p.click('#garageBack')
  await p.click('#story');await p.waitForSelector('#hud',{timeout:20000})
  await p.evaluate(()=>{
    const g=window.debugGame
    window.step=g.frame;g.frame=()=>{}
    window.position=(x,z,yaw)=>{g.pos.set(x,0,z);g.speed=0;g.yaw=g.camYaw=yaw;g.keys.clear()}
  })
  const clip=async(seconds,fn)=>{
    for(let i=0;i<seconds*24;i++){
      await p.evaluate(fn,i)
      await p.evaluate(()=>window.step(1/24))
      await snap()
    }
    console.log('recorded',seconds)
  }
  await clip(3.5,i=>{
    const g=window.debugGame
    if(i===0)g.keys.add('KeyW')
    if(i===60){g.keys.delete('KeyW');g.keys.add('Space')}
  })
  await clip(2.5,i=>{
    const g=window.debugGame
    if(i===0){
      g.reset(false,{type:'rickshaw',color:0xc7271a,persona:1,location:4})
      g.alertTime=0;g.keys.add('KeyW')
    }
  })
  await clip(2.5,i=>{
    const g=window.debugGame
    if(i===0){
      g.reset(false,{type:'cng',color:0x11756a,persona:2,location:2})
      g.keys.add('KeyW');g.alertTime=0
    }
  })
  await clip(3,i=>{
    const g=window.debugGame
    if(i===0){
      g.settings.weather='Monsoon'
      g.reset(false,{type:'bike',color:0x13766a,persona:1,location:0})
      window.position(-3,119,0);g.time=88
      window.step(0);g.alertTime=0
      g.keys.add('KeyW')
    }
  })
  await clip(3,i=>{
    const g=window.debugGame
    if(i===0){
      g.settings.weather='Sunset'
      g.reset(false,{type:'sedan',color:0x244c94,persona:0,location:1})
      window.position(183,-5.65,-Math.PI/2)
      window.step(0);g.alertTime=0;g.speed=9;g.keys.add('KeyW')
    }
  })
  await clip(3,i=>{
    const g=window.debugGame
    if(i===0){
      g.settings.weather='Night'
      g.reset(false,{type:'bike',color:0xc42017,persona:0,location:1})
      window.position(340,5.6,Math.PI/2)
      window.step(0);g.alertTime=0;g.speed=13;g.keys.add('KeyW')
    }
  })
  await clip(2.5,i=>{
    const g=window.debugGame
    if(i===0){
      g.settings.weather='Sunset';g.reset(false,{type:'bike',color:0xdd2811,persona:0,location:1})
      window.position(219,-2,-Math.PI/2);window.step(1/60)
      g.photo.start();g.photo.input('KeyH')
    }
    g.photo.input('KeyA')
  })
}finally{
  await browser.close()
  video.stdin.end()
  await once(video,'close')
}
