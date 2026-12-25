import {Vector3} from 'three'
import {createWalker} from './streetlife.js'
import {automobile} from './traffic.js'
import {createLift} from './para-lift.js'
import {createLink} from './para-link.js'

// Outside an accepted passenger ride both peers simulate their own streets.
// A lift mirrors visible traffic. Progress and purchases are always local.
export function createFriend(g,scene){
  const link=createLink(),position=new Vector3(),cache=new Map()
  const badge=document.createElement('div')
  badge.className='alap-peer';badge.hidden=true
  document.getElementById('hud').append(badge)
  const lift=createLift(g,link)
  let body,next=0
  function hide(){
    if(body)body.visible=false
    body=null;badge.hidden=true
  }
  function update(dt,cam){
    if(!link.connected||g.landmarks.remote||g.flight?.active){lift.reset();hide();return}
    if(g.time>=next){
      next=g.time+.08
      const {x,y,z}=g.pos
      link.send({x,y,z,yaw:g.yaw,speed:g.speed,type:g.type,persona:g.persona},lift.packet())
    }
    const p=link.other
    if(!p||p.type==='speedboat'){lift.leave();hide();return}
    if(lift.driver()){hide();return}
    const distance=Math.hypot(p.x-g.pos.x,p.z-g.pos.z)
    if(distance>125){lift.leave();hide();return}
    const foot=p.type==='foot',key=foot?p.persona:p.type
    if(!cache.has(key)){
      if(foot){
        const actor=createWalker(p.persona)
        scene.add(actor);cache.set(key,{actor})
      }else{
        const car=automobile(scene,p.type,0x168478,true,p.x,p.z,p.yaw)
        cache.set(key,{actor:car.rig,car})
      }
    }
    const {actor,car}=cache.get(key)
    if(body!==actor){
      hide();body=actor;body.visible=true
      body.position.copy(p);body.rotation.y=p.yaw
    }
    const mix=1-Math.exp(-dt*15)
    const d=body.position.distanceTo(p)
    body.position.lerp(p,d>8?1:mix)
    const a=p.yaw-body.rotation.y
    body.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*mix
    if(foot){
      body.userData.conditions?.({dt,rain:g.rain})
      body.userData.travel(Math.min(.32,d*mix),dt,g.time)
    }else{
      if(car.persona!==p.persona){
        car.obj.userData.setRider(true);car.obj.userData.setPersona(p.persona);car.persona=p.persona
      }
      if(p.type==='cycle')car.obj.userData.pedalling=Math.abs(p.speed)>.6
      car.obj.userData.animate(p.speed,g.time,false,0,0)
    }
    if(lift.riding){lift.mirror(p,dt,cam,car);badge.hidden=true;return}
    body.visible=distance>(foot?.48:1.38)
    position.copy(body.position);position.y+=foot?2.16:car.type==='bus'?3.62:2.5
    position.project(cam)
    badge.hidden=!body.visible||Math.abs(position.x)>.93||Math.abs(position.y)>.94||position.z>1||position.z<0
    if(!badge.hidden){
      badge.textContent=['Rafi','Nila','Babu'][p.persona]+' · '+Math.round(distance)+' m'
      badge.style.transform='translate(-50%,-100%) translate('+Math.round((position.x+1)*innerWidth*.5)+'px,'+Math.round((1-position.y)*innerHeight*.5)+'px)'
    }
  }
  return {link,update,lift,get riding(){return lift.riding},close(){lift.reset();link.close();hide();next=0}}
}
