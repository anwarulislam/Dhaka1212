// Local river axes follow the long edge of the Sadarghat pontoon.
// u increases upriver, v increases towards Keraniganj on the opposite bank.
const c=Math.cos(2.63),s=Math.sin(2.63)
export const channel=(u,v)=>({x:922+c*u-s*v,z:6062-s*u-c*v})
export const along=({x,z})=>({u:(x-922)*c-(z-6062)*s,v:-(x-922)*s-(z-6062)*c})
export const bearing=(from,to)=>Math.atan2(from.x-to.x,from.z-to.z)
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const cruiseSeconds=35, raceSeconds=96, fare=25, prize=560
export const course=[[51,71],[132,132],[293,88],[445,54],[525,119],[344,164],[161,82],[52,74]].map(p=>channel(...p))
export const slip=channel(51,24)
export function onJetty(x,z,margin=0){
  const {u,v}=along({x,z})
  return Math.abs(u-100)<2.48+margin&&v>=213-margin&&v<=228.35+margin
}
export function landing(city){
  // Use the embankment pavement before falling back to the street centre.
  // The riverside sidewalk on this OSM segment is about 2.4 m wide.
  for(let i=0;i<8;i++){
    const p=channel(100,228.7+i*.25)
    if(city.surface(p.x,p.z,2.44)&&!city.isWater(p.x,p.z))return p
  }
  const p=channel(100,232),q=city.nearest(p.x,p.z)
  return {x:q.x,z:q.z}
}
export function crossing(t,back=false){
  // Constant-speed middle with easing near each boarding point.
  const a=Math.max(0,Math.min(1,t/cruiseSeconds))
  const f=back?1-a:a,k=f<.15?f*f/.3:f>.85?.85-(1-f)*(1-f)/.3:f-.075
  const v=k/.85
  const point=phase=>channel(51+49*phase+15*Math.sin(Math.PI*phase),9+194*phase)
  const p=point(v),q=point(v+(back?-.001:.001))
  return {...p,yaw:bearing(p,q),speed:distance(q,p)*1000*Math.min(1,a/.15,(1-a)/.15)/(.85*cruiseSeconds)}
}
export function navigable(city,p){
  const {u,v}=along(p)
  if(u< -714||u>736||v< -60||v>462)return false
  // Solid pontoons, launch hulls and the narrow landing on the far bank.
  if((Math.abs(u)<46&&v<49)||(Math.abs(u)<60&&v<-.8)||(Math.abs(u-100)<7.5&&v>213))return false
  return city.isWater(p.x,p.z)&&city.isWater(p.x+3.5,p.z)&&city.isWater(p.x-3.5,p.z)
    &&city.isWater(p.x,p.z+3.5)&&city.isWater(p.x,p.z-3.5)&&!city.surface(p.x,p.z,1.45)
}
export function motorState(){
  const yaw=bearing(slip,course[0])
  return {...slip,yaw,heading:yaw,speed:0,steer:0,hit:0}
}
export function steerBoat(city,p,dt,keys){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  const gas=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')
  const turn=down('KeyA','ArrowLeft')-down('KeyD','ArrowRight')
  const brake=keys.has('Space'),boost=down('ShiftLeft','ShiftRight')
  // Substeps keep the bow clear of the mapped banks even on slower phones.
  const n=Math.max(1,Math.ceil(dt*65)),h=dt/n
  p.hit=Math.max(0,p.hit-dt)
  for(let j=0;j<n;j++){
    p.steer+=(turn-p.steer)*(1-Math.exp(-h*9.5))
    p.speed+=h*gas*(gas*p.speed<0?17:gas<0?6:boost?13:9)
    p.speed*=Math.exp(-h*(brake?4.2:.182+.018*Math.abs(p.speed)+(gas===0?.51:0)))
    p.speed=Math.max(-5.4,Math.min(21.9,p.speed))
    const power=Math.min(1,Math.abs(p.speed)/20)
    p.yaw=wrap(p.yaw+p.steer*h*(p.speed<-.45?-1:1)*(1.15+.4*power)*(brake?1.26:1))
    p.heading=wrap(p.heading+wrap(p.yaw-p.heading)*(1-Math.exp(-h*(9-power*3.51))))
    const dx=-Math.sin(p.heading)*p.speed*h,dz=-Math.cos(p.heading)*p.speed*h
    if(navigable(city,{x:p.x+dx,z:p.z+dz})){p.x+=dx;p.z+=dz}
    else{
      if(Math.abs(p.speed)>3)p.hit=.72
      if(navigable(city,{x:p.x+dx,z:p.z}))p.x+=dx
      else if(navigable(city,{x:p.x,z:p.z+dz}))p.z+=dz
      p.speed*=Math.exp(-h*28)
    }
  }
}
