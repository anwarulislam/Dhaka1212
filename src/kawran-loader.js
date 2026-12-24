import {Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,RingGeometry,DoubleSide} from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'
import {smooth} from './human-geometry.js'
import {tailgate,goods} from './kawran-route.js'

const cane=new MeshStandardMaterial({side:DoubleSide,vertexColors:true,roughness:.81})
const models=[]
function basket(index){
  if(models[index])return models[index].clone()
  const b=new Batch(),color=goods[index][2]
  const n=18
  b.loft(0,0,0,[[0,0,0],[0,.166,.161],[.21,.234,.216],[.21,0,0]],0x86512d,n)
  const p=(i,h,r)=>[Math.sin(i*2*Math.PI/n)*r,h,Math.cos(i*2*Math.PI/n)*r*.926]
  for(let i=0;i<n;i++){
    b.tube(p(i,0,.164),p(i,.216,.234),.009,0xd19557,5)
    for(let k=0;k<9;k++){
      const h=.018+k*.024,r=.17+.008*k
      const color=k===8?0xe6bf72:(i+k)%2?0xb17c48:0xc98f56
      b.tube(p(i,h,r),p(i+1,h,r),k===8?.014:.009,color,4)
    }
  }
  for(let i=0;i<19;i++){
    const h=.297-.005*i,r=.044*Math.sqrt(i),a=i*2.4
    const x=r*Math.sin(a),z=r*Math.cos(a)
    b.oval(x,h,z,.045,.041+.004*(i%3),.043,i%3?color:color-0x120905,7)
    if(i%2)b.oval(x,h+.041,z,.017,.006,.013,0x426431,5)
  }
  const m=b.mesh(cane)
  m.name='Market basket · '+goods[index][0]
  models[index]=m
  return m.clone()
}

function hold(actor,load){
  const chest=actor.children[0].skeleton.getBoneByName('chest')
  chest.add(load)
  load.position.set(0,-.015,-.423)
  load.rotation.y=0
  actor.userData.carry=1
}
function porter(group,id){
  const actor=createWalker(id?5:10,{campus:true})
  actor.userData.setOutfit(id?0x837449:0x226782)
  const load=basket(id)
  hold(actor,load)
  group.add(actor)
  const start=tailgate[0]+(id?-.67:.74),end=id?-4.13:4.08
  const z=id?3.58:2.62,d=Math.hypot(end-start,z+8.05)
  const yaw=Math.atan2(start-end,-8.05-z)
  let previous,last=0
  return t=>{
    // Stop at each end, stoop to take the basket and return empty handed.
    const phase=(t+id*9.8)%20
    const outbound=smooth(.98,9.45,phase),back=smooth(10.53,19.35,phase)
    const amount=outbound-back
    const lift=smooth(.17,1.02,phase)*smooth(10.45,9.61,phase)
    const turn=smooth(.42,1.21,phase)+smooth(9.45,10.62,phase)
    actor.position.set(start+(end-start)*amount,0,-8.05+(z+8.05)*amount)
    actor.rotation.y=yaw+Math.PI*(turn-1)
    const dist=previous==null?0:d*Math.abs(amount-previous)
    actor.userData.carry=lift
    actor.userData.travel(dist,Math.min(.1,Math.max(0,t-last)),t,id*3)
    load.visible=lift>.31
    previous=amount
    last=t
  }

}

export function createLoader(g,scene){
  const site=g.landmarks.byId.get('kawran')
  let group,porters,loads,ring,actor,held,rough=0
  const delivered=new Set()
  function build(){
    group=new Group()
    group.position.set(site.x,0,site.z);group.rotation.y=site.yaw
    group.name='Kawran unloading bay'
    scene.add(group)
    porters=[porter(group,0),porter(group,1)]
    loads=goods.map((_,i)=>basket(i))
    ring=new Mesh(new RingGeometry(.69,.83,36),new MeshBasicMaterial({color:0xffde72,
      transparent:true,depthWrite:false,side:DoubleSide,toneMapped:false}))
    ring.rotation.x=-Math.PI/2;ring.visible=false
    group.add(ring)
    restock()
  }
  function restock(){
    loads.forEach((m,i)=>{
      group.add(m)
      m.position.set(tailgate[0]+.61*(i-1),1.158,tailgate[1]-1.65)
      m.visible=true
    })
  }
  function release(){
    if(actor)actor.userData.carry=0
    actor=null
    held=null
    rough=0
  }
  function reset(){
    release()
    delivered.clear()
    if(group){ring.visible=false;restock()}
  }
  function update(dt,active,step,task){
    if(!site)return
    const nearby=Math.hypot(site.x-g.pos.x,site.z-g.pos.z)<59&&!g.landmarks.remote
    if(!group&&!nearby)return
    if(!group)build()
    group.visible=nearby
    if(nearby)for(const animate of porters)animate(g.time)
    const job=active?.id==='loader'&&task?.kind==='loader'
    ring.visible=!!job
    if(!job)return
    const [x,z]=site.local(task.x,task.z)
    ring.position.set(x,.036,z)
    ring.material.opacity=.71+.19*Math.sin(g.time*4)
    ring.material.color.setHex(task.pickup?0xffcb59:0x67ffba)
    if(held==null)return
    const person=g.playerActors[g.persona]
    if(actor!==person){
      if(actor)actor.userData.carry=0
      hold(person,loads[held]);actor=person
    }
    // A short burst to clear the cart is safe. Sustained running gives a
    // visible warning and costs part of the bonus, bounded at three spills.
    const careful=g.type==='foot'&&Math.abs(g.speed)<=4.15
    rough=Math.max(0,rough+dt*(careful?-1.5:1))
    if(rough>.68&&active.penalty<165){
      rough=0;active.penalty+=55
      g.alert('Bruised produce  ·  −৳55  ·  Walk with the basket',2.2)
    }
  }
  function interact(task){
    if(!site||g.type!=='foot')return false
    if(Math.hypot(task.x-g.pos.x,task.z-g.pos.z)>1.92){
      g.alert('Move closer to the marked unloading spot',1.6)
      return false
    }
    if(!group)build()
    const i=task.load
    if(delivered.has(i))return false
    if(task.pickup){
      if(held!=null)return false
      actor=g.playerActors[g.persona]
      held=i;hold(actor,loads[i])
      g.banner('Basket '+(delivered.size+1)+' / 3','Carry the '+goods[i][0]+'  ·  Walk to protect your bonus',2.3)
    }else{
      if(i!==held)return false
      group.add(loads[i])
      const [,,,x,z]=goods[i]
      loads[i].position.set(x+Math.sign(x)*.79,.038,z)
      delivered.add(i)
      release()
      if(delivered.size!==3)g.banner('Delivered','Return to the truck  ·  '+(3-delivered.size)+' left',1.67)
    }
    return true
  }
  return {reset,update,interact}
}
