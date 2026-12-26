// Find what the slow frames of a route are made of.
// node scripts/perf-trace.mjs http://127.0.0.1:5520/ High start,ride [name]
// Every WebGL call is timed and a sampling profiler runs, so read the shares
// and the counts here, never the frame rate. perf-compare.mjs measures speed.
// SIZE, TOUCH and THROTTLE work as they do there; SLOW=40 raises the bar.
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {launch,page,record,spread} from './perf-kit.mjs'

const [address='http://127.0.0.1:5520/',quality='High',routes='start,ride',name='trace']=process.argv.slice(2)
const slow=Number(process.env.SLOW||20),touch=process.env.TOUCH?{dpr:+process.env.TOUCH}:false,[width,height]=(process.env.SIZE||'1280x720').split('x').map(Number)
const browser=await launch(),out=[]
try{
  const {page:p,errors}=await page(browser,{address,quality,traced:true,touch,width,height})
  const cdp=await p.context().newCDPSession(p)
  if(process.env.THROTTLE)await cdp.send('Emulation.setCPUThrottlingRate',{rate:+process.env.THROTTLE})
  await cdp.send('Profiler.enable')
  await cdp.send('Profiler.setSamplingInterval',{interval:250})
  for(const route of routes.split(',')){
    await cdp.send('Profiler.start')
    // A recognisable burst ties the profiler's clock to performance.now().
    const mark=await p.evaluate(()=>{
      const t=performance.now()
      ;(function perfClockMark(){while(performance.now()-t<12);})()
      return t
    })
    const run=await record(p,route)
    const {profile}=await cdp.send('Profiler.stop')
    const nodes=new Map(profile.nodes.map(n=>[n.id,n])),parent=new Map()
    for(const n of profile.nodes)for(const c of n.children||[])parent.set(c,n.id)
    let t=profile.startTime
    const samples=profile.samples.map((id,k)=>({id,t:(t+=profile.timeDeltas[k])/1000}))
    const first=samples.find(s=>nodes.get(s.id).callFrame.functionName==='perfClockMark')
    const shift=first?first.t-mark:0
    const label=n=>{const f=n.callFrame;return (f.functionName||'(anonymous)')+' '+f.url.split('/').pop().split('?')[0]+':'+(f.lineNumber+1)}
    const blame=(a,b)=>{
      const self=new Map(),total=new Map()
      let count=0
      for(const s of samples){
        const at=s.t-shift
        if(at<a||at>b)continue
        count++
        const seen=new Set()
        for(let id=s.id,k=0;id!=null;id=parent.get(id),k++){
          const l=label(nodes.get(id))
          if(!k)self.set(l,(self.get(l)||0)+.25)
          if(!seen.has(l)){seen.add(l);total.set(l,(total.get(l)||0)+.25)}
        }
      }
      const top=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([l,v])=>v.toFixed(1)+' '+l)
      return {count,self:top(self,8),total:top(total,34).filter(l=>!/\(root\)|frame main|frame game|perf-kit|evaluate|\(anonymous\) :/.test(l)).slice(0,18)}
    }
    console.log('\n==',quality,route,run.rows.length,'frames',JSON.stringify({cpu:spread(run.rows.map(r=>r.cpu)),gap:spread(run.rows.map(r=>r.gap).filter(Number.isFinite)),
      gpu:run.timer?spread(run.rows.map(r=>r.gpu).filter(Number.isFinite)):null,calls:spread(run.rows.map(r=>r.calls)),triangles:spread(run.rows.map(r=>r.triangles))}))
    const sum={}
    for(const r of run.rows)for(const [k,v] of Object.entries(r.ms))sum[k]=(sum[k]||0)+v
    console.log('GL ms per frame',Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,+(v/run.rows.length).toFixed(3)])))
    console.log('Programs new during warm-up',run.programs.filter(q=>q.i<0).length,'during the route',run.programs.filter(q=>q.i>=0).map(q=>q.i+':'+q.name).join(' '))
    const bad=[...run.warm,...run.rows].filter(r=>r.cpu>slow||r.gap>40).sort((a,b)=>b.cpu-a.cpu).slice(0,Number(process.env.TOP||14)).sort((a,b)=>a.i-b.i)
    for(const r of bad){
      const {self,total}=blame(r.at,r.at+r.cpu)
      r.blame={self,total}
      console.log('\nframe',r.i,'cpu',r.cpu.toFixed(1),'gap',r.gap?.toFixed(1),'gpu',r.gpu?.toFixed(1),'new programs',r.fresh||0,
        'GL',JSON.stringify(Object.fromEntries(Object.entries(r.ms).filter(([,v])=>v>.4).map(([k,v])=>[k,+v.toFixed(1)]))),
        'bytes',r.bytes.bufferData||0,'log',JSON.stringify(r.log.slice(0,6)))
      console.log('   self ',self.slice(0,6).join(' | '));console.log('   total',total.join(' | '))
    }
    const all=blame(run.rows[0].at,run.rows.at(-1).at)
    console.log('\nWhole route, ms per frame'),console.log('   self ',all.self.map(l=>l.replace(/^[\d.]+/,v=>(v/run.rows.length).toFixed(3))).join(' | '))
    console.log('   total',all.total.map(l=>l.replace(/^[\d.]+/,v=>(v/run.rows.length).toFixed(3))).join(' | '))
    out.push({...run,all})
  }
  assert.deepEqual(errors,[])
  await mkdir('tmp/performance/runs',{recursive:true})
  await writeFile('tmp/performance/runs/'+name+'-'+quality+'.json',JSON.stringify(out))
}finally{await browser.close()}
