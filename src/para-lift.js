import {seatedFare} from './vehicles.js'
import {releaseSeat} from './ride-pose.js'

const seats=['sedan','bike','cng','rickshaw','bus']
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function createLift(g,link){
  let offer=false,riding='',seat,model,silent=true,view=0
  const runs=g.city.busNetwork.runs
  const code=c=>c.type==='bus'?runs.findIndex(v=>v.board===c.service)+1:0
  const available=()=>!g.heat&&!g.delivery&&!g.alap.busy&&!g.outings.busy&&!g.landmarks.remote&&
    !g.shops.inside&&!g.knockedOut&&!g.takeover.busy&&!g.seat&&!g.traffic.patrol.detained
  function request(){
    if(offer){offer=false;clearSeat();return 'Passenger invitation withdrawn'}
    if(!available()||!seats.includes(g.type)||Math.abs(g.speed)>1)return 'Park your vehicle on the street first'
    offer=true
    return 'Lift offered · Your friend can board on foot with E'
  }
  function packet(){
    if(offer&&(!available()||!seats.includes(g.type)))offer=false
    if(!offer&&!riding){
      if(silent)return
      silent=true;return {mode:0}
    }
    silent=false
    if(riding)return {mode:2}
    const drivers=link.lift?.mode===2?g.traffic.drivers.filter(c=>c.active&&c.rig.visible)
      .map(c=>({active:true,rig:c.rig,id:c.id,pos:c.pos,yaw:c.yaw,speed:c.speed,line:code(c)})):[]
    return {mode:1,drivers,line:code(g.body)}
  }
  function prompt(){
    if(riding)return ['E','Get off · C to change view']
    const p=link.other
    if(p&&link.lift?.mode===1&&seats.includes(p.type)&&Math.abs(p.speed)<1.45&&
      g.type==='foot'&&available()&&gap(g.pos,p)<6)return ['E','Ride with your friend']
  }
  function interact(){
    if(riding)return leave()
    if(!prompt())return
    riding=link.other.type;view=0
    g.clearKeys();g.takeover.cancelTransition?.();g.combat.reset(g.health)
    g.alert('Riding together · C camera · E get off')
  }
  function clearSeat(){releaseSeat(seat);seat=null;model=null}
  function attach(car,id,source){
    if(!seat||model!==car.obj||seat.userData.id!==id){
      clearSeat();model=car.obj
      const {sprung,chassis}=model.userData.motor
      seat=seatedFare(car.type,id,chassis.material,source)
      sprung.add(seat)
    }
    seat.userData.ride(g.time,g.speed)
  }
  function leave(){
    if(!riding)return
    riding='';clearSeat();g.clearKeys();g.speed=0
    const x=g.pos.x-Math.cos(g.yaw)*2,z=g.pos.z+Math.sin(g.yaw)*2
    const p=g.city.surface(x,z,1.8)?{x,z}:g.city.nearest(g.pos.x,g.pos.z)
    g.pos.set(p.x,0,p.z);g.immunity=2
    g.traffic.resumeLocal();g.alert('Back on foot')
  }
  function mirror(p,dt,cam,car){
    const lift=link.lift
    if(!lift||lift.mode!==1||!car||car.type!==riding||!available()||gap(p,g.pos)>38||
      Math.abs(p.y)>.8||!g.city.surface(p.x,p.z,4))return leave()
    const pos=car.rig.position,yaw=car.rig.rotation.y
    g.pos.copy(pos);g.yaw=g.camYaw=yaw;g.speed=p.speed
    car.rig.visible=true
    if(lift.line)car.obj.userData.setBusService?.(runs[lift.line-1].board)
    const actor=g.playerActors[g.persona]
    actor.userData.conditions({dt,rain:g.rain,sheltered:car.type!=='bike'})
    attach(car,g.persona,actor)
    for(const c of g.traffic.drivers){
      const q=lift.slots.get(c.id)
      c.rig.visible=!!q&&gap(q,p)<160
      if(!c.rig.visible)continue
      const t=gap(c.pos,q)>8?1:1-Math.exp(-dt*13)
      c.pos.x+=(q.x-c.pos.x)*t;c.pos.z+=(q.z-c.pos.z)*t
      const a=q.yaw-c.rig.rotation.y
      c.rig.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*t
      if(q.line)c.obj.userData.setBusService?.(runs[q.line-1].board)
      c.obj.userData.animate(q.speed,g.time,q.speed<.2,0)
      c.obj.userData.detailAt?.(pos)
    }
    for(const a of g.playerActors)a.visible=false
    const d=(riding==='bus'?11:6)*(view?-1:1)
    cam.position.set(pos.x+Math.sin(yaw)*d,riding==='bus'?4.1:2.58,pos.z+Math.cos(yaw)*d)
    cam.lookAt(pos.x,riding==='bus'?1.91:.95,pos.z)
    cam.updateMatrixWorld()
  }
  function driver(source){
    const p=link.other
    if(offer&&link.lift?.mode===2&&p?.type==='foot'&&gap(g.pos,p)<36){attach(g.body,p.persona,source);return true}
    if(!riding)clearSeat()
  }
  function reset(){offer=false;leave();clearSeat()}
  return {driver,packet,reset,request,interact,prompt,mirror,leave,
    view(){view=1-view},get riding(){return !!riding},get offered(){return offer}}
}
