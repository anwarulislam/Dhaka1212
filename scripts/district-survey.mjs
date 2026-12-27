// The survey tools of the facade checks, with a sample of the named zones.
import {zones,zoneAt} from '../src/district.js'
export * from './city-facade-survey.mjs'

// A few tiles in every zone, spread along its avenue or across its outline,
// with the plots that belong to it. The old lanes have no outline of their
// own and take the tiles next to the two bazaars.
const near=[[1190,5300],[640,5200],[-120,4880],[-40,5230],[400,5000],[880,4900]]
export function tilesOf(id,CELL,most=6){
  const tiles=new Map(),add=(x,z)=>{
    const ix=Math.floor(x/CELL),iz=Math.floor(z/CELL)
    if(zoneAt(x,z)===id)tiles.set(ix+','+iz,[ix,iz])
  }
  for(const {ring,line} of zones.filter(zone=>zone.id===id)){
    if(line)for(let i=1;i<line.length;i++)add((line[i-1][0]+line[i][0])/2,(line[i-1][1]+line[i][1])/2)
    else if(ring){
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),l=Math.min(...xs),t=Math.min(...zs)
      for(let i=1;i<12;i++)for(let j=1;j<12;j++)add(l+(Math.max(...xs)-l)*i/12,t+(Math.max(...zs)-t)*j/12)
    }else for(const [x,z] of near)add(x,z)
  }
  const list=[...tiles.values()],step=Math.max(1,list.length/most)
  return Array.from({length:Math.min(most,list.length)},(_,i)=>list[Math.floor(i*step)])
}
export function* quarters({city,CELL,frontages},most){
  const seen=new Set()
  for(const id of new Set(zones.map(zone=>zone.id)))for(const [ix,iz] of tilesOf(id,CELL,most)){
    const key=ix+','+iz
    if(seen.has(key))continue
    seen.add(key)
    for(const [n,lot] of frontages(city,ix,iz).entries())yield {id:key+'/'+n,lot,place:id}
  }
}
