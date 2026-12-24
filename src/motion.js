import * as T from 'three'
import {decalTexture} from './world.js'

// One draw call for the light pools cast onto the street by nearby vehicles.
function lights(scene){
  const carLight=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:decalTexture('#ffffff',.22),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),154)
  carLight.frustumCulled=false;carLight.count=0;scene.add(carLight)
  const placement=new T.Object3D(),color=new T.Color()
  function pool(c,offset,width,length,hex,brightness) {
    if(carLight.count===154)return
    placement.position.set(c.pos.x-Math.sin(c.yaw)*offset,.032,c.pos.z-Math.cos(c.yaw)*offset)
    placement.rotation.y=c.yaw
    placement.scale.set(width,1,length)
    placement.updateMatrix()
    carLight.setMatrixAt(carLight.count,placement.matrix)
    carLight.setColorAt(carLight.count++,color.set(hex).multiplyScalar(brightness))
  }
  function illuminate(c,night,rain,player,braking){
    if(c.type==='rickshaw'||!c.rig.visible||!c.obj.visible)return
    const strength=night?.47:rain?.15:.018
    if(!player&&(night||rain))pool(c,c.l*.5+3.35,c.w+2.67,8.6,c.type==='bus'?0xffce8b:0xffe4ac,strength)
    if(player||night||braking)pool(c,-c.l*.5-.39,c.w*1.85,braking?4:2.1,0xff2c18,strength*(braking?1.7:.63))
  }
  return (g,driven)=>{
    carLight.count=0
    if(driven)illuminate(driven,g.night,g.rain,true,g.keys.has('Space')||g.motion.pitch<-.01)
    if(g.night||g.rain){
      for(const series of [g.traffic.drivers,g.traffic.lake,g.traffic.cops])for(const c of series){
        if(c.rig.visible&&c.pos.distanceToSquared(g.pos)<76**2)illuminate(c,g.night,g.rain,false,c.braked>0||c.speed<.28)
      }
    }
    carLight.instanceMatrix.needsUpdate=true
    if(carLight.instanceColor)carLight.instanceColor.needsUpdate=true
  }
}

// Water displaced by the tyre contact patch keeps some forward velocity
// as the vehicle pulls away. Recycle a bounded set of droplets.
export function motionEffects(scene){
  const illuminate=lights(scene)
  const count=320,positions=new Float32Array(3*count),velocity=new Float32Array(3*count),life=new Float32Array(count)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  const spray=new T.Points(geo,new T.PointsMaterial({size:.086,map:decalTexture('#b6dffa',.31),transparent:true,opacity:.46,depthWrite:false}))
  spray.frustumCulled=false;scene.add(spray)
  let cursor=0,remaining=0
  return (dt,g,driven)=>{
    illuminate(g,driven)
    const fast=Math.abs(g.speed)
    spray.visible=g.rain&&!!driven&&g.settings.quality!=='Performance'&&g.type!=='rickshaw'
    if(!spray.visible||dt===0){life.fill(0);positions.fill(0);spray.visible=false;return}
    const dx=Math.sin(g.yaw),dz=Math.cos(g.yaw)
    remaining+=Math.max(0,fast-3)*dt*27
    while(remaining>=1){
      remaining--
      const i=cursor,j=i*3
      cursor=(cursor+1)%count
      const sign=i%2?1:-1
      const side=sign*(g.type==='bike'?.06:driven.w*.41)
      const back=.337*driven.l*Math.sign(g.speed)
      positions[j]=g.pos.x+side*dz+dx*back
      positions[j+1]=.02
      positions[j+2]=g.pos.z-side*dx+dz*back
      const fwd=g.speed*(.42+.3*Math.random()),spread=sign*(.28+Math.random()*fast*.095)
      velocity[j]=spread*dz-dx*fwd
      velocity[j+1]=.3+Math.random()*Math.min(3.6,fast*.17)
      velocity[j+2]=-spread*dx-dz*fwd
      life[i]=.18+Math.random()*.28
    }
    for(let i=0;i<count;i++){
      const j=i*3
      if((life[i]-=dt)<=0){positions[j+1]=-50;continue}
      positions[j]+=velocity[j]*dt;positions[j+1]+=velocity[j+1]*dt;positions[j+2]+=velocity[j+2]*dt
      velocity[j+1]-=12.1*dt
    }
    geo.attributes.position.needsUpdate=true
  }
}
