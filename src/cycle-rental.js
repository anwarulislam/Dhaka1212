import {places,projection} from './city.js'
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const fare=20,refund=10
export const cycleSlots=[-.96,0,.96]
const paint=[0x1466bb,0x00a477,0xe66519]
function fleet(id){
  return cycleSlots.map((_,i)=>{
    const number=String(id).padStart(2,'0')+'ABC'[i]
    return {number,paint:paint[i],payload:'dhaka1212:cycle/'+number}
  })
}

// Local +Z points away from the building towards the kerb. Only the rack
// occupies pavement. Both the mapped arrival and the launch are on asphalt.
export function dockPoint(dock,x,z){
  return {x:dock.x+dock.cos*x+dock.sin*z,z:dock.z-dock.sin*x+dock.cos*z}
}
function lateral(dock,p){return (p.x-dock.x)*dock.cos-(p.z-dock.z)*dock.sin}
function depth(dock,p){return (p.x-dock.x)*dock.sin+(p.z-dock.z)*dock.cos}
// Walkers already have scheduled stops on a straight segment of pavement.
// Bend their walking line around the rack without replacing their schedule.
export function avoidRack(dock,p,path){
  if(!dock||Math.abs(p.x-dock.x)>5||Math.abs(p.z-dock.z)>5)return false
  const u=lateral(dock,p),v=depth(dock,p)
  if(Math.abs(u)>4||v>3.75||v< -1.52)return false
  if(path.half&&Math.abs(path.dx*dock.sin+path.dz*dock.cos)>.68){
    if(Math.abs(u)>1.94)return false
    const t=Math.min(1,(3.75-v)/2.6)
    const shift=((u<0?-1:1)*1.94-u)*t*t*(3-2*t)
    p.x+=dock.cos*shift;p.z-=dock.sin*shift
  }else{
    if(v>=1.29)return false
    const t=Math.min(1,(4-Math.abs(u))/2.22)
    const shift=(1.29-v)*t*t*(3-2*t)
    p.x+=dock.sin*shift;p.z+=dock.cos*shift
  }
  return true
}
const overlaps=(p,q)=>d2(p,q)<(q.type==='bed'?4:q.type==='pole'||q.type==='tree'||q.type==='palm'?2.5:3)**2
function locate(city,origin,doors){
  // Keep the street the player was shown on arrival whenever possible.
  const nearby=city.nearby(origin.x,origin.z,175).filter(e=>e.length>17)
    .map(e=>projection(origin.x,origin.z,e)).sort((a,b)=>a.distance-b.distance)
  const edges=[projection(origin.x,origin.z,origin.edge),...nearby.filter(p=>p.edge!==origin.edge)]
  for(const {edge:e,t} of edges){
    if(e.length<16)continue
    const dx=e.dx/e.length,dz=e.dz/e.length
    const sign=dx*Math.sin(origin.yaw)+dz*Math.cos(origin.yaw)>0?-1:1
    const props=city.streetProps?.(e)||[]
    // Leave the corners of major crossroads clear for traffic officers.
    const margin=node=>node.links.length<3?7:Math.max(7,...node.links.map(l=>l.width*.5+4.15))
    const low=margin(e.start),high=e.length-margin(e.end)
    if(low>high)continue
    const tested=new Set()
    for(const shift of [9,13,5,-6,-10,17,-15,22,-20,28,-26,36,-36,50,-50,0]){
      const step=Math.max(low,Math.min(high,t*e.length+sign*shift))
      if(tested.has(step))continue
      tested.add(step)
      const x=e.start.x+step*dx,z=e.start.z+step*dz
      for(const side of [sign,-sign]){
        const sin=-dz*side,cos=dx*side,offset=e.width*.5+1.07
        const p={x:x-sin*offset,z:z-cos*offset,sin,cos,yaw:Math.atan2(sin,cos)}
        if(props.some(q=>overlaps(p,q))||doors.some(q=>d2(q,p)<14))continue
        if(city.reserved?.(p.x,p.z,1.8)||city.isWater(p.x,p.z))continue
        const clear=[-1.54,0,1.54].every(u=>{
          const a=dockPoint(p,u,0),b=dockPoint(p,u,2.35)
          return !city.surface(a.x,a.z,.45)&&city.surface(b.x,b.z,-.45)?.edge===e
        })
        if(!clear)continue
        // A perpendicular road or alley can have props on this sidewalk.
        if(city.streetProps&&city.nearby(p.x,p.z,12).some(edge=>
          edge!==e&&projection(p.x,p.z,edge).distance<13&&city.streetProps(edge).some(q=>overlaps(p,q))))continue
        return p
      }
    }
  }
}
export function cycleDocks(city,shops=[]){
  const doors=shops.map(s=>s.door).filter(Boolean)
  return places.flatMap(({id:district,name})=>{
    const origin=city.spawn(district)
    const p=origin&&locate(city,origin,doors)
    if(!p)return []
    const id=district+1
    const target={...dockPoint(p,0,2.7),yaw:p.yaw,name:name+' · Bicycle hire',dock:id}
    return [{...p,id,district,name,target,bikes:fleet(id)}]
  })
}
function closestSlot(dock,p){
  const u=lateral(dock,p)
  return u<-.48?0:u>.48?2:1
}
function launch(g,dock){
  // The rack sits on the rider's left. Prefer a parallel start just off
  // the kerb, avoiding stock cars, moving buses and the previous vehicle.
  const traffic=[...g.traffic.parked,...(g.traffic.drivers||[]).filter(c=>c.active&&c.rig.visible)]
  for(const v of [1.81,2.95,4.16]){
    for(const u of [0,1.6,-1.6,3.2,-3.2]){
      const p=dockPoint(dock,u,v)
      if(!g.city.surface(p.x,p.z,-.37))continue
      if(traffic.some(c=>{
        const dx=p.x-c.pos.x,dz=p.z-c.pos.z
        return Math.abs(dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw))<c.w/2+.63&&
          Math.abs(dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw))<c.l/2+1.1
      }))continue
      return {...p,yaw:dock.yaw-Math.PI/2}
    }
  }
}
const distanceLabel=d=>d>999?(d*.001).toFixed(1)+' km':Math.round(d)+' m'
export function cycleRental(g,docks,build,release){
  let rental=null,ticket=0,origin,bay,cycle
  function nearest(point=g.pos){
    let best,r=Infinity
    for(const d of docks){
      const gap=d2(d,point)
      if(gap<r){best=d;r=gap}
    }
    return best
  }
  function blocked(x,z){
    for(const dock of docks){
      if(Math.abs(x-dock.x)>2||Math.abs(z-dock.z)>2)continue
      if(Math.abs(lateral(dock,{x,z}))<1.72&&Math.abs(depth(dock,{x,z}))<1.14)return true
    }
    return false
  }
  function offer(){
    if(g.knockedOut||g.onBoat||g.onTrain||g.shops?.inside||g.transit?.riding||g.friend?.riding||
      g.flight?.active||g.landmarks?.remote||g.seat||g.outings?.busy||g.alap?.busy||
      g.takeover?.busy||g.delivery||g.traffic.patrol?.detained||g.pos.y>.75||g.heat)return
    const riding=rental&&g.body===rental
    if(g.type!=='foot'&&!riding)return
    const d=nearest()
    if(!d||d2(g.pos,d)>(riding?5.3:3.7)**2||depth(d,g.pos)<-.24)return
    if(!rental)return {kind:'scan',dock:d,slot:closestSlot(d,g.pos)}
    if(!riding&&d2(rental.pos,d)>5.3**2){
      if(d2(rental.pos,g.pos)<3.1**2)return
      return {kind:'find',dock:d}
    }
    return {kind:riding&&Math.abs(g.speed)>1?'stop':'return',dock:d}
  }
  function prompt(){
    const a=offer()
    if(!a)return
    if(a.kind==='scan')return ['E','Scan cycle '+a.dock.bikes[a.slot].number+' · ৳'+fare]
    if(a.kind==='stop')return ['Space','Brake to return cycle']
    if(a.kind==='find')return ['E','Locate your rented cycle']
    return ['E','Return cycle · +৳'+refund]
  }
  function interact(){
    const a=offer()
    if(!a)return false
    const {dock,slot}=a
    if(a.kind==='stop'){g.alert('Stop beside the cycle rack');return true}
    if(a.kind==='find'){
      const {x,z}=rental.pos
      g.waypoint={x,z,name:'Cycle '+cycle.number,cycle:cycle.number}
      g.pathTime=0
      g.alert('Your cycle · '+distanceLabel(Math.sqrt(d2(g.pos,rental.pos)))+' · follow the amber route')
      return true
    }
    if(a.kind==='return'){
      if(g.body===rental)g.toFoot()
      const index=g.traffic.parked.indexOf(rental)
      if(index!==-1)g.traffic.parked.splice(index,1)
      if(g.lastRide===rental)g.lastRide=null
      if(g.waypoint?.cycle===cycle.number)g.waypoint=null
      // Rebalance the two racks. A returned bike keeps its own number and
      // colour, even after a one-way rental to a different neighbourhood.
      if(dock!==origin){
        const other=closestSlot(dock,g.pos)
        origin.bikes[bay]=dock.bikes[other]
        dock.bikes[other]=cycle
      }else origin.bikes[bay]=cycle
      release(rental)
      rental=origin=cycle=null
      g.cash+=refund;g.saveWallet?.()
      g.alert('Docked · '+dock.name+' · ৳'+refund+' returned')
      return true
    }
    if(g.cash<fare){g.alert('Bicycle hire costs ৳'+fare);return true}
    const bike=dock.bikes[slot],token=++ticket
    g.scanner.open({payload:bike.payload,title:'Chaka · Cycle '+bike.number,
      caption:dock.name+' · ৳20 to ride. Get ৳10 back at any rack before leaving free roam.',
      confirm:'Unlock for ৳'+fare,
      onScan(payload){
        if(token!==ticket||payload!==bike.payload)return
        ticket++
        const now=offer()
        if(now?.kind!=='scan'||now.dock!==dock||now.slot!==slot||dock.bikes[slot]!==bike)return
        if(g.cash<fare){g.alert('You need ৳'+fare+' to ride');return}
        const start=launch(g,dock)
        if(!start){g.alert('Road busy · wait for a gap and scan again');return}
        const car=build(bike,start)
        g.clearKeys?.()
        g.mountVehicle(car)
        rental=car;origin=dock;bay=slot;cycle=bike
        dock.bikes[slot]=null
        g.cash-=fare;g.saveWallet?.()
        g.alert('Cycle '+bike.number+' · W pedal · Shift sprint · F step off',3.6)
      }})
    return true
  }
  return {docks,nearest,blocked,prompt,interact,
    get rental(){return rental},
    get objective(){
      if(!rental||g.waypoint||g.delivery||g.shops?.inside||g.landmarks?.remote)return null
      if(g.body===rental){
        const d=nearest()
        return ['Chaka · '+d.name+' rack · '+distanceLabel(Math.sqrt(d2(d,g.pos))),'W pedal · Shift sprint · E at any rack for ৳10']
      }
      if(g.type==='foot'&&d2(g.pos,rental.pos)<10)return ['Cycle '+cycle.number,'F to ride again · E at any rack to return']
      return null
    },
    reset(){
      ticket++
      if(rental)rental.obj.userData.disposeCycle?.()
      rental=origin=cycle=null
      for(const d of docks)d.bikes=fleet(d.id)
    }}
}
