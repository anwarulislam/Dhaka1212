// Usage from the project root:
//   node scripts/dhaka-traffic-lab.mjs --ref=e8c1d0c
//   node scripts/dhaka-traffic-lab.mjs
// Optional --seconds=40 --hours=8,23 --places=0,5,6,10 --quality=Performance
// Add --road-shift to include the constable and temporary lane closures.
// Chrome runs the real traffic, meshes, crowds, patrol and bus lines with a
// stationary motorcycle. CPU timings exclude rendering, input and the monitor.
// "Visible" counts rigs enabled for rendering, including those behind the rider.
// Stopped is under 0.3 m/s. Long stops count only time after 8 continuous
// seconds, except with bus doors open. Moving is at least 1 m/s. All three
// percentages are weighted by vehicle-time, including patrol cars.
import {execFileSync} from 'node:child_process'
import {cpSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'

const option=(key,fallback)=>process.argv.slice(2).find(v=>v.startsWith('--'+key+'='))?.slice(key.length+3)??fallback
const ref=option('ref',''),roadShift=process.argv.includes('--road-shift')
const revision=ref?execFileSync('git',['rev-parse','--verify','--end-of-options',ref+'^{commit}'],{encoding:'utf8'}).trim():''
const seconds=Number(option('seconds',40)),quality=option('quality','High')
const places=option('places','0,5,6,10').split(',').map(Number),hours=option('hours','8,23').split(',').map(Number)
if(!Number.isInteger(seconds)||seconds<1||!hours.every(h=>Number.isInteger(h)&&h>=0&&h<=23)||
   !places.every(Number.isInteger)||!['Performance','High'].includes(quality))throw Error('Invalid traffic scenario')
const dir=resolve('tmp/dhaka-traffic-lab')
mkdirSync(dir,{recursive:true})
const root=mkdtempSync(dir+'/sources-')
const name=(revision.slice(0,7)||'working')+'-'+quality+'-'+seconds+'s-'+places.join('_')+'-'+hours.join('_')
const output=dir+'/'+name+(roadShift?'-shift':'')+'.json'
let server,browser
try{
  // Snapshot either tree before the run. Nothing on the active server changes.
  const files=['src','package.json','public/dhaka/streets.json','public/dhaka/context.json']
  if(revision){
    const src=execFileSync('git',['archive',revision,...files],{maxBuffer:32*1024**2})
    execFileSync('tar',['-x','-C',root,'-f','-'],{input:src})
  }else for(const file of files)cpSync(file,root+'/'+file,{recursive:true})
  writeFileSync(root+'/index.html',`<!doctype html><title>Traffic lab</title><script type="module">
    import {Scene} from 'three'
    import {loadCity,places} from './src/city.js'
    import {createCityLife} from './src/city-life.js'
    import {overlap,automobile} from './src/traffic.js'
    import {simulateServices} from './src/line-demand.js'
    import {trafficPeriod} from './src/transit-traffic.js'
    import {createRoadShift} from './src/poth-roads.js'
    window.lab={Scene,places,loadCity,createCityLife,overlap,automobile,simulateServices,trafficPeriod,createRoadShift}
  </script>`)
  server=await createServer({root,configFile:false,cacheDir:root+'/.vite',logLevel:'error',
    server:{host:'127.0.0.1',port:0,hmr:false,watch:null,fs:{allow:[root,resolve('node_modules')]}}})
  await server.listen()
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
  const rows=[],errors=[]
  for(const place of places)for(const hour of hours){
    const page=await browser.newPage()
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e)})
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>window.lab,null,{timeout:15000})
    const result=await page.evaluate(measure,{place,hour,seconds,quality,roadShift})
    if(errors.length)throw errors[0]
    rows.push(result)
    console.log(result.area,hour,result.summary)
    await page.close()
  }
  writeFileSync(output,JSON.stringify({revision,seconds,quality,hours,places,roadShift,rows},null,2)+'\n')
  console.log(output)
}finally{
  await browser?.close()
  await server?.close()
  rmSync(root,{recursive:true,force:true})
}

async function measure({place,hour,seconds,quality,roadShift}){
  const {Scene,places,loadCity,createCityLife,overlap,automobile,simulateServices,trafficPeriod}=window.lab
  let seed=1212
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const scene=new Scene(),city=await loadCity(),traffic=createCityLife(scene,city)
  if(!places[place])throw Error('Unknown place '+place)
  const {name,x,z,yaw,edge}=city.spawn(place)
  const body=automobile(scene,'bike',0xd21f16,true,x,z,yaw)
  const clock={ordinal:20800,minute:hour*60,hour,friday:false}
  // Observe calls without playing sound or routing real user input.
  const sounds=[]
  const g={type:'bike',pos:body.pos,speed:0,yaw,time:0,city,traffic,body,heat:0,clock,
    settings:{quality},night:hour>=19||hour<6,rain:false,busPulse:simulateServices({clock}),
    mixer:{effect:(id,options)=>sounds.push({time:g.time,id,type:options?.type})},
    playLine:(id,line)=>sounds.push({time:g.time,id,line})}
  if(roadShift)g.poth=window.lab.createRoadShift(g,scene)
  traffic.reset()
  traffic.update(0,g)
  g.poth?.update(0)
  const dt=1/30,steps=seconds*30,times=[],round=(n,d=2)=>Number(n.toFixed(d))
  let samples=0,stopped=0,moves=0,totalSpeed=0,stall=0,near=0,sideMoves=0,doors=0,links=0,crossings=0
  let contacts=0,peopleContacts=0,bikeCngPasses=0,sameEdgePasses=0,streetPickups=0,doorDrift=0
  const order=new Map()
  const queue=new Map(),shifts=new Set(),walks=new Map(),byType={},incidents=[]
  const previous=new Map(),openDoors=new Set(),stock=[...traffic.drivers,...traffic.cops]
  let touching=new Set()
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  for(let frame=1;frame<=steps;frame++){
    g.time=frame*dt
    const start=performance.now()
    traffic.update(dt,g)
    g.poth?.update(dt)
    if(frame>30)times.push(performance.now()-start)
    const cars=stock.filter(c=>c.active),walkers=traffic.walkers.filter(w=>w.visible)
    const obstacles=[...cars,...traffic.parked,g.body]
    const hits=new Set()
    function contact(key,c,other,p,walker){
      hits.add(key)
      if(touching.has(key))return
      if(other==='walker')peopleContacts++
      else contacts++
      if(incidents.length<12)incidents.push({at:round(g.time),street:c.segment.edge.name,vehicle:c.type,id:c.id,
        speed:round(c.speed),other,x:round(p.x),z:round(p.z),
        pose:[round(c.pos.x),round(c.pos.z),round(c.yaw)],edge:c.segment.edge.id,
        ...(walker?{walker:walker.userData.local?.seed,path:walker.userData.local?.path}:{})})
    }
    for(let i=0;i<cars.length;i++){
      const c=cars[i]
      if(!Number.isFinite(c.speed+c.pos.x+c.pos.z+c.yaw))throw Error('Invalid pose for '+c.type+' '+c.id)
      for(let j=i+1;j<obstacles.length;j++){
        const o=obstacles[j]
        if(overlap(c,o))contact(c.id+':'+(o.id??j-cars.length+'p'),c,o.type,o.pos)
      }
      // Ground-level walkers whose centres penetrate a moving/queued body.
      for(const w of walkers){
        const p=w.position
        if(p.y>.08||Math.abs(p.x-c.pos.x)+Math.abs(p.z-c.pos.z)>c.l+1)continue
        const dx=p.x-c.pos.x,dz=p.z-c.pos.z,co=Math.cos(c.yaw),si=Math.sin(c.yaw)
        if(Math.abs(dx*co-dz*si)<c.w/2&&Math.abs(dx*si+dz*co)<c.l/2)contact(c.id+':w'+w.id,c,'walker',p,w)
      }
    }
    touching=hits
    // A shift can be aborted. Count an overtake separately, only when one
    // vehicle moves from fully behind to fully ahead on the same directed
    // segment, without either participant leaving the rendered traffic pool.
    const following=new Map()
    for(const c of cars)if(c.rig.visible){
      for(const o of cars){
        if(o===c||!o.rig.visible||o.segment.edge!==c.segment.edge||o.segment.a!==c.segment.a)continue
        const key=c.id*100+o.id,behind=order.get(key)===c.segment.edge
        const lead=c.station-o.station,room=(o.l+c.l)/2
        if(lead<=-room||behind&&lead<room)following.set(key,c.segment.edge)
        else if(behind){
          sameEdgePasses++
          if(c.type==='bike'||c.type==='cng')bikeCngPasses++
        }
      }
    }
    order.clear()
    for(const [key,edge] of following)order.set(key,edge)
    for(const c of stock){
      if(!c.active||!c.rig.visible){queue.delete(c);previous.delete(c);shifts.delete(c);openDoors.delete(c);continue}
      samples++
      totalSpeed+=c.speed
      if(distance(c.pos,g.pos)<50)near++
      byType[c.type]=(byType[c.type]||0)+1
      if(c.speed>=1)moves++
      if(c.speed<.3)stopped++
      const run=c.speed<.3&&!c.doors?(queue.get(c)||0)+1:0
      queue.set(c,run)
      if(run>8*30)stall++
      if(c.doors){
        if(c.speed>.05)doorDrift++
        if(!openDoors.has(c)){doors++;if(c.served?.street)streetPickups++}
        openDoors.add(c)
      }else openDoors.delete(c)
      if((c.type==='bike'||c.type==='cng')&&Math.abs(c.shift||0)>.45){
        if(!shifts.has(c)&&c.speed>.3){sideMoves++;shifts.add(c)}
      }else shifts.delete(c)
      const prev=previous.get(c)
      if(prev&&prev!==c.segment&&prev.b===c.segment.a&&prev.b.links.length>2)links++
      previous.set(c,c.segment)
    }
    for(const w of walkers){
      const p=w.userData.local?.path
      if(!p?.half)continue
      const t=(w.position.x-p.x)*p.dx+(w.position.z-p.z)*p.dz
      const curb=t<p.half?-1:t>p.length-p.half?1:0
      if(!curb)continue
      if(walks.get(p)===-curb)crossings++
      walks.set(p,curb)
    }
  }
  times.sort((a,b)=>a-b)
  if(!samples)throw Error('No active traffic at '+name)
  const pct=n=>round(100*n/samples,1)
  const summary={visible:round(samples/steps),within50m:round(near/steps),meanKmh:round(totalSpeed*3.6/samples),
    movingPct:pct(moves),stoppedPct:pct(stopped),stoppedBeyond8sPct:pct(stall),junctionEntries:links,
    bikeCngShifts:sideMoves,bikeCngPasses,sameEdgePasses,pickups:doors,streetPickups,openDoorMovingFrames:doorDrift,
    crossings,contacts,peopleContacts,soundCues:sounds.length,
    meanMs:times.length?round(times.reduce((a,b)=>a+b,0)/times.length,3):null,
    p95Ms:times.length?round(times[Math.floor(times.length*.95)],3):null}
  return {area:name,street:edge.name,hour,period:trafficPeriod(clock),summary,incidents,sounds,
    frames:{samples,moves,stopped,stall},
    signalNode:g.poth?.post?.node.id,closedEdge:g.poth?.site?.id,
    visibleByType:Object.fromEntries(Object.entries(byType).map(([type,n])=>[type,round(n/steps)]))}
}
