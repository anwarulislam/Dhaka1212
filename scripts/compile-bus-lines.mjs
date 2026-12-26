// Offline route map matcher. A stop is a neighbourhood rather than a fixed
// node. Keep several candidates per stop so a divided road doesn't produce
// a U-turn each time successive signs lie on opposite carriageways.
import fs from 'node:fs'
import {readCity,projection} from '../src/city.js'
import {lines,busStops} from '../src/dhaka-lines.js'
const city=readCity(JSON.parse(fs.readFileSync('public/dhaka/streets.json')))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const rankCost=[12,2.65,1.38,1.08,1,3]
function link(points,stop){
  const queue=[],best=new Map(),hits=[]
  function push(p){
    const key=p.edge?(p.edge.id+1)*(p.edge.start===p.n?1:-1):'n'+p.n.id
    if((best.get(key)?.cost??Infinity)<=p.cost)return
    p.key=key
    best.set(key,p)
    p.priority=p.cost+distance(p.n,stop)
    let l=0,r=queue.length
    while(l<r){const m=(l+r)>>1;if(queue[m].priority>p.priority)l=m+1;else r=m}
    queue.splice(l,0,p)
  }
  if(!points){
    for(const e of city.nearby(stop.x,stop.z,520))for(const n of [e.start,e.end])
      push({n,cost:(4-Math.min(4,e.rank))*12})
  }else for(const p of points)push(p)
  let cutoff=Infinity
  while(queue.length){
    const p=queue.pop()
    if(best.get(p.key)!==p)continue
    if(p.priority>cutoff+550)break
    const d=distance(p.n,stop)
    if(d<700&&p.n.links.some(e=>e.rank>0)){
      const cost=p.cost+d*2.8+Math.max(0,d-140)*2
      hits.push({...p,cost})
      cutoff=Math.min(cutoff,cost)
    }
    if(!points)continue
    for(const e of p.n.links){
      if(e===p.edge)continue
      const n=e.start===p.n?e.end:e.start
      const elevated=/elevated|expressway|উড়াল|এক্সপ্রেসওয়ে/i.test(e.name)
      const turn=p.prev?((p.n.x-p.prev.n.x)*(n.x-p.n.x)+(p.n.z-p.prev.n.z)*(n.z-p.n.z))/(p.edge.length*e.length):1
      const steering=turn<-.74?1100:turn<-.45?510:turn<.06?38:turn<.7?15:0
      const cost=p.cost+steering+e.length*rankCost[e.rank]*(elevated?6:1)+(e.name!==p.edge?.name?8:0)
      push({n,cost,prev:p,edge:e})
    }
  }
  if(!hits.length)throw Error('No path to '+stop.id)
  return hits.sort((a,b)=>a.cost-b.cost).slice(0,36)
}
const result={}
for(const line of lines){
  const calls=line.calls.map(id=>busStops[id])
  let paths=null
  for(const stop of calls)paths=link(paths,stop)
  const ordered=[]
  for(let p=paths[0];p;p=p.prev)ordered.unshift(p)
  const simple=[]
  for(const p of ordered){
    const i=simple.findIndex(o=>o.n===p.n)
    if(i>=0)simple.length=i+1
    else simple.push(p)
  }
  const route=simple.slice(1)
  const ids=route.map(({n,edge})=>(edge.end===n?1:-1)*(edge.id+1))
  result[line.variant]=ids
  const warnings=calls.map(s=>[s.id,Math.round(Math.min(...route.map(({edge})=>projection(s.x,s.z,edge).distance)))]).filter(([,d])=>d>135)
  console.log(line.variant,ids.length,Math.round(route.reduce((v,p)=>v+p.edge.length,0))+'m',route.filter(p=>p.edge.rank<1).length+' minor edges',JSON.stringify(warnings))
  if(process.argv.includes('--streets'))console.log([...new Set(route.map(p=>p.edge.name).filter(Boolean))].join(' / '))
}
fs.writeFileSync('src/bus-paths.json',JSON.stringify(result)+'\n')

import {bay} from './bus-bay.mjs'
const bays={}
for(const line of lines){
  const outbound=new Map()
  bays[line.variant]=[1,-1].map(dir=>{
    let total=0,after=0
    const route=dir===1?result[line.variant]:[...result[line.variant]].reverse().map(v=>-v)
    const segments=route.map((v,i)=>{
      const edge=city.segments[Math.abs(v)-1],a=v>0?edge.start:edge.end,b=v>0?edge.end:edge.start
      const at=total,l=edge.length
      total+=l
      return {a,edge,i,at,l,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l}
    })
    return (dir===1?line.calls:[...line.calls].reverse()).map(id=>{
      const leg=dir===1?segments:segments.filter(e=>Math.abs(total-e.at-e.l/2-outbound.get(id))<250+e.l/2)
      const stop=bay(city,leg,busStops[id],after)
      if(dir===1)outbound.set(id,stop.at)
      after=stop.at+40
      return [stop.segment,...[stop.station,stop.x,stop.z].map(v=>Number(v.toFixed(4)))]
    })
  })
}
fs.writeFileSync('src/bus-bays.json',JSON.stringify(bays)+'\n')
