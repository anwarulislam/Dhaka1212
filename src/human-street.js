// A shop front has two dry spots under its sign. Approach on the same
// pavement, stopping to either side of the entrance. Never divert a walker
// across a carriageway or through a building just because it starts raining.
export function awning(city,sites,people,w){
  const p=w.path
  if(!p||p.half||!sites?.length)return null
  let best=11,spot=null
  for(const site of sites){
    if(!site.wall)continue
    const nx=Math.sin(site.yaw),nz=Math.cos(site.yaw)
    if(Math.abs(nx*p.dx+nz*p.dz)>.34)continue
    const x=site.wall.x+nx*1.56,z=site.wall.z+nz*1.56
    if((x-w.body.position.x)**2+(z-w.body.position.z)**2>13**2)continue
    for(const side of [-1,1]){
      const u=x+side*nz*1.53,v=z-side*nx*1.53
      const t=(u-p.x)*p.dx+(v-p.z)*p.dz
      const reach=Math.abs(t-w.t)
      if(t<0||t>p.length||reach>=best)continue
      const dx=p.x+t*p.dx-u,dz=p.z+t*p.dz-v
      if(nx*dx+nz*dz<-.34||dx*dx+dz*dz>2.37**2)continue
      if(people.some(a=>a!==w&&a.body.visible&&a.shelter?.site===site&&a.shelter.side===side))continue
      let valid=true
      for(let i=0;i<=6;i++){
        const f=i/6,px=u+dx*f,pz=v+dz*f
        if(city.surface(px,pz,.12)||city.footpaths&&!city.footpaths.canStand(px,pz)){
          valid=false;break
        }
      }
      if(valid){
        spot={site,side,t,x:u,z:v,dx,dz,blend:0,yaw:site.yaw+Math.PI}
        best=reach
      }
    }
  }
  return spot
}

// The first leg follows the existing route. The short second leg turns in
// to a free slot. Reverse it on departure before resuming the route.
export function toAwning(w,dt,wet){
  const a=w.shelter
  const gap=a.t-w.t
  if(Math.abs(gap)>.001&&wet){
    w.dir=Math.sign(gap)
    w.t+=w.dir*Math.min(Math.abs(gap),dt*w.speed*1.46)
    return Math.atan2(-w.path.dx*w.dir,-w.path.dz*w.dir)
  }
  const step=dt*1.24/Math.max(.3,Math.hypot(a.dx,a.dz))
  a.blend=Math.min(1,Math.max(0,a.blend+(wet?step:-step)))
  if(!wet&&a.blend===0){
    w.shelter=null
    return Math.atan2(-w.path.dx*w.dir,-w.path.dz*w.dir)
  }
  return a.blend===1?a.yaw:Math.atan2(a.dx,a.dz)+(wet?0:Math.PI)
}

export function injury(){
  let remaining=0,side=1
  function impact(motion){
    if(!(motion.hit>.03||motion.fall>.25))return
    remaining=Math.max(remaining,motion.fall>.25?49:27)
    side=motion.side<0?-1:1
  }
  return {
    impact,clear(){remaining=0},
    get active(){return remaining>0},
    get side(){return side},
    advance(dt){
      remaining=Math.max(0,remaining-dt)
      return Math.min(1,remaining/18)
    }
  }
}
