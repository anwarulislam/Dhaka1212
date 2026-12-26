import * as T from 'three'
import {compileSite} from './landmark-kit.js'
import {ink,green,red,white,cream,steel,wood,lamp,sides} from './neighborhood-kit.js'
import {createWalker} from './streetlife.js'

const duration=52
// An abbreviated intercity journey. The coach remains near the origin
// while individually batched stretches of the countryside move past it.
export function expressMetres(t){
  const seconds=Math.max(0,Math.min(duration,t))
  const s=Math.min(seconds,duration-seconds)
  const early=s<6?2*s*s:24*(s-3)
  return seconds<=duration*.5?early:24*(duration-6)-early
}
export function coach(b,local=false){
  b.box(0,-.15,0,3.23,.15,14,0x4d5553,'tile')
  b.box(0,-.54,0,2.98,.39,13.9,ink,'metal')
  b.box(0,2.56,0,3.38,.16,14,white,'metal')
  b.box(0,.004,0,.73,.009,13.95,0x933c33,'cloth')
  for(const s of sides){
    b.box(0,0,6.94*s,3.25,2.62,.145,cream)
    b.box(0,0,6.84*s,1.01,2.16,.09,green,'metal')
    b.box(0,1.12,6.76*s,.66,.78,.08,0x305568,'darkglass')
    b.box(s*1.61,0,0,.117,.99,14,green,'metal')
    b.box(s*1.61,1.96,0,.117,.61,14,green,'metal')
    b.box(s*1.68,.68,0,.04,.23,14,white)
    b.box(s*1.69,.59,0,.05,.096,14,red)
    b.box(s*1.53,.12,0,.078,.87,14,0xc3b197)
    b.box(s*1.53,1.96,0,.078,.56,14,cream)
    b.box(s*1.485,.95,0,.14,.047,14,wood,'wood')
    b.box(s*1.21,1.99,0,.66,.056,13.82,steel,'metal')
    b.box(s*.88,2.03,0,.047,.077,13.82,white)
    for(const z of [-5,5]){
      b.box(s*1.34,-.87,z,.24,.47,2.7,ink,'metal')
      b.box(s*1.48,-.87,z,.033,.045,2.26,steel)
    }
    for(let k=-5;k<=5;k++){
      const z=k*1.16
      b.box(s*1.61,.99,z-.58,.117,.98,.19,green,'metal')
      b.box(s*1.54,1,z-.58,.077,.98,.201,white)
      b.box(s*1.46,1,z-.55,.075,.96,.147,0x335f75,'cloth')
      b.box(s*1.56,1.47,z,.055,.03,1.15,steel,'metal')
      b.box(s*1.56,1.89,z,.056,.052,1.15,steel,'metal')
      b.box(s*.91,2.06,z-.48,.035,.49,.046,steel,'metal')
      if((k*s+16)%3!==0){
        b.box(1.2*s,2.055,z,.47,.31,.81,[0x8c4224,0x2a3938,0x824448,0x334d6b][(k+6)%4],'cloth')
        b.box(1.2*s,2.37,z,.046,.046,.23,ink)
        for(const f of sides)b.box(1.2*s,2.055,z+.25*f,.49,.32,.041,steel)
      }
      for(const x of [.67,1.21]){
        b.box(x*s,.042,z,.31,.36,.36,0x2a4242,'metal')
        b.box(x*s,.389,z,.504,.134,.546,0x286364,'cloth')
        b.box(x*s,.513,z+.209,.504,.709,.119,0x216068,'cloth')
        b.box(x*s,1.016,z+.208,.382,.243,.14,white,'cloth')
        b.box(x*s,.711,z+.288,.384,.202,.041,0x204349)
        for(const f of sides)b.box((x+f*.253)*s,.601,z,.038,.065,.47,steel,'metal')
      }
    }
    b.box(s*.44,2.474,0,.096,.053,12.73,lamp,'light')
    b.with(s*1.705,0,0,s*Math.PI*.5,()=>b.sign(0,2.24,0,4.8,.4,local?'বাংলাদেশ রেলওয়ে   •   ঢাকা লোকাল':'বাংলাদেশ রেলওয়ে   •   কক্সবাজার',green,cream))
  }
  b.sign(0,2.35,-6.778,2.12,.26,local?'ঢাকা লোকাল   •   DHAKA LOCAL':'কক্সবাজার   •   COX’S BAZAR',ink,lamp)
}
export function furnishCoach(car,people){
  const wheels=new T.InstancedMesh(new T.CylinderGeometry(.353,.353,.104,20),new T.MeshStandardMaterial({color:0x262322}),8)
  let ix=0
  for(const x of [-.86,.86])for(const z of [-5.7,-4.3,4.3,5.7])
    wheels.setMatrixAt(ix++,new T.Matrix4().makeRotationZ(Math.PI*.5).setPosition(x,-.442,z))
  car.add(wheels)
  for(const [id,x,n] of [[6,-1.21,-4],[9,.67,-2],[5,.67,1],[8,-1.21,2],[11,-.67,2],[10,1.21,4],[7,-1.21,-1]]){
    const p=createWalker(id);car.add(p)
    p.position.set(x,-.334,n*1.16-.04);p.scale.setScalar(.91)
    p.userData.idle(.1)
    for(const b of p.children[0].skeleton.bones){
      if(b.name.endsWith('Thigh'))b.rotation.x=1.54
      if(b.name.endsWith('Shin'))b.rotation.x=-1.49
      if(b.name.endsWith('UpperArm'))b.rotation.x=.59
      if(b.name.endsWith('Forearm'))b.rotation.x=.68
    }
    people.push(p)
  }
  const light=new T.PointLight(0xffdfac,5.8,11,1.4)
  light.position.set(0,2.34,0);car.add(light)
}
function countryside(b,i){
  b.box(0,-1.11,0,165,.104,48.04,0x879247,'grass')
  b.box(0,-1.03,0,6.75,.119,48.04,0x5e5745,'stone')
  for(let k=0;k<60;k++)b.box(0,-.916,k*.8-24,2.61,.1,.182,wood,'wood')
  for(const s of sides){
    b.box(.74*s,-.818,0,.072,.079,48.03,steel,'metal')
    for(let k=0;k<6;k++){
      const z=-20+k*8,x=16+(i*23+k*7)%28
      b.box(20*s,-1,z,32,.075,7.76,[0x739047,0x90a44f,0x789e57,0xb2ac48][(k+i)%4],'grass')
      b.box(20*s,-1,z-3.8,32,.117,.28,0x795e38,'stone')
      if((k+i)%2)b.tree(x*s,z,4.5+(k+i)%5)
      else if((k+i)%3){
        b.box(x*s,-1,z,7,3.8,5,[0xbc8b52,0xab6448,0xb2a181,0xcdab77][(k+i)%4])
        b.box(x*s,2.77,z,7.45,.16,5.6,i%2?0x376859:0x7c9297,'metal')
        b.box((x-3.53)*s,-1,z,.075,2.38,1.09,ink)
        for(const f of sides)b.box((x-3.54)*s,.33,z+f*1.41,.086,1.24,1,0x37505a,'darkglass')
      }
      b.tree((47+(k*13+i)%22)*s,z,6+(i+k)%7)
    }
  }
  b.cyl(-4.8,-1,0,.103,8.71,steel)
  b.box(-4.8,6.92,0,2.04,.12,.17,wood)
  for(const f of sides)b.box(-4.8+f*.96,7,0,.03,.03,48.01,ink)
}
export function makeExpress(g,scene,cam){
  let root,car,elapsed=0,mode,paidMinute
  const landscape=[],people=[]
  function build(){
    root=new T.Group();root.name='Dhaka · Intercity';scene.add(root)
    const draw=(name,build)=>compileSite({x:0,z:0,name,yaw:0,build}).node
    car=draw('Green intercity · Chair coach',coach);root.add(car)
    for(let i=0;i<7;i++){
      const land=draw('Paddy · '+i,b=>countryside(b,i))
      landscape.push(land);root.add(land)
    }
    for(const s of sides){
      const adjacent=car.clone()
      adjacent.position.z=14.46*s
      root.add(adjacent)
    }
    furnishCoach(car,people)
  }
  function start(){
    if(g.cash<165){g.alert('Express ticket costs ৳165');return}
    if(!root)build()
    paidMinute=Math.ceil(g.clock.minute/60)*60
    mode=elapsed=0
    root.position.set(g.pos.x,147,g.pos.z);root.visible=true;g.clearKeys()
    g.cash-=165;g.saveWallet();g.speed=0
    g.waypoint=g.target=null
    g.banner('কক্সবাজার এক্সপ্রেস','Kamalapur → Cox’s Bazar · ৳165 · C to look around')
  }
  function reset(){if(root)root.visible=false}
  function arrive(){
    reset()
    g.calendar.skip(g.time,(paidMinute+330)/60)
    g.fastTravel(g.landmarks.byId.get('cox-bazar').target)
    g.saveWallet()
  }
  function update(dt){
    elapsed+=dt
    if(elapsed>=duration)return arrive()
    const v=expressMetres(elapsed)
    landscape.forEach((p,i)=>{p.position.z=(v+48*i)%336-168})
    car.rotation.z=Math.sin(v*.18)*.0085
    for(let i=0;i<people.length;i++)people[i].children[0].skeleton.getBoneByName('head').rotation.y=.18*Math.cos(i*4.11+elapsed*.97)
    const [cx,cy,cz,x,y,z]=[
      [0,1.57,4.29,0,1.32,-4],
      [-1.21,1.162,1.18,-6,1.22,.6],
      [8.9,2.31,3.7,0,1,.36],
      [.64,1.26,4.55,-1,1.24,1]
    ][mode]
    cam.position.copy(root.position);cam.position.x+=cx;cam.position.y+=cy+.018*Math.sin(v*.8);cam.position.z+=cz
    cam.lookAt(root.position.x+x,root.position.y+y,root.position.z+z)
    cam.updateMatrixWorld()
  }
  return {start,reset,update,arrive,view(){mode=(mode+1)%4},
    get active(){return !!root?.visible},
    get hint(){return 'Cox’s Bazar Express · '+Math.ceil(duration-elapsed)+'s · C view · E arrive'}}
}
