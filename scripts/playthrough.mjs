import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message)})
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,300))})
  // Expose the local test instance only to this private test page.
  await page.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    const body=(await res.text()).replace('game = await createGame','game = window.debugGame = await createGame').replace('game=await createGame','game=window.debugGame=await createGame')
    await r.fulfill({response:res,body})
  })
  await page.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  const press=k=>page.keyboard.press(k)
  const wait=t=>page.waitForTimeout(t)
  const shot=async name=>{await wait(220);await page.screenshot({path:'tmp/'+name+'.jpg',quality:90})}
  await page.click('#story')
  await page.waitForSelector('#hud')
  const get=()=>page.evaluate(()=>{const g=window.debugGame;return [g.step,g.story,g.type,g.persona,g.heat,Math.round(g.pos.x),Math.round(g.pos.z),g.onTrain,g.prompt(),g.mixer.voice.readyState]})
  const place=async(x,z,yaw=0)=>{await page.evaluate(([x,z,yaw])=>{const g=window.debugGame;g.pos.set(x,0,z);g.speed=0;g.yaw=yaw;g.camYaw=yaw},[x,z,yaw]);await wait(125)}
  const object=async(step,key='e')=>{
    const state=await get()
    console.log('Objective',state)
    assert.equal(state[0],step)
    if(key)await press(key)
    await wait(190)
  }
  await wait(800)
  await page.keyboard.down('w')
  await page.waitForFunction(()=>window.debugGame.pos.z<28,null,{timeout:6500})
  await page.keyboard.up('w');await page.keyboard.down('Space');await wait(1180);await page.keyboard.up('Space')
  await shot('tea')
  await object(0)
  await place(77,-43,Math.PI)
  await object(1)
  await place(80,161,Math.PI)
  await shot('dock');await object(2)
  await place(20,-246,0)
  await shot('industry');await object(3)
  await shot('train')
  // Run a timed dodge on the roof, steering toward the open side at each vent.
  await page.evaluate(()=>{
    const g=window.debugGame
    const tick=g.frame
    let t=0
    g.frame=(dt)=>{
      if(g.onTrain){
        t+=dt
        g.keys.add('KeyW')
        const k=Math.max(0,Math.floor((t*6.82-3.1)/17.5))
        if(t>24.45){g.keys.delete('KeyA');g.keys.delete('KeyD')}
        else {g.keys.delete(k%2?'KeyA':'KeyD');g.keys.add(k%2?'KeyD':'KeyA')}
      }
      tick(dt)
      if(!g.onTrain)g.frame=tick
    }
  })
  await wait(7600);await shot('running')
  await page.waitForFunction(()=>!window.debugGame.onTrain,null,{timeout:29000})
  await place(-87,-57,1.57);await press('2')
  await shot('tower');await object(4)
  await place(-74,-57,1.57);await press('f')
  await shot('camera');await object(5)
  await press('p');await shot('evidence');await press('p')
  await press('f');await press('3')
  await place(-155,3);await object(6)
  await place(86,-51);await object(7)
  await place(157,-89);await object(8)
  await press('b')
  await place(0,153,Math.PI);await object(9)
  await press('1');await place(-3,195,Math.PI)
  await wait(3000);await shot('bridge')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>window.debugGame.step===11,null,{timeout:9000})
  await page.keyboard.up('w')
  await place(133,340,-1.57);await shot('beach');await object(11)
  console.log('Ending',await get())
  assert.equal((await get())[1],false)
  await shot('ending')
  await place(-130,340,1.57);await shot('forest')
  await place(-87,-57,1.57);await press('e');await shot('safe')
  for(let i=0;i<3;i++){await page.waitForSelector('#heist.ready',{timeout:9000});await press('Space');await wait(340)}
  await wait(650);await press('b');await place(-122,154)
  await wait(500);await shot('heist');console.log('Heist',await get())
  assert.equal(await page.evaluate(()=>window.debugGame.heist.active),false)
  await place(75,163,Math.PI);await press('e');await wait(3200);await shot('boat')
  assert.equal(await page.evaluate(()=>window.debugGame.onBoat),true)
  await page.keyboard.down('w');await wait(1900);await shot('boatmove');await page.keyboard.up('w')
  await press('r')
  await place(156,41,0);await press('e');await wait(3500);await shot('race')
  assert.equal(await page.evaluate(()=>window.debugGame.race),1)
  console.log('All browser checks complete')
  assert.deepEqual(errors,[])
} finally {await browser.close()}
