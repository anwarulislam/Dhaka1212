// Start at the chequered flag, then use only the normal driving inputs.
// Uphold the race timer, collision checks, active traffic and open-road rules.
import {chromium} from 'playwright-core'
import {bank} from '../src/shoreline.js'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
try{
  const page=await browser.newPage({viewport:{width:1024,height:576}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.debugGame=await createGame')})
  })
  await page.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
  await page.click('#districtPlay');await page.waitForSelector('#hud')
  const trace=await page.evaluate(bank=>{
    const g=window.debugGame,step=g.frame
    g.frame=()=>{}
    g.reset(false)
    g.pos.set(160,0,41);g.yaw=g.camYaw=0
    g.interact()
    if(g.race!==1)throw Error('Race did not start')
    const points=[...Array.from({length:28},(_,i)=>({x:160,z:37-i*4})),...bank.slice(2,-2),{x:162,z:78},{x:160,z:73},{x:160,z:59},{x:160,z:37}]
    let target=0
    const d=p=>Math.hypot(g.pos.x-p.x,g.pos.z-p.z)
    const trace=[]
    for(let i=0;i<1110&&g.race;i++){
      while(target<points.length-1&&d(points[target])<10)target++
      const p=points[target]
      const a=Math.atan2(g.pos.x-p.x,g.pos.z-p.z)-g.yaw
      const delta=Math.atan2(Math.sin(a),Math.cos(a))-.112*g.motion.steer
      const desired=Math.abs(delta)>.36?9.2:15.9
      g.keys.clear()
      if(g.speed<desired)g.keys.add('KeyW')
      if(g.speed>desired+1.6)g.keys.add('Space')
      if(delta>.037)g.keys.add('KeyA')
      if(delta<-.037)g.keys.add('KeyD')
      const before=g.race
      step(1/15)
      if(before!==g.race||i%90===0)trace.push([g.race,Math.round(g.time*10)/10,Math.round(g.pos.x),Math.round(g.pos.z),target,Math.round(g.speed),g.cash])
    }
    return trace
  },bank)
  console.log('Stage, time, X, Z, guide index, speed, cash',trace)
  assert.deepEqual(errors,[])
  assert.equal(trace.at(-1)[6],3250)
}finally{await browser.close()}
