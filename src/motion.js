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

// One camera-facing batch for short-lived hot metal and expanding vapour.
// The last damaged ride keeps steaming while its owner walks to the garage.
function crashEffects(scene){
  const capacity=48,puffs=26
  const particles=Array.from({length:capacity},()=>({life:0}))
  const geo=new T.InstancedBufferGeometry()
  geo.instanceCount=0
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0],3))
  geo.setIndex([0,1,2,0,2,3])
  const centres=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage)
  const fades=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('centre',centres);geo.setAttribute('fade',fades)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 centre;
      attribute vec2 fade;
      varying vec2 xy,style;
      void main(){
        vec4 p=modelViewMatrix*vec4(centre.xyz,1.);
        p.xy+=position.xy*centre.w;
        gl_Position=projectionMatrix*p;
        xy=position.xy;
        style=fade;
      }`,
    fragmentShader:`
      varying vec2 xy,style;
      void main(){
        float a=1.-smoothstep(.02,1.,dot(xy,xy));
        vec3 tint=style.y<0.?vec3(5.,1.6,.16):vec3(style.y);
        gl_FragColor=vec4(tint,a*a*style.x);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const batch=new T.Mesh(geo,material)
  batch.name='Engine smoke and impact sparks'
  batch.visible=false;batch.frustumCulled=false;batch.layers.set(1)
  scene.add(batch)
  let ride,damage=0,cursor=0,emit=0
  const random=Math.random
  return (dt,g,driven)=>{
    const car=driven||g.lastRide
    const wear=car?.damage||0
    const impact=car===ride?wear-damage:0
    if(car!==ride||!dt||wear<damage){
      for(const p of particles)p.life=0
      emit=0;batch.visible=false;geo.instanceCount=0
    }
    ride=car;damage=wear
    if(!wear||!car.rig.visible||car.type==='rickshaw'||!dt){
      batch.visible=false;return
    }
    const strength=Math.sqrt(T.MathUtils.smoothstep(wear,.32,.9))
    if(!strength&&!impact&&!batch.visible)return
    const dx=Math.sin(car.yaw),dz=Math.cos(car.yaw),speed=driven?g.speed:0
    const bike=car.type==='bike',rear=car.type==='bus'||car.type==='cng'
    if(impact>.01){
      const n=Math.min(capacity-puffs,7+Math.round(impact*50))
      for(let i=puffs;i<puffs+n;i++){
        const p=particles[i],side=(random()-.5)*car.w
        p.x=car.pos.x-dx*car.l*.48+dz*side
        p.z=car.pos.z-dz*car.l*.48-dx*side
        p.y=.29+random()*.22
        p.vx=(random()-.5)*9;p.vz=(random()-.5)*9;p.vy=1+random()*3.8
        p.life=p.span=.24+random()*.34
      }
    }
    emit+=strength*dt*16
    while(emit>=1){
      emit--
      const p=particles[cursor],side=car.w*(.24+random()*.14)
      const front=car.l*(bike?.09:rear?-.48:.36)
      cursor=(cursor+1)%puffs
      p.x=car.pos.x-dx*front+dz*side
      p.y=bike?.43:rear?.78:.91
      p.z=car.pos.z-dz*front-dx*side
      p.vx=-dx*speed*.78+dz*(.16+random()*.48)
      p.vz=-dz*speed*.78-dx*(.16+random()*.48)
      p.vy=1.23+random()*.78
      p.life=p.span=(1.1+random()*.48)/(1+Math.abs(speed)*.034)
    }
    let count=0
    for(let i=0;i<capacity;i++){
      const p=particles[i]
      if(p.life<=0||(p.life-=dt)<=0)continue
      const age=1-p.life/p.span,hot=i>=puffs
      p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt
      if(hot){
        p.vy-=13*dt
        if(p.y<.06){p.y=.06;p.vy=Math.abs(p.vy)*.38}
      }else{
        const drag=Math.exp(-dt*1.5)
        p.vx*=drag;p.vz*=drag
      }
      centres.setXYZW(count,p.x,p.y,p.z,hot?.055*(1-age*.6):.12+age*.84)
      fades.setXY(count++,hot?1-age*age:Math.sin(Math.PI*age)*.34*strength,hot?-1:.74-.68*strength)
    }
    batch.visible=count>0
    geo.instanceCount=count
    if(count)centres.needsUpdate=fades.needsUpdate=true
  }
}

// Water displaced by the tyre contact patch keeps some forward velocity
// as the vehicle pulls away. Recycle a bounded set of droplets.
export function motionEffects(scene){
  const illuminate=lights(scene)
  const damage=crashEffects(scene)
  const count=320,positions=new Float32Array(3*count),velocity=new Float32Array(3*count),life=new Float32Array(count)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  const spray=new T.Points(geo,new T.PointsMaterial({size:.086,map:decalTexture('#b6dffa',.31),transparent:true,opacity:.46,depthWrite:false}))
  spray.frustumCulled=false;scene.add(spray)
  let cursor=0,remaining=0
  return (dt,g,driven)=>{
    illuminate(g,driven)
    if(g.city)damage(dt,g,driven)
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
