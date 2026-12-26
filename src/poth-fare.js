import * as T from 'three'
import {distance} from './foot-talk-life.js'
import {createWalker} from './streetlife-people.js'
import {pocket,visit} from './poth-state.js'
import {regionKey} from './para-life.js'

// A stopped, unoccupied public vehicle is already in the simulation. Never
// remove it from traffic or lock an owned ride to stage the conversation.
export function curbFare(g){
  const parked=g.traffic.parked.filter(c=>c.stock&&c.rig.visible&&!c.owned&&
    (c.type==='rickshaw'||c.type==='cng')&&distance(c.pos,g.pos)<63)
  for(const car of parked.sort((a,b)=>distance(a.pos,g.pos)-distance(b.pos,g.pos))){
    const area=g.city.district(car.pos)
    if(pocket(g.ledger.poth,area).fareDay===g.clock.ordinal)continue
    const road=g.city.nearest(car.pos.x,car.pos.z),e=road.edge
    const dx=e.dx/e.length,dz=e.dz/e.length
    const sign=Math.sign((car.pos.x-road.x)*dz-(car.pos.z-road.z)*dx)||1
    const off=sign*(e.width*.5+1.14)
    const at=t=>new T.Vector3(road.x+dz*off+dx*t,.133,road.z-dx*off+dz*t)
    const people=[at(-.97),at(.97)],center=at(0)
    if(people.some(({x,z})=>g.city.surface(x,z,.16)||!g.city.surface(x,z,2.24)||g.city.isWater(x,z)||
      g.city.reserved?.(x,z,.56)||g.shops?.sites.some(s=>distance(s.door,{x,z})<3)))continue
    const price=car.type==='cng'?145:65
    return {car,area,people,center,ask:price+25,offer:price-15}
  }
}
export function createFare(g,scene,photos){
  let fare,actors,checkAt=0
  function reset(){
    fare=null;checkAt=0
    if(actors)for(const a of actors)a.visible=false
  }
  function idle(){
    return !g.knockedOut&&!g.fighting&&!g.seat&&!g.heat&&!g.takeover?.busy&&!g.outings?.busy&&
      !g.alap?.busy&&!g.landmarks?.remote&&!g.shops?.inside&&!g.delivery&&!g.traffic.patrol?.detained&&g.pos.y<.55
  }
  function say(index,key,cue){
    fare.voice=index;fare.said=g.time
    g.alap?.stopChat?.();g.playLine?.(key,cue)
  }
  function update(dt,blocked){
    if(fare&&(!g.traffic.parked.includes(fare.car)||!fare.car.rig.visible||distance(g.pos,fare.center)>86||
      fare.done&&g.time-fare.done>4||blocked||fare.car.pos.distanceTo(fare.start)>.16))reset()
    if(!fare){
      if(blocked||g.time<checkAt||!idle())return
      checkAt=g.time+6
      fare=curbFare(g)
      if(!fare)return
      fare.start=fare.car.pos.clone()
      if(!actors){
        actors=[createWalker(9),createWalker(4)]
        for(const a of actors){scene.add(a);a.userData.protected=true}
      }
      for(const [i,a] of actors.entries()){
        a.position.copy(fare.people[i])
        a.rotation.y=Math.atan2(a.position.x-fare.center.x,a.position.z-fare.center.z)
        a.visible=true
      }
    }
    const close=distance(g.pos,fare.center)<7
    if(!fare.done&&!fare.mediation&&close&&g.type==='foot'&&idle()&&!fare.noticed&&!g.peopleVoices?.playing&&!g.mixer.areaSpeaking){
      fare.noticed=true
      say(1,'passenger',2)
      g.alert('ভাড়া বেশি!   ·   Passenger ৳'+fare.offer+'   /   Driver ৳'+fare.ask,3.6)
    }
    if(!fare.done&&!fare.mediation&&fare.noticed&&!fare.answered&&(g.time-fare.said)>3.45&&close&&idle()&&!g.mixer.areaSpeaking){
      say(0,'merchant',6);fare.answered=true
    }
    for(const [i,a] of actors.entries()){
      const speaking=fare.voice===i&&g.time-fare.said<3.35&&g.mixer.areaSpeaking
      const speech=speaking?g.placeSpeech?.(dt):undefined
      const elapsed=speaking?g.time-fare.said:(g.time+i*2.5)%5
      a.userData.idle(g.time+i)
      a.userData.social({time:g.time,attention:1,elapsed,speech,accent:speech?.accent??.38,
        gesture:fare.done?'happy':i?'ask':'upset'})
      if(!speech&&!fare.done)a.userData.talk(.18*Math.max(0,Math.sin(g.time*3+i*Math.PI)),g.time)
    }
  }
  function prompt(){
    if(!fare||fare.done||!idle()||g.type!=='foot'||distance(g.pos,fare.center)>3.2)return
    if(!fare.mediation)return ['E','Settle fare · ৳'+fare.offer+' or ৳'+fare.ask+'?']
    const d=fare.people.map(p=>distance(p,g.pos))
    if(Math.abs(d[1]-d[0])<.63)return ['E','Split the difference · ৳'+Math.round((fare.ask+fare.offer)/2)]
    return ['E',d[0]<d[1]?'Back the driver · ৳'+fare.ask:'Back the passenger · ৳'+fare.offer]
  }
  function interact(){
    if(!prompt())return false
    if(!fare.mediation){
      fare.mediation=true
      g.alert('Stand beside a person to back them, or between them to split the fare.',5)
      return true
    }
    const [a,b]=fare.people.map(p=>distance(p,g.pos))
    const compromise=Math.abs(a-b)<.63
    const price=compromise?Math.round((fare.ask+fare.offer)/2):a<b?fare.ask:fare.offer
    fare.done=g.time
    const first=visit(g.ledger.poth,fare.area,'fare',g.clock.ordinal)
    if(first){
      const key=regionKey(fare.area),zone=g.ledger.zones[key]??={good:0,bad:0,day:g.clock.ordinal}
      zone.good=Math.min(99,zone.good+(compromise?2:1))
      zone.day=g.clock.ordinal
      g.rep+=compromise?7:3
    }
    say(0,'merchant',5)
    const news=fare.area+' · A '+(fare.car.type==='cng'?'CNG':'rickshaw')+' fare dispute was settled at ৳'+price+'.'
    g.alap?.news(news)
    g.alert('মিটমাট  ·  Agreed ৳'+price+(first?'  ·  +'+(compromise?7:3)+' followers':''),3)
    const witness=g.traffic.walkers.find(w=>w.visible&&!w.userData.engaged&&!w.userData.witness?.record&&
      w.userData.local&&!w.userData.local.waiting&&!w.userData.local.listening&&!w.userData.local.path.half&&distance(w.position,fare.center)<9)
    if(witness)photos.request(witness,fare.center,'The fare was settled. Traffic is moving again.')
    g.saveWallet?.()
    return true
  }
  return {prompt,interact,update,reset,get current(){return fare}}
}
