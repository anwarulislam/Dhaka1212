import * as T from 'three'
import {createWalker} from './streetlife-people.js'
import {projection} from './city.js'
import {visit} from './poth-state.js'
import {distance} from './foot-talk-life.js'

// Keep the injured resident on a walkable curb and reserve a loading
// position a few metres away. Both points follow the same street tangent.
export function dispatch(g){
  const {city,pos}=g
  const cars=[...g.traffic.parked,...g.traffic.drivers].filter(c=>c.rig.visible)
  if(g.body&&g.type!=='foot')cars.push(g.body)
  const free=p=>cars.every(c=>distance(c.pos,p)>c.l*.5+2.74)
  const edges=city.nearby(pos.x,pos.z,18).filter(e=>e.length>18&&!city.constructionBlocked?.(e)&&
    !city.flooded?.(e)&&!city.strikeBlocked?.(e)).map(e=>projection(pos.x,pos.z,e)).sort((a,b)=>a.distance-b.distance)
  for(const {edge:e,t,distance:d} of edges){
    if(d>10)continue
    const dx=e.dx/e.length,dz=e.dz/e.length
    const point=(station,offset)=>new T.Vector3(e.start.x+dx*station+dz*offset,0,e.start.z+dz*station-dx*offset)
    const near=Math.sign((pos.x-e.start.x)*dz-(pos.z-e.start.z)*dx)||1
    for(const side of [near,-near])for(const k of [0,2,-2,4,-4,7,-7]){
      const at=T.MathUtils.clamp(t*e.length+k,2,e.length-2)
      const patient=point(at,side*(e.width/2+1.15))
      const valid=p=>(!city.footpaths||city.footpaths.canStand(p.x,p.z))&&!city.surface(p.x,p.z,.24)&&city.surface(p.x,p.z,2.2)&&
        !city.isWater(p.x,p.z)&&!city.reserved?.(p.x,p.z,.7)
      if(!valid(patient)||distance(pos,patient)>14||cars.some(c=>distance(c.pos,patient)<c.w*.64+1))continue
      patient.y=.135
      for(const dir of [side,-side]){
        const park=at+dir*8.6
        if(park<3.2||park>e.length-3.2)continue
        const van=point(park,side*(e.width*.5-1.24))
        const rear=point(park-3.18*dir,side*(e.width*.5-.53))
        if(!free(van)||!city.surface(van.x,van.z,-1.08))continue
        const apron=point(park-3.18*dir,side*(e.width*.5+1.15))
        if(!valid(apron))continue
        let approach=0
        for(let i=1;i<=14;i++){
          const f=park+dir*i
          if(f>e.length-3.2||f<3.2||!free(point(f,side*(e.width*.5-1.24))))break
          approach=i
        }
        return {patient,rear,apron,van,approach,dx:dir*dx,dz:dir*dz,yaw:Math.atan2(-dir*dx,-dir*dz),edge:e}
      }
    }
  }
}
const anchor=new T.Vector3(),at=new T.Vector3(),pivot=new T.Vector3()
export function carryResident(body,hero,time){
  const parcel=hero.getObjectByName('held-parcel')
  if(parcel){parcel.visible=false;parcel.getWorldPosition(anchor)}
  else hero.localToWorld(anchor.set(0,1.04,-.36))
  const bone=n=>body.getObjectByName(n)
  body.userData.idle(time)
  // Cradle across both forearms, with the patient's knees and neck bent.
  // Anchor directly to the arm target so footsteps do not cause drift.
  body.rotation.set(1.41,hero.rotation.y+Math.PI*.5,0,'YXZ')
  bone('chest').rotation.x=-.37
  bone('head').rotation.x=-.19
  for(const s of ['left','right']){
    const sign=s==='left'?-1:1
    bone(s+'UpperArm').rotation.set(.29,0,.1*sign)
    bone(s+'Forearm').rotation.set(.42,sign*1.16,-sign*.52)
    bone(s+'Thigh').rotation.x=.89+sign*.063
    bone(s+'Shin').rotation.x=-1.63
    bone(s+'Foot').rotation.x=.38
  }
  bone('pelvis').getWorldPosition(pivot)
  body.position.add(at.subVectors(anchor,pivot))
}
export function createRescue(g,scene,photos,automobile){
  let event,patient,van,medic,ring,ready=0
  const available=()=>!g.knockedOut&&!g.seat&&!g.fighting&&!g.traffic.patrol?.detained&&!g.alap?.busy&&
    !g.outings?.busy&&!g.landmarks?.remote&&!g.footTalk?.active&&!g.delivery&&!g.responding
  function reset(){
    if(patient)patient.visible=medic.visible=ring.visible=false
    if(van){van.obj.userData.setRider(false);van.rig.visible=false}
    if(event)for(const m of event.crowd)if(m.listening===event.patient){
      m.listening=null;m.pauseUntil=0;m.cameraUntil=0
    }
    ready=0;event=null
  }
  function crash(speed,hit){
    if(!available()||event||g.time<ready||speed<(hit?9:14)||g.type==='foot'||g.story)return false
    const site=dispatch(g)
    if(!site){ready=g.time+4;return false}
    if(!patient){
      patient=createWalker(3);medic=createWalker(11,{campus:true})
      medic.userData.setOutfit?.(0xc9e1e1)
      patient.userData.protected=medic.userData.protected=true
      ring=new T.Mesh(new T.RingGeometry(.78,.875,48),new T.MeshBasicMaterial({color:0x64ffcd,side:T.DoubleSide,transparent:true,opacity:.87}))
      ring.rotation.x=-Math.PI/2
      scene.add(patient,medic,ring)
    }
    medic.visible=false
    patient.position.copy(site.patient);patient.rotation.set(0,site.yaw,0)
    patient.visible=true
    event={...site,area:g.city.district(site.patient),started:g.time,stage:'wait',crowd:[]}
    return true
  }
  function prompt(){
    if(!event||event.stage==='leave'||!available()||g.takeover?.busy||g.pos.y>.55)return
    const {stage,rear,patient:p}=event
    if(stage==='wait'&&distance(g.pos,p)<15&&Math.abs(g.speed)<1.4)return ['E','Call ambulance  ·  অ্যাম্বুলেন্স']
    if(g.type!=='foot')return
    if(stage==='called'&&distance(g.pos,p)<2.4)return ['E','Help passenger to ambulance']
    if(stage==='carry')return ['E',distance(g.pos,rear)<2.45?(event.arrived?'Hand over to medic':'Wait for the ambulance'):'Carry to green ring  ·  '+Math.ceil(distance(g.pos,rear))+' m']
  }
  function interact(){
    if(!prompt())return false
    if(event.stage==='wait'){
      event.stage='called';event.called=g.time
      van??=automobile(scene,'ambulance',0xfaf9ef,true,0,0,0)
      van.obj.userData.setRider(true);van.rig.visible=false
      g.alap?.news(event.area+' · An ambulance is on the way. Please leave the curb clear.')
      g.alert('On foot  ·  Press E beside the injured passenger',4)
    }else if(event.stage==='called'){
      event.stage='carry';event.persona=g.persona
      g.speed=0;g.clearKeys?.()
      g.alert('Carry the passenger to the green ring  ·  E to hand over',3)
    }else if(event.stage==='carry'&&distance(g.pos,event.rear)<2.45&&event.arrived){
      event.stage='leave';event.done=g.time
      patient.visible=ring.visible=false
      const first=visit(g.ledger.poth,event.area,'aid',g.clock.ordinal)
      const text='ঢাকা মেডিকেল · Patient transferred to Dhaka Medical'
      if(first)g.rep+=8
      g.banner('ধন্যবাদ',text+(first?'  ·  +8 followers':''),3.4)
      g.alap?.news(event.area+' · Neighbours helped the passenger reach an ambulance.')
      g.playLine?.('attendant',4);g.saveWallet?.()
    }
    return true
  }
  function gather(e){
    const locals=g.traffic.walkers.filter(w=>{
      const m=w.userData.local
      return w.visible&&m&&!m.path.half&&!m.waiting&&!m.listening&&!w.userData.engaged&&distance(w.position,e.patient)<16
    }).sort((a,b)=>distance(a.position,e.patient)-distance(b.position,e.patient))
    for(const w of locals.slice(0,4)){
      const m=w.userData.local
      e.crowd.push(m)
      m.pauseUntil=g.time+11+e.crowd.length
      m.listening=e.patient
    }
    if(locals[0])photos.request(locals[0],e.patient,'Traffic stopped as neighbours gathered around an injured passenger.')
  }
  function update(dt){
    if(!event)return
    const e=event,age=g.time-e.started
    const far=distance(e.patient,g.pos)>78
    if(age>112||far||g.knockedOut||g.traffic.patrol?.detained||g.landmarks?.remote||e.stage==='leave'&&g.time-e.done>7){
      reset();ready=g.time+44;return
    }
    if(!e.gathered&&age>3.75){
      e.gathered=true;gather(e)
      if(e.stage==='wait'&&distance(e.patient,g.pos)<24)g.alert('Passenger hurt  ·  Stop nearby and press E to call help',4)
    }
    if(e.stage==='carry'&&(g.type!=='foot'||!available()||g.persona!==e.persona||g.pos.y>.55)){
      e.stage='called'
      patient.position.copy(e.patient);patient.rotation.set(0,e.yaw,0)
    }
    if(e.stage==='carry')carryResident(patient,g.playerActors[g.persona],g.time)
    else if(e.stage!=='leave'){
      patient.userData.idle(g.time)
      patient.userData.fight({side:1,fall:.78+.09*Math.sin(age*.82),rising:true})
    }
    if(e.stage!=='leave'){
      const pick=e.stage==='carry'?e.rear:e.patient
      ring.visible=true;ring.position.copy(pick);ring.position.y+=.029
      ring.material.opacity=.69+.26*Math.sin(age*5)
    }
    if(e.stage==='wait')return
    const leave=e.stage==='leave'
    const elapsed=leave?g.time-e.done:g.time-e.called
    const progress=T.MathUtils.smoothstep(elapsed,leave?1.7:1,leave?6.7:5.5)
    e.arrived=!leave&&progress>=1
    van.rig.visible=leave||elapsed>1
    van.rig.rotation.y=van.yaw=e.yaw
    const delta=e.approach*(leave?progress:1-progress)
    van.pos.set(e.van.x+delta*e.dx,0,e.van.z+delta*e.dz)
    van.obj.userData.animate((leave?1:-1)*e.approach*progress*(1-progress),g.time,!leave,0,0)
    medic.visible=e.arrived||leave&&elapsed<1.3
    if(medic.visible){
      medic.position.copy(e.apron);medic.position.y=.135
      medic.rotation.y=Math.atan2(e.apron.x-g.pos.x,e.apron.z-g.pos.z)
      medic.userData.idle(g.time)
      medic.userData.social({time:g.time,elapsed:leave?elapsed:elapsed-5.5,gesture:leave?'happy':'greet',attention:1})
    }
  }
  function limit(c){
    if(!event)return Infinity
    if(van?.rig.visible){
      const dx=van.pos.x-c.pos.x,dz=van.pos.z-c.pos.z
      const along=-(dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw))
      const across=Math.abs(dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw))
      if(along>0&&along<27&&across<(c.w+van.w)*.5+.12)return Math.max(0,(along-3.25-c.l*.5)*1.27)
    }
    return distance(c.pos,event.patient)<18?3.1:Infinity
  }
  return {crash,reset,update,prompt,interact,limit,get event(){return event},get carrying(){return event?.stage==='carry'}}
}
