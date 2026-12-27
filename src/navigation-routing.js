// Player routes can prefer one direction of a divided street. The compact
// graph has no one-way tags, so use the same inference as ambient drivers.
import {carriageways} from './dhaka-junctions.js'

const point=({x,z})=>({x,z})
const blocked=(city,e)=>city.flooded?.(e)||city.strikeBlocked?.(e)||city.constructionBlocked?.(e)

// A closure includes both partial links. At an exact junction nearest()
// can return a closed arm even if the player can leave on an open one.
function attach(city,p){
  const hit=city.nearest(p.x,p.z)
  if(!hit||!blocked(city,hit.edge))return hit
  const node=hit.t<1e-9?hit.edge.start:hit.t>1-1e-9?hit.edge.end:null
  const edge=node?.links.find(e=>!blocked(city,e))
  return edge&&{x:node.x,z:node.z,edge,t:edge.start===node?0:1}
}

// Each city has one reusable A* workspace. Node ids are dense, with one extra
// slot for the target projection. The heap stores ids rather than allocating
// an object per visited junction whenever the driver needs a new route.
export function playerRouter(city){
  const direction=carriageways(city),people=city.reservations
  const goal=city.nodes.length,size=goal+1
  const cost=new Float64Array(size),score=new Float64Array(size),base=new Float64Array(size)
  const parent=new Int32Array(size),heap=new Int32Array(size),slot=new Int32Array(size)
  let count=0

  function move(i,id){heap[i]=id;slot[id]=i}
  function push(id,fresh){
    let i=fresh?count++:slot[id]
    while(i>0){
      const j=(i-1)>>1
      if(score[heap[j]]<=score[id])break
      move(i,heap[j]);i=j
    }
    move(i,id)
  }
  function pop(){
    const first=heap[0],last=heap[--count]
    let i=0
    while(i*2+1<count){
      let j=i*2+1
      if(j+1<count&&score[heap[j+1]]<score[heap[j]])j++
      if(score[heap[j]]>=score[last])break
      move(i,heap[j]);i=j
    }
    move(i,last)
    slot[first]=-1
    return first
  }

  return function solve(from,to,mode){
    const s=attach(city,from),t=attach(city,to)
    if(!s||!t)return []
    const walking=mode==='foot',driving=mode==='car'
    // A pin can sit several links along a flyover, beyond a dead-end
    // exit. Allow access in that case, but strongly prefer local streets.
    const motorway=driving||s.edge.kind==='motorway'||t.edge.kind==='motorway'
    // Rickshaws have fewer through routes, so soften the penalty for them.
    const penalty=driving?10:5

    // Relax along the signed fraction of a street used by this step. Splitting
    // both endpoint streets prevents a free wrong-way shortcut near the goal.
    function find(strict,limit){
      count=0
      cost.fill(Infinity)
      function offer(prev,id,edge,fraction){
        const length=Math.abs(fraction)*edge.length
        const wrong=!walking&&direction(edge)*fraction<0
        if(strict&&wrong)return
        const weight=driving?1+Math.max(0,2-edge.rank)*.09:edge.kind==='motorway'?10:1
        // Driving behind a march takes a while. On foot one simply walks along.
        const step=length*weight+(people?.size&&!walking?people.cost(edge)*Math.abs(fraction):0)
        const next=(prev<0?0:cost[prev])+step+(wrong?length*penalty:0)
        if(next>=cost[id])return
        const p=id===goal?t:city.nodes[id]
        const dx=p.x-t.x,dz=p.z-t.z,estimate=next+Math.sqrt(dx*dx+dz*dz)
        if(estimate>limit)return
        const fresh=cost[id]===Infinity||slot[id]===-1
        cost[id]=next;score[id]=estimate;parent[id]=prev
        base[id]=(prev<0?0:base[prev])+step
        push(id,fresh)
      }

      if(s.edge===t.edge)offer(-1,goal,s.edge,t.t-s.t)
      offer(-1,s.edge.start.id,s.edge,-s.t)
      offer(-1,s.edge.end.id,s.edge,1-s.t)
      while(count){
        const id=pop()
        if(id===goal){
          const path=[point(to),point(t)]
          for(let i=parent[id];i>=0;i=parent[i])path.push(point(city.nodes[i]))
          return path.concat(point(s),point(from)).reverse()
        }
        const node=city.nodes[id]
        if(node===t.edge.start)offer(id,goal,t.edge,t.t)
        if(node===t.edge.end)offer(id,goal,t.edge,t.t-1)
        for(const e of node.links){
          const forward=e.start===node,next=forward?e.end.id:e.start.id
          if(next===parent[id]||cost[next]<=cost[id]+e.length)continue
          if(!motorway&&e.kind==='motorway')continue
          if(blocked(city,e)||people?.size&&!walking&&people.closed(e))continue
          offer(id,next,e,forward?1:-1)
        }
      }
    }

    // A hard ban would strand some starts (e.g. Banani's Road 11). Price
    // opposing metres heavily, then prefer a fully aligned path if it adds
    // at most 50% to the chosen street cost. Closures are never soft.
    const route=find(false,Infinity)
    if(!route)return []
    if(cost[goal]===base[goal])return route
    return find(true,base[goal]*1.5)||route
  }
}
