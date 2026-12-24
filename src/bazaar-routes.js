import {biponiHeight, GALLERY as upper} from './biponi-layout.js'

// Walk the same floor and rail collision model for manual movement, sight
// lines and automatic walks. A point under the landing has two valid floors.
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function canWalk(from,to){
  let y=from.y
  const steps=Math.max(1,Math.ceil(distance(from,to)/.09))
  for(let i=1;i<=steps;i++){
    y=biponiHeight(from.x+(to.x-from.x)*i/steps,from.z+(to.z-from.z)*i/steps,y)
    if(y===null)return false
  }
  return Math.abs(y-to.y)<.04
}
const turns=[[0,0,.9],[0,upper,-8.35]]
for(const sign of [-1,1]){
  turns.push([sign*2.8,0,1],[sign*2.8,0,-8.4],[sign*5.18,upper,-8.45],[sign*5.18,upper,6.28])
}
const anchors=turns.map(([x,y,z])=>({x,y,z}))
export function walkingRoute(start,destination){
  const nodes=[start,...anchors,destination]
  const previous=[],cost=nodes.map(()=>Infinity),done=new Set()
  cost[0]=0
  for(;;){
    let i
    for(let j=0;j<nodes.length;j++){
      if(!done.has(j)&&cost[j]<(cost[i]??Infinity))i=j
    }
    if(i===undefined)return []
    if(i===nodes.length-1){
      const stops=[]
      for(;i>0;i=previous[i])stops.unshift(nodes[i])
      return stops
    }
    done.add(i)
    for(let j=1;j<nodes.length;j++){
      if(done.has(j))continue
      const next=cost[i]+distance(nodes[i],nodes[j])
      if(next<cost[j]&&canWalk(nodes[i],nodes[j])){cost[j]=next;previous[j]=i}
    }
  }
}
