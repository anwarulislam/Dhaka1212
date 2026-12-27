// A visit to a metro station: where the feet are, whether the gate opens, and
// the train that serves the platform. No Three.js, so it can be tested alone.
import {piers} from './metro-corridor.js'
import {clamp,smooth} from './metro-geometry.js'
import {gateLine,lift,pavement,pitch,platformOver,settle,standing,stationAreas,stationPlan} from './metro-plan.js'
import {doorways} from './metro-models.js'
import {nextTrain,running,trains} from './metro-timetable.js'

const rooms=new Map()
export function stationRooms(station){
  if(!rooms.has(station.id)){
    const plan=stationPlan(station,piers.filter(p=>Math.abs(p.at-station.at)<80&&!p.legs))
    rooms.set(station.id,{plan,areas:stationAreas(plan)})
  }
  return rooms.get(station.id)
}
export const platformHeight=station=>station.level+platformOver
// Trains keep left, and the platforms lie outside the tracks: southbound
// passengers stand on the side that has the train on their right.
export const sideOf=(station,sign)=>sign*station.end

// Which car and door is in front of a place along the platform.
const carAt=(w,side)=>clamp(Math.round(2.5-w*side/pitch),0,5)
export const doorAt=(car,side,door=2)=>side*((2.5-car)*pitch+doorways[door])
export const boardingCar=3

// The train of one platform while somebody waits there. It takes over from
// the passing trains of the timetable and goes back to them afterwards.
const from=355,fast=40,braking=6,brakeWay=fast*braking/2,coast=(from-brakeWay)/fast
export const approach=coast+braking,departure=18,gap=7,stay=20
const pull=2*from/departure**2
export const still=t=>t<coast?from-fast*t:brakeWay*(1-clamp((t-coast)/braking,0,1))**2
export function platformTrain(station,sign,clock,{phase,after=0,late=0}={}){
  const s={station,sign,side:sideOf(station,sign),phase:phase||'gap',t:after,at:station.at,open:0,held:0,drawn:true,exterior:false}
  const served=clock=>running(nextTrain(clock,station,sign))
  if(!phase&&clock&&!served(clock))s.phase='closed'
  else if(!phase&&clock){
    // Somebody may come up while a train is already standing or on its way.
    let best=Infinity
    trains.visible(clock,sign,station.at-from,station.at+from,(at,time)=>{
      const left=(station.at-at)*sign,score=left===0?0:left>0?left:from-left*2
      if(score>=best)return
      best=score
      if(left===0){s.phase='stand';s.t=3}
      else if(left>0){s.phase='in';s.t=left>brakeWay?(from-left)/fast:coast+braking*(1-Math.sqrt(left/brakeWay))}
      else{s.phase='out';s.t=Math.sqrt(-2*left/pull)}
    })
    if(best===Infinity){s.phase='gap';s.t=gap-late}
  }
  s.place=()=>{
    s.open=0
    if(s.phase==='in')s.at=station.at-sign*still(s.t)
    else if(s.phase==='out')s.at=station.at+sign*pull*s.t*s.t/2
    else if(s.phase==='stand'){
      s.at=station.at
      s.open=smooth(clamp(Math.min((s.t-.7)/1.1,(stay+s.held-1-s.t)/1.1),0,1))
    }else s.at=station.at-sign*from
  }
  // `boarding`: somebody is at the doors, and the driver waits for them.
  s.advance=(dt,clock,boarding=false)=>{
    for(let left=dt;left>1e-6;){
      const end={in:approach,stand:stay+s.held,out:departure,gap,closed:Infinity}[s.phase]
      if(s.phase==='closed'){
        if(clock&&served(clock)){s.phase='in';s.t=0;continue}
        break
      }
      if(s.phase==='stand'&&boarding&&s.held<25&&stay+s.held-s.t<3)s.held+=dt
      const step=Math.min(left,end-s.t);s.t+=step;left-=step
      if(s.t>=end-1e-6){
        s.phase={in:'stand',stand:'out',out:'gap',gap:'in'}[s.phase];s.t=0;s.held=0
        if(s.phase==='in'&&clock&&!served(clock))s.phase='closed'
      }
    }
    s.place()
  }
  // Seconds until the doors of the next train open.
  s.wait=()=>s.phase==='in'?approach-s.t+1:s.phase==='gap'?gap-s.t+approach+1:s.phase==='out'?departure-s.t+gap+approach+1:s.phase==='stand'&&s.open<.95&&s.t<3?1.8-s.t:s.phase==='closed'?Infinity:s.t>stay+s.held-2?departure+gap+approach:0
  s.place()
  return s
}

// `street(x,z)` says whether the pavement of the city is walkable there.
export function visitStation(station,street=()=>false){
  const {plan,areas}=stationRooms(station),{hub,line,floor}=plan,at={},wall=8.2
  const v={station,plan,areas,x:NaN,z:NaN,p:0,w:0,y:pavement,zone:'pad',side:0,gate:plan.gates[0],
    paid:false,ticket:null,lane:-1,swing:0,passed:0,outside:false,service:null}
  // Without a ticket the gates stay shut for people who come in. Whoever is
  // on the way out can always pass.
  const barred=area=>area.zone==='lane'&&!v.paid&&!v.ticket
  const find=(x,z,y,slack=0)=>standing(areas,x,z,y,at,slack,barred)
  const onStreet=()=>v.zone==='pad'||v.zone==='street hall'
  function note(area){
    v.zone=area.zone;v.gate=area.gate??v.gate
    if(area.side)v.side=area.side
  }
  function here(x,z){
    v.x=x;v.z=z;[v.p,v.w]=hub.local(x,z)
  }
  v.walkable=(x,z)=>!!find(x,z,v.y,.2)||onStreet()&&street(x,z)
  v.height=(x,z)=>find(x,z,v.y,.2)?at.y:v.y
  v.local=hub.local;v.world=hub.world
  // Bring somebody to a spot of the plan, see `spots`.
  v.enter=spot=>{
    v.y=spot.y;here(spot.x,spot.z)
    if(find(spot.x,spot.z,spot.y))note(at.area)
    v.paid=v.zone==='platform'||v.zone==='hall paid'
    return spot
  }
  // After every step: back from the walls, up the stairs, through the gate.
  v.follow=(pos,dt)=>{
    v.passed=0
    if(find(pos.x,pos.z,v.y)){v.y=at.y;note(at.area)}
    // Along the pavement in front of the building nothing holds anybody back.
    else if(v.zone==='pad'&&street(pos.x,pos.z)&&v.gate.local(pos.x,pos.z)[1]<0){v.outside=true;return v}
    else{
      const back=settle(areas,pos.x,pos.z,v.y,barred)
      if(back&&Math.hypot(back.x-pos.x,back.z-pos.z)<.45){pos.x=back.x;pos.z=back.z;v.y=back.y;note(back.area)}
      else if(onStreet()){v.outside=true;return v}
    }
    here(pos.x,pos.z)
    v.outside=v.zone==='pad'&&v.gate.local(pos.x,pos.z)[1]<-1.25
    // The lane in front, and a hand that guides through the narrow part.
    const near=Math.abs(v.w-line)
    v.lane=-1
    if(v.y>pavement+1&&v.y<floor+.5&&near<2.4){
      let d=.75
      for(const [i,q] of gateLine.lanes.entries())if(Math.abs(v.p-q)<d){d=Math.abs(v.p-q);v.lane=i}
      if(v.lane>=0&&(v.paid||v.ticket)){
        const to=hub.world(v.p+clamp(gateLine.lanes[v.lane]-v.p,-1.4*dt,1.4*dt),v.w)
        if(find(to.x,to.z,v.y)){pos.x=to.x;pos.z=to.z;here(to.x,to.z)}
      }
    }
    const aim=v.lane>=0&&near<1.9&&(v.paid||v.ticket)?1:0
    v.swing=aim>v.swing?Math.min(aim,v.swing+dt*3.4):Math.max(aim,v.swing-dt*2.2)
    // Passing the line is what counts, not standing before it.
    if(v.zone==='hall paid'&&!v.paid){v.paid=true;v.passed=1}
    else if(v.zone==='hall free'&&v.paid){v.paid=false;v.passed=-1}
    return v
  }
  // Which lift door is within reach, and where it goes.
  v.lift=()=>{
    if(v.zone==='landing'||v.zone==='bridge'&&v.gate.local(v.x,v.z)[1]>0)return 'street'
    if((v.zone==='hall paid'||v.zone==='platform')&&Math.abs(v.w-(lift.from+lift.to)/2)<1.15&&Math.abs(v.p)>lift.face-1.5)
      return v.zone==='platform'?'exit':'platform'
    return null
  }
  v.machine=()=>{
    if(onStreet())return true
    return v.zone==='hall free'&&(Math.abs(v.p)>wall-2.1&&v.w<line+6.2||v.w<line+2.7)
  }
  // The open door in front of the player, if any.
  v.door=()=>{
    const s=v.service
    if(!s||s.open<.92||v.zone!=='platform'||v.side!==s.side||Math.abs(v.p)>6.4)return null
    // One door of the train stands opposite the lift. The closer one counts.
    if(v.lift()&&lift.face-Math.abs(v.p)<Math.abs(v.p)-4.5)return null
    const car=carAt(v.w,s.side),middle=s.side*(2.5-car)*pitch
    return doorways.some(d=>Math.abs(v.w-middle-d)<1.05)?{car}:null
  }
  return v
}
// Places used when somebody is brought here instead of walking.
const shaft=(lift.from+lift.to)/2
export const spots={
  landing:(plan,q)=>({...q.at(q.top,1.3),y:plan.floor}),
  hall:(plan,q)=>({...q.at(q.top,-q.reach-.6),y:plan.floor}),
  platform:(plan,side,w=doorAt(boardingCar,side))=>({...plan.hub.world(side*5.8,w),y:plan.platform}),
  // Close enough to the edge that an open door comes before the lift.
  liftTop:(plan,side)=>({...plan.hub.world(side*5.3,shaft),y:plan.platform})
}
// The way somebody looks from one point to another.
export const facing=(from,to)=>Math.atan2(from.x-to.x,from.z-to.z)
