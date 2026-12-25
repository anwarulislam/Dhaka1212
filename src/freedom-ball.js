import {Mesh,MeshStandardMaterial,Vector3} from 'three'
import {Batch} from './streetlife-geometry.js'

// A single reusable street cricket ball. All poses and ballistic positions
// live in world metres, so the object never teleports back after a throw.
const radius=.043
function cricketBall(){
  const b=new Batch(),tau=2*Math.PI
  const sections=[]
  for(let i=0;i<=18;i++){
    const t=Math.PI*(i/18-.5),r=radius*Math.cos(t)
    sections.push([radius*Math.sin(t),r,r,0,0,i<9?0xb6271e:0x8f1716])
  }
  b.loft(0,0,0,sections,24)
  const stitch=(t,y)=>[.043*Math.sin(t),y,.043*Math.cos(t)]
  for(let i=0;i<24;i++){
    const a=tau*i/24
    b.tube(stitch(a,-.004),stitch(a+.12,.004),.0018,0xf0dbbe,4)
    b.tube(stitch(a+.12,.004),stitch(a+.24,-.004),.0018,0xd7b894,4)
  }
  const mesh=new Mesh(b.geometry(),new MeshStandardMaterial({vertexColors:true,roughness:.48}))
  mesh.name='street-cricket-ball'
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}
const clamp=x=>Math.min(1,Math.max(0,x))
const near=(x,z,p,r)=>(p.x-x)**2+(p.z-z)**2<r*r
export function streetBall(g,scene,actors,{free,hit}){
  const velocity=new Vector3(),grip=new Vector3(),start=new Vector3()
  let ball,mode='absent',owner,began,base=0,contact=false,follow=0
  function set(next){
    mode=next;began=g.time
    g.ballState=mode
  }
  function reset(){
    if(ball)ball.visible=false
    owner=null;follow=0;contact=false
    velocity.set(0,0,0)
    set('absent')
  }
  function place(){
    for(const angle of [0,-.64,.64,1.44,-1.44,Math.PI]){
      const yaw=g.yaw+angle,x=g.pos.x-.63*Math.sin(yaw),z=g.pos.z-.63*Math.cos(yaw)
      if(!free(x,z))continue
      if(!ball){ball=cricketBall();scene.add(ball)}
      ball.visible=true
      base=g.pos.y
      ball.position.set(x,base+radius,z)
      set('ground')
      return true
    }
    return false
  }
  function action(){
    if(mode==='held'){
      set('throw')
      return true
    }
    if(mode==='absent'&&!place()){
      g.alert?.('Find an open patch of ground')
      return false
    }
    if(mode!=='ground')return false
    const p=ball.position
    if(!near(p.x,p.z,g.pos,1.4)||Math.abs(p.y-g.pos.y)>.49){
      const distance=Math.round(Math.hypot(p.x-g.pos.x,p.z-g.pos.z))
      g.alert?.('Cricket ball · '+distance+' m away · Move closer')
      return false
    }
    if(!free((p.x+g.pos.x)*.5,(p.z+g.pos.z)*.5))return false
    owner=g.persona
    start.copy(p)
    set('pick')
    return true
  }
  function release(){
    const v=8.4
    velocity.set(-v*Math.sin(g.yaw),1.53,-v*Math.cos(g.yaw))
    base=g.pos.y
    contact=false;follow=g.time
    set('air')
  }
  function fly(dt,crowd){
    const p=ball.position
    // At the release speed, each test covers at most seven centimetres.
    const steps=Math.max(1,Math.ceil(Math.min(.2,dt)*120)),h=Math.min(.2,dt)/steps
    for(let i=0;i<steps;i++){
      const x=p.x+h*velocity.x,z=p.z+h*velocity.z
      if(free(x,p.z,p.y))p.x=x
      else velocity.x*=-.43
      if(free(p.x,z,p.y))p.z=z
      else velocity.z*=-.43
      velocity.y-=9.81*h
      p.y+=velocity.y*h
      ball.rotation.x-=velocity.z*h*.95
      ball.rotation.z+=velocity.x*h*.95
      if(!contact&&g.market?.hit(p,Math.atan2(-velocity.x,-velocity.z),velocity.length())){
        contact=true;velocity.multiplyScalar(-.24);velocity.y=1.1
      }
      if(!contact&&p.y>base+.17){
        for(const actor of crowd){
          if(!actor.visible||!actor.parent||actor.userData.protected)continue
          const a=actor.position
          if(p.y<a.y+.13||p.y>a.y+1.8||!near(p.x,p.z,a,.34))continue
          contact=true
          velocity.multiplyScalar(-.28)
          velocity.y=.52
          hit(actor)
          break
        }
      }
      if(p.y<base+radius){
        p.y=base+radius
        velocity.y=Math.abs(velocity.y)*.52
        const friction=velocity.y>.43?.75:Math.exp(-4*h)
        velocity.x*=friction;velocity.z*=friction
        if(velocity.lengthSq()<.022){
          velocity.set(0,0,0)
          set('ground')
          break
        }
      }
    }
  }
  function update(dt,ready,crowd){
    if(mode==='absent')return
    if(owner!==g.persona||!ready){
      if(mode==='pick'||mode==='held'||mode==='throw'){reset();return}
      follow=0
    }
    if(mode==='air'){
      fly(dt,crowd)
      if(follow&&g.time-follow<.19)
        actors[owner].userData.handle?.({kind:'throw',t:.53+(g.time-follow)*2.47})
      return
    }
    if(mode==='ground'){
      if(!near(ball.position.x,ball.position.z,g.pos,42))reset()
      return
    }
    const actor=actors[owner],elapsed=g.time-began
    const t=clamp(elapsed/(mode==='pick'?.62:.42))
    actor.userData.handle?.({kind:mode,t})
    const hand=actor.children[0].skeleton.getBoneByName('rightHand')
    hand.localToWorld(grip.set(-.037,-.073,-.012))
    if(mode==='pick'){
      const q=clamp((t-.35)/.19)
      ball.position.lerpVectors(start,grip,q*q*(3-2*q))
      if(t===1){set('held');g.alert?.('Z   Throw cricket ball · Aim with your body',2.3)}
    }else{
      ball.position.copy(grip)
      if(mode==='throw'&&t>=.52)release()
    }
  }
  return {reset,action,update,get busy(){return ['pick','held','throw'].includes(mode)}}
}
