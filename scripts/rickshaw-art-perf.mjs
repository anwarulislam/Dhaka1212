// Drive the same stretch behind the rickshaw and the CNG with the original and
// the current paintings. Both pages stay loaded and take turns, one at a time,
// so heat and other programs affect them alike. Each goes first equally often.
//   node scripts/rickshaw-art-perf.mjs [Performance|High|Ultra]
import {mkdir,writeFile} from 'node:fs/promises'
import {launch,open} from './rickshaw-art-page.mjs'
const quality=process.argv[2]||'Performance',rows=[],kits={}
const at=(l,q)=>l.toSorted((a,b)=>a-b)[Math.min(l.length-1,Math.floor(l.length*q))]
const mean=l=>Math.round(l.reduce((a,b)=>a+b,0)/l.length)
const browser=await launch()
try{
  for(const baseline of [true,false])kits[baseline?'before':'after']=await open(browser,{quality,baseline,width:1280,height:720})
  for(const type of ['rickshaw','cng']){
    const runs={before:[],after:[]}
    for(const label of ['before','after','after','before','after','before','before','after']){
      const {page}=kits[label]
      await page.bringToFront()
      runs[label].push(await page.evaluate(async type=>{
        reseed();g.time=0;g.calendar.reset()
        Object.assign(g.settings,{weather:'Daylight',camera:'Chase'});g.immunity=1e9;g.heat=0
        if(g.type!=='foot')g.toFoot()
        for(const c of g.traffic.parked)if(c.paintTest)c.pos.set(0,0,-9999)
        const p=g.city.spawn(3),x=p.x-Math.sin(p.yaw)*24,z=p.z-Math.cos(p.yaw)*24
        g.pos.set(x,0,z)
        if(!g.collectRide(type,type==='cng'?0x07814c:0xc8233f,{x,z}))throw Error('No ride')
        g.lastRide.paintTest=true
        const {x:x0,z:z0}=g.pos,yaw=g.yaw,speed=type==='cng'?11:5.5
        const put=s=>{
          g.pos.set(x0-Math.sin(yaw)*s,0,z0-Math.cos(yaw)*s)
          g.yaw=yaw;g.speed=speed;g.heat=0;g.body.pos.copy(g.pos)
        }
        const gl=g.renderer.getContext(),pixel=new Uint8Array(4),ms=[],tris=[],calls=[]
        for(let i=0;i<170;i++){put(0);step(1/30);if(i%6===0)await new Promise(r=>setTimeout(r))}
        g.renderer.info.autoReset=false
        for(let i=0;i<360;i++){
          put(i*speed/60);g.renderer.info.reset()
          const t=performance.now()
          step(1/60)
          // Reading one pixel waits for the graphics work of this frame.
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          ms.push(performance.now()-t)
          tris.push(g.renderer.info.render.triangles);calls.push(g.renderer.info.render.calls)
          if(i%10===0)await new Promise(r=>setTimeout(r))
        }
        return {ms,tris,calls,memory:{...g.renderer.info.memory},end:[g.pos.x.toFixed(1),g.pos.z.toFixed(1)]}
      },type))
    }
    const row={type,quality,frames:runs.before.length*360}
    for(const [label,list] of Object.entries(runs)){
      const ms=list.flatMap(r=>r.ms)
      row[label]={triangles:mean(list.flatMap(r=>r.tris)),calls:mean(list.flatMap(r=>r.calls)),median:+at(ms,.5).toFixed(2),p95:+at(ms,.95).toFixed(2),
        p95Runs:list.map(r=>+at(r.ms,.95).toFixed(1)),triangleRuns:list.map(r=>mean(r.tris)),textureRuns:list.map(r=>r.memory.textures),memory:list.at(-1).memory,end:list[0].end}
    }
    rows.push(row)
    const {before:b,after:a}=row
    console.log(quality,type,'· triangles',b.triangles,'→',a.triangles,'· calls',b.calls,'→',a.calls,'· median ms',b.median,'→',a.median,'· p95 ms',b.p95,'→',a.p95,
      '· p95 runs',b.p95Runs.join(' '),'|',a.p95Runs.join(' '),'· textures',b.memory.textures,'→',a.memory.textures)
    // Shops and traffic load in the background, so a scene can drift slightly.
    if(String(b.triangleRuns)!==String(a.triangleRuns))console.log('  triangles by run',b.triangleRuns.join(' '),'|',a.triangleRuns.join(' '),'· textures',b.textureRuns.join(' '),'|',a.textureRuns.join(' '))
    if(String(b.end)!==String(a.end))throw Error('The routes differ')
  }
  await mkdir('tmp/rickshaw-art/perf',{recursive:true})
  await writeFile('tmp/rickshaw-art/perf/'+quality.toLowerCase()+'.json',JSON.stringify(rows,null,1))
  for(const [label,{errors}] of Object.entries(kits))if(errors.length){console.log(label,'errors',errors);process.exitCode=1}
}finally{await browser.close()}
