import bays from './bus-bays.json' with {type:'json'}
import paths from './bus-paths.json' with {type:'json'}
import {lines,busStops,busBoard} from './dhaka-lines.js'
import {projection} from './city.js'
import {closestPier} from './metro-corridor.js'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const position=(e,s,n=0)=>({x:e.a.x+s*e.dx+n*e.dz,z:e.a.z+s*e.dz-n*e.dx})
const closed=(city,e)=>city.strikeBlocked?.(e.edge)||city.constructionBlocked?.(e.edge)||city.flooded?.(e.edge)||
  city.reservations?.size>0&&city.reservations.closed(e.edge,2.42)
function service(city,line,dir,byEdge){
  const board=busBoard(line,dir),segments=[],stops=[]
  let length=0
  // On divided roads the way back is a list of its own, see compile-bus-flow.mjs.
  const ids=dir===1?paths[line.variant]:paths[line.variant+'-back']??paths[line.variant].map(id=>-id).reverse()
  for(const id of ids){
    const edge=city.segments[Math.abs(id)-1]
    const a=id>0?edge.start:edge.end,b=id>0?edge.end:edge.start,l=edge.length
    const prev=segments.at(-1)
    if(prev&&prev.b!==a)throw Error('Street graph changed. Run scripts/compile-bus-lines.mjs')
    const seg={a,b,edge,l,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,i:segments.length,at:length,board,prev}
    if(prev)prev.next=seg
    segments.push(seg)
    if(!byEdge.has(edge.id))byEdge.set(edge.id,[])
    byEdge.get(edge.id).push(seg)
    length+=l
  }
  for(const id of (dir===1?line.calls:[...line.calls].reverse())){
    const last=stops.at(-1)
    const [i,s,x,z]=bays[line.variant][dir===1?0:1][stops.length]
    const e=segments[i],dx=e.dx,dz=e.dz
    const origin=position(e,s,e.edge.width/2-1.85)
    const stop={...busStops[id],x,z,kerb:{x:x+dz*2.77,z:z-dx*2.77},
      segment:i,edgeId:e.edge.id,station:s,at:e.at+s,dx,dz,yaw:Math.atan2(-dx,-dz),
      drawOut:Math.max(0,(x-origin.x)*dz-(z-origin.z)*dx),transit:true}
    const q=stop.kerb
    stop.poleLead=[3.4,-3.4,2.3,1.25,0].find(v=>{
      const x=q.x+v*dx,z=q.z+v*dz
      return !city.surface(x,z,0)&&city.surface(x,z,2.4)&&!city.isWater(x,z)
    })??0
    stop.metres=Math.round(stop.at-(last?.at||0))
    stop.index=stops.length
    stops.push(stop)
  }
  let i=stops.length-1
  for(let j=segments.length-1;j>=0;j--){
    const e=segments[j]
    while(i>0&&stops[i-1].segment>=j)i--
    e.stop=stops[i]
    e.following=stops[i+1]
  }
  return {board,stops,segments,length}
}
export function createBusNetwork(city){
  const byEdge=new Map()
  const runs=city.segments?.length>=Math.max(...paths.raida.map(Math.abs))?
    lines.flatMap(l=>[service(city,l,1,byEdge),service(city,l,-1,byEdge)]):[]
  const find=(variant,dir=1)=>runs.find(r=>r.board.variant===variant&&r.board.direction===dir)
  const near=(p,n=1,list=runs)=>list.flatMap(run=>run.stops.slice(0,1-n||undefined)
    .map(stop=>({run,stop,d:dist(stop,p)}))).sort((a,b)=>a.d-b.d)
  function pickRun(p,clear,selected){
    const candidates=selected?[selected]:near(p,4)
    for(const {run,stop} of candidates){
      const stops=run.stops.slice(stop.index,stop.index+4)
      if(stops.length!==4||run.segments.slice(stop.segment,stops.at(-1).segment+1).some(e=>closed(city,e)))continue
      for(const lead of [26,16,39,7,0]){
        const at=Math.max(5.5,stop.at-lead)
        let e=run.segments[stop.segment]
        while(e.prev&&e.at>at)e=e.prev
        const wide=(stop.drawOut||0)>3&&lead<=26
        const start={...position(e,at-e.at,e.edge.width/2-1.85+(wide?stop.drawOut:0)),yaw:Math.atan2(-e.dx,-e.dz)}
        if(!city.surface(start.x,start.z,-1.22)||closed(city,e)||!clear(start)||closestPier(start.x,start.z,5)||
          city.reservations?.near(start.x,start.z,7,1))continue
        return {start,stops,run}
      }
    }
  }
  function passenger(run,from,to){
    if(!from||!to||to.at<=from.at)return
    const section=run.segments.slice(from.segment,to.segment+1)
    if(section.some(e=>closed(city,e)))return
    const points=[]
    const stops=run.stops.slice(from.index,to.index+1)
    for(const e of section){
      if(points.length)points.push({x:e.a.x,z:e.a.z})
      for(const stop of stops)if(stop.segment===e.i)points.push({...position(e,stop.station),bay:stop})
    }
    const length=to.at-from.at
    return {points,length,name:to.name,board:run.board,cost:{bus:Math.max(10,Math.ceil(length/1000)*3)}}
  }
  return {runs,find,byEdge,pickRun,near,passenger}
}
// Navigation for shift drivers follows the service even if the general
// route planner would cut through a parallel street.
export function linePath(run,p,stop){
  if(!run)return
  let best,d=45
  for(const e of run.segments){
    if(e.i>stop.segment)break
    const q=projection(p.x,p.z,e.edge)
    if(q.distance<d){best=e;d=q.distance}
  }
  if(best)return [p,...run.segments.slice(best.i+1,stop.segment+1).map(e=>e.a),stop]
}
