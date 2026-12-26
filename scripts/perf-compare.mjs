// Interleaved speed comparison of two running builds.
// node scripts/perf-compare.mjs <A url> <B url> [quality] [routes] [rounds] [name]
// Runs A B, B A, A B ... on a fresh page each time, one at a time, and
// reports each side's spread plus the change per matched pair. Give the same
// address twice to calibrate. WARM=1 repeats every route on the same page and
// reports only the second pass. SIZE=1920x1080 and TOUCH=3 change the page,
// THROTTLE=4 slows the page's processor. That is emulation, not a phone.
import {mkdirSync,writeFileSync} from 'node:fs'
import {launch,page,record,rank,spread} from './perf-kit.mjs'

const [a,b,quality='High',routes='start,ride',rounds='3',name='compare']=process.argv.slice(2)
if(!a||!b)throw Error('Give two addresses')
const [width,height]=(process.env.SIZE||'1280x720').split('x').map(Number)
const touch=process.env.TOUCH?{dpr:+process.env.TOUCH}:false
const browser=await launch(),runs=[]
const one=async(side,address,route,round)=>{
  const {page:p,errors}=await page(browser,{address,quality,width,height,touch})
  try{
    if(process.env.THROTTLE)await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate',{rate:+process.env.THROTTLE})
    if(process.env.WARM)await record(p,route)
    const r=await record(p,route)
    if(r.lost||errors.length)throw Error('The page failed: '+(errors[0]||'graphics context lost'))
    const {rows}=r,pick=k=>rows.map(q=>q[k]).filter(v=>v!=null)
    // Work done for a jump sits in the step, so count it with its frame.
    const work=rows.map(q=>q.cpu+q.step),gap=pick('gap')
    const run={side,route,round,work:spread(work),gap:spread(gap),gpu:spread(pick('gpu')),
      over:{18:gap.filter(v=>v>18.4).length,33:gap.filter(v=>v>33.4).length,50:gap.filter(v=>v>50).length},
      late:+gap.reduce((s,v)=>s+Math.max(0,v-16.7),0).toFixed(1),
      calls:spread(pick('calls')),triangles:spread(pick('triangles')),programs:r.programs.length,
      memory:{geometries:rows.at(-1).geometries,textures:rows.at(-1).textures,programs:rows.at(-1).programs,heap:+(r.heap/1048576).toFixed(0)},
      end:[rows.at(-1).x,rows.at(-1).z],series:{work:work.map(v=>+v.toFixed(2)),gap:rows.map(q=>q.gap==null?null:+q.gap.toFixed(2)),gpu:rows.map(q=>q.gpu==null?null:+q.gpu.toFixed(2))}}
    runs.push(run)
    console.log(side,route,round,'work',Object.values(run.work).join('/'),'gap',Object.values(run.gap).join('/'),'gpu',Object.values(run.gpu).join('/'),
      'over 18/33/50',Object.values(run.over).join('/'),'draws',run.calls.p50,'tris',run.triangles.p50,'new programs',run.programs,'end',run.end.join())
  }finally{await p.context().close()}
}
try{
  for(const route of routes.split(','))for(let k=0;k<+rounds;k++){
    const order=k%2?[['B',b],['A',a]]:[['A',a],['B',b]]
    for(const [side,address] of order)await one(side,address,route,k)
  }
}finally{await browser.close()}

const middle=v=>rank(v,.5)
console.log('\nroute | measure | A median (range) | B median (range) | paired change')
for(const route of routes.split(',')){
  const of=side=>runs.filter(r=>r.side===side&&r.route===route).sort((p,q)=>p.round-q.round)
  const A=of('A'),B=of('B')
  const line=(label,get)=>{
    const x=A.map(get),y=B.map(get),d=y.map((v,i)=>v-x[i])
    const show=v=>`${middle(v).toFixed(2)} (${Math.min(...v).toFixed(2)}–${Math.max(...v).toFixed(2)})`
    console.log(route,'|',label,'|',show(x),'|',show(y),'|',show(d))
  }
  for(const m of ['work','gap','gpu'])for(const q of ['p50','p95','p99','max'])line(`${m} ${q} ms`,r=>r[m][q])
  for(const q of [18,33,50])line(`gaps over ${q} ms`,r=>r.over[q])
  line('late time ms',r=>r.late)
  line('draws p50',r=>r.calls.p50);line('triangles p50',r=>r.triangles.p50)
  line('new programs',r=>r.programs)
  for(const m of ['geometries','textures','heap'])line(m,r=>r.memory[m])
}
mkdirSync('tmp/performance/runs',{recursive:true})
writeFileSync(`tmp/performance/runs/${name}-${quality}.json`,JSON.stringify({a,b,quality,width,height,touch,warm:!!process.env.WARM,throttle:+process.env.THROTTLE||1,runs}))
