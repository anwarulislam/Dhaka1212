// The platform frame always faces the same way as the train, even on the
// southbound side. Local x measures distance from the viaduct centre.
export const platformHeight=9.865
export const doorReach=2.26
export const liftZ=-23.5
const clamp=x=>Math.max(0,Math.min(1,x))

export function platformAt(station,sign,arrived=false){
  const yaw=station.yaw+(sign<0?Math.PI:0),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(u,v)=>({x:station.x+c*u+s*v,z:station.z-s*u+c*v})
  const local=(x,z)=>[(x-station.x)*c-(z-station.z)*s,(x-station.x)*s+(z-station.z)*c]
  function walkable(x,z){
    const [u,v]=local(x,z)
    // Stop short of screen doors, bench fronts, the lift and end barriers.
    return u>=4.48&&u<=7.01&&Math.abs(v)<=34.7&&!(u>6.41&&Math.abs(v-liftZ)<1.7)
  }
  function door({x,z}){
    const [u,v]=local(x,z)
    return u<6.52&&Math.abs(v)<=doorReach
  }
  function exit({x,z}){
    const [u,v]=local(x,z)
    return Math.abs(v-liftZ)<2.4&&u>4.88
  }
  // Braking distance eases to zero before either set of doors opens.
  function advance(dt){
    this.elapsed=Math.min(5,this.elapsed+dt)
    this.at=station.at-sign*22*Math.pow(1-clamp(this.elapsed/3),2)
    const f=clamp((this.elapsed-3.26)/1.1)
    this.open=f*f*(3-2*f)
  }
  const waiting={station,sign,yaw,local,world,walkable,door,exit,advance,
    spawn:world(5.87,arrived?3.85:12.45),elapsed:arrived?5:0,exterior:false}
  waiting.advance(0)
  return waiting
}
