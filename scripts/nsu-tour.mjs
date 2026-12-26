// CITY_URL=http://127.0.0.1:1480/ node scripts/nsu-tour.mjs [before|after]
// Run "before" against 796dbcd. The layout changes between revisions.
// Each pair shows the same feature from a viewpoint chosen for that site.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {launch,open} from './city-facade-page.mjs'

const before=process.argv[2]==='before'
const dir='tmp/nsu/'+(before?'before':'after')
await mkdir(dir,{recursive:true})
// Eye, target, vertical field of view and optional player anchor.
// Old views are in site coordinates. New views use the campus mesh's axes.
// The original library was a solid block with no accessible interior.
const views=before?{
  court:[[0,2,34],[0,7,-7],64],
  overhead:[[-13,18,26],[0,0,10],59],
  bridge:[[-11,7,-15],[5,2,11],62],
  plaza:[[-16.5,7,-7],[3,3,11],62],
  library:[[0,1.7,-8],[0,3,-27],64]
}:{
  court:[[-30,.55,4.4],[-3,1.1,4.4],72,[-27,-3.3,4.4]],
  overhead:[[-26,12,12],[-17.2,-3.3,4.4],63,[-26,-3.3,12]],
  bridge:[[-28,5,-2],[-5,1,4.4],68,[-28,-3.3,-2]],
  plaza:[[15,1.7,5],[-19,1,4.4],63],
  library:[[40,2.2,-6],[53,3,3.6],60,[40,0,-6]],
  reading:[[61,2.7,5],[70,2.5,15],65,[61,1.05,6.2]],
  gallery:[[34,5.4,37],[33,1,11],66,[33.4,3.8,37.5]],
  gate:[[-17.2,-1.5,63],[-17.2,3,40],68],
  garden:[[-45,4.63,4.7],[-36,4.55,1.4],64]
}
const browser=await launch()
try{
  const {page,errors}=await open(browser,{quality:process.env.QUALITY||'High'})
  page.setDefaultTimeout(15000)
  await page.keyboard.press('m')
  await page.selectOption('#destination','visit-nsu')
  await page.click('#travel')
  assert.deepEqual(await page.evaluate(()=>{
    step(0)
    return [g.type,g.landmarks.current?.id]
  }),['foot','nsu'])
  if(!before)await page.waitForFunction(()=>{
    step(0)
    return !!g.scene.getObjectByName('NSU campus')
  },null,{polling:100})
  if(!before)assert.deepEqual(await page.evaluate(()=>{
    const n=g.scene.getObjectByName('NSU campus')
    return [n.getObjectByName('PROTO_chair').count,n.getObjectByName('PROTO_post').count>0]
  }),[0,true],'the court needs railings but no library furniture')
  await page.evaluate(()=>document.fonts.ready)
  for(const [name,[eye,target,fov,anchor]] of Object.entries(views)){
    const inside=await page.evaluate(({before,eye,target,fov,anchor})=>{
      const site=g.landmarks.current
      function world([x,y,z]){
        if(!before){x=(x-12)*.94;y=(y+3.3)*.94;z=z*.94+5.7}
        const p=site.world([x,z])
        return [p.x,y,p.z]
      }
      const [x,y,z]=world(eye),look=world(target)
      g.viewCamera=cam=>{
        cam.position.set(x,y,z);cam.lookAt(...look)
        cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
        for(const actor of g.playerActors)actor.visible=false
      }
      // Keep crowd and room detection on the floor during elevated shots.
      if(anchor)g.pos.set(...world(anchor))
      else g.pos.set(x,Math.max(0,y-1.58),z)
      g.speed=0
      step(0)
      for(let i=0;i<8;i++)step(.05)
      return !!g.room
    },{before,eye,target,fov,anchor})
    if(name==='reading'){
      assert.ok(inside,'reading hall must be indoors')
      assert.equal(await page.evaluate(()=>g.scene.getObjectByName('PROTO_chair').count),166)
    }
    await page.screenshot({path:dir+'/'+name+'.jpg',quality:94})
    console.log(name,inside?'indoor':'outdoor')
  }
  // Check the actual guide interaction and a saved stamp in this fresh profile.
  assert.ok(await page.evaluate(()=>{
    const a=g.landmarks.current
    delete g.viewCamera
    const y=g.landmarks.people.find(p=>p.a===a&&p.host)?.y??a.host.y??0
    g.pos.set(a.host.x,y,a.host.z)
    g.pos.y=g.landmarks.height(a.host.x,a.host.z,y)??y
    step(0)
    return g.landmarks.people.some(p=>p.a===a&&p.host&&p.actor?.visible)
  }),'NSU guide missing')
  await page.keyboard.press('e')
  await page.click('[data-out="stamp"]')
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('dhaka-outings-v1')).stamps.includes('nsu')))
  assert.deepEqual(errors,[])
  console.log('NSU visit, guide and passport stamp passed.',dir)
}finally{await browser.close()}
