// Short road routes for responding units. Every search is local and bounded,
// even on disconnected service roads beside a river or an elevated station.
import {clamp,delta} from './routes.js'
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const angle=(p,q)=>Math.atan2(p.x-q.x,p.z-q.z)
const copy=p=>({x:p.x,z:p.z})
export function approach(city,from,target){
  const a=city.nearest(from.x,from.z),b=city.nearest(target.x,target.z)
  if(a.edge===b.edge)return [copy(b)]
  const queue=[],cost=new Map()
  function push(point,d,previous){
    if(d>295||d>=(cost.get(point)??Infinity))return
    const item={point,d,previous,score:d+distance(point,b)}
    cost.set(point,d)
    let i=queue.length
    while(i&&queue[i-1].score<item.score)i--
    queue.splice(i,0,item)
  }
  for(const p of [a.edge.start,a.edge.end])push(p,distance(p,a),null)
  for(let i=0;i<104&&queue.length;i++){
    const last=queue.pop(),p=last.point
    if(cost.get(p)!==last.d)continue
    if(p===b.edge.start||p===b.edge.end){
      const points=[copy(b)]
      for(let q=last;q;q=q.previous)points.push(copy(q.point))
      return points.reverse()
    }
    for(const e of p.links)push(e.start===p?e.end:e.start,last.d+e.length,last)
  }
  return []
}

export function roadDriver(city,cops,parked,drivers,walkers,overlap){
  function obstructed(c,g){
    if(!city.surface(c.pos.x,c.pos.z,-.89)||overlap(c,g.body))return true
    for(const p of parked)if(overlap(c,p))return true
    for(const p of drivers)if(p.active&&overlap(c,p))return true
    for(const p of cops)if(p!==c&&p.active&&overlap(c,p))return true
    for(const p of walkers){
      if(!p.visible||p.position.y>.09)continue
      const dx=p.position.x-c.pos.x,dz=p.position.z-c.pos.z
      if(dx*dx+dz*dz>10)continue
      const x=Math.sin(c.yaw),z=Math.cos(c.yaw)
      if(Math.abs(dx*x+dz*z)<2.67&&Math.abs(dx*z-dz*x)<1.2)return true
    }
    return false
  }
  // Place a unit on a reachable stretch of road, facing its first turn.
  // Try the same carriageway first, never the player's immediate vicinity.
  function dispatch(c,g,target,index,roads){
    const radius=index?76:49
    for(let i=0;i<Math.min(40,roads.length);i++){
      const e=roads[i]
      if(e.length<10)continue
      const dx=e.dx/e.length,dz=e.dz/e.length
      const t=(target.x-e.start.x)*dx+(target.z-e.start.z)*dz
      for(const side of [1,-1]){
        const sign=side*(index?-1:1),s=clamp(t+radius*sign,4,e.length-4)
        c.pos.set(e.start.x+s*dx-sign*dz*1.36,0,e.start.z+s*dz+sign*dx*1.36)
        const d=distance(c.pos,target)
        if(d<radius*.7||d>radius*1.52||distance(c.pos,g.pos)<29)continue
        c.yaw=angle(c.pos,target)
        if(obstructed(c,g))continue
        const route=approach(city,c.pos,target)
        if(!route.length)continue
        c.yaw=c.rig.rotation.y=angle(c.pos,route.find(q=>distance(q,c.pos)>3)||target)
        if(obstructed(c,g))continue
        c.speed=6;c.braked=0;c.path=route;c.repath=.43;c.lastAim=copy(target)
        c.active=c.rig.visible=true
        return true
      }
    }
    return false
  }
  function drive(c,dt,g,target,second){
    c.repath-=dt
    if(c.repath<=0&&(!c.path?.length||!c.lastAim||distance(target,c.lastAim)>3)){
      c.repath=second?.67:.54;c.path=approach(city,c.pos,target);c.lastAim=copy(target)
    }
    const route=c.path
    while(route.length>1&&distance(c.pos,route[0])<3.4)route.shift()
    const next=route[0]
    const gap=distance(c.pos,target)
    const goal=next&&route.length===1&&gap<12&&city.surface(target.x,target.z,1.8)?target:next
    const turn=goal?delta(c.yaw,angle(c.pos,goal)):0
    const limit=(12.8+g.heat*2.8+(second?1.2:0))*(g.rain?.83:1)
    const stop=2.83+(g.type==='foot'?.29:g.body.l*.5)
    const left=next?distance(c.pos,next):0
    let desired=goal?Math.min(limit,Math.max(0,gap-stop)*1.8):0
    if(Math.abs(turn)>.55)desired=Math.min(desired,Math.abs(turn)>1.51?0:4)
    if(route.length>1)desired=Math.min(desired,6+Math.max(0,left-4)*.92)
    else if(goal===next)desired=Math.min(desired,Math.max(0,left-1.26)*1.36)
    c.braked=Math.max(0,c.braked-dt)
    if(c.braked>0)desired=0
    c.speed+=clamp(desired-c.speed,-dt*18,dt*6.2)
    const prev=c.yaw,x=c.pos.x,z=c.pos.z
    const steer=dt*(c.speed>9?1.52:2.4)
    c.yaw+=clamp(turn,-steer,steer)
    const pace=dt*c.speed
    c.pos.x-=Math.sin(c.yaw)*pace;c.pos.z-=Math.cos(c.yaw)*pace
    // When a rickshaw queues at a junction the driver edges around it.
    // Both lateral alternatives still have to fit the road and other bodies.
    if(obstructed(c,g)){
      let passed=false
      if(c.speed>.2&&Math.abs(turn)<.85){
        for(const side of [1,-1]){
          c.pos.x=x+Math.cos(c.yaw)*side*dt*1.32
          c.pos.z=z-Math.sin(c.yaw)*side*dt*1.32
          if(!obstructed(c,g)){passed=true;break}
        }
      }
      if(!passed){c.pos.x=x;c.pos.z=z;c.yaw=prev}
      c.speed=0
    }
    c.rig.rotation.y=c.yaw
    c.rig.visible=distance(c.pos,g.pos)<148
    if(c.rig.visible)c.obj.userData.animate(c.speed,g.time,c.speed<2||desired<c.speed,clamp(-turn*1.2,-1,1))
  }
  return {dispatch,drive}
}
