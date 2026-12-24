import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=metal']})
try{
 const p=await browser.newPage({viewport:{width:1220,height:728}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,450))})
 await p.route('**/src/main.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace('game=await createGame','game=window.g=await createGame').replace('createGame({settings,report,mixer,panel})','createGame({settings,report,mixer,panel,metro:true})')})
 })
 await p.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
 await p.click('#free')
 await p.waitForSelector('#hud',{timeout:18000})
 await p.keyboard.press('f')
 await p.waitForTimeout(180)
 const shot=async name=>p.screenshot({path:'tmp/metrofight-'+name+'.jpg',quality:92})
 const state=()=>p.evaluate(()=>[g.time,g.pos.toArray(),npc.position.toArray(),g.type,g.canHit,g.hits,g.heat,g.health,g.combo,g.blocking])
 await p.evaluate(()=>{
  if(!window.g||!window.g.city)throw Error('Metro game unavailable')
  window.run=g.frame;g.frame=()=>{}
  window.tick=n=>{for(let j=0;j<n;j++)run(1/60)}
  window.npc=g.traffic.walkers.filter(w=>w.visible&&w.position.y<.1).sort((a,b)=>a.position.distanceTo(g.pos)-b.position.distanceTo(g.pos))[0]
  if(!npc)throw Error('No street walker')
 })
 await shot('exited');console.log('exited',await state())
 console.log(await p.evaluate(()=>{
  const delta=a=>Math.atan2(Math.sin(a),Math.cos(a))
  for(let i=0;i<210;i++){
    const p=g.pos,m=npc.position,yaw=Math.atan2(p.x-m.x,p.z-m.z),d=p.distanceTo(m)
    const dif=delta(yaw-g.camYaw)
    g.keys.clear()
    if(Math.abs(dif)>.027)g.input(dif>0?'ArrowLeft':'ArrowRight',true)
    if(d>2.5)g.input('ShiftLeft',true)
    if(Math.abs(dif)<.33&&d>1.16)g.input('KeyW',true)
    tick(1)
    if(d<1.16&&g.canHit)break
  }
  g.keys.clear();tick(3)
  return [g.time,g.yaw,g.camYaw]
 }))
 await shot('ready');console.log('ready',await state())
 await p.mouse.click(615,340);await p.evaluate(()=>tick(11));console.log('strike',await state());await shot('strike')
 await p.evaluate(()=>tick(6));await shot('recoil')
 await p.keyboard.down('j');await p.evaluate(()=>tick(48));console.log('combo',await state());await shot('combo')
 await p.keyboard.up('j');await p.keyboard.down('k');await p.evaluate(()=>tick(19));console.log('down',await state());await shot('down')
 const result=await p.evaluate(()=>({hits:g.hits,combo:g.combo}))
 assert.ok(result.hits>=2)
 assert.equal(errors.length,0)
}finally{await browser.close()}
