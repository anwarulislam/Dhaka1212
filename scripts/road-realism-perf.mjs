// Compare draw calls, triangles and frame time with the original road on the
// same streets, camera, weather and resolution. Both pages stay loaded and
// take turns, so heat and other programs affect them alike.
//   node scripts/road-realism-perf.mjs [Performance|High|Ultra] [scene,scene|alone] [frames]
// The asphalt scenes fill the picture with road: the worst case for a shader.
// The last lines draw the road alone, many times, to time its shader by itself.
import {mkdir,writeFile} from 'node:fs/promises'
import {launch,open} from './road-realism-page.mjs'
const quality=process.argv[2]||'Performance'
const scenes={
  'lane dry':{place:0,weather:'Daylight'},
  'lane monsoon':{place:0,weather:'Monsoon'},
  'arterial dry':{place:10,weather:'Daylight'},
  'arterial after rain':{place:10,weather:'After rain'},
  'asphalt dry':{place:0,weather:'Daylight',down:true},
  'asphalt monsoon':{place:0,weather:'Monsoon',down:true}
}
const list=process.argv[3]==='alone'?[]:process.argv[3]?.split(',')||Object.keys(scenes),frames=+process.argv[4]||240
const at=(l,q)=>l.toSorted((a,b)=>a-b)[Math.min(l.length-1,Math.floor(l.length*q))]
const mean=l=>l.reduce((a,b)=>a+b,0)/l.length
const browser=await launch(),kits={},rows=[]
try{
  for(const baseline of [true,false])kits[baseline?'before':'after']=await open(browser,{quality,baseline,width:1280,height:720})
  for(const id of list){
    const runs={before:[],after:[]}
    for(const label of ['before','after','after','before','before','after']){
      const {page}=kits[label]
      await page.bringToFront()
      runs[label].push(await page.evaluate(async([{place,weather,down},frames])=>{
        window.reseed();g.time=0;g.calendar.reset();g.settings.weather=weather;g.immunity=1e9
        const p=g.city.spawn(place)
        let x,z
        g.viewCamera=(cam,driven)=>{
          cam.position.set(x,down?1.7:1.5,z);cam.rotation.set(down?-1.02:-.1,p.yaw,0,'YXZ')
          cam.fov=down?58:66;cam.near=.085;cam.updateProjectionMatrix();cam.updateMatrixWorld()
          if(driven)driven.rig.visible=false
          for(const a of g.playerActors)a.visible=false
        }
        const put=s=>{
          x=p.x-Math.sin(p.yaw)*s+Math.cos(p.yaw)*1.4;z=p.z-Math.cos(p.yaw)*s-Math.sin(p.yaw)*1.4
          g.pos.set(x,0,z);if(g.body)g.body.pos.copy(g.pos);g.speed=0;g.heat=0;g.yaw=g.camYaw=p.yaw
        }
        const gl=g.renderer.getContext(),pixel=new Uint8Array(4)
        g.renderer.info.autoReset=false
        for(let i=0;i<150;i++){put(0);step(1/30);if(i%6===0)await new Promise(r=>setTimeout(r))}
        const ms=[],tris=[],calls=[]
        for(let i=0;i<frames;i++){
          put(i*.12)
          g.renderer.info.reset()
          const t=performance.now()
          step(1/60)
          // Reading one pixel waits for the graphics work of this frame.
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          ms.push(performance.now()-t)
          tris.push(g.renderer.info.render.triangles);calls.push(g.renderer.info.render.calls)
          if(i%10===0)await new Promise(r=>setTimeout(r))
        }
        return {ms,tris,calls,memory:{...g.renderer.info.memory}}
      },[scenes[id],frames]))
    }
    const row={scene:id,quality}
    for(const label of ['before','after']){
      const all=k=>runs[label].flatMap(r=>r[k]),ms=all('ms')
      row[label]={triangles:Math.round(mean(all('tris'))),calls:Math.round(mean(all('calls'))),median:+at(ms,.5).toFixed(2),p95:+at(ms,.95).toFixed(2),
        medians:runs[label].map(r=>+at(r.ms,.5).toFixed(2)),p95s:runs[label].map(r=>+at(r.ms,.95).toFixed(2)),memory:runs[label].at(-1).memory}
    }
    rows.push(row)
    const {before:b,after:a}=row
    console.log(`${quality} ${id}: calls ${b.calls} → ${a.calls}, triangles ${b.triangles} → ${a.triangles}, median ${b.median} → ${a.median} ms, p95 ${b.p95} → ${a.p95} ms`,
      ` medians [${b.medians}] [${a.medians}] p95s [${b.p95s}] [${a.p95s}] textures ${b.memory.textures} → ${a.memory.textures}`)
  }
  // The road by itself: one frozen picture, nothing else visible, drawn 40
  // times for each reading of the clock.
  for(const [id,place,weather,pitch] of [['down at the asphalt',0,'Daylight',-1.02],['along a wet lane',0,'Monsoon',-.16],['along a wet arterial',10,'After rain',-.16]]){
    const cost={before:[],after:[]}
    for(let turn=0;turn<8;turn++){
      const label=[0,3,4,7].includes(turn)?'before':'after',{page}=kits[label]
      await page.bringToFront()
      cost[label].push(...await page.evaluate(async([place,weather,pitch])=>{
        g.settings.weather=weather
        const p=g.city.spawn(place),scene=g.scene
        g.viewCamera=cam=>{
          cam.position.set(p.x,1.5,p.z);cam.rotation.set(pitch,p.yaw,0,'YXZ');cam.fov=66;cam.near=.085;cam.updateProjectionMatrix();cam.updateMatrixWorld()
        }
        for(let i=0;i<90;i++){g.pos.set(p.x,0,p.z);if(g.body)g.body.pos.copy(g.pos);g.speed=0;g.yaw=g.camYaw=p.yaw;step(1/30);if(i%6===0)await new Promise(r=>setTimeout(r))}
        const hidden=[];let road
        scene.traverse(m=>{if(m.isMesh&&m.visible&&/^Asphalt/.test(m.material?.name))road=m})
        scene.traverse(m=>{if((m.isMesh||m.isPoints||m.isLine||m.isSprite)&&m!==road&&m.visible){m.visible=false;hidden.push(m)}})
        const r=g.renderer,gl=r.getContext(),pixel=new Uint8Array(4),auto=r.shadowMap.autoUpdate,out=[]
        r.shadowMap.autoUpdate=false
        const draw=n=>{
          const t=performance.now()
          for(let i=0;i<n;i++)r.render(scene,g.cam)
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          return (performance.now()-t)/n
        }
        draw(20)
        for(let i=0;i<8;i++){out.push(draw(40));await new Promise(r=>setTimeout(r,4))}
        r.shadowMap.autoUpdate=auto
        for(const m of hidden)m.visible=true
        return out
      },[place,weather,pitch]))
    }
    const best=l=>+at(l,.25).toFixed(3),mid=l=>+at(l,.5).toFixed(3)
    rows.push({alone:id,before:cost.before,after:cost.after})
    console.log(`${quality} road alone, ${id}: lower quartile ${best(cost.before)} → ${best(cost.after)} ms, median ${mid(cost.before)} → ${mid(cost.after)} ms`)
  }
  await mkdir('tmp/road-realism/perf',{recursive:true})
  await writeFile('tmp/road-realism/perf/'+quality.toLowerCase()+(process.argv[3]?'-'+process.argv[3].replace(/\W+/g,'-'):'')+'.json',JSON.stringify(rows,null,1))
  for(const [label,{errors}] of Object.entries(kits))if(errors.length){console.log(label,'errors',errors);process.exitCode=1}
}finally{await browser.close()}
