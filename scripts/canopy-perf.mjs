// Two dev servers, the same seeded street and 1280×720 camera. Use a
// pristine baseline checkout and the current branch. Only one page draws
// at once. A pixel read waits for WebGL and includes its own overhead.
// node scripts/canopy-perf.mjs http://127.0.0.1:5501/ http://127.0.0.1:5502/ High
import {writeFile,mkdir} from 'node:fs/promises'
import {launch,open} from './city-facade-page.mjs'
import assert from 'node:assert/strict'
const [before,after,quality='High',count='180']=process.argv.slice(2)
const frames=Number(count)
assert.ok(before&&after&&['High','Performance','Ultra'].includes(quality)&&Number.isInteger(frames)&&frames>=60)
const sample=(values,percent)=>values.toSorted((a,b)=>a-b)[Math.ceil(values.length*percent)-1]
const browser=await launch(),pages={},rows=[]
try{
  for(const [label,address] of Object.entries({before,after})){
    const kit=await open(browser,{address,quality,width:1280,height:720})
    assert.deepEqual(kit.errors,[])
    pages[label]=kit
  }
  // Eight paired passes. Drawing first alternates to limit thermal bias.
  const loop=['Bashundhara','Dhanmondi','Tatibazar','Monsoon']
  for(let i=0;i<8;i++)for(const label of (i%2?['after','before']:['before','after'])){
    const {page,errors}=pages[label]
    await page.bringToFront()
    const scene=loop[i<4?i:7-i]
    const run=await page.evaluate(async({scene,frames})=>{
      reseed()
      g.settings.weather=scene==='Monsoon'?'Monsoon':'Daylight'
      g.calendar.reset()
      const road=scene==='Bashundhara'||scene==='Monsoon'
        ?{x:2710,z:-6029.8,yaw:1.662}
        :g.city.spawn(scene==='Dhanmondi'?3:0)
      const dx=-Math.sin(road.yaw),dz=-Math.cos(road.yaw)
      let distance=0
      g.viewCamera=(cam,driven)=>{
        cam.position.set(road.x+dx*distance,1.82,road.z+dz*distance)
        cam.rotation.set(.09,road.yaw,0,'YXZ')
        cam.fov=65;cam.updateProjectionMatrix();cam.updateMatrixWorld()
        if(driven)driven.rig.visible=false
      }
      const info=g.renderer.info,gl=g.renderer.getContext(),pixel=new Uint8Array(4)
      info.autoReset=false
      const times=[],calls=[],triangles=[],crowds=[]
      for(let i=-95;i<frames;i++){
        distance=Math.max(i,0)*.24
        g.pos.set(road.x+dx*distance,0,road.z+dz*distance)
        g.body.pos.copy(g.pos);g.yaw=g.camYaw=g.body.yaw=road.yaw
        g.immunity=9;g.speed=0;g.heat=0
        // Force the moving shadow budget while sampling fixed camera positions.
        g.renderer.shadowMap.needsUpdate=true
        info.reset()
        const start=performance.now()
        step(1/60)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if(i>=0){
          times.push(performance.now()-start)
          calls.push(info.render.calls);triangles.push(info.render.triangles)
          crowds.push(g.traffic.walkers.filter(o=>o.visible).length)
        }
        if(!(i%12))await new Promise(r=>setTimeout(r,0))
      }
      if(gl.isContextLost())throw Error('Lost WebGL context')
      return {times,calls,triangles,crowds}
    },{scene,frames})
    assert.deepEqual(errors,[])
    rows.push({label,scene,...run})
    console.log(scene,label,...[sample(run.times,.5),sample(run.times,.95),sample(run.calls,.5),sample(run.triangles,.5),sample(run.crowds,.5)].map(n=>+n.toFixed(2)))
  }
  for(const label of ['before','after']){
    const list=rows.filter(r=>r.label===label)
    const times=list.flatMap(r=>r.times)
    console.log(quality,label,times.length,'frames',JSON.stringify({median:sample(times,.5),p95:sample(times,.95),p99:sample(times,.99),over33:times.filter(n=>n>33.33).length}))
  }
  await mkdir('tmp/profile',{recursive:true})
  await writeFile('tmp/profile/canopy-'+quality+'.json',JSON.stringify(rows))
}finally{await browser.close()}
