// Trial driver adapter for node scripts/navigation-audit.mjs ./scripts/navigation-probe.mjs
// A* orders by metres against inferred flow first, then street cost. Thus a
// strictly aligned route always wins, but a stranded spawn can still escape.
import {carriageways} from '../src/dhaka-junctions.js'

const directions=new WeakMap()
const point=({x,z})=>({x,z})
const before=(a,b)=>a.against<b.against||a.against===b.against&&a.score<b.score
export default function probe(city,from,to){
  const s=city.nearest(from.x,from.z),t=city.nearest(to.x,to.z)
  const closed=e=>city.flooded?.(e)||city.strikeBlocked?.(e)||city.constructionBlocked?.(e)
  if(closed(s.edge)||closed(t.edge))return []
  if(!directions.has(city))directions.set(city,carriageways(city))
  const flow=directions.get(city),heap=[],seen=new Map()
  // Fraction is signed along the edge. The two projections are virtual
  // endpoints, so arriving on the wrong arm also counts towards the cost.
  function offer(parent,node,edge,fraction){
    const length=Math.abs(fraction)*edge.length
    const against=(parent?.against||0)+(flow(edge)*fraction<0?length:0)
    const cost=(parent?.cost||0)+length*(1+Math.max(0,2-edge.rank)*.09)
    const old=seen.get(node)
    if(old&&(old.against<against||old.against===against&&old.cost<=cost))return
    const item={node,parent,against,cost,score:cost+Math.hypot(node.x-t.x,node.z-t.z)}
    seen.set(node,item)
    let i=heap.length
    while(i){
      const j=(i-1)>>1
      if(!before(item,heap[j]))break
      heap[i]=heap[j];i=j
    }
    heap[i]=item
  }
  if(s.edge===t.edge)offer(null,t,s.edge,t.t-s.t)
  offer(null,s.edge.start,s.edge,-s.t)
  offer(null,s.edge.end,s.edge,1-s.t)
  while(heap.length){
    const current=heap[0],last=heap.pop()
    if(heap.length){
      let i=0
      while(i*2+1<heap.length){
        let j=i*2+1
        if(j+1<heap.length&&before(heap[j+1],heap[j]))j++
        if(!before(heap[j],last))break
        heap[i]=heap[j];i=j
      }
      heap[i]=last
    }
    const p=current.node
    if(seen.get(p)!==current)continue
    if(p===t){
      const path=[point(to)]
      for(let it=current;it;it=it.parent)path.push(point(it.node))
      return path.concat(point(s),point(from)).reverse()
    }
    if(p===t.edge.start)offer(current,t,t.edge,t.t)
    if(p===t.edge.end)offer(current,t,t.edge,t.t-1)
    for(const e of p.links)if(!closed(e)){
      const forward=p===e.start
      offer(current,forward?e.end:e.start,e,forward?1:-1)
    }
  }
  return []
}
