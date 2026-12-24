import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'
import {contactShadows} from './home-shadows.js'
import {compileSite} from './landmark-kit.js'
import {rooftop,apartment,furnishRoof,furnishApartment} from './home-buildings.js'

// bed / lift / guest / fan coordinates use landmark-local [east, south, height].
// The lift landings share a horizontal position at street and apartment level.
export const sites=[
  {id:'flat-chawk',home:'chawk',name:'Old Dhaka rooftop room',bn:'পুরান ঢাকার ছাদবাড়ি',
    x:-549,z:4874,w:26,d:30,yaw:3.045,spawn:[-7.8,12.6],meet:[-5.1,11.7],
    bed:[3,-6,7.2],guest:[3,2.8,7.2],fan:[3,-6.8,10.34],
    build:rooftop,furnish:furnishRoof},
  {id:'flat-newmarket',home:'newmarket',name:'New Market apartment',bn:'নিউ মার্কেট ফ্ল্যাট',
    x:-1659,z:3139,w:42,d:46,yaw:-3.115,spawn:[0,19],meet:[2.7,15.4],
    lift:[0,4,19.2],bed:[5,-4,19.2],guest:[-2.7,-1.8,19.2],fan:[-.42,-2.7,22.5],
    build:b=>apartment(b,false),furnish:b=>furnishApartment(b,false)},
  {id:'flat-dhanmondi',home:'dhanmondi',name:'Dhanmondi Road 10A apartment',bn:'ধানমন্ডি ১০এ',
    x:-2570,z:1324,w:42,d:46,yaw:.561803,spawn:[0,19],meet:[2.7,15.4],
    lift:[0,4,19.2],bed:[5,-4,19.2],guest:[-2.7,-1.8,19.2],fan:[-.42,-2.7,22.5],
    build:b=>apartment(b,false,true),furnish:b=>furnishApartment(b,false)},
  {id:'flat-gulshan',home:'gulshan',name:'Gulshan penthouse',bn:'গুলশান পেন্টহাউস',
    x:1287,z:-3693,w:57,d:53,yaw:1.68,spawn:[0,23],meet:[3,17],
    lift:[0,6,38.4],bed:[7,-5,38.4],guest:[-2.7,-1.8,38.4],fan:[-.42,-2.7,42.3],
    build:b=>apartment(b,true),furnish:b=>furnishApartment(b,true)}
]

function place(object,site,[u,v,y]){
  const c=Math.cos(site.yaw),s=Math.sin(site.yaw)
  object.position.set(site.x+c*u+s*v,y,site.z-s*u+c*v)
}
function makeFan(){
  const b=new Batch()
  b.tube([0,.38,0],[0,.01,0],.021,0x403633,12,.021,true)
  b.tube([0,.056,0],[0,-.063,0],.126,0xb38c45,16,.134,true)
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,c=Math.cos(a),s=Math.sin(a)
    const p=(x,z)=>[x*c-z*s,z*.11,x*s+z*c]
    b.quad(p(.08,-.05),p(.86,-.11),p(.9,.13),p(.08,.071),0x503725)
  }
  return b.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),false)
}

export function createHomes(g,scene){
  // Only the closest owned home needs its optional decorations in memory.
  // One fan and the two possible guest rigs can be reused at all three addresses.
  let furnished,decor,fan,guest,speed=0
  const friends=[],floors=new Map()
  let upstairs,visit,replied,talk=0
  function update(dt,state){
    const nearby=sites.find(s=>Math.hypot(s.x-g.pos.x,s.z-g.pos.z)<85)
    const upper=nearby&&Math.abs(g.pos.y-nearby.bed[2])<4?nearby:undefined
    if(upper!==upstairs){
      if(upstairs)floors.get(upstairs).visible=false
      if(upper){
        if(!floors.has(upper)){
          const mesh=contactShadows(upper)
          scene.add(mesh);floors.set(upper,mesh)
        }
        floors.get(upper).visible=true
      }
      upstairs=upper
    }
    const here=nearby&&state?.homes?.includes(nearby.home)?nearby:undefined
    const upgraded=here&&state.furniture?.includes(here.home)?here:undefined
    if(upgraded!==furnished){
      decor?.dispose()
      furnished=upgraded
      if(furnished){
        decor=compileSite({...here,build:here.furnish})
        scene.add(decor.node)
        if(!fan){fan=makeFan();scene.add(fan)}
        place(fan,here,here.fan)
      }else decor=null
    }
    if(fan){
      fan.visible=!!upgraded
      speed+=((g.blackout?0:7.2)-speed)*(1-Math.exp(-dt*1.4))
      if(fan.visible)fan.rotation.y+=speed*dt
    }
    // The invitation is consumed on chat. Keep the visitor in the room
    // through the response and until the player goes back downstairs.
    if(!here||upper!==here||visit!==here){
      visit=null;replied=false;talk=0
    }
    if(here&&here===upper&&state.guest===here.home){
      visit=here;replied=false
    }
    if(visit){
      if(!replied&&!state.guest){replied=true;talk=2.6}
      const who=g.persona===1?0:1
      if(!friends[who]){
        friends[who]=createWalker(who)
        scene.add(friends[who])
      }
      if(guest&&guest!==friends[who])guest.visible=false
      guest=friends[who]
      guest.visible=true
      place(guest,here,here.guest)
      const dx=guest.position.x-g.pos.x,dz=guest.position.z-g.pos.z
      guest.rotation.y=Math.atan2(dx,dz)
      guest.userData.travel(0,dt,g.time,0)
      if(talk>0){
        const level=.5+.23*Math.sin(17*g.time)+.22*Math.sin(9*g.time)
        guest.userData.talk(level*Math.min(1,talk*3),g.time)
        talk-=dt
      }
    }else if(guest)guest.visible=false
  }
  return {update}
}
