import * as T from 'three'
import {compileSite} from './landmark-kit.js'
import {aircraft,windsocks,approachLights} from './flight-models.js'
import {field,local,targets,reserved,yaw,runway,terminalDesks,ground} from './flight-runway.js'
import {newAircraft,assist,integrate} from './flight-controls.js'
import {flightFoley} from './flight-foley.js'
import {airspace} from './flight-skyline.js'

const kinds=['plane','helicopter']
const names={plane:'Meghna M12',helicopter:'Shalik H7'}
const gateLabels={plane:'Airplane',helicopter:'Helicopter'}
const views=['Chase','Cockpit','Wide','Survey']
const rounded=Math.round
const V=T.Vector3
const validKind=kind=>kinds.includes(kind)
const nearby=(a,x,z,r)=>Math.abs(a.x-x)<r&&Math.hypot(a.x-x,a.z-z)<r
function brief(a){
  if(a.warning)return a.warning
  if(a.landing)return a.kind==='plane'?'Landing assist · '+rounded(Math.max(0,a.landing.range-a.landing.d))+' m to touchdown':'Landing assist · Returning to the helipad'
  if(a.landed)return a.rollout&&a.speed>.5?'Touchdown · Braking':'Landed · E to step out'
  if(!a.airborne)return a.kind==='plane'?'Hold W to take off  ·  S to brake':'Hold Shift to lift off · Release to hover'
  if(a.kind==='helicopter')return 'W S fly  ·  Release to hover  ·  X to land'
  return 'Airborne · W S adjust throttle · X to land'
}
export function createFlight(g,scene,cam){
  const terminal=g.landmarks.byId.get('terminal-3')
  const models={},fleet={plane:newAircraft('plane'),helicopter:newAircraft('helicopter')}
  const eye=new V(),aim=new V()
  let a,run,desk,sky,sound,previous,view=0,follow=0,alerted=false
  const canLeave=()=>!a.airborne&&a.speed<.71&&a.h<.32
  function unavailable(){
    return g.heat>0||g.knockedOut||g.alap?.busy||g.outings?.busy||g.delivery||g.poth?.carrying||
      g.transit?.riding||g.transit?.onPlatform||g.friend?.riding||g.ferry?.active||g.takeover?.busy||g.shops?.inside||
      g.landmarks.remote||g.roofHop?.active||g.dining?.seated||g.traffic?.patrol?.detained
  }
  function visit(kind){
    if(!validKind(kind)||a)return false
    if(unavailable()){
      g.alert('Finish the current activity and clear any heat before flying')
      return false
    }
    g.toFoot()
    if(g.type!=='foot')return false
    fleet[kind]=newAircraft(kind)
    const t=targets.find(v=>v.kind===kind)
    if(!g.fastTravel(t))return false
    g.alert(gateLabels[kind]+' · E to board · R to return to the street')
    return true
  }
  function walkable(x,z){
    if(desk&&nearby(terminal,x,z,110)){
      const [u,v]=terminal.local(x,z)
      if(g.pos.y<1&&desk.blocks.height(u,v,0,.26)===null)return false
    }
    if(!reserved(x,z))return
    const p=local(x,z)
    if(run&&run.blocks.height(p.u,p.v,0,.26)===null)return false
    for(const k of kinds){
      const craft=fleet[k]
      if(!nearby(craft,x,z,6))continue
      const dx=x-craft.x,dz=z-craft.z,c=Math.cos(craft.yaw),s=Math.sin(craft.yaw)
      const side=dx*c-dz*s,length=dx*s+dz*c
      if(Math.abs(side)<1.45&&length> -3.03&&length<(k==='plane'?3.91:2.19))return false
    }
    return true
  }
  function place(){
    if(a||g.type!=='foot'||unavailable()||g.pos.y>.51)return
    for(const kind of kinds){
      if(nearby(fleet[kind],g.pos.x,g.pos.z,9.36))return {kind}
    }
    if(terminal&&nearby(terminal,g.pos.x,g.pos.z,70)){
      const [x,z]=terminal.local(g.pos.x,g.pos.z)
      if(Math.abs(z-43.31)<1.73&&Math.abs(Math.abs(x)-6.18)<1.73)
        return {kind:x<0?'plane':'helicopter',transfer:true}
    }
  }
  function prompt(){
    if(a)return null
    const option=place()
    return option?['E',option.transfer?'Fly a '+gateLabels[option.kind].toLowerCase()+' · Club transfer':'Board '+names[option.kind]+' · '+gateLabels[option.kind]]:null
  }
  function interact(){
    if(a)return leave()
    const option=place()
    if(option)return option.transfer?visit(option.kind):start(option.kind)
  }
  function start(kind){
    if(!validKind(kind)||a||unavailable()||g.type!=='foot'||!nearby(fleet[kind],g.pos.x,g.pos.z,9.36))return false
    g.clearKeys();g.takeover.reset();g.combat.reset(g.health)
    g.waypoint=g.target=null;g.pathTime=g.bannerTime=g.alertTime=g.talkTime=0
    a=fleet[kind]
    previous={body:g.body,motion:g.motion,far:cam.far,near:cam.near,fog:scene.fog?.density}
    g.type=kind
    g.body={type:kind,l:kind==='plane'?7.62:9.29,w:2.49,pos:g.pos,obj:{userData:{headlights:'off'}}}
    g.motion={rpm:0,gear:'AIR'}
    g.immunity=2
    alerted=false
    view=0;follow=a.yaw
    sky=airspace(scene,g.city);sound=flightFoley(g.mixer,kind)
    update(0)
    return true
  }
  function reset(){
    if(a)leave(true)
    for(const kind of kinds)fleet[kind]=newAircraft(kind)
  }
  function leave(force=false){
    if(!a)return false
    if(!force&&!canLeave()){
      g.alert('X to land safely · R to return to the airfield')
      return false
    }
    const kind=a.kind
    const stop=force?newAircraft(kind):a
    stop.speed=stop.throttle=0
    fleet[kind]=stop
    const p=local(stop.x,stop.z)
    // Prefer stepping onto the runway side. After a manual landing near a
    // light pole, walkable() checks several alternatives before placing feet.
    let point
    for(const side of [p.u>0?-1:1,p.u>0?1:-1])for(const step of [3.14,-3.14,0]){
      if(point)break
      const q=field(p.u+side*6.97,p.v+step)
      if(walkable(q.x,q.z))point=q
    }
    point??=field(p.u+6.97,p.v+3.14)
    g.pos.set(point.x,ground,point.z)
    g.speed=0;g.yaw=g.camYaw=Math.atan2(point.x-stop.x,point.z-stop.z);g.type='foot'
    g.body=previous.body;g.motion=previous.motion;g.pathTime=0
    cam.far=previous.far;cam.near=previous.near;cam.updateProjectionMatrix()
    if(scene.fog)scene.fog.density=previous.fog
    g.immunity=2;g.clearKeys()
    sky.clear();sky=null; sound?.stop();sound=null
    a=null
    if(models[kind])models[kind].update(stop,0,null,false)
    if(!force)g.alert('On foot · E to board · M for city map')
    return true
  }
  function input(code,down){
    if(!a)return
    if(!down){g.keys.delete(code);return}
    if(code==='KeyE'||code==='KeyF')return leave()
    if(code==='KeyR'){
      leave(true);g.alert('Back at the airfield · E to board')
      return
    }
    if(code==='KeyX'){
      if(!a.airborne)return g.alert('You are on the ground')
      const engaged=assist(a)
      return g.alert(engaged?'Landing assist · X to resume control':'Manual control')
    }
    if(code==='KeyC'){
      view=(view+1)%views.length
      g.alert(views[view]+' camera')
      return
    }
    g.keys.add(code)
  }
  function stream(dt){
    const {x,z}=g.pos
    if(reserved(x,z,a?1620:417)&&!run){
      run=compileSite({...field(0,0),yaw,name:'Meghna · Flying club',build:runway},typeof document==='undefined'?'asset':true)
      run.wind=windsocks(run.node);run.dusk=approachLights(run.node);scene.add(run.node)
    }
    if(run)run.node.visible=reserved(x,z,a?1620:417)
    if(run?.node.visible){run.wind(g.time);run.dusk(g.clock?.dark??0)}
    if(terminal&&nearby(terminal,x,z,154)&&!desk){
      desk=compileSite({x:terminal.x,z:terminal.z,yaw:terminal.yaw,name:'Meghna · Registration',build:terminalDesks},typeof document==='undefined'?'asset':true)
      scene.add(desk.node)
    }
    if(desk)desk.node.visible=nearby(terminal,x,z,164)
    for(const kind of kinds){
      const aircraftState=fleet[kind],pilot=aircraftState===a
      const near=pilot||nearby(aircraftState,x,z,272)
      if(near&&!models[kind]){
        models[kind]=aircraft(kind)
        scene.add(models[kind].node)
      }
      const rig=models[kind]
      if(!rig)continue
      rig.node.visible=near
      if(near){
        if(!pilot)aircraftState.rpm=Math.max(0,aircraftState.rpm-dt*.53)
        rig.update(aircraftState,dt,pilot?g.persona:null,pilot&&view===1&&!g.keys.has('KeyQ'))
      }
    }
  }
  function camera(dt){
    const rig=models[a.kind]
    const plane=a.kind==='plane',speed=Math.abs(a.speed)
    follow+=Math.atan2(Math.sin(a.yaw-follow),Math.cos(a.yaw-follow))*(1-Math.exp(-dt*4.92))
    const rear=g.keys.has('KeyQ')
    const cYaw=follow+(rear?Math.PI:0)
    const dx=Math.sin(cYaw),dz=Math.cos(cYaw)
    const body=rig.node
    cam.near=view===1&&!rear?.071:Math.min(3.25,.367+a.h*.011);cam.far=1870
    if(view===1&&!rear){
      eye.copy(rig.eye)
      body.localToWorld(eye)
      cam.position.copy(eye)
      cam.rotation.set(a.pitch*.71-.086,a.yaw,a.bank,'YXZ')
      cam.fov=Math.min(122,Math.max(79,Math.atan(.853/cam.aspect)*360/Math.PI))
    }else{
      const survey=view===3&&!rear,wide=view===2
      const nearGround=Math.min(1,a.h/34)
      const length=(plane?13.83:15.8)*(wide?1.63:1)+speed*.036
      const behind=survey?2.7:length
      const up=survey?42:3.97+(wide?3.21:0)+nearGround*(wide?4.2:2.31)
      const side=!wide&&!rear?Math.sin(a.bank)*1.47:0
      cam.position.set(g.pos.x+behind*dx+side*dz,g.pos.y+up,g.pos.z+behind*dz-side*dx)
      aim.copy(g.pos)
      aim.x-=dx*(survey?7:3.15);aim.z-=dz*(survey?7:3.15)
      aim.y+=survey?0:1.7+Math.sin(a.pitch)*1.32
      cam.lookAt(aim)
      if(!survey)cam.rotateZ(a.bank*.187*(rear?-1:1))
      cam.fov=(cam.aspect<1?78:55)+speed*.135
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  function update(dt){
    if(!a)return stream(dt)
    const has=(...keys)=>keys.some(c=>g.keys.has(c))
    const controls={
      power:+has('KeyW','ArrowUp')-has('KeyS','ArrowDown'),
      turn:+has('KeyA','ArrowLeft')-has('KeyD','ArrowRight'),
      climb:+has('ShiftLeft','ShiftRight')-has('ControlLeft','ControlRight','Space')
    }
    let left=Math.min(.25,dt)
    while(left>1e-7){
      const step=Math.min(left,1/90)
      integrate(a,controls,step);left-=step
    }
    if(a.airborne)alerted=false
    else if(a.landed&&!alerted){
      alerted=true
      g.alert('Touchdown · '+names[a.kind])
    }
    g.pos.set(a.x,a.h+ground,a.z);g.speed=a.speed;g.camYaw=g.yaw=a.yaw
    g.motion.rpm=a.rpm
    g.motion.gear=a.airborne?'AIR':'TAXI'
    stream(dt)
    sky.update(g)
    sound?.update(a,view===1)
    camera(dt)
  }
  function afterWorld(){
    if(a&&scene.fog){
      const base=g.settings.quality==='Performance'?.00171:.00111
      scene.fog.density=base+Math.min(.00173,Math.max(0,scene.fog.density-.0052)*.173)
    }
  }
  return {
    get state(){return a},get active(){return !!a},get kind(){return a?.kind},
    get help(){
      if(!a)return ''
      return '<kbd>W S</kbd> '+(a.kind==='plane'?'Throttle':'Fly')+' <kbd>A D</kbd> Turn <kbd>Shift</kbd> Climb <kbd>Space</kbd> Descend <kbd>C</kbd> View <kbd>Q</kbd> Rear '+(a.airborne?'<kbd>X</kbd> '+(a.landing?'Manual':'Land'):'<kbd>E</kbd> Exit')+' <kbd>R</kbd> Reset'
    },
    get readout(){return a?brief(a):''},
    ground,targets,reserved,walkable,visit,start,prompt,interact,input,update,afterWorld,reset
  }
}
