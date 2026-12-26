// CITY_URL=http://127.0.0.1:1212/ node scripts/dhaka-driving-check.mjs
// Public garage and driving controls, fixed 50 ms frames. The test page
// reads the live game through the existing local camera harness.
import assert from 'node:assert/strict'
import {launch,open} from './city-facade-page.mjs'
const browser=await launch()
try{
 const {page:p,errors}=await open(browser,{width:1100,height:680,quality:'Performance',hooks:true})
 p.setDefaultTimeout(12000)
 const read=async n=>p.evaluate(n=>{
   for(let i=0;i<n;i++)step(.05)
   return {type:g.type,x:g.pos.x,z:g.pos.z,v:g.speed,yaw:g.yaw,heat:g.heat,area:g.city.district(g.pos)}
 },n)
 const key=async (k,n)=>{await p.keyboard.down(k);const result=await read(n);await p.keyboard.up(k);return result}
 const cast=[['bike',0],['sedan',2],['cng',5],['bus',10],['rickshaw',4]]
 for(const [type,location] of cast){
   if(type!=='bike'){
     await p.keyboard.press('Escape')
     await p.click('[data-id="menu"]');await p.click('#garage')
     await p.waitForSelector('#takeRide')
     await p.click('#next')
     await p.selectOption('#startLocation',{index:location})
     await p.click('#takeRide')
     await p.waitForSelector('#hud:not([hidden])',{state:'attached'})
   }
   const initial=await read(1)
   assert.equal(initial.type,type)
   const sound=await p.textContent('#touch [data-code="KeyH"]')
   assert.equal(sound,type==='rickshaw'?'Bell':'Horn')
   await p.keyboard.press('h')
   await key('w',5)
   const stop=await read(25)
   const delta=Math.hypot(stop.x-initial.x,stop.z-initial.z)
   assert.ok(delta>.15&&delta<.95)
   assert.equal(stop.v,0)
   const cruise=await key('w',20)
   const turn=await key('d',3)
   const park=await key('Space',12)
   console.log(type,initial.area,'250ms tap',delta.toFixed(3),'m', '1s drive',cruise.v.toFixed(2),'m/s','turn',((turn.yaw-cruise.yaw)*180/Math.PI).toFixed(2),'degrees','stopped',park.v===0,'heat',park.heat)
   assert.ok(turn.yaw<cruise.yaw)
   assert.ok(cruise.v>2)
   assert.equal(park.v,0);assert.equal(park.heat,0)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
