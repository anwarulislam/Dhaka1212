import * as T from 'three'
import {createPanels} from './motor-panels.js'
import {cabInstruments} from './motor-cockpit.js'

// Coordinates are local to the sprung body, in metres. Row two is a
// separate passenger eye point. Keep the seat behind the near plane.
const seats={
  sedan:[[.388,1.272,-.092],[-.366,1.263,-.084]],
  ambulance:[[.472,1.656,-1.215],[-.445,1.656,-1.215]],
  bus:[[.565,1.973,-3.93],[-.912,2.11,-2.872]],
  bike:[[0,1.46,.072],[-.193,1.706,.461]],
  cng:[[0,1.332,-.246],[-.28,1.381,.307]],
  rickshaw:[[0,1.582,-.179],[-.282,1.594,.679]]
}
seats.police=seats.sedan
const saloon=type=>type==='sedan'||type==='police'
const panelLabels={doors:'Front doors',windows:'Side windows',bonnet:'Bonnet',boot:'Boot'}
const controls=new WeakMap()

function control(car){
  const motor=car?.obj?.userData?.motor
  if(!motor)return
  if(!controls.has(motor))controls.set(motor,{
    motor,panels:createPanels(car,motor),open:{},time:null,wear:0,
    raised:false,instruments:null
  })
  return controls.get(motor)
}

// A temporary door angle belongs to the boarding animation. It never
// toggles the player's persistent O-key position for either front door.
export function setEntryDoor(car,side,fraction){
  const state=control(car)
  if(!state||!saloon(car.type))return
  state.motor.entrySide=side<0?-1:1
  state.motor.entryAngle=Number.isFinite(fraction)?T.MathUtils.clamp(fraction,0,1):0
  state.panels.update(0,state.open,false,0)
}

export function motorToggle(car,part,speed=0){
  if(car?.type==='cycle'){
    if(part!=='lights')return 'Unavailable on this bicycle'
    const data=car.obj.userData
    data.headlights=data.headlights==='on'?'off':data.headlights==='off'?'automatic':'on'
    return 'Cycle lamp · '+data.headlights
  }
  const state=control(car)
  if(!state)return 'Get in a vehicle first'
  if(part==='lights'&&car.type!=='rickshaw'){
    const data=car.obj.userData
    data.headlights=data.headlights==='on'?'off':data.headlights==='off'?'automatic':'on'
    if(state.motor.lamps)state.motor.lamps.visible=data.headlights!=='off'
    return 'Headlights · '+data.headlights
  }
  if(part==='doors'&&car.type==='bus'){
    if(Math.abs(speed)>1)return 'Stop to open bus doors'
    const data=car.obj.userData,on=!data.busOpening
    data.setBusDoors(on)
    return 'Bus doors · '+(on?'opening':'closing')
  }
  if(!saloon(car.type)||!Object.hasOwn(panelLabels,part))return 'Unavailable on this vehicle'
  if(part!=='windows'&&Math.abs(speed)>1)return 'Stop to use the '+panelLabels[part].toLowerCase()
  const on=state.open[part]=!state.open[part]
  return panelLabels[part]+' · '+(part==='windows'?(on?'down':'up'):(on?'open':'closed'))
}

export function motorImpact(car,speed){
  const state=control(car)
  if(!state||car.type==='rickshaw')return
  state.wear=T.MathUtils.clamp(car.damage||0,0,1)
  state.panels.impact(state.wear,Math.abs(speed))
}

const orient=new T.Quaternion(),view=new T.Euler(0,0,0,'YXZ')
export function motorCamera(car,cam,{active=false,look=0,tilt=0,rear=false,speed=0,motion,time,
  renderer,scene,passenger=false}={}){
  const state=control(car)
  if(!state||!seats[car.type])return false
  const {motor,panels,open}=state
  const dt=time==null?1:state.time==null?1/60:T.MathUtils.clamp(time-state.time,0,.1)
  state.time=time??null
  const wear=T.MathUtils.clamp(car.damage||0,0,1)
  if(wear!==state.wear){panels.impact(wear,0);state.wear=wear}
  if(Math.abs(speed)>2)open.doors=open.bonnet=open.boot=false
  if(car.type==='bus'&&Math.abs(speed)>2&&car.obj.userData.busOpening)car.obj.userData.setBusDoors(false)
  const wheelie=car.type==='bike'?(motion?.wheelie||0):0
  if(wheelie||state.raised){
    // Rotate around the rear axle rather than sinking the back tyre.
    const a=wheelie*.49
    car.obj.rotation.x=(motion?.pitch||0)+(motion?.kerbPitch||0)+a
    car.obj.position.set(0,.708*Math.sin(a)+.315*(1-Math.cos(a)),.708*(1-Math.cos(a))-.315*Math.sin(a))
    state.raised=wheelie>0
  }
  const inside=active&&!rear
  panels.update(dt,open,inside,motion?.steer||0)
  motor.setInside(inside,passenger)
  if(state.instruments)state.instruments.visible=inside
  if(!active)return false
  car.rig.visible=car.obj.visible=true
  if(rear){
    cam.position.set(0,car.type==='bus'?2.25:1.44,car.l*.51)
    car.rig.localToWorld(cam.position)
    car.rig.getWorldQuaternion(cam.quaternion)
    view.set(-.071,Math.PI,0,'YXZ')
  }else{
    cam.position.fromArray(seats[car.type][passenger?1:0])
    motor.sprung.localToWorld(cam.position)
    motor.sprung.getWorldQuaternion(cam.quaternion)
    const low=car.type==='bike'||car.type==='rickshaw'
    view.set(-(low?.255:.18)-tilt*.74-wheelie*.402,look+(passenger&&car.type==='bus'?.39:0),0,'YXZ')
    if(!state.instruments)state.instruments=cabInstruments(car,motor)
    state.instruments.visible=true
    state.instruments.refresh({speed,motion,time:time??0,renderer,scene})
  }
  cam.quaternion.multiply(orient.setFromEuler(view))
  cam.fov=(cam.aspect<1?84:69)+Math.min(7,Math.abs(speed)*.2)
  cam.updateProjectionMatrix()
  return true
}
