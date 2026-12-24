import { chromium } from 'playwright-core'
import {mkdir} from 'node:fs/promises'
await mkdir('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
try {
  const page=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||810}})
  page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(m.text().slice(0,1200))})
  page.on('pageerror',e=>console.log(e.message))
  await page.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game = await createGame','game = window.debugGame = await createGame').replace('game=await createGame','game=window.debugGame=await createGame')})
  })
  await page.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  const delay=n=>page.waitForTimeout(n)
  const shot=async (name,wait=380)=>{await delay(wait);await page.screenshot({path:'tmp/'+name+'.jpg',quality:92})}
  const key=k=>page.keyboard.press(k)
  const loc=async (x,z,yaw=0,weather='Sunset')=>page.evaluate(([x,z,yaw,weather])=>{const g=window.debugGame;g.pos.set(x,0,z);g.speed=0;g.yaw=g.camYaw=yaw;g.settings.weather=weather;g.frame(0)},[x,z,yaw,weather])
  if(process.argv[2]==='garage'){
    await shot('newMenu')
    await page.click('#garage')
    await page.waitForSelector('#showroom:not([hidden])')
    await shot('garage',850)
    await key('ArrowRight');await shot('garage2')
    await key('ArrowRight');await shot('garage3')
    await key('ArrowRight');await shot('garage4')
    await key('ArrowRight');await shot('garage5')
    await page.click('#crewTab');await shot('crew')
    await key('ArrowRight');await shot('crew2');await key('ArrowRight');await shot('crew3')
    await page.click('#closeUp');await shot('face3')
    await key('ArrowLeft');await shot('face2')
    await key('ArrowLeft');await shot('face1')
    await page.selectOption('#startLocation','Hatirjheel')
    await page.click('#vehiclesTab');await key('ArrowRight')
    await page.click('[aria-label=Jade]');await shot('green')
    await page.click('#takeRide');await page.waitForSelector('#hud',{timeout:22000});await shot('chosen')
    await key('l');await shot('photo');await key('h');await shot('still')
    const download=page.waitForEvent('download',{timeout:6000})
    await key('Enter')
    await (await download).saveAs('tmp/still.png')
    await key('Escape');await shot('afterPhoto')
  }else{
    await page.click('#districtPlay')
    await page.waitForSelector('#hud',{timeout:22000});await shot('newPlay',1300)
    if(process.argv[2]!=='city'){
      await loc(150,3,-Math.PI/2);await shot('bridgeEntry')
      await loc(212,3,-Math.PI/2);await shot('arches')
      await loc(308,-2,Math.PI/2,'Night');await shot('arches2')
      await loc(209,-87,-.94);await shot('lakeRoad')
      await loc(359,5,0);await shot('turn')
      await loc(320,-105,2.34);await shot('lake')
      await loc(188,81,-1.45);await shot('south')
    }
    await loc(-3,59);await key('m');await shot('newMap')
    await key('m')
    if(process.argv[2]!=='lake'){
      await loc(-3,36,0,'Night');await shot('newNight')
      await loc(-3,59,0,'Monsoon');await shot('newRain')
      await key('f');await loc(2,57,0);await shot('walk')
    }
    console.log('FPS',await page.evaluate(async()=>{let times=[];for(let i=0;i<65;i++)times.push(await new Promise(r=>requestAnimationFrame(r)));return 64000/(times[64]-times[0])}))
  }
}finally{await browser.close()}
