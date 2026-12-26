// CITY_URL=http://127.0.0.1:5502/ node scripts/ride-profile.mjs High 720
// Drive with the live HUD, rider, controls and requestAnimationFrame loop.
// No readPixels, forced shadows or blocking query reads. The optional GPU
// timer can overlap CPU work and is unavailable on some implementations.
import {launch,open} from './city-facade-page.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const [quality='High',count='720',name='ride-'+quality]=process.argv.slice(2)
const frames=Number(count)
assert.ok(['Performance','High','Ultra'].includes(quality)&&Number.isInteger(frames)&&frames>=120&&/^[\w-]+$/.test(name))
const browser=await launch()
try{
  const {page,errors}=await open(browser,{quality,width:1280,height:720,hooks:false})
  await page.evaluate(frames=>{
    const gl=g.renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const pending=[],info=g.renderer.info,frame=g.frame
    const rows=[],hitches=[]
    let photoFrame
    let prev,programs=info.programs.length
    const result=window.ride={rows,hitches,startPrograms:programs,timer:!!ext,disjoint:0}
    info.autoReset=false
    function drain(){
      if(!ext)return
      const invalid=gl.getParameter(ext.GPU_DISJOINT_EXT)
      if(invalid)result.disjoint++
      while(pending.length){
        const {q,row}=pending[0]
        if(!invalid&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break
        if(!invalid)row.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
        gl.deleteQuery(q);pending.shift()
      }
    }
    g.frame=dt=>{
      const start=performance.now()
      drain()
      const q=ext&&pending.length<24?gl.createQuery():null
      info.reset()
      if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
      const t=performance.now()
      frame(dt)
      const cpu=performance.now()-t
      if(q)gl.endQuery(ext.TIME_ELAPSED_EXT)
      if(photoFrame==null&&g.poth.photoCard())photoFrame=rows.length
      const row={cpu,interval:prev==null?null:start-prev,speed:g.speed,programs:info.programs.length,
        triangles:info.render.triangles,calls:info.render.calls,x:g.pos.x,z:g.pos.z}
      if(q)pending.push({q,row})
      if(row.interval>50||cpu>50||programs!==row.programs)hitches.push({i:rows.length,...row})
      programs=row.programs;prev=start
      rows.push(row)
      if(rows.length===frames){
        info.autoReset=true;g.frame=frame
        let n=0
        const flush=()=>{
          drain()
          if(!pending.length||++n>12){
            for(const {q} of pending)gl.deleteQuery(q)
            result.photoFrame=photoFrame;result.photo=g.poth.photoCard()
            result.done=true
          }else requestAnimationFrame(flush)
        }
        requestAnimationFrame(flush)
      }
    }
  },frames)
  await page.keyboard.down('w')
  try{await page.waitForFunction(()=>window.ride.done,null,{timeout:Math.max(60000,frames*150)})}
  finally{await page.keyboard.up('w')}
  const result=await page.evaluate(()=>window.ride)
  assert.deepEqual(errors,[])
  await mkdir('tmp/profile',{recursive:true})
  if(result.photo){
    console.log('Photo posted on frame',result.photoFrame)
    await writeFile('tmp/profile/'+name+'.jpg',Buffer.from(result.photo.split('base64,')[1].split('"')[0],'base64'))
  }
  delete result.photo
  assert.ok(result.rows.some(r=>r.speed>3),'Bike never accelerated')
  console.log(quality,frames,'frames, programs',result.startPrograms,'to',result.rows.at(-1).programs,'timer',result.timer,'disjoints',result.disjoint)
  for(const key of ['interval','cpu','gpu','triangles','calls','speed']){
    const v=result.rows.map(r=>r[key]).filter(Number.isFinite).sort((a,b)=>a-b)
    if(v.length)console.log(key,v.length,'p50 / p95 / p99 / max',...[.5,.95,.99,1].map(p=>+v[Math.ceil(p*v.length)-1].toFixed(2)))
  }
  console.log('Intervals > 50ms',result.rows.filter(r=>r.interval>50).length)
  await writeFile('tmp/profile/'+name+'.json',JSON.stringify(result))
}finally{await browser.close()}
