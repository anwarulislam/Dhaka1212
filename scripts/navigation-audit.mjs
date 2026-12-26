// node scripts/navigation-audit.mjs [./path/to/comparison.mjs]
// Optional adapter exports default (city, from, to) => points, synchronously.
// Return the same unsmoothed shape as city.route: origin, street projection,
// graph nodes, destination projection, destination. Use [] for no route.
// This checks the game's inferred flow on an open network. It says nothing
// about real traffic laws, weather closures, turn feasibility or lane offsets.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {places,readCity} from '../src/city.js'
import {carriageways} from '../src/dhaka-junctions.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url))))
const flow=carriageways(city)
const spawns=places.map(({id})=>{
  const p=city.spawn(id)
  return {p,...city.nearest(p.x,p.z)}
})
const pairs=spawns.length*(spawns.length-1)
const key=(a,b)=>[a.x,a.z,b.x,b.z].join()
const same=(a,b)=>a.x===b.x&&a.z===b.z
const allowed=(e,sign)=>!sign||!flow(e)||flow(e)===sign
// Routes expose coordinates, not edge IDs. If links overlap exactly,
// only count a conflict when every matching link opposes travel.
const links=new Map()
for(const e of city.segments)for(const sign of [1,-1]){
  const k=sign>0?key(e.start,e.end):key(e.end,e.start)
  links.set(k,links.get(k)||allowed(e,sign))
}

// Ignore routing costs. Split each endpoint street at its projection and
// flood the directed graph once per origin to test strict reachability.
function ends(s,leaving){
  const {start,end}=s.edge
  return [start,end].filter((p,i)=>allowed(s.edge,Math.sign(i-s.t)*(leaving?1:-1)))
}
const blocked=[]
for(const s of spawns){
  const reached=new Set(ends(s,true))
  for(const node of reached)for(const e of node.links){
    const forward=node===e.start
    if(allowed(e,forward?1:-1))reached.add(forward?e.end:e.start)
  }
  const missing=spawns.filter(t=>s!==t&&!(s.edge===t.edge&&allowed(s.edge,Math.sign(t.t-s.t)))&&
    !ends(t,false).some(p=>reached.has(p)))
  if(missing.length)blocked.push([s.p.name,missing.length])
}
const unavailable=blocked.reduce((n,[,count])=>n+count,0)

function measure(label,route,baseline){
  const trips=new Map(),deltas=[]
  let found=0,whole=0,first=0,last=0,either=0,contrary=0,traversals=0
  for(const s of spawns)for(const t of spawns){
    if(s===t)continue
    const path=route(city,s.p,t.p)
    assert.ok(Array.isArray(path),'Expected a route array')
    if(!path.length)continue
    assert.ok(path.length>=4&&same(path[1],s)&&same(path.at(-2),t),'Unexpected route projections')
    found++
    const id=s.p.name+' → '+t.p.name
    const metres=path.slice(1).reduce((sum,q,i)=>sum+Math.hypot(q.x-path[i].x,q.z-path[i].z),0)
    trips.set(id,metres)
    const old=baseline?.get(id)
    if(old)deltas.push({id,metres,old,ratio:metres/old})
    // The connectors between each off-road spawn and its projection have
    // no traffic direction. Check the two split streets separately.
    const direct=path.length===4
    if(direct)assert.equal(s.edge,t.edge)
    const start=direct?!allowed(s.edge,Math.sign(t.t-s.t)):!ends(s,true).some(p=>same(path[2],p))
    const finish=!direct&&!ends(t,false).some(p=>same(path.at(-3),p))
    let bad=false
    for(let i=3;i<path.length-2;i++){
      const k=key(path[i-1],path[i])
      assert.ok(links.has(k),'Unmatched graph segment '+k)
      traversals++
      if(!links.get(k)){contrary++;bad=true}
    }
    if(bad)whole++
    if(start)first++
    if(finish)last++
    if(bad||start||finish)either++
  }
  console.log(label+' — '+found+'/'+pairs+' routes found')
  console.log('  Routes against inferred flow (overlapping counts) — '+whole+' whole-edge, '+first+' departure, '+last+' arrival, '+either+' any')
  console.log('  Opposing complete edge traversals — '+contrary+'/'+traversals)
  if(deltas.length){
    deltas.sort((a,b)=>a.ratio-b.ratio)
    const mid=Math.floor(deltas.length/2)
    const median=(deltas[mid].ratio+deltas[deltas.length-1-mid].ratio)/2
    const worst=deltas.at(-1)
    console.log('  Median distance ratio',median.toFixed(3),'· over 1.5×',deltas.filter(x=>x.ratio>1.5).length,'· over 2×',deltas.filter(x=>x.ratio>2).length)
    console.log('  Longest relative detour',worst.id,Math.round(worst.old),'→',Math.round(worst.metres),'m')
  }
  return trips
}

console.log(spawns.length+' district spawns, ordered pairs, no closures. Directions are inferred by the game.')
console.log('Strict reachability — '+(pairs-unavailable)+'/'+pairs+' reachable. Unreachable by origin — '+(blocked.map(a=>a.join(' ')).join(', ')||'none'))
const baseline=measure('city.route',(_,from,to)=>city.route(from,to))
if(process.argv[2])measure(process.argv[2],(await import(pathToFileURL(resolve(process.argv[2])))).default,baseline)
