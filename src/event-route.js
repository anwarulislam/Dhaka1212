// Street encounters stay on the same walkable kerb. Favour a visible host a
// little ahead of the player. A job selected indoors on a campus can start
// farther away, but never puts the player on a timer before reaching the host.
import {projection} from './city.js'

export function streetCourse(g,requested,manual=false,random=Math.random,id){
  const {city,pos}=g
  const lead=manual?12:Math.max(16,Math.abs(g.speed||0)*2)
  const fx=-Math.sin(g.yaw||0),fz=-Math.cos(g.yaw||0)
  const x=pos.x+fx*lead,z=pos.z+fz*lead
  const preferredSide=random()<.5?1:-1
  for(const search of manual?[64,242,540]:[42]){
    const options=[]
    for(const edge of city.nearby(x,z,search)){
      if(edge.length<requested*.66+12||edge.kind==='motorway')continue
      const m=projection(x,z,edge)
      if(m.distance>search)continue
      const length=Math.min(requested,edge.length-12)
      for(const sign of [1,-1]){
        const dx=sign*edge.dx/edge.length,dz=sign*edge.dz/edge.length
        const start=sign===1?edge.start:edge.end
        const middle=Math.min(edge.length-length-6,Math.max(6,(sign===1?m.t:1-m.t)*edge.length))
        for(const shift of [0,4,-4,8,-8]){
          const along=middle+shift
          if(along<6||along+length>edge.length-6)continue
          for(const side of [preferredSide,-preferredSide]){
            const offset=(edge.width*.5+1.18)*side
            const px=start.x+dx*along+dz*offset,pz=start.z+dz*along-dx*offset
            const visible=(px-pos.x)*fx+(pz-pos.z)*fz
            if(Math.hypot(px-pos.x,pz-pos.z)<4)continue
            if(!manual&&(visible<6||Math.hypot(px-pos.x,pz-pos.z)>lead+18))continue
            const score=Math.hypot(px-x,pz-z)+.23*(requested-length)+
              (1-dx*fx-dz*fz)*3+(side===preferredSide?0:.7)
            options.push({edge,px,pz,score,length,dx,dz,side,yaw:Math.atan2(-dx,-dz),name:edge.name})
          }
        }
      }
    }
    for(const path of options.sort((a,b)=>a.score-b.score)){
      if(makePath(city,path,id)&&clear(g,path))return path
    }
  }
}

// Walk around an existing stall, planter or utility pole using the same
// deterministic street furnishing layout as the renderer. Keep the CNG and
// fruit cart (behind the host), and every interaction point, in a clear bay.
function makePath(city,path,id){
  const {px,pz,dx,dz,side,length}=path
  const behind=id==='puncture'?4.13:id==='spill'?3.23:.5
  const stops=id==='snatcher'?[8]:id==='spill'||id==='blackout'?[.3*length,.64*length,length]:
    [id==='cat'?length*.68:length]
  const avoid=[],furniture=[]
  for(const p of city.streetProps?.(path.edge)||[]){
    const across=((p.x-px)*dz-(p.z-pz)*dx)*side
    if(Math.abs(across)>1.6)continue
    const offset=(p.x-px)*dx+(p.z-pz)*dz
    if(offset< -8||offset>length+5)continue
    const r={pole:.28,tree:.45,palm:.61,bed:2.1,cart:1.26,spice:1.46,tea:1.46}[p.type]??.5
    if(offset> -behind-r&&offset<.64+r)return false
    furniture.push({offset,r})
    if(r>1)avoid.push({offset,r})
  }
  const distances=[]
  for(const target of stops){
    const t=[0,1,-1,2,-2,3,-3,4,-4].map(d=>target+d).find(n=>
      n>=(distances.at(-1)??0)+3&&n<=length&&furniture.every(p=>Math.abs(n-p.offset)>p.r+.4))
    if(t==null)return false
    distances.push(t)
  }
  // The escort and the destination must share the same end of the path.
  path.stops=distances
  if(id==='lost')path.length=distances[0]
  path.at=(t,lateral=0)=>{
    let bend=0
    for(const a of avoid){
      const k=Math.max(0,Math.min(1,1-(Math.abs(t-a.offset)-a.r)*.65))
      bend=Math.max(bend,k*k*(3-2*k)*.54)
    }
    return {x:px+dx*t+dz*side*(lateral+bend), y:.132,z:pz+dz*t-dx*side*(lateral+bend)}
  }
  return true
}

function clear(g,path){
  const {city,landmarks}=g
  const steps=Math.ceil(path.length/1.7)
  for(let i=-2;i<=steps;i++){
    const {x,z}=path.at(path.length*i/steps)
    if(city.surface(x,z,.12)||!city.surface(x,z,2.4)||city.isWater(x,z))return false
    const height=landmarks?.height?.(x,z,0)
    if(height===null||height>.3||g.takeover?.blocked?.(x,z))return false
  }
  // Leave the shop doorway and its E interaction clear.
  const p=path.at(0)
  for(const {door} of g.shops?.sites||[]){
    if(Math.hypot(door.x-p.x,door.z-p.z)<4)return false
  }
  return true
}
