import {Mesh,MeshStandardMaterial,Group} from 'three'
import {Batch} from './streetlife-geometry.js'
import {projection} from './city.js'
import {remember} from './para-life.js'
import {zoneAt} from './district.js'
import {hawkers} from './district-kerbs.js'

// Only wake a rigid-body island when something actually hits a stack.
// Local coordinates keep the centimetre-scale contacts stable citywide.
let physics
export async function rubbleWorld(){
  const R=await(physics??=import('@dimforge/rapier3d-compat').then(async m=>{
    await m.default.init()
    return m.default
  }))
  const world=new R.World({x:0,y:-9.81,z:0})
  world.timestep=1/60
  world.createCollider(R.ColliderDesc.cuboid(32,.12,32).setTranslation(0,-.12,0))
  return {R,world}
}
export function crateArt(){
  const b=new Batch()
  for(const s of [-1,1]){
    for(const z of [-.23,.23])b.box(.332*s,0,z,.038,.43,.04,0x906138)
    for(let k=0;k<3;k++){
      const c=[0xa27448,0xc6915b,0xb27e48][k]
      b.box(0,k*.15-.144,.25*s,.716,.103,.018,c)
      b.box(.352*s,k*.15-.144,0,.018,.103,.5,c)
      for(const x of [-.33,.33])b.box(x,k*.15-.144,.261*s,.017,.017,.008,0x614530)
    }
    b.box(.364*s,.115,0,.01,.081,.33,0x286357)
    b.box(.371*s,.115,0,.01,.04,.105,0xf6d796)
  }
  b.box(0,-.202,0,.69,.02,.5,0x7c4e34)
  for(let row=0;row<3;row++)for(let col=0;col<5;col++){
    const x=(col-2)*.119,z=(row-1)*.129
    b.oval(x,.135,z,.062,.066,.064,[0xfb9b0a,0xe6a818,0xf8800a][(col+row*2)%3],8)
    b.oval(x+.023,.193,z,.032,.009,.016,0x637420,6)
  }
  return b.geometry()
}
export function stackSites(city,pos){
  const sites=[]
  const roads=city.nearby(pos.x,pos.z,95)
  for(const edge of roads){
    if(edge.length<33||edge.width<7||edge.width>16)continue
    const market=/Tatibazar|Islampur|Johnson Road|Chawk|Bangshal|English Road/i.test(edge.name)
    if(!market&&(edge.id%7!==0||!hawkers(zoneAt(edge.start.x,edge.start.z))))continue
    const t=projection(pos.x,pos.z,edge)
    if(t.distance>92)continue
    const dx=edge.dx/edge.length,dz=edge.dz/edge.length
    const step=market?24:51
    for(let i=0;step*i+16<edge.length-8;i++){
      const s=step*i+16,offset=(edge.width/2+.29)*((edge.id+i)%2?1:-1)
      const x=edge.start.x+s*dx+dz*offset,z=edge.start.z+s*dz-dx*offset
      const d=Math.hypot(x-pos.x,z-pos.z)
      if(d>80||city.surface(x,z,-.17)||city.isWater(x,z))continue
      sites.push({x,z,d,yaw:Math.atan2(-dx,-dz),key:'fruit-'+edge.id+'-'+i})
    }
  }
  return sites.sort((a,b)=>a.d-b.d).slice(0,10)
}
export function createMarketPhysics(g,scene){
  const geometry=crateArt(),material=new MeshStandardMaterial({vertexColors:true,roughness:.89})
  const stacks=new Map(),pool=[]
  let last,day
  function make(){
    const group=new Group()
    for(let i=0;i<4;i++){
      const mesh=new Mesh(geometry,material)
      mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
    }
    scene.add(group)
    return group
  }
  function replace(site){
    site.physics?.world.free();site.physics=null;site.started=0;site.token=null
    site.group.children.forEach((m,i)=>{
      m.position.set(i===3?.388:-.39,.219+.436*(i%3),0)
      m.rotation.set(0,.027*i,0)
    })
    site.group.visible=!g.ledger.damage[site.key]
  }
  function release(s){
    s.token=null;s.physics?.world.free();s.group.visible=false;pool.push(s.group)
    stacks.delete(s.key)
  }
  function reset(){for(const s of stacks.values())release(s);last=null}
  function refresh(){
    if(day!==g.clock.ordinal){
      day=g.clock.ordinal
      for(const [k,v] of Object.entries(g.ledger.damage))if(v.day+2<=day)delete g.ledger.damage[k]
      reset()
    }
    if(last&&Math.hypot(g.pos.x-last.x,g.pos.z-last.z)<23)return
    last={x:g.pos.x,z:g.pos.z}
    const visible=stackSites(g.city,last).filter(s=>!g.shops.sites.some(t=>Math.hypot(t.door.x-s.x,t.door.z-s.z)<2.1))
    for(const s of stacks.values())if(!visible.some(t=>s.key===t.key))release(s)
    for(const s of visible){
      if(stacks.has(s.key))continue
      s.group=pool.pop()||make()
      s.group.position.set(s.x,.134,s.z);s.group.rotation.y=s.yaw
      stacks.set(s.key,s);replace(s)
    }
  }
  async function breakUp(s,yaw,v){
    const token=s.token={}
    const stamp=g.clock.ordinal
    g.ledger.damage[s.key]={day:stamp}
    remember(g.ledger.press,g.city.district(s)+' · Fruit seller loses a stack of oranges. Repairs cost ৳35.')
    g.alert('কমলার ঝুড়ি · Broken crates · Repair nearby on foot',3)
    g.alap?.incident('collision');g.saveWallet()
    let island
    try{island=await rubbleWorld()}catch{if(s.token===token)s.group.visible=false;return}
    const {world,R}=island
    if(s.token!==token){world.free();return}
    const speed=Math.min(4.35,Math.max(1.4,v*.38))
    s.physics=island;s.started=g.time
    s.bodies=s.group.children.map((m,i)=>{
      const {x,y,z}=m.position
      const a=yaw-s.yaw+.23*(i-2),force=speed*(i===2?1.35:i===1?.86:.44)
      const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z)
        .setLinvel(-Math.sin(a)*force,.47*force,-Math.cos(a)*force)
        .setAngvel({x:i*.81,y:-.9+i*.37,z:2.7-i}).setAngularDamping(.37).setLinearDamping(.43).setCcdEnabled(true))
      world.createCollider(R.ColliderDesc.cuboid(.36,.215,.26).setFriction(.67).setRestitution(.16),body)
      return body
    })
    s.rest=0
  }
  function hit(p,yaw,v,w=.09,l=.09){
    if(p.y>1.64||p.y<-.25||v<2.9)return false
    for(const s of stacks.values()){
      if(g.ledger.damage[s.key])continue
      const x=s.x-p.x,z=s.z-p.z
      if(Math.abs(x*Math.cos(yaw)-z*Math.sin(yaw))>w/2+.65||
         Math.abs(x*Math.sin(yaw)+z*Math.cos(yaw))>l/2+.49)continue
      breakUp(s,yaw,Math.abs(v));return true
    }
    return false
  }
  function update(dt){
    if(!g.clock||g.landmarks.remote||g.shops.inside){reset();return}
    refresh()
    if(g.type!=='foot'&&!g.alap.riding&&g.immunity<1)hit(g.pos,g.yaw,Math.abs(g.speed),g.body.w,g.body.l)
    for(const s of stacks.values())if(s.physics){
      if(g.time>s.started+9){s.group.visible=false;s.physics.world.free();s.physics=null;continue}
      s.rest+=Math.min(.1,dt)
      while(s.rest>=1/60){s.physics.world.step();s.rest-=1/60}
      s.bodies.forEach((body,i)=>{
        const m=s.group.children[i]
        m.position.copy(body.translation());m.quaternion.copy(body.rotation())
      })
    }
  }
  function nearby(){
    if(g.type!=='foot'||g.pos.y>.5||g.heat)return
    for(const s of stacks.values())if(g.ledger.damage[s.key]&&Math.hypot(s.x-g.pos.x,s.z-g.pos.z)<3.6)return s
  }
  function interact(){
    const s=nearby()
    if(!s)return
    if(g.cash<35)return g.alert('You need ৳35 to replace the fruit')
    delete g.ledger.damage[s.key];g.cash-=35
    replace(s);g.saveWallet();g.alert('ধন্যবাদ · Replaced the damaged fruit · −৳35')
  }
  return {update,reset,hit,interact,prompt:()=>nearby()?['E','Replace fruit crates · ৳35']:null}
}
