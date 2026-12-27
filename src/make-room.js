// People sit down, queue up and take their places without looking whether the
// player stands there. Every direction would then count as blocked, and the
// player could not walk away. So an obstacle around the player never holds
// anybody: every step is free until the player is out of it. Who does nothing
// steps aside without being asked, to the nearest free spot.
const {abs,hypot,sin,cos,max,min,PI}=Math
const reaches=[.12,.25,.4,.55,.75,1,1.3,1.7]
export const asidePace=1.25                           // metres a second

export function createFooting(g,parts,walkable=()=>true){
  const inside=(p,x,z)=>!!p.blocked?.(x,z)
  const solid=(x,z)=>parts.some(p=>inside(p,x,z))
  let aside=null
  function nearest(){
    const {x,z}=g.pos
    for(const r of reaches)for(let k=0;k<16;k++){
      const X=x-sin(k*PI/8)*r,Z=z-cos(k*PI/8)*r
      if(!solid(X,Z)&&walkable(X,Z))return {x:X,z:Z}
    }
    return null
  }
  return {
    solid,
    // May the player step here? Each part speaks only for its own obstacles.
    blocked:(x,z)=>parts.some(p=>inside(p,x,z)&&!inside(p,g.pos.x,g.pos.z)),
    update(dt,busy=false){
      if(busy||g.type!=='foot'||g.seat||g.transit?.onPlatform||!solid(g.pos.x,g.pos.z)){aside=null;return}
      if(!aside||solid(aside.x,aside.z))aside=nearest()
      if(!aside)return
      const dx=aside.x-g.pos.x,dz=aside.z-g.pos.z,d=hypot(dx,dz),step=min(d,asidePace*dt)
      if(d>1e-6){g.pos.x+=dx/d*step;g.pos.z+=dz/d*step}
    }
  }
}

// ---- people of a crowd (street-crowd.js) as obstacles -------------------------
// Whoever stands, sits, sells or plays has a body. Whoever is on the way has
// none here, however slow the player makes them, so walkers never close a lane:
// they go round the player themselves (walkRound and createFlow in
// street-flow.js). `member` and `goes` are the place of a person on a way.
export const bodyRoom=.34
export const stands=p=>{const m=p.member||p.goes;return m?m.wait>0:!p.path?.length&&!(p.speed>.25)}
// Is there a body at u, v? `press` is the spot where somebody cannot get past
// the player and has waited long enough: there the player steps aside, and not
// towards whoever waits.
export function bodyIn(people,u,v,y=0){
  for(const p of people){
    if(abs((p.y||0)-y)>1.2)continue
    if(p.press&&p.path?.length&&(hypot(p.press[0]-u,p.press[1]-v)<.62||hypot(p.x-u,p.z-v)<.5))return true
    if(abs(p.x-u)<bodyRoom&&abs(p.z-v)<bodyRoom&&hypot(p.x-u,p.z-v)<bodyRoom&&stands(p))return true
  }
  return false
}
// The same people and things for somebody who rides or drives, see
// ride-footpaths.js. Walkers count here too: nobody rides through them, as
// through no walker of the city. `thing(u,v)` knows what else stands there.
// A vehicle is as long as it is, so its nose counts, not only its middle. Only
// a step further into something is stopped: out of it every way is free, and
// nothing that rolls or walks into the player can hold them. No garbage.
export function createWheelRoom(g,site,people,thing){
  const o=site.world([0,0]),x0=o.x,z0=o.z,c=cos(site.yaw),s=sin(site.yaw)
  let fu=0,fv=0,half=0,r=0,wide=0
  function bodies(u,v){
    let deep=0
    const y=g.pos.y||0,reach=half+wide
    for(const p of people){
      const a=p.x-u,b=p.z-v
      if(abs(a)>reach||abs(b)>reach||abs((p.y||0)-y)>1.2)continue
      const l=max(-half,min(half,a*fu+b*fv)),m=a-fu*l,n=b-fv*l
      if(m*m+n*n<wide*wide)deep+=wide-Math.sqrt(m*m+n*n)
    }
    return deep
  }
  function things(u,v){
    let n=0
    const long=half+r*.8,k=max(1,Math.ceil(long/.7)),side=r*.6
    for(let i=-k;i<=k;i++)for(let j=-1;j<=1;j++){const a=long*i/k,b=side*j;if(thing(u+fu*a-fv*b,v+fv*a+fu*b))n++}
    return n
  }
  return (x,z,radius)=>{
    const a=x-x0,b=z-z0,u=a*c-b*s,v=a*s+b*c,p=g.pos.x-x0,q=g.pos.z-z0,pu=p*c-q*s,pv=p*s+q*c
    r=radius;wide=r+.24;half=max(0,(g.body?.l||0)/2-r);fu=-sin(g.yaw-site.yaw);fv=-cos(g.yaw-site.yaw)
    const deep=bodies(u,v);if(deep>0&&deep>bodies(pu,pv)+1e-4)return true
    const n=things(u,v);return n>0&&n>things(pu,pv)
  }
}
