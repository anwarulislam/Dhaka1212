import * as T from 'three'
import {compileSite} from './landmark-kit.js'
import {lifeRing} from './other-river-park.js'
import {createWalker} from './streetlife.js'
import {buildBoat,buildWake,captain,pennant,gate} from './boat.js'
import {channel,bearing,course,slip,wrap} from './ghat-channel.js'
const navy=0x173c4e,white=0xfff7de,ochre=0xe5a644,rust=0xb74731,iron=0x47535a,green=0x125746,glass=0x2e535f
const sides=[-1,1],pi=Math.PI

export function landingModel(scene){
  const at=channel(100,220)
  const {node}=compileSite({...at,name:'Buriganga · Keraniganj landing',yaw:2.63,build:b=>{
    b.box(0,-.22,-.23,6,.32,15.47,iron,'metal')
    b.box(0,.086,-.23,6,.068,15.47,0x8e6949,'wood')
    for(const s of sides){
      b.box(s*2.93,1.16,-.23,.09,.093,15.47,white)
      for(let i=0;i<9;i++)b.cyl(s*2.93,.15,-7.88+i*1.9,.068,1.05,iron,.068,7)
      b.cyl(s*2.74,0,-2.15,.113,4.79,iron,.113,8)
      b.cyl(s*2.74,0,7.1,.164,2.68,green,.164,8)
      b.ball(s*2.74,2.59,7.1,.18,.24,.18,white)
    }
    b.box(0,3.09,-2.14,6.5,1.43,.19,green)
    b.sign(0,3.11,-2,6.39,1.38,'কেরানীগঞ্জ ঘাট',green,white)
    b.sign(0,3.11,-2.26,6.39,1.38,'সদরঘাট  •  লঞ্চ',green,white,pi)
  }})
  node.visible=false;scene.add(node)
  return node
}
function passenger(b){
  // V-bottom hull and tapering bow. The rear deck doubles as the camera seat.
  const shape=[[-9.12,.18,1.68],[-8.47,.9,1.55],[-6.7,1.935,1.31],[-4.1,2.48,1.13],
    [2,2.54,1.02],[6.41,2.43,.98],[8,2.17,.99]]
  for(const s of sides){
    for(let j=1;j<shape.length;j++){
      const p=(i,f=1)=>{const [z,x,y]=shape[i];return [s*x*(.81+.19*f),-.34+(y+.34)*f,z]}
      const centre=i=>[0,shape[i][2],shape[i][0]]
      b.tri(p(j-1),p(j),centre(j),0x857258)
      b.tri(p(j-1),centre(j),centre(j-1),0x857258)
      for(const [a,r,c] of [[0,.44,rust],[.44,.81,green],[.81,.94,white],[.94,1,navy]]){
        b.tri(p(j-1,a),p(j,a),p(j,r),c)
        b.tri(p(j-1,a),p(j,r),p(j-1,r),c)
      }
      const v=i=>{const [x,y,z]=p(i);return [x,y+.81,z]}
      b.beam(...p(j),...v(j),.043,iron)
      b.beam(...v(j-1),...v(j),.049,white)
    }
    for(let k=0;k<7;k++){
      const z=-5.08+k*1.78
      b.box(s*2.01,1.05,z,.084,2.58,.084,white,'metal')
      b.box(s*1.5,1.16,z,.62,.29,1.72,0x906744,'wood')
      b.box(s*1.92,1.23,z,.062,.75,1.71,navy)
      if(k%2===0){
        const x=k===0?2.25:2.52
        b.ball(s*x,.15,z,.163,.412,.42,0x171f24)
        b.beam(s*x,.65,z,s*2.01,1.62,z,.023,iron)
      }
    }
    b.box(s*2.11,3.16,.34,.218,.61,12.29,green)
    b.sign(s*2.23,3.16,.36,7.16,.54,'ঢাকা   •   কেরানীগঞ্জ',green,white,s*pi*.5)
    for(const z of [-2.21,3.27])b.with(s*2.49,1.91,z,s*pi*.5,()=>lifeRing(b,0,0,0))
    // Raised handrails, tied luggage and ventilated roof hatches.
    for(let i=0;i<6;i++)b.cyl(s*2.09,3.91,-5.43+2.34*i,.034,.59,iron,.034,8)
    b.box(s*2.09,4.45,.39,.064,.063,11.87,white,'metal')
    b.box(s*1.46,3.95,.18,.66,.41,1.73,ochre,'wood')
    for(const z of [-.34,.72])b.box(s*1.46,3.93,z,.69,.46,.082,navy,'metal')
    for(let k=0;k<4;k++)b.box(s*1.32,4.094,-3.51+k*.57,.039,.146,.4,iron,'metal')
    b.ball(s*1.96,3.89,-5.6,.104,.129,.127,s===1?0x67ce8a:0xd6423f)
    b.box(s*1.89,2.16,-4.31,.077,1.42,.146,white)
    b.cyl(s*2.02,.99,7.83,.047,.92,iron,.047,8)
  }
  b.box(0,-.09,8,4.31,.97,.06,green)
  b.box(0,.85,8,4.31,.137,.08,white)
  b.box(0,1.83,7.83,4.1,.077,.08,white)
  for(const s of sides)b.cyl(.55*s,.99,7.83,.047,.92,iron,.047,8)
  b.box(0,1,.27,3.94,.205,11.78,0xa78255,'wood')
  b.box(0,3.69,.34,4.57,.206,12.33,white,'metal')
  b.box(0,3.81,.37,4.28,.161,12.09,0xaac5bf,'metal')
  b.box(0,3.12,6.41,4.41,.64,.12,green)
  b.sign(0,3.13,6.48,4.34,.56,'এম ভি  •  মেঘনা',green,white)
  b.box(0,1.12,-4.31,3.69,1,2.3,green)
  b.box(0,2.12,-4.31,3.68,1.47,2.3,glass,'glass')
  for(const s of [-1,0,1])b.box(1.78*s,2.01,-5.52,.099,1.62,.149,white)
  b.box(0,3.86,-2.63,2.61,.5,2.6,white)
  b.box(0,4.34,-2.63,2.73,.077,2.71,green,'metal')
  for(let j=0;j<7;j++)b.box(-.96+j*.32,4.02,-1.322,.22,.204,.042,iron,'metal')
  b.cyl(0,4.24,-2.81,.061,2.226,iron,.057,8)
  b.ball(0,6.35,-2.81,.129,.14,.127,ochre)
  b.cyl(-1.55,.98,7.02,.22,2.35,iron,.214,8)
  b.cyl(-1.55,3.16,7.02,.228,.43,rust,.228,8)
  b.cyl(-1.55,3.58,7.02,.194,.018,0x161c1e,.194,8)
  b.cyl(0,4.82,-2.81,.185,.294,0xf7d77e,.189,12,'light')
  b.box(0,5.42,-2.81,1.42,.068,.089,white)
  for(const s of sides)b.beam(s*.67,5.43,-2.81,s*1.95,4.47,-5.43,.013,iron)
  for(let k=0;k<8;k++)b.box(1.25,1.32+.34*k,6.71,.61,.046,.062,white,'metal')
  for(const x of [.97,1.54])b.beam(x,.99,6.71,x,4.57,6.71,.044,iron)
}
function passengerCraft(){
  const {node}=compileSite({x:0,z:0,name:'Buriganga · MV Meghna',build:passenger})
  for(let i=0;i<6;i++){
    const npc=createWalker(3+i)
    npc.position.set((i%2===0?1:-1)*.8,1.2,-1.96+2.43*Math.floor(i/2))
    npc.rotation.y=(i%2===0?1:-1)*1.12
    npc.userData.walk(i*.67,0)
    node.add(npc)
  }
  return node
}
// First-person steps in the boat's rotating frame. Keep the passenger in the
// saloon aisle or on the roof walkway, clear of luggage, railings and hatches.
export function stepDeck(p,keys,dt){
  const upper=p.view===2
  const state=p[upper?'roof':'aisle']??={x:0,z:4.9,yaw:0,distance:0}
  const down=(k,alt)=>Number(keys.has(k)||keys.has(alt))
  state.yaw+=dt*2.1*(down('KeyA','ArrowLeft')-down('KeyD','ArrowRight'))
  const speed=dt*1.8*(down('KeyW','ArrowUp')-down('KeyS','ArrowDown'))
  const z=Math.max(upper?-.98:-2.7,Math.min(upper?5.74:6.19,state.z-speed*Math.cos(state.yaw)))
  const w=upper?(z<1.44?.78:1.7):z>3.75?.89:.31
  const x=Math.max(-w,Math.min(w,state.x-speed*Math.sin(state.yaw)))
  state.distance+=Math.hypot(x-state.x,z-state.z)
  state.x=x;state.z=z
  return state
}
export function makeCraft(scene,cam,cruise){
  const boat=cruise?passengerCraft():buildBoat()
  const flag=pennant(),wake=buildWake(),drivers=[]
  if(!cruise){
    for(let i=0;i<3;i++){
      const driver=captain(i)
      boat.add(driver);drivers.push(driver)
    }
  }else flag.group.position.set(-1.6,3.89,4.12)
  boat.add(flag.group)
  boat.rotation.order='YXZ'
  const root=new T.Group()
  root.visible=false
  // Shared foam vertices were authored for the story river, 4.44 m lower.
  wake.root.position.y=4.411
  root.add(boat,wake.root)
  const goal=cruise?null:gate()
  if(goal)root.add(goal.group)
  scene.add(root)
  let yaw,step=-1
  function start(trip,persona){
    root.visible=true;step=-1
    yaw=trip.yaw
    drivers.forEach((p,i)=>p.visible=i===persona)
    wake.reset(trip,yaw)
    if(goal)goal.group.visible=trip.racing
  }
  function frame(dt,p,keys){
    for(const driver of drivers)if(driver.visible)driver.userData.refreshArt()
    const {elapsed:t,view}=p,power=Math.min(1,Math.abs(p.speed)/(cruise?6.7:21))
    const roll=.014*Math.sin(t*1.94)+(p.steer||0)*power*.19
    boat.position.set(p.x,-.035+.038*Math.sin(t*2.9)+.064*power,p.z)
    boat.rotation.set((cruise?.011:.061)*power+.012*Math.sin(t*1.8),p.yaw,roll,'YXZ')
    flag.animate(t,power)
    const trail=cruise?{x:p.x+Math.sin(p.yaw)*5.47,z:p.z+Math.cos(p.yaw)*5.47}:p
    wake.update(dt,t,trail,p.yaw,power)
    if(p.racing&&goal){
      if(step!==p.gate){
        step=p.gate
        const stop=course[step]
        goal.group.position.set(stop.x,0,stop.z)
        goal.group.rotation.y=bearing(course[step-1]||slip,stop)
      }
      goal.beacon.material.opacity=.264+.084*Math.sin(4*t)
      goal.group.position.y=.081+.06*Math.sin(t*2)
    }
    yaw=wrap(yaw+wrap(p.yaw-yaw)*(1-Math.exp(-8*dt)))
    const local=(x,y,z)=>new T.Vector3(p.x+Math.cos(yaw)*x+Math.sin(yaw)*z,y,p.z-Math.sin(yaw)*x+Math.cos(yaw)*z)
    let eye,look
    if(cruise){
      const track=Math.sin(t*.091)
      if(view===1||view===2){
        const d=stepDeck(p,keys,dt),h=(view===1?2.79:5.54)+.031*Math.sin(d.distance*7.4)
        const gaze=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(boat.quaternion).add(boat.position)
        eye=gaze(d.x,h,d.z)
        look=gaze(d.x-Math.sin(d.yaw)*8,h-.77,d.z-Math.cos(d.yaw)*8)
      }else if(view===3){
        eye=local(-17,6.41,-17.5+4.66*track);look=local(0,2.24,-1)
      }else{
        // Swing out to starboard as the ferry clears the moored launches.
        const factor=Math.min(1,t/8)
        eye=local((8+9*track)*factor,7.3+9*track,18.47-2*track)
        look=local(0,1.17,-6.22)
      }
    }else{
      eye=view===1?local(.43,1.716+Math.sin(3*t)*.042,.04):local(.36,view===2?12:3.43+power*.61,view===2?12:7.69+power)
      look=local(.27,.63,view===1?-14:-5)
    }
    cam.position.copy(eye);cam.lookAt(look)
    cam.fov=(cam.aspect<1?74:cruise?56:60)+power*(cruise?0:6)
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  return {start,frame,hide(){root.visible=false}}
}
