import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
try{
  const p=await browser.newPage({viewport:{width:1536,height:864}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await p.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.testGame=await createGame')})
  })
  await p.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  const key=k=>p.keyboard.press(k)
  const shot=async name=>{
    await p.waitForTimeout(330)
    await p.screenshot({path:'tmp/four-'+name+'.jpg',quality:96})
  }
  await p.click('#garage')
  await p.waitForSelector('#takeRide')
  for(const vehicle of ['bike','sedan','cng','bus','rickshaw']){
    await shot(vehicle)
    await key('ArrowRight')
  }
  await p.click('#crewTab');await p.click('#closeUp')
  for(const person of ['Rafi','Nila','Babu']){
    await shot(person)
    await key('ArrowRight')
  }
  await p.selectOption('#startLocation','Old Dhaka')
  await p.click('#takeRide')
  await p.waitForSelector('#hud',{timeout:60000})
  await p.evaluate(()=>{
    const g=window.testGame
    const tick=g.frame
    g.frame=()=>{}
    window.step=(n,keys=[])=>{
      g.clearKeys()
      for(const k of keys)g.input(k,true)
      for(let i=0;i<n;i++)tick(1/20)
      g.clearKeys()
      return {x:g.pos.x,z:g.pos.z,type:g.type,area:g.city.district(g.pos),speed:g.speed}
    }
  })
  const tick=(n,...keys)=>p.evaluate(([n,keys])=>step(n,keys),[n,keys])
  const travel=async name=>{
    await key('m')
    await p.selectOption('#destination',{label:name})
    await p.click('#travel')
    assert.equal((await tick(2)).area,name)
  }
  assert.equal((await tick(2)).type,'foot')
  await shot('old')
  await travel('Mirpur')
  await shot('mirpur')
  await tick(12,'ArrowLeft')
  await shot('club')
  const start=await tick(1)
  const field=await tick(68,'KeyW','ShiftLeft')
  console.log('entered cricket field',start,field)
  assert.ok(Math.hypot(start.x-field.x,start.z-field.z)>17)
  await shot('pitch')
  await key('l');await key('h');await shot('portrait');await key('Escape')
  await key('r');await tick(2)
  await travel('Gulshan');await key('2');await tick(8);await shot('gulshan')
  await key('v');await tick(28);await shot('sunset')
  await key('v');await tick(34);await shot('rain')
  await travel('Old Dhaka');await key('3');await key('v');await tick(36);await shot('market')
  assert.deepEqual(errors,[])
  console.log('People, five vehicles, three districts, weather, field access and photo mode passed')
}finally{await browser.close()}
