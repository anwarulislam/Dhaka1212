// Compare triangles, draw calls and frame time with the original facades on
// the same streets. Both pages stay loaded and take turns, one at a time, so
// heat and other programs affect them alike.
//   node scripts/city-facade-perf.mjs [Performance|High|Ultra] [route,route]
import {mkdir,writeFile} from 'node:fs/promises'
import {launch,open} from './city-facade-page.mjs'
const quality=process.argv[2]||'Performance'
const routes={tatibazar:[0,'Sadarghat'],mohammadpur:[13,'Dhanmondi'],motijheel:[4,'Paltan'],gulshan:[3,'Banani'],mirpur:[10,'Pallabi']}
const list=process.argv[3]?.split(',')||Object.keys(routes)
const browser=await launch(),kits={},rows=[]
const at=(l,q)=>l.toSorted((a,b)=>a-b)[Math.min(l.length-1,Math.floor(l.length*q))]
const mean=l=>l.reduce((a,b)=>a+b,0)/l.length
try{
  for(const baseline of [true,false])kits[baseline?'before':'after']=await open(browser,{quality,baseline,width:1280,height:720})
  for(const id of list){
    const [place,target]=routes[id],runs={before:[],after:[]}
    for(const label of ['before','after','after','before']){
      const {page}=kits[label]
      await page.bringToFront()
      runs[label].push(await page.evaluate(async([place,target])=>{
        window.reseed();g.time=0;g.calendar.reset();g.settings.weather='Daylight';g.immunity=1e9
        const p=g.city.spawn(place),to=g.city.data.places?.find(p=>p.name===target)
        // Follow the road network, or keep straight on if no route is listed.
        const path=[{x:p.x,z:p.z}]
        const goal=to||{x:p.x-Math.sin(p.yaw)*400,z:p.z-Math.cos(p.yaw)*400}
        for(const q of g.city.route(p,goal).slice(1))path.push({x:q.x,z:q.z})
        const along=s=>{
          for(let i=1;i<path.length;i++){
            const a=path[i-1],b=path[i],l=Math.hypot(b.x-a.x,b.z-a.z)
            if(s<=l&&l>.01)return {x:a.x+(b.x-a.x)*s/l,z:a.z+(b.z-a.z)*s/l}
            s-=l
          }
          return path.at(-1)
        }
        let x,z,yaw=p.yaw
        g.viewCamera=(cam,driven)=>{
          cam.position.set(x,2.1,z);cam.rotation.set(.07,yaw,0,'YXZ');cam.fov=66;cam.near=.085;cam.updateProjectionMatrix();cam.updateMatrixWorld()
          if(driven)driven.rig.visible=false
        }
        const put=s=>{
          const a=along(s),b=along(s+9)
          if(Math.hypot(b.x-a.x,b.z-a.z)>1){
            const want=Math.atan2(a.x-b.x,a.z-b.z),d=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))
            yaw+=d*.08
          }
          x=a.x;z=a.z;g.pos.set(x,0,z);if(g.body)g.body.pos.copy(g.pos);g.speed=0;g.heat=0;g.yaw=g.camYaw=yaw
        }
        const gl=g.renderer.getContext(),pixel=new Uint8Array(4)
        g.renderer.info.autoReset=false
        for(let i=0;i<170;i++){put(0);step(1/30);if(i%6===0)await new Promise(r=>setTimeout(r))}
        const ms=[],tris=[],calls=[]
        for(let i=0;i<420;i++){
          put(i*16/60)
          g.renderer.info.reset()
          const t=performance.now()
          step(1/60)
          // Reading one pixel waits for the graphics work of this frame.
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          ms.push(performance.now()-t)
          tris.push(g.renderer.info.render.triangles);calls.push(g.renderer.info.render.calls)
          if(i%10===0)await new Promise(r=>setTimeout(r))
        }
        const city={shell:0,trim:0,goods:0,other:0}
        g.scene.traverse(m=>{
          if(!m.isMesh||!m.visible)return
          const n=(m.geometry.index?.count??m.geometry.attributes.position?.count??0)/3*(m.isInstancedMesh?m.count:1)
          city[!/^Dhaka -?\d/.test(m.name)?'other':/balconies/.test(m.name)?'trim':/goods/.test(m.name)?'goods':'shell']+=n
        })
        return {ms,tris,calls,city,memory:{...g.renderer.info.memory},end:[Math.round(x),Math.round(z)]}
      },[place,target]))
    }
    const row={route:id}
    for(const label of ['before','after']){
      const ms=runs[label].flatMap(r=>r.ms),tris=runs[label].flatMap(r=>r.tris),calls=runs[label].flatMap(r=>r.calls)
      Object.assign(row,{['triangles '+label]:Math.round(mean(tris)),['calls '+label]:Math.round(mean(calls)),
        ['median ms '+label]:+at(ms,.5).toFixed(2),['p95 ms '+label]:+at(ms,.95).toFixed(2),['p95 runs '+label]:runs[label].map(r=>at(r.ms,.95).toFixed(1)).join(' '),['triangle runs '+label]:runs[label].map(r=>Math.round(mean(r.tris)/1000)+'k').join(' '),['city '+label]:runs[label].at(-1).city,['worst ms '+label]:+Math.max(...ms).toFixed(1)})
    }
    if(String(runs.before[0].end)!==String(runs.after[0].end))console.log('Routes differ',runs.before[0].end,runs.after[0].end)
    rows.push(row)
    console.log(id,'triangles',row['triangles before'],'→',row['triangles after'],' calls',row['calls before'],'→',row['calls after'],
      ' median',row['median ms before'],'→',row['median ms after'],' p95',row['p95 ms before'],'→',row['p95 ms after'],' ['+row['p95 runs before']+' | '+row['p95 runs after']+']',' worst',row['worst ms before'],'→',row['worst ms after'],
      '\n  each run',row['triangle runs before'],'|',row['triangle runs after'],' visible at the end',JSON.stringify(row['city before']),JSON.stringify(row['city after']))
  }
  await mkdir('tmp/architecture',{recursive:true})
  await writeFile('tmp/architecture/perf-'+quality.toLowerCase()+'.json',JSON.stringify(rows,null,1))
  for(const [label,{errors}] of Object.entries(kits))if(errors.length){console.log(label,'errors',errors);process.exitCode=1}
}finally{await browser.close()}
