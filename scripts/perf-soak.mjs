// Ride, walk and travel for a long time and watch what stays behind.
// node scripts/perf-soak.mjs <url> [minutes] [name] [route,route]
// Every cycle plays the routes, six unless others are named, then changes the character, restarts the
// session and steps through the quality presets. Memory is read at the same
// point of each cycle, after a forced garbage collection.
import {mkdir,writeFile} from 'node:fs/promises'
import {launch,page,record,spread} from './perf-kit.mjs'

const [address,minutes='10',name='soak',routes='ride,shahbag,rickshaw,nsu,car,jumps']=process.argv.slice(2)
const browser=await launch(),out=[],began=Date.now()
let requests=0
try{
  const {page:p,errors}=await page(browser,{address,quality:'High'})
  p.on('request',r=>{if(/portraits\//.test(r.url()))requests++})
  // Every change of the adaptive picture size makes a new half-float target.
  await p.evaluate(()=>{
    window.sizes=[]
    const gl=g.renderer.getContext()
    for(const name of ['texStorage2D','texImage2D']){
      const f=gl[name]
      gl[name]=function(...a){if(a[2]===gl.RGBA16F&&a[3]>gl.drawingBufferWidth*.45)sizes.push(a[3]);return f.apply(this,a)}
    }
  })
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('HeapProfiler.enable')
  for(let cycle=0;Date.now()-began<minutes*60000;cycle++){
    const quality=['High','High','Performance','High','Ultra'][cycle%5],gaps=[],work=[]
    await p.evaluate(([quality,persona])=>{
      g.settings.quality=quality
      g.reset(false,{persona,type:['bike','sedan','rickshaw'][persona],walk:false})
    },[quality,cycle%3])
    for(const route of routes.split(',')){
      const run=await record(p,route,{frames:{jumps:840,tour:1200}[route]||720,settle:30})
      if(run.lost)throw Error('Graphics context lost')
      gaps.push(...run.rows.map(r=>r.gap).filter(Number.isFinite));work.push(...run.rows.map(r=>r.cpu))
    }
    await cdp.send('HeapProfiler.collectGarbage')
    const heap=(await cdp.send('Runtime.getHeapUsage')).usedSize
    const row={cycle,quality,minute:+((Date.now()-began)/60000).toFixed(1),heapMB:+(heap/1048576).toFixed(1),
      ...await p.evaluate(()=>{const {memory,programs}=g.renderer.info;return {geometries:memory.geometries,textures:memory.textures,programs:programs.length}}),
      portraits:requests,sizes:(await p.evaluate(()=>sizes.splice(0))).join(' '),gap:spread(gaps),work:spread(work),over50:gaps.filter(v=>v>50).length}
    out.push(row);console.log(JSON.stringify(row))
    if(errors.length)throw Error(errors.join('\n'))
  }
  await mkdir('tmp/performance/runs',{recursive:true})
  await writeFile('tmp/performance/runs/'+name+'.json',JSON.stringify(out,null,1))
}finally{await browser.close()}
