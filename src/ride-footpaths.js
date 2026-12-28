import {inferred} from './dhaka-junctions.js'
import {accessible,closest,obstructed} from './routes.js'

// Free-roam kerbs use the same dimensions as the streamed paving mesh.
// Keep city.surface and its callers' road widths independent of vehicle access.
export const footpathWidth=2.74,footpathHeight=.128
export const ridingWidth=footpathWidth-.06 // Leave room for the waterside rail.

// Local axle offsets and wheel radii in vehicle-streetbike and cycle-rider.
const motor={front:.708,rear:.709,wheel:.315},pedal={front:.55,rear:.55,wheel:.306}
const flat={height:0,pitch:0}
const furniture={bed:[.5,2.12],palm:[.5,1.01],cart:[.61,1.12],spice:[.61,1.37],tea:[.61,1.37]}
const directions=new WeakMap()

function axles(g){
  return g.rally?.active?null:g.body.type==='bike'?motor:g.body.type==='cycle'?pedal:null
}

function approaching(people,x,z,r,prev){
  for(const person of people){
    if(!person.visible)continue
    const p=person.position,d=(x-p.x)**2+(z-p.z)**2
    // A walker can step into stopping distance. Always allow retreat.
    if(d<(r+.32)**2&&d<(prev.x-p.x)**2+(prev.z-p.z)**2)return true
  }
  return false
}

export function median(city,hit,x,z){
  const {edge}=hit,dx=edge.dx/edge.length,dz=edge.dz/edge.length
  const side=(x-hit.x)*dz-(z-hit.z)*dx
  // Only a second carriageway makes a middle. A street that is one-way on the
  // map alone has ordinary pavements on both sides.
  if(!directions.has(city))directions.set(city,inferred(city))
  const dir=directions.get(city)(edge)
  if(dir)return side*dir<0
  // The traffic graph requires matching street names. Also guard narrow
  // gaps between parallel, unnamed carriageways where both pavements meet.
  for(const other of city.nearby(hit.x,hit.z,24)){
    if(other===edge||Math.abs(dx*other.dx+dz*other.dz)<.975*other.length)continue
    const u=other.start.x-hit.x,v=other.start.z-hit.z,across=u*dz-v*dx
    if(side*across<=0)continue
    const gap=Math.abs(across)-(edge.width+other.width)*.5
    if(gap<-.4||gap>2*footpathWidth)continue
    const along=-(u*other.dx+v*other.dz)
    if(along>=0&&along<=other.length**2)return true
  }
  return false
}

function clear(g,hit,x,z,r){
  // Projection clamps to street ends. Do not turn the round asphalt cap
  // of a dead end into a disc of invisible pavement.
  const {edge,t}=hit
  if(t===0&&edge.start.links.length===1||t===1&&edge.end.links.length===1)return false
  const {city}=g
  if(city.footpaths.solid(x,z,r)||g.cycles?.blocked(x,z)||g.lane?.blocked(x,z)||
     g.moholla?.blocked(x,z)||g.outings?.blocked?.(x,z))return false
  // Keep the paved edges of bridges, but never use the road band alone
  // as permission to ride into a lake beside a dry road.
  if(city.isWater(x,z)&&(!city.isWater(hit.x,hit.z)||!city.isWater(2*hit.x-x,2*hit.z-z)))return false
  const h=g.landmarks.height(x,z,g.pos.y,r)
  if(h===null||h>.35)return false
  for(const p of g.city.kerbProps){
    const dx=x-p.x,dz=z-p.z
    if(Math.abs(dx)>3||Math.abs(dz)>3)continue
    const size=furniture[p.type]
    if(size){
      if(Math.abs(dx*p.dz-dz*p.dx)<size[0]+r&&Math.abs(dx*p.dx+dz*p.dz)<size[1]+r)return false
    }else if(dx*dx+dz*dz<(r+(p.type==='tree'?.26:.18))**2)return false
  }
  return true
}

// A rolling tyre meets the top of a kerb just before its centre crosses
// the edge. Sample each axle so either end can climb first, even in reverse.
function contact(g,x,z,wheel){
  const hit=g.city.surface(x,z,ridingWidth-.14,.14)
  if(!hit)return
  const gap=hit.distance-hit.edge.width*.5
  if(gap<=-wheel)return 0
  if(gap>0&&!clear(g,hit,x,z,.14))return
  return tyreHeight(gap,wheel,footpathHeight)
}

function tyreHeight(gap,wheel,height){
  if(gap<=-wheel)return 0
  if(gap>=0)return height
  return Math.max(0,height+Math.sqrt(wheel*wheel-gap*gap)-wheel)
}

function pose(front,rear,ride,road){
  if(front===undefined||rear===undefined)return road?flat:undefined
  if(!front&&!rear)return flat
  const slope=(front-rear)/(ride.front+ride.rear)
  return {height:rear+ride.rear*slope,pitch:Math.asin(slope)}
}

// Only the mounted player's movement calls this. An undefined result blocks
// that step; a zero height is valid asphalt, including road bridges over water.
export function rideSurface(g,x,z,radius){
  const {city}=g
  // People and things of the districts that stand on or beside the road.
  if(g.living?.solid?.(x,z,radius))return
  const ride=axles(g)
  if(!ride)return city.surface(x,z,.04-radius)?flat:undefined
  const hit=city.surface(x,z,ridingWidth-radius,radius-.04)
  if(!hit)return
  const gap=hit.distance-hit.edge.width*.5
  if(gap<=-ride.rear-ride.wheel)return flat
  const road=gap<=.04-radius
  if(!road){
    if(median(city,hit,x,z)||!clear(g,hit,x,z,radius))return
    if(approaching(g.traffic.walkers,x,z,radius,g.pos))return
  }
  const sx=Math.sin(g.yaw),sz=Math.cos(g.yaw)
  const front=contact(g,x-sx*ride.front,z-sz*ride.front,ride.wheel)
  const rear=contact(g,x+sx*ride.rear,z+sz*ride.rear,ride.wheel)
  return pose(front,rear,ride,road)
}

// Story has 64 m paving slabs between 16 m roads on an 80 m grid.
// Outside the grid, keep the old limits on bridges, banks and approach roads.
function storyDistance(x,z,hit){
  if(hit.edge.bank||Math.abs(hit.z)>160)return
  if(Math.abs(x)>160&&Math.abs(z)>160)return
  if(Math.abs(x)>160&&Math.abs(z-Math.round(z/80)*80)<8)return
  if(Math.abs(z)>160&&Math.abs(x-Math.round(x/80)*80)<8)return
  return Math.max(Math.abs(hit.x-x),Math.abs(hit.z-z))
}

function storyContact(x,z,wheel,world){
  const distance=storyDistance(x,z,closest({x,z}))
  if(distance===undefined)return accessible(x,z,8)?0:undefined
  if(distance>10.18-.14||distance>8&&world.kerbBlocked(x,z,.14))return
  return tyreHeight(distance-8,wheel,.13)
}

export function storyRideSurface(g,x,z,radius,world,guests){
  if(obstructed(x,z,g.closed,radius))return
  const ride=axles(g)
  if(!ride)return accessible(x,z,8.07-radius)?flat:undefined
  const hit=closest({x,z}),distance=storyDistance(x,z,hit)
  if(distance===undefined)return accessible(x,z,8.07-radius)?flat:undefined
  if(distance<=8-ride.rear-ride.wheel)return flat
  const road=distance<=8.07-radius
  if(!road){
    // Project the closure check onto this street so a rider cannot skirt a
    // hartal or a flood by travelling down the raised pavement beside it.
    if(distance>10.18-radius||obstructed(hit.x,hit.z,g.closed,radius)||world.kerbBlocked(x,z,radius))return
    if(approaching(world.walkers,x,z,radius,g.pos)||approaching(guests,x,z,radius,g.pos))return
  }
  const sx=Math.sin(g.yaw),sz=Math.cos(g.yaw)
  const front=storyContact(x-sx*ride.front,z-sz*ride.front,ride.wheel,world)
  const rear=storyContact(x+sx*ride.rear,z+sz*ride.rear,ride.wheel,world)
  return pose(front,rear,ride,road)
}
