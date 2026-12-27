// People sit down, queue up and take their places without looking whether the
// player stands there. Every direction would then count as blocked, and the
// player could not walk away. So an obstacle around the player never holds
// anybody: every step is free until the player is out of it. Who does nothing
// steps aside without being asked, to the nearest free spot.
const {hypot,sin,cos,min,PI}=Math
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
