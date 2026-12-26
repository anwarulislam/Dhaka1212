import {BoxGeometry,MathUtils,MeshStandardMaterial} from 'three'
import {createWalker} from './streetlife-people.js'
import {shopping} from './poth-market.js'

// A short return at one or both ends of the service desk. The reachable
// centre aisle, gallery trays and exit stay the same across branches.
export function floorPlan(k,d,site){
  const index=site?site.district+site.kind.length:0
  const sides=[[],[-1],[1],[-1,1]][index%4]
  for(const s of sides){
    k.box(s*2.35,.405,-.92,1.47,.81,1.06,d.case)
    k.box(s*2.35,.841,-.92,1.53,.06,1.1,d.base,k.wood)
    k.box(s*2.35,.872,-.92,1.55,.015,1.125,d.trim,k.metal)
    k.shadow(s*2.33,.01,-.65,2.37,1.52)
    for(let i=0;i<4;i++){
      const h=.17+.056*(i%3),x=s*(1.89+i*.293)
      k.box(x,.88+h/2,-.723,.258,h,.264,[d.base,d.trim,0x655544,d.case][i])
      k.box(x,.887+h/2,-.589,.13,.074,.007,0xffebc4)
      k.box(x,.887+h/2,-.584,.097,.012,.004,0x2a2220)
    }
  }
  return (p,dx,dz)=>{
    const near=(x,z)=>Math.abs(x)>1.31&&z<-.05&&sides.includes(Math.sign(x))
    const x=MathUtils.clamp(p.x+dx,-2.54,2.54),z=MathUtils.clamp(p.z+dz,-.85,2.6)
    if(!near(x,p.z))p.x=x
    if(!near(p.x,z))p.z=z
  }
}

// Two customers browse opposite bays, then join the same queue. Once the
// keeper hands them a bag they head back to the entrance. A visit to the
// counter pauses their purchases so the selected price never changes.
export function shopShift(k,scene,site,keeper){
  const seed=site.district*3+site.kind.length
  const patrons=[0,1].map(i=>{
    const body=createWalker(3+(seed+4*i)%11)
    body.name='Customer '+(i+1)
    const shadow=k.mesh(k.feet.geometry,k.feet.material,0,.009,0)
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(.96,.57,1)
    scene.add(body)
    const hand=body.children[0].skeleton
    k.own(hand)
    return {body,shadow,paid:false,last:-1}
  })
  const lamps=scene.children.filter(l=>l.isLight).map(l=>[l,l.intensity])
  const box=k.own(new BoxGeometry(.225,.152,.115))
  const parcel=k.mesh(box,k.own(new MeshStandardMaterial({color:0xc58d52})),0,0,0)
  const grip=keeper.children[0].skeleton.getBoneByName('rightHand')
  let time=0,blackout=0,power=1,unpack=0,lot
  function receive(items){
    const q=items[0][4]
    if(q.lot!=null&&(lot!=null&&lot!==q.lot||lot==null&&q.age<8))unpack=5
    lot=q.lot
  }
  function update(dt,{x,z,talking,display,clock,customer}){
    blackout=clock?.blackout?blackout+dt:0
    // Emergency lights first, then the smaller generator comes online.
    const backup=site.kind==='pharmacy'||site.kind==='hotel'||seed%3!==1
    power=MathUtils.damp(power,blackout?(blackout>2.2&&backup?.72:.31):1,5,dt)
    for(const [l,full] of lamps)l.intensity=full*(l.isHemisphereLight?.45+.55*power:power)
    k.glow.color.setScalar(power)
    if(unpack>0){
      unpack=Math.max(0,unpack-dt)
      grip.getWorldPosition(parcel.position)
      parcel.position.y+=.069
      parcel.rotation.y=.134+Math.sin(unpack*3)*.39
    }
    parcel.visible=unpack>0&&!talking
    if(!talking)time+=dt
    for(const [i,p] of patrons.entries()){
      const {body,shadow}=p
      const count=clock?.hour>=22||clock?.hour<7?1:2
      const t=time+6-i*3.7,cycle=Math.floor(t/34),a=t%34
      if(p.last!==cycle){p.paid=p.attempted=false;p.last=cycle}
      const side=i?-1:1
      const path=[[0,side*.77,4],[2.8,side*1.97,1.63],[7,side*1.97,1.63],
        [10,.97,i?.86:.04],[12,.97,.04],[14,.97,.04],[19,.54,4.18]]
      let px=0,pz=4.1,turn=0
      for(let j=1;j<path.length;j++){
        const [at,u,v]=path[j-1],[end,m,n]=path[j]
        if(a<at||a>=end)continue
        const frac=(a-at)/(end-at)
        px=MathUtils.lerp(u,m,frac);pz=MathUtils.lerp(v,n,frac)
        turn=u===m&&v===n?(a<7?-side*1.57:0):Math.atan2(u-m,v-n)
        break
      }
      if(i<count&&a>=12&&a<14&&!p.attempted&&!talking){
        p.attempted=true
        p.paid=customer?.(cycle+i)??false
      }
      const visible=i<count&&a<19&&!display&&Math.hypot(px-x,pz-z)>.53
      const step=body.visible?Math.hypot(px-body.position.x,pz-body.position.z):0
      body.visible=shadow.visible=visible
      if(!visible)continue
      body.position.set(px,.006,pz);shadow.position.set(px,.009,pz)
      body.rotation.y+=Math.atan2(Math.sin(turn-body.rotation.y),Math.cos(turn-body.rotation.y))*(1-Math.exp(-dt*8))
      body.userData.travel(Math.min(.08,step),dt,time)
      if(a>2.8&&a<7)body.userData.social({gesture:'shop',time,attention:1})
      shopping(p,p.paid)
      if(p.bag)p.bag.layers.set(0)
    }
    return power
  }
  return {update,receive}
}
