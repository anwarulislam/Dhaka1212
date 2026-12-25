import {compileSite} from './landmark-kit.js'
import {createWalker} from './streetlife-people.js'
import {createVehicle} from './vehicles.js'
import {yard} from './moholla-play.js'
import {homesAt,eligible,offers} from './moholla-state.js'
import {lane,homeExtras,lecture,lakeside} from './moholla-places.js'

// Only stream the nearest interior or Lane 12. Reuse the same walker rigs
// for successive shifts, and keep furnishings outside the static parcel.
export function district(g,scene){
  const reserved=g.city.reserved
  g.city.reserved=(x,z,r=0)=>yard.contains(x,z,r)||reserved?.(x,z,r)
  const pool=[],rides=new Map()
  let site,chunk,revision,level=0,waterUntil=0,people=[]
  function release(){
    for(const p of people)p.removeFromParent()
    for(const car of rides.values())car.removeFromParent()
    people=[]
    chunk?.dispose()
    chunk=revision=site=undefined;level=0
  }
  function reset(){release();waterUntil=0}
  function show(a,dep,y,build){
    if(site===a&&dep===revision)return
    release()
    const bodies=[]
    site=a;revision=dep;level=y
    chunk=compileSite({x:a.x,z:a.z,yaw:a.yaw,name:'পাড়া · '+a.name,build:b=>{
      const cast=(x,z,yaw,model,h=0)=>{b.person(x,z,yaw,h);bodies.push(model)}
      build(b,cast)
    }})
    chunk.node.position.y=y
    scene.add(chunk.node)
    for(const [i,p] of chunk.people.entries()){
      const model=bodies[i]
      let actor=pool.find(m=>m.userData.mohollaId===model&&!m.parent)
      if(!actor){
        actor=createWalker(model)
        actor.userData.mohollaId=model
        pool.push(actor)
      }
      actor.position.set(p.x,p.y,p.z)
      actor.rotation.y=p.yaw+Math.PI
      people.push(actor)
      chunk.node.add(actor)
    }
  }
  function update(dt){
    const a=g.landmarks.current,m=g.ledger?.moholla
    if(!m||!g.outings?.portfolio||!g.clock||g.landmarks.remote){release();return}
    if(Math.hypot(g.pos.x-yard.x,g.pos.z-yard.z)<(site===yard?131:107)){
      const units=g.ledger.units,ride=g.outings.portfolio.garage[m.vehicle]
      const guest=g.ledger.book[m.guest]
      const family=!!g.lane?.staged
      const event=!family&&(m.party||m.partyDay===g.clock.ordinal)
      const k=[m.lot,m.tenant,units.tong?.level,units.tong?.staff,units.kitchen?.level,units.kitchen?.staff,m.party,m.partyStep,event,family,m.vehicle,ride?.paint,Math.round((ride?.dirt||0)*8),!!ride].join('/')
      if(k!==revision||site!==yard){
        const view=family?{...m,party:'lane'}:event&&!m.party?{...m,party:m.lastParty,partyStep:3}:m
        show(yard,k,0,(b,cast)=>lane(b,view,units,ride,cast,guest?3+guest.id:6))
        if(!rides.has(m.vehicle)){
          const car=createVehicle(m.vehicle,offers[m.vehicle].paint,true)
          car.userData.setRider?.(false)
          car.position.set(15.301,.082,6.73);car.rotation.y=pi
          rides.set(m.vehicle,car)
        }
        const car=rides.get(m.vehicle)
        car.userData.setPaint?.(ride?.paint??offers[m.vehicle].paint)
        car.userData.setDirt?.(ride?.dirt??.8)
        chunk.node.add(car)
      }
    }else if(a?.home&&g.pos.y>3&&eligible(g,a.home)){
      const home=homesAt[a.home],tier=m.furniture[a.home],water=g.time<waterUntil
      show(a,tier+':'+water,home.level,b=>homeExtras(b,home,tier,water))
      if(water)chunk.move('water',0,-(g.time*3%.217),0)
    }else if(a?.id==='curzon'&&m.lesson<3)show(a,m.lesson+':'+m.studied,0,(b,cast)=>lecture(b,m,cast))
    else if(a?.id==='sarobar'&&m.invite)show(a,m.invite,0,(b,cast)=>lakeside(b,m.invite,cast))
    else if(site)release()
    if(!people.length)return
    const [x,z]=site.local(g.pos.x,g.pos.z)
    for(const actor of people){
      const p=actor.position
      if(Math.hypot(x-p.x,z-p.z)>36)continue
      actor.userData.travel(0,dt,g.time,0)
      if(Math.hypot(x-p.x,z-p.z)<3.4)actor.rotation.y=Math.atan2(p.x-x,p.z-z)
    }
  }
  function blocked(x,z){
    if(!chunk||Math.abs(g.pos.y-level)>1.04)return false
    const [u,v]=site.local(x,z)
    if(chunk.blocks.height(u,v,0,.235)!==null)return false
    // Opening a stall or fitting the apartment can introduce a new
    // obstacle at the player's feet. Always let them step clear.
    const [px,pz]=site.local(g.pos.x,g.pos.z)
    return chunk.blocks.height(px,pz,0,.235)!==null
  }
  return {reset,update,blocked,shower(){waterUntil=g.time+6}}
}
const pi=Math.PI
