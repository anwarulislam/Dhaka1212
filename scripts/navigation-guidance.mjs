// CITY_URL=http://127.0.0.1:5492/ node scripts/navigation-guidance.mjs
// A disposable Chrome profile. Exercise the menu and real controls, then
// force a road closure and a lateral displacement in this page only.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch,url} from './city-facade-page.mjs'
const dir='tmp/navigation/checks'
await mkdir(dir,{recursive:true})
const browser=await launch()
async function check(width,height,touch){
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
  await p.addInitScript(touch=>{
    localStorage.setItem('dhaka-settings',JSON.stringify({mute:true,quality:'Performance',weather:'Daylight',festival:'None',subtitle:touch?'বাংলা':'English'}))
    let seed=7
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  },touch)
  await p.route('**/src/main.js*',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replace('game=await createGame','game=window.g=await createGame')})
  })
  const key=k=>p.keyboard.press(k)
  const shot=async name=>p.screenshot({path:dir+'/'+width+'-'+name+'.jpg',quality:92})
  const sign=p.locator('#routeSign')
  const menu=async()=>{
    await key('m')
    await p.waitForSelector('#destination')
  }
  try{
    await p.goto(url,{waitUntil:'networkidle'})
    if(touch)await p.tap('#free')
    else await p.click('#free')
    await p.waitForSelector('#hud:not([hidden])',{timeout:80000})
    assert.equal(await sign.isVisible(),false)
    await menu()
    await p.selectOption('#destination','visit-nsu')
    await key('m')
    await sign.waitFor({state:'visible',timeout:6000})
    await p.waitForTimeout(380)
    await shot('nsu')
    const test=await p.evaluate(()=>{
      const box=id=>document.getElementById(id).getBoundingClientRect()
      const a=box('routeSign'),b=box('mission'),pin=box('pin')
      return {label:document.getElementById('routeSign').innerText,locale:document.getElementById('routeSign').lang,
        cue:g.nav.next.turn,inside:b.bottom<=a.top&&a.left>=0&&a.right<=innerWidth&&a.bottom<innerHeight*.5,
        pin:g.waypoint.landmark,count:g.path.length,visible:pin.left>=0&&pin.right<=innerWidth,
        matching:b.width>0&&document.getElementById('mission').innerText.toLowerCase().includes(document.getElementById('pin').innerText.toLowerCase())}
    })
    console.log(width,test)
    assert.equal(test.inside,true)
    assert.equal(test.pin,'nsu')
    assert.ok(test.visible&&test.matching,'the pin fits and matches the route distance')
    assert.ok(test.count>10)
    assert.equal(test.locale,touch?'bn':'en')
    if(touch)assert.match(test.label,/[০-৯]/)
    if(!touch){
      await p.keyboard.down('w')
      try{await p.waitForFunction(()=>g.speed>3,null,{timeout:8000})}
      finally{await p.keyboard.up('w')}
      await key('r')
      await p.waitForTimeout(320)
      const checks=await p.evaluate(()=>{
        const step=g.frame
        g.frame=()=>{}
        const pin=g.waypoint,save=g.cash
        const update=()=>{for(let i=0;i<5;i++)step(.05)}
        const original=g.city.strikeBlocked
        g.city.strikeBlocked=()=>true
        update()
        const closed=g.nav.blocked&&g.path.length===0&&document.querySelector('#routeSign').dataset.turn==='blocked'
        g.waypoint=g.target=null
        update()
        g.waypoint=g.target=pin
        update()
        const reselected=!document.querySelector('#routeSign').hidden&&g.nav.blocked
        g.city.strikeBlocked=original
        update()
        const reopen=!g.nav.blocked&&!!g.nav.next&&!g.nav.offRoute
        const a=g.path[1],b=g.path.find(p=>Math.hypot(p.x-a.x,p.z-a.z)>50)
        const angle=Math.atan2(b.z-a.z,b.x-a.x)
        g.pos.set(a.x-39*Math.sin(angle),0,a.z+39*Math.cos(angle))
        g.body.pos.copy(g.pos)
        g.speed=0
        update()
        const rerouted=g.nav.offRoute&&g.path.length>0
        g.frame=step
        return {closed,reselected,reopen,rerouted,retained:g.waypoint===pin&&g.cash===save}
      })
      console.log('closures and rerouting',checks)
      await shot('detour')
      assert.deepEqual(checks,{closed:true,reselected:true,reopen:true,rerouted:true,retained:true})
    }
    await menu()
    await p.click('#clearRoute')
    await key('m')
    await sign.waitFor({state:'hidden',timeout:5000})
    await menu()
    await p.selectOption('#destination','visit-nsu')
    await p.click('#travel')
    await p.waitForSelector('#hud:not([hidden])')
    await p.waitForTimeout(350)
    assert.equal(await sign.isVisible(),false)
    assert.equal(await p.evaluate(()=>!!(g.nav.next||g.nav.offRoute||g.waypoint||g.path.length)),false)
    assert.deepEqual(errors,[])
  }finally{await p.close()}
}
try{
  await check(1366,768,false)
  await check(390,844,true)
  await check(844,390,true)
}finally{await browser.close()}
