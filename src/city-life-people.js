import * as T from 'three'
import {shopping} from './poth-market.js'
import {station,stations} from './poth-state.js'
import {personKey,restorePerson,routine} from './para-life.js'
import {districtStyle} from './district.js'
import {campusGear} from './human-campus.js'
import {awning,toAwning,injury} from './human-street.js'
import {createWalker} from './streetlife-people.js'
import {portraitDetail,resetPeopleDetail,updatePeopleDetail} from './people-detail.js'
import {passerby,residentSlot} from './foot-talk-life.js'
import {decalTexture} from './world.js'
import {clamp,delta} from './routes.js'
import {crossingState,checkCrossing} from './dhaka-crossing.js'
import {onMedian} from './median.js'

const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const sqdist=(x,z,p)=>(x-p.x)**2+(z-p.z)**2

// Choose the margin by the width of the *cross street*, so sidewalk walkers
// can pause at a corner instead of turning in the middle of traffic.
function margin(graph,node){
  const links=graph.links(node)
  if(links.length<3)return 1.1
  let result=3
  for(const e of links)result=Math.max(result,e.width*.5+1.25)
  return result
}
function path(x,z,dx,dz,length,half=0){
  return {x,z,dx,dz,length,half}
}
function at(w){
  const p=w.path,t=w.t
  w.goal.x=p.x+p.dx*t
  w.goal.z=p.z+p.dz*t
  w.goal.y=!p.half||t<p.half||t>p.length-p.half?.132:0
}

export function createCrowd(scene,city,graph,random){
  const road=city.reservations
  const shadow=new T.MeshBasicMaterial({map:decalTexture('#141108',.37),transparent:true,depthWrite:false,opacity:.79})
  const foot=new T.PlaneGeometry(.95,.61).rotateX(-Math.PI/2)
  let game
  const people=Array.from({length:40},(_,i)=>{
    const slot=residentSlot(i)
    const body=slot===7?createWalker(4,{campus:true}):createWalker(3+slot)
    if(slot===7)body.userData.setOutfit(0x168176)
    body.userData.street=true
    body.children[0].layers.set(1)
    const gear=campusGear(body,{role:'visitor',seed:i*7})
    const hurt=injury()
    body.userData.impact=motion=>{
      hurt.impact(motion)
      const local=body.userData.local
      if(local&&local.offence!=='hit'&&(motion.hit>.03||motion.fall>.25)){
        local.offence='hit'
        game?.alap?.meet(local,'hit',body.position)
      }
    }
    const shade=new T.Mesh(foot,shadow);shade.position.y=.019
    // Scene.updateMatrixWorld visits every bone even under invisible roots.
    // Keep spare rigs in the pool, attaching them only while in use.
    body.add(shade)
    body.visible=false
    return {i,body,gear,hurt,shelter:null,cover:0,shield:0,seek:0,detail:false,portrait:false,goal:new T.Vector3(),path:null,speed:1,dir:1,wait:0,t:0,engaged:false,returning:false}
  })
  const walkers=people.map(p=>p.body)
  // One caller per incident. The phone follows the hand bone and is shared
  // by the active crowd, including on low detail settings.
  const phone=new T.Mesh(new T.BoxGeometry(.079,.157,.016),new T.MeshStandardMaterial({color:0x192632,roughness:.42}))
  phone.position.set(-.037,-.117,.014)
  phone.layers.set(1)
  function recording(body,info,time){
    const amount=clamp(Math.min((info.until-time)*4,(time-info.until+3.65)*3.8),0,1)
    const skeleton=body.children[0].skeleton
    const upper=skeleton.getBoneByName('rightUpperArm'),elbow=skeleton.getBoneByName('rightForearm'),hand=skeleton.getBoneByName('rightHand')
    upper.rotation.x+=(1.04-upper.rotation.x)*amount
    upper.rotation.z+=(-.3-upper.rotation.z)*amount
    elbow.rotation.x+=(1.537-elbow.rotation.x)*amount
    hand.rotation.x+=(.5-hand.rotation.x)*amount
    if(phone.parent!==hand)hand.add(phone)
    phone.visible=true
  }
  let tick=0,pairs=0
  function reset(){
    tick=pairs=0;phone.visible=false
    for(const w of people){
      w.body.visible=false;w.body.userData.engaged=false
      w.body.removeFromParent()
      resetPeopleDetail(w)
      w.body.userData.local=null;w.body.userData.crossing=null
      w.relative=null
      w.path=null;w.engaged=false;w.returning=false;w.body.userData.witness=null
    }
  }
  function assign(w,p,t,sign,wait=0){
    resetPeopleDetail(w)
    if(!w.body.parent)scene.add(w.body)
    split(w)
    shopping(w,false)
    w.t=t;w.path=p;w.dir=sign;w.wait=wait;w.probeDir=0
    w.body.userData.crossing=w.cross=p.half?crossingState():null
    w.shelter=null;w.seek=w.cover=w.shield=0;w.hurt.clear()
    w.gear(false,false,false)
    w.speed=.87+random()*.68
    w.pace=wait?0:1
    w.engaged=w.returning=false
    w.body.scale.setScalar(.963+random()*.094)
    w.body.userData.engaged=false;w.body.userData.witness=null
    // Meshes are pooled. A new route means a new person, while turning
    // around on the same pavement preserves introductions and grievances.
    const local=w.body.userData.local=passerby(w.i,p)
    if(game?.ledger)restorePerson(game.ledger,local)
    const seed=(Math.imul((p.edgeId||0)+1,1453)+local.id*11+(p.side||0))>>>0
    w.body.userData.setVariant?.(seed)
    if(local.shift!=null)w.speed=.94+(seed%12)*.046
    local.key=personKey(local)
    local.scheduleAt=-1;local.seedStreet=seed
    if(!p.half&&p.length>8)local.stations=stations(seed,p.length)
    local.portrait=enabled=>{
      if(w.body.userData.local!==local)return
      local.umbrella=w.cover>.62
      portraitDetail(w,enabled)
    }
    w.body.visible=true
    at(w);w.body.position.copy(w.goal)
    w.body.rotation.y=Math.atan2(-w.dir*p.dx,-w.dir*p.dz)
  }
  // Borrow a second resident from the existing pool. Their paths have
  // equal lengths so both can turn together without cutting across a road.
  function family(w,g,limit){
    const p=w.path
    if(!p||p.half||p.length<11||g.rain||g.night||pairs>=(limit>28?2:1))return
    const q={...p,x:p.x-p.dz*p.side*.79,z:p.z+p.dx*p.side*.79}
    const x=q.x+q.dx*w.t,z=q.z+q.dz*w.t
    if(city.surface(x,z,.22)||city.isWater?.(x,z)||sqdist(x,z,g.pos)<1.2**2)return
    const other=people.find(a=>{
      if(a.i>=limit||a.body.visible||a.relative)return false
      const id=residentSlot(a.i),key=personKey({id,path:q})
      return !walkers.some(b=>b.visible&&(b.userData.local?.key===key||
        b.userData.local?.id===id&&sqdist(x,z,b.position)<14**2))
    })
    if(!other)return
    assign(other,q,w.t,w.dir,w.wait)
    pairs++
    w.relative=other;other.relative=w
    w.leads=true;other.leads=false
    for(const a of [w,other]){
      const m=a.body.userData.local
      m.family=a.relative.body.userData.local.name
      m.routine='Family walk'
      m.scheduleAt=g.time+42+w.i%15
    }
  }
  function split(w){
    if(!w.relative)return
    pairs--
    for(const a of [w,w.relative]){
      a.relative=null
      const m=a.body.userData.local
      m.family=m.routine=null
      m.scheduleAt=-1
    }
  }
  function interrupted(w,g){
    const b=w.body,u=b.userData,m=u.local
    return !b.visible||u.engaged||w.hurt.active||u.witness?.until>g.time||
      m.waiting||m.pauseUntil>g.time||m.scheduleAt<=g.time
  }
  function gestures(w,g,dt){
    const b=w.body,u=b.userData,seed=u.local.seedStreet
    if(w.relative){
      const other=w.relative.body.position
      const turn=Math.sin(Math.atan2(b.position.x-other.x,b.position.z-other.z)-b.rotation.y)
      const t=(g.time+(w.leads?0:1.18))%6.7
      if(t<2.75){
        const strength=T.MathUtils.smoothstep(Math.min(t,2.75-t),0,.61)
        u.social({time:g.time,elapsed:t,attention:strength,accent:.72*strength,focus:turn*strength})
      }
      return
    }
    // Vary the cycle by resident. On a busy street only a few nearby
    // residents should be gesturing at once, even after fast travel.
    const period=29+seed%9,t=(g.time+seed*.613)%period
    const gesture=t<3.8?'phone':t>=11&&t<13.4?'collar':t>=23&&t<25.2?'brow':null
    if(!gesture)return
    const edge=gesture==='phone'?Math.min(t,3.8-t):gesture==='collar'?Math.min(t-11,13.4-t):Math.min(t-23,25.2-t)
    u.activity({gesture,dt,time:g.time,weight:T.MathUtils.smoothstep(edge,0,.54)})
  }
  function crossing(e,d){
    const dx=(e.end.x-e.start.x)/e.length,dz=(e.end.z-e.start.z)/e.length
    const offset=e.width*.5+1.24
    return path(e.start.x+dx*d-dz*offset,e.start.z+dz*d+dx*offset,dz,-dx,offset*2,1.24)
  }
  // The first passer-by steps toward the opposite curb, never into the
  // player's initial lane. Keep the kerbside route populated when stationary.
  function onArrival(g,limit){
    const p=g.pos,near=city.nearest(p.x,p.z),e=near?.edge
    if(!e||e.length<2)return
    const dx=(e.end.x-e.start.x)/e.length,dz=(e.end.z-e.start.z)/e.length
    const t=(p.x-e.start.x)*dx+(p.z-e.start.z)*dz
    const sign=(p.x-near.x)*dz-(p.z-near.z)*dx<0?-1:1
    const forward=dx*Math.sin(g.yaw)+dz*Math.cos(g.yaw)<0?1:-1
    const d=clamp(t+forward*(g.type==='bus'?7:3.5),.4,e.length-.4)
    const walk=crossing(e,d)
    const start=g.type==='foot'?clamp(walk.length*.5+sign*(near.distance-.61),.4,walk.length-.4):walk.length*.5-sign*.76
    // Rotate the cast on every arrival, including the first three pedestrians.
    const offset=(e.id*7)%people.length
    walk.edgeId=e.id;walk.side=0
    const onKerb=Math.min(start,walk.length-start)<walk.half
    // Not into the middle of a march that is passing.
    if(!road?.near(walk.x+walk.dx*start,walk.z+walk.dz*start,1)&&!city.ownPaint?.(p.x,p.z))
      assign(people[offset],walk,start,-sign,g.type==='foot'&&onKerb?1.8:0)
    for(const s of [1,-1]){
      const m=e.width*.5+1.4
      const q=path(e.start.x+dz*m*sign*s,e.start.z-dx*m*sign*s,dx,dz,e.length)
      const nearT=clamp(t+forward*(s===1?2:6),.3,e.length-.3)
      q.edgeId=e.id;q.side=sign*s
      if(!city.surface(q.x+q.dx*nearT,q.z+q.dz*nearT,.1))
        assign(people[(offset+(s===1?1:2))%people.length],q,nearT,-forward,s===1?4.8:1.7)
    }
    family(people[(offset+2)%people.length],g,limit)
  }
  function spawn(w,edges,g,fresh,limit){
    if(!edges.length)return
    for(let j=0;j<16;j++){
      const span=Math.min(edges.length,j<4?9:j<8?24:60)
      const e=edges[Math.floor(Math.pow(random(),1.3)*span)]
      if(!e||e.length<5||e.kind==='motorway')continue
      const dx=(e.end.x-e.start.x)/e.length,dz=(e.end.z-e.start.z)/e.length
      let p,station
      // Where a crossing has lights and railings, nobody crosses halfway.
      if(w.i%13===0&&e.length>23&&e.width>=9&&!city.ownPaint?.((e.start.x+e.end.x)/2,(e.start.z+e.end.z)/2)){
        const mark=node=>Math.max(...graph.links(node).map(q=>q.width))*.56+2.35
        const d=graph.links(e.start).length>=3?mark(e.start):graph.links(e.end).length>=3?e.length-mark(e.end):e.length*.5
        p=crossing(e,d)
        station=random()<.5?.33:p.length-.33
      }else{
        // Nobody strolls along a median when there is a pavement across the road.
        let side=random()<.5?-1:1
        if(onMedian(city,e,-side,e.length/2))side=-side
        const off=side*(e.width*.5+1.31+random()*.5)
        const start=margin(graph,e.start),end=e.length-margin(graph,e.end)
        if(end-start<3.8)continue
        p=path(e.start.x+dx*start+dz*off,e.start.z+dz*start-dx*off,dx,dz,end-start)
        station=random()*p.length
      }
      const x=p.x+p.dx*station,z=p.z+p.dz*station,d=sqdist(x,z,g.pos)
      if(d>84**2||d<(fresh?3.4:51)**2)continue
      // Keep matching faces apart when the crowd streams in.
      if(walkers.some(a=>a.visible&&sqdist(x,z,a.position)<
        ((a.userData.local?.seed-w.i)%11===0?14**2:2.1**2)))continue
      if(city.surface(x,z,.2))continue
      p.edgeId=e.id;p.side=p.half?0:Math.sign((x-e.start.x)*dz-(z-e.start.z)*dx)
      const key=personKey({id:residentSlot(w.i),path:p})
      if(g.meetups?.away(key)||people.some(o=>o.body.visible&&o.body.userData.local?.key===key))continue
      assign(w,p,station,random()<.5?-1:1,random()<.3?random()*6:0)
      if(w.i%8===5)family(w,g,limit)
      return
    }
  }
  // People have part of this street to themselves. Wait at the kerb until
  // they are past. Nobody waits in the middle of the road for long.
  function marchPast(w,dt){
    const p=w.path,e=city.segments?.[p.edgeId]
    if(!e||!road.on(e))return w.patience=0
    const along=((p.x-e.start.x)*e.dx+(p.z-e.start.z)*e.dz)/e.length
    if(!road.crosses(e,along,w.t-p.length*.5,w.dir))return w.patience=0
    const progress=w.dir===1?w.t:p.length-w.t
    w.patience=(w.patience||0)+dt
    if(w.patience>(progress<p.half?16:2.2)){
      w.patience=0;w.dir*=-1;w.wait=.34
      w.cross.scan=w.cross.held=0
    }
    return true
  }
  // Step round somebody from the march who stands or walks on the pavement.
  function sidestep(w,position,dt){
    let x=0,z=0
    for(const o of road.people){
      if(!o.visible)continue
      const u=position.x-o.position.x,v=position.z-o.position.z,d=u*u+v*v
      if(d>.64||d<1e-6)continue
      const q=Math.sqrt(d),push=(.8-q)/q
      x+=u*push;z+=v*push
    }
    const l=Math.hypot(x,z),k=1-Math.exp(-dt*6)
    if(l>.8){x*=.8/l;z*=.8/l}
    w.asideX=(w.asideX||0)+(x-(w.asideX||0))*k;w.asideZ=(w.asideZ||0)+(z-(w.asideZ||0))*k
    if(Math.abs(w.asideX)+Math.abs(w.asideZ)<.004)return false
    position.x+=w.asideX;position.z+=w.asideZ
    return true
  }
  // A pavement sometimes runs into an unrelated mapped road before the
  // graph reaches a junction. Keep ordinary walkers on their pavement,
  // including the outside member of a pair. Probe once per half metre.
  function pavementEnds(w){
    if(w.dir===w.probeDir&&Math.abs(w.t-w.probeT)<.48)return false
    w.probeDir=w.dir;w.probeT=w.t
    const t=clamp(w.t+.86*w.dir,0,w.path.length)
    const road=p=>city.surface(p.x+p.dx*t,p.z+p.dz*t,.08)
    return road(w.path)||w.relative&&road(w.relative.path)
  }
  function signal(w,amount){
    const b=w.body
    if(!w.palm){
      const bone=name=>b.getObjectByName('right'+name)
      w.palm={arm:bone('UpperArm'),elbow:bone('Forearm'),hand:bone('Hand'),fingers:bone('Fingers'),
        knuckles:bone('Knuckles'),target:new T.Quaternion().setFromEuler(new T.Euler(2.96,2.18,0)),turn:new T.Quaternion()}
    }
    // Lift one open palm, keeping the walking gait and the other arm.
    const {arm,elbow,hand,fingers,knuckles,target,turn}=w.palm
    arm.rotation.x+=(.76-arm.rotation.x)*amount
    arm.rotation.z+=(.86-arm.rotation.z)*amount
    elbow.rotation.x+=(1.04-elbow.rotation.x)*amount
    turn.copy(arm.quaternion).multiply(elbow.quaternion).invert().multiply(target)
    hand.quaternion.slerp(turn,amount)
    fingers.rotation.z*=1-amount
    knuckles.rotation.z*=1-amount
  }
  function advance(w,dt,g,turnBlend,coverBlend){
    const b=w.body,p=w.path,x=b.position.x,z=b.position.z
    b.userData.crossing=b.userData.engaged||w.engaged||w.returning?null:w.cross
    if(w.cross)w.cross.vx=w.cross.vz=0
    if(w.relative&&(g.rain||interrupted(w,g)||interrupted(w.relative,g)))split(w)
    if(b.userData.engaged){
      shopping(w,false)
      b.userData.activity()
      w.engaged=true;w.pace=0;w.gear(false,false,false)
      w.shelter=null;w.cover=w.shield=0
      return
    }
    if(w.engaged){w.engaged=false;w.returning=true;at(w)}
    const pain=w.hurt.advance(dt)
    const local=b.userData.local
    if(g.clock&&local.scheduleAt<g.time){
      const next=routine(local.id,local.seedStreet,g.clock,local.shift)
      if(local.routine!==next){
        const changed=local.routine!=null
        local.routine=next
        local.bought=next==='Shopping'&&local.seedStreet%2===0
        local.doneAt=undefined
        local.stop=station(local)
        if(changed)w.wait=0
      }
      local.scheduleAt=g.time+2
    }
    const atDoor=local.stop!=null&&Math.abs(local.stop-w.t)<.21
    if(!p.half&&!w.returning&&!local.waiting&&local.routine==='At home'&&(atDoor||local.stop==null||d2(g.pos,b.position)>56**2)&&d2(g.pos,b.position)>29**2&&!pain&&!b.userData.witness){
      b.visible=false;return
    }
    shopping(w,false)
    if((!p.half||local.cameraUntil>g.time)&&!w.returning&&(local.waiting||local.pauseUntil>g.time)&&!(b.userData.witness?.until>g.time)){
      w.pace=0
      const lookAt=local.listening||g.pos
      const yaw=Math.atan2(x-lookAt.x,z-lookAt.z)
      b.rotation.y+=delta(b.rotation.y,yaw)*turnBlend
      b.userData.travel(0,dt,g.time+w.i,w.i*.149)
      b.userData.streetPose(g.time+w.i,w.cover,w.shield,pain,w.hurt.side,delta(b.rotation.y,yaw),!!pain)
      if(local.cameraUntil>g.time)recording(b,{until:local.cameraUntil},g.time)
      return
    }
    // Someone who was struck remembers even after returning to their route.
    // Step away on the same pavement when the player approaches again.
    const wary=pain>0&&d2(g.pos,b.position)<5.8**2
    const react=wary&&!p.half&&!w.returning
    if(react){
      const along=(x-g.pos.x)*p.dx+(z-g.pos.z)*p.dz
      if(Math.abs(along)>.12&&w.t>.6&&w.t<p.length-.6){
        w.dir=Math.sign(along)
        w.wait=0
      }
    }
    const incident=b.userData.witness
    const reacting=!w.returning&&incident&&incident.until>g.time
    const call=reacting&&incident.record
    if(reacting&&!incident.moved){
      incident.moved=true
      if(!call&&!p.half)w.dir=(x-incident.x)*p.dx+(z-incident.z)*p.dz<0?-1:1
      w.wait=call?incident.until-g.time:0
    }
    const rain=g.rain&&!reacting&&!w.returning&&!wary
    w.seek-=dt
    if(rain&&!p.half&&!w.shelter&&w.seek<=0){
      w.shelter=awning(city,g.shops?.sites,people,w)
      w.seek=2.49+w.i*.019
    }
    let shelterYaw,checking=false
    if(w.shelter){
      shelterYaw=toAwning(w,dt,rain)
      at(w)
      if(w.shelter){
        w.goal.x-=w.shelter.blend*w.shelter.dx
        w.goal.z-=w.shelter.blend*w.shelter.dz
      }
    }else if(w.relative&&!w.leads){
      const leader=w.relative
      w.dir=leader.dir;w.wait=leader.wait;w.pace=leader.pace
      w.t=leader.t
      at(w)
    }else if(!w.returning){
      w.wait-=dt
      if(!react&&!reacting&&!rain&&local.stop!=null){
        if(atDoor){
          // Face the shopfront while collecting an order. Shift workers
          // keep making short trips between their post and the corner.
          shelterYaw=Math.atan2(-p.dz*p.side,p.dx*p.side)
          if(local.routine==='At home')w.wait=1
          else if(!local.doneAt)local.doneAt=g.time+(local.routine==='Meal break'?17:9+local.seedStreet%7)
          else if(g.time>=local.doneAt){
            if(local.routine==='Shopping')local.bought=true
            local.doneAt=local.stop=undefined
          }
          if(local.doneAt)w.wait=1
        }else if(w.wait<=0)w.dir=Math.sign(local.stop-w.t)
      }
      if(w.wait<=0){
        const ahead=q=>(q.x-b.position.x)*p.dx*w.dir+(q.z-b.position.z)*p.dz*w.dir
        const beside=w.relative&&d2(g.pos,w.relative.body.position)<.98**2
        const hurry=rain?(w.i%3===0?1.65:1.15):
          local.routine==='Commuting'||local.routine==='Going home'?1.28:
          local.routine==='Shopping'||local.routine==='Meeting friends'?.76:1
        const step=reacting&&!call?2.52:react?1.63:p.half?Math.max(.98/w.speed,hurry):hurry
        if((beside||d2(g.pos,b.position)<.98**2&&Math.abs(g.pos.y-b.position.y)<2.2)&&ahead(g.pos)>.05){
          w.wait=.35
        }else if(!p.half&&pavementEnds(w)){
          w.dir*=-1;w.wait=.93+w.i%4*.29
          local.stop=undefined
        }else if(w.cross&&road?.size&&marchPast(w,dt)){
          checking=true;w.pace=0
        }else if(w.cross&&!checkCrossing(w.cross,w,g,dt,w.speed*step*(1-.32*pain))){
          // In the middle of the road a stopped car and a person can wait for
          // each other for good. After a while the person goes back.
          const between=w.t>p.half&&w.t<p.length-p.half
          if(w.cross.reverse||between&&w.cross.held>5){
            w.dir*=-1;w.wait=.34;w.cross.scan=w.cross.held=0
          }else{
            checking=true;w.pace=0
          }
        }else{
          // Accelerate after a pause and shorten the last steps before
          // a turn. Cross the road at speed until reaching the kerb.
          const left=w.dir===1?p.length-w.t:w.t
          const clearance=left<.48?.21+.79*T.MathUtils.smoothstep(left,0,.48):1
          const heading=Math.atan2(-w.dir*p.dx,-w.dir*p.dz)
          const facing=T.MathUtils.smoothstep(Math.cos(b.rotation.y-heading),-.05,.93)
          const target=clearance*facing*(w.cross?.hurry?Math.max(step,1.83/w.speed):step)
          w.pace=T.MathUtils.damp(w.pace,target,reacting||wary?12:7.3,dt)
          w.t+=w.speed*w.dir*dt*w.pace*(1-.32*pain)
        }
        if(w.t<0||w.t>p.length){
          w.dir*=-1
          w.t=clamp(w.t,0,p.length)
          if(w.cross)w.cross.scan=w.cross.held=0
          w.wait=(p.half?9:local.routine==='Meal break'?13:local.routine==='On shift'?6:.57)+random()*3.1
        }
      }
      at(w)
    }
    const back=w.returning
    if(w.wait>0)w.pace=0
    let speed=w.wait<=0&&!checking?w.speed:0
    let yaw=Math.atan2(-w.dir*p.dx,-w.dir*p.dz)
    if(back){
      // Combat displacements can leave a walker away from their route.
      // Walk back to the last station rather than teleporting after a hit.
      const gap=Math.sqrt(d2(w.goal,b.position))
      if(gap<.11)w.returning=false
      else {
        yaw=Math.atan2(b.position.x-w.goal.x,b.position.z-w.goal.z)
        speed=1.45
        b.position.lerp(w.goal,Math.min(1,speed*dt/gap))
      }
    }else{
      b.position.copy(w.goal)
      let detour=g.cycles?.avoid?.(b.position,p)
      if(road?.people.length&&sidestep(w,b.position,dt))detour=true
      if(w.cross&&dt>0){
        w.cross.vx=(b.position.x-x)/dt;w.cross.vz=(b.position.z-z)/dt
      }
      if(detour&&speed&&sqdist(x,z,b.position)>.000004)yaw=Math.atan2(x-b.position.x,z-b.position.z)
      if(p.half===0&&b.children[0].castShadow&&city.surface(b.position.x,b.position.z,-.02))b.position.y=0
    }
    const range=d2(g.pos,b.position)
    if(shelterYaw!==undefined)yaw=shelterYaw
    else if(call)yaw=Math.atan2(x-incident.x,z-incident.z)
    else if(!speed&&w.wait>.23&&range<3.1**2)yaw=Math.atan2(b.position.x-g.pos.x,b.position.z-g.pos.z)
    const glance=!back&&!call&&!wary&&w.cross&&w.wait<=0?w.cross.look:0
    yaw+=glance*.52
    const facing=b.rotation.y
    b.rotation.y+=delta(facing,yaw)*turnBlend
    b.children[0].castShadow=range<28**2
    b.userData.travel(Math.hypot(b.position.x-x,b.position.z-z),dt,g.time+w.i,w.i*.149)
    const wet=rain&&range<33**2&&!(w.shelter?.blend>.4)
    w.cover+=((wet&&w.i%3!==0?1:0)-w.cover)*coverBlend
    w.shield+=((wet&&w.i%3===0?1:0)-w.shield)*coverBlend
    w.gear(false,false,!call&&w.cover>.62)
    const pose=glance||w.cover>.01||w.shield>.01||pain
    if(!call&&(pose||range<3.6**2)){
      const focus=glance?glance*1.24:delta(facing,Math.atan2(b.position.x-g.pos.x,b.position.z-g.pos.z))
      if(pose||Math.abs(focus)<1.47)b.userData.streetPose(g.time+w.i,w.cover,w.shield,pain,w.hurt.side,focus,wary)
    }
    if(!back&&!call&&w.wait<=0&&w.cross?.palm>.02&&!local.bought&&!rain&&!pain&&b.children[0].castShadow)signal(w,w.cross.palm)
    if(call)recording(b,incident,g.time)
    else if(!wary&&local.bought&&w.cover<.1&&range<34**2)shopping(w,true)
    else if(!p.half&&!back&&!pain&&!reacting&&!rain&&!w.shelter&&w.cover+w.shield<.05&&
      range<(g.settings?.quality==='Performance'?11:19)**2)gestures(w,g,dt)
  }
  function update(dt,g,edges,jump){
    game=g
    phone.visible=false
    if(jump)reset()
    tick-=dt
    const refresh=tick<=0
    if(refresh)tick=.33
    const zone=districtStyle(g.pos.x,g.pos.z)
    const baseline=g.settings?.quality==='Performance'?20:g.eid||zone==='old'?40:zone==='mirpur'?35:zone==='gulshan'?21:31
    const activity=g.districtPulse?.demand
    const limit=g.settings?.quality==='Performance'||g.eid?baseline:Math.min(40,baseline+(activity==='Quiet'?-6:activity==='Busy'?4:0))
    // Lane 12's own people and wedding guests come out of the same budget.
    const spare=Math.max(8,limit-(g.lane?.crowd||0))
    if(jump)onArrival(g,spare)
    const turnBlend=1-Math.exp(-dt*7.2),coverBlend=1-Math.exp(-dt*10)
    for(const w of people){
      if(w.body.visible&&d2(w.body.position,g.pos)>(w.i<spare?94:44)**2&&!w.body.userData.engaged)w.body.visible=false
      if(!w.body.visible){
        split(w)
        if(w.i<spare&&refresh)spawn(w,edges,g,jump,spare)
      }
      if(w.body.visible)advance(w,dt,g,turnBlend,coverBlend)
      if(!w.body.visible&&w.body.parent)w.body.removeFromParent()
    }
    updatePeopleDetail(people,g.pos,g.settings?.quality)
  }
  return {update,reset,walkers}
}
