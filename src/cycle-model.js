import * as T from 'three'
import {body,black,steel,chrome,rubber,nickel,bronze,tau,pipe,band,sides} from './vehicle-detail.js'
import {cyclist,pedalPoint,axle,hubY,hubZ,crank} from './cycle-rider.js'

const amber=0xff9f15,red=0xda2436,cream=0xf6eaca,green=0x173d36,tyre=.343
const axleBar=(g,y,z,x0,x1,r,c,n=12)=>g.rod([x0,y,z],[x1,y,z],r,c,n)
function wheel(g){
  // Rubber bead, recessed sidewall, tread, rim, hub, nipples and crossed spokes.
  const hoop=(rows,c)=>g.loft('x',rows.map(([x,r])=>[x,0,0,r,r]),c,40,1,false)
  hoop([[-.012,.301],[-.022,.308],[-.023,.327],[-.014,.34],[0,tyre],[.014,.34],[.023,.327],[.022,.308],[.012,.301]],rubber)
  hoop([[-.014,.289],[-.017,.302],[-.013,.308],[.013,.308],[.017,.302],[.014,.289],[-.014,.289]],chrome)
  for(const s of sides)hoop([[s*.0228,.314],[s*.0235,.319]],cream)
  axleBar(g,0,0,-.071,.071,.014,steel)
  for(const s of sides){
    axleBar(g,0,0,.035*s,.04*s,.036,nickel)
    axleBar(g,0,0,.062*s,.073*s,.019,chrome,6)
  }
  for(let i=0;i<28;i++){
    const a=tau*i/28,s=i%2?1:-1,b=a+(i%4<2?.87:-.87)
    const point=r=>[0,r*Math.cos(a),r*Math.sin(a)]
    g.rod([s*.037,.034*Math.cos(b),.034*Math.sin(b)],point(.294),.00165,chrome,4)
    g.rod(point(.278),point(.292),.003,steel,4)
    if(i%14===0)g.rod(point(.208),point(.27),.012,amber,6)
  }
  g.rod([0,-.266,0],[0,-.29,0],.0045,black)
}
function fender(g,z,start,end){
  const path=(x,r)=>Array.from({length:21},(_,i)=>{
    const a=start+(end-start)*i/20
    return [x,tyre+Math.cos(a)*r,z+Math.sin(a)*r]
  })
  const crown=path(0,.369)
  for(const s of sides){
    const lip=path(.035*s,.357)
    for(let i=1;i<lip.length;i++)g.quad(crown[i-1],crown[i],lip[i],lip[i-1],body)
    pipe(g,lip,.003,chrome,4)
    g.rod([s*.051,tyre,z],lip[z>0?18:3],.004,steel)
  }
}
function frame(g){
  const c=[0,hubY,hubZ],saddle=[0,.852,.192],front=[0,.543,-.451],top=[0,.834,-.383]
  fender(g,axle,-1.07,1.69)
  g.rod(c,saddle,.022,body,10)
  g.rod(saddle,[0,.92,.206],.015,chrome,10)
  for(const s of sides){
    const dropout=[s*.055,tyre,axle]
    g.rod([s*.04,hubY,hubZ],dropout,.0115,body)
    g.rod(dropout,[0,.753,.173],.011,body)
    g.rod(dropout,[s*.073,.754,.698],.0075,chrome)
    g.rod(dropout,[s*.073,.754,.407],.0075,chrome)
    g.rod([s*.074,.754,.334],[s*.074,.754,.801],.009,steel)
    g.rod([s*.074,.754,.334],[0,.757,.173],.008,steel)
    g.rod([s*.054,.776,.393],[s*.054,.776,.62],.006,black)
  }
  for(let z=.335;z<.81;z+=.077)axleBar(g,.754,z,-.077,.077,.008,steel,6)
  // Low through-frame with swept tubes, ferrules and short enamel stripes.
  pipe(g,[c,[0,.316,-.037],[0,.425,-.19],front],.036,body,12,13)
  pipe(g,[[0,.513,.122],[0,.515,-.004],[0,.558,-.172],[0,.742,-.406]],.021,body,10,12)
  g.rod(front,top,.033,body,12)
  for(const [a,b] of [[c,saddle],[front,top]]){
    band(g,a,b,.83,.02,.034,cream);band(g,a,b,.872,.044,.034,amber)
    band(g,a,b,.973,.05,.035,steel)
  }
  for(const z of [-.206,-.236,-.266])g.rod([0,.423-(z+.19)*.45,z],[0,.43-(z+.19)*.45,z-.014],.037,cream,12)
  // Stitched two-tone saddle with a narrow nose and supporting slide rails.
  for(const s of sides)pipe(g,[[s*.022,.902,.124],[s*.032,.867,.196],[s*.041,.877,.27]],.007,steel)
  g.loft('z',[[0,.901,.062,.016,.008],[0,.9,.101,.028,.018],[0,.887,.172,.042,.021],
    [0,.891,.246,.083,.027],[0,.906,.291,.095,.027],[0,.916,.328,.086,.02],[0,.916,.342,.055,.012]],0x592a1b,16,.71)
  for(const s of sides)pipe(g,[[s*.028,.905,.102],[s*.042,.895,.17],[s*.083,.899,.246],[s*.095,.915,.291],[s*.084,.922,.33]],.002,bronze,4,10)
  // Bicycle chain and guard. These remain static as the crankset turns.
  for(const s of sides)g.rod([.093,hubY+s*.11,hubZ],[.093,tyre+s*.052,axle],.006,steel)
  axleBar(g,tyre,axle,.084,.101,.053,black,18)
  g.rod([.089,.429,hubZ],[.089,.409,axle],.018,body,8)
  axleBar(g,hubY,hubZ,-.085,.085,.042,steel)
  // Locked QR plate is attached to the rear luggage rack, not the dock.
  g.box(0,.916,.793,.244,.317,.024,green)
  g.box(0,.741,.816,.146,.039,.024,black)
  g.box(0,.743,.83,.137,.031,.008,red)
  for(const s of sides)g.rod([s*.074,.754,.612],[s*.074,.961,.784],.008,steel)
}
function fork(g){
  fender(g,-axle,-1.38,1.34)
  for(const s of sides){
    pipe(g,[[s*.055,tyre,-axle],[s*.047,.409,-.503],[s*.034,.563,-.443],[0,.576,-.444]],.014,body,8,7)
    g.rod([s*.066,tyre,-axle],[s*.129,.768,-.712],.0055,chrome)
  }
  pipe(g,[[0,.81,-.389],[0,.953,-.361],[0,1.026,-.38],[0,1.035,-.466]],.018,chrome,10,8)
  // City crate, with woven slats and four rolled corners.
  g.box(0,.781,-.68,.363,.018,.246,green)
  for(let k=0;k<=3;k++){
    const t=k/3,w=.18+.038*t,y=.78+.213*t,d=.121+.028*t
    for(const s of sides){
      axleBar(g,y,-.68+s*d,-w,w,k===3?.009:.0045,green,6)
      g.rod([s*w,y,-.68-d],[s*w,y,-.68+d],k===3?.009:.0045,green,6)
    }
  }
  for(const s of sides){
    for(let i=-5;i<=5;i++)g.rod([i*.036,.78,-.68+s*.121],[i*.0436,.993,-.68+s*.149],.0035,green,5)
    for(let i=-3;i<=3;i++)g.rod([s*.18,.78,-.68+i*.04],[s*.218,.993,-.68+i*.0497],.0035,green,5)
    pipe(g,[[0,1.035,-.466],[s*.116,1.046,-.44],[s*.187,1.078,-.354],[s*.31,1.083,-.294]],.0135,chrome,9,10)
    g.rod([s*.216,1.082,-.336],[s*.33,1.084,-.284],.021,rubber,10)
    for(const x of [.216,.326])g.rod([s*x,1.082,-.336+(x-.216)*.46],[s*(x+.007),1.083,-.333+(x-.216)*.46],.0225,chrome,8)
    pipe(g,[[s*.203,1.08,-.341],[s*.226,1.074,-.393],[s*.31,1.057,-.372]],.0065,steel,6,6)
    pipe(g,[[s*.209,1.069,-.383],[s*.217,.963,-.446],[s*.115,.743,-.481],[s*.047,.653,-.413]],.0037,black,5,10)
  }
  g.oval(-.166,1.089,-.379,.036,.026,.036,bronze,12)
  g.rod([-.16,1.084,-.37],[-.194,1.072,-.328],.009,black)
  g.rod([0,.748,-.739],[0,.748,-.825],.041,black,12)
  g.rod([0,.748,-.822],[0,.748,-.839],.038,cream,12)
}
function driveSide(g){
  axleBar(g,0,0,.087,.101,.112,steel,32)
  axleBar(g,0,0,.101,.108,.101,body,32)
  for(let i=0;i<5;i++)g.rod([.109,0,0],[.109,.092*Math.cos(tau*i/5),.092*Math.sin(tau*i/5)],.006,chrome,6)
  for(const s of sides){
    g.rod([s*.114,0,0],[s*.12,s*crank,0],.015,chrome,8,.01)
    axleBar(g,s*crank,0,.116*s,.175*s,.008,steel,8)
    axleBar(g,0,0,.104*s,.135*s,.021,nickel,8)
  }
}
function platform(g){
  g.box(0,0,0,.079,.022,.087,rubber)
  for(const s of sides)g.box(0,0,s*.044,.063,.013,.004,amber)
}
let shapes
const lens=new T.CircleGeometry(.035,16),tail=new T.PlaneGeometry(.132,.027)
const lightFront=new T.MeshBasicMaterial({color:0xfff6cd,toneMapped:false})
const lightBack=new T.MeshBasicMaterial({color:0xff3028,toneMapped:false})
export function createCycleVehicle(Parts,material){
  if(!shapes)shapes=Object.fromEntries(Object.entries({frame,wheel,driveSide,fork,platform}).map(([name,build])=>{
    const g=new Parts(true)
    build(g)
    return [name,g.finish()]
  }))
  const obj=new T.Group(),steering=new T.Group(),user=obj.userData
  obj.name='Chaka • city bicycle'
  const mesh=(group,key,x,y,z)=>{
    const m=new T.Mesh(shapes[key],material)
    m.name=key;m.position.set(x,y,z)
    m.castShadow=m.receiveShadow=true;group.add(m)
    return m
  }
  mesh(obj,'frame',0,0,0)
  steering.position.z=-axle
  obj.add(steering)
  mesh(steering,'fork',0,0,axle)
  const front=mesh(steering,'wheel',0,tyre,0),rear=mesh(obj,'wheel',0,tyre,axle)
  const crankset=mesh(obj,'driveSide',0,hubY,hubZ)
  const pedals=sides.map(()=>mesh(obj,'platform',0,0,0))
  const view=new T.Euler(),orientation=new T.Quaternion(),offset=new T.Vector3()
  let phase=.37,spin=0,stand=1,steer=0,lastTime,occupied=false,rider
  let frontLamp,backLamp
  user.cycleLamp=lit=>{
    if(lit&&!frontLamp){
      frontLamp=new T.Mesh(lens,lightFront)
      frontLamp.name='Front cycle lamp'
      frontLamp.position.set(0,.748,axle-.841)
      frontLamp.rotation.y=Math.PI
      steering.add(frontLamp)
      backLamp=new T.Mesh(tail,lightBack)
      backLamp.position.set(0,.743,.8355)
      obj.add(backLamp)
    }
    if(frontLamp)frontLamp.visible=backLamp.visible=lit
  }
  user.pedalling=true
  user.animate=(speed=0,time=0,braked=false,turn=0)=>{
    const dt=lastTime==null?0:T.MathUtils.clamp(time-lastTime,0,.1)
    lastTime=time
    spin=(spin+speed*dt/tyre)%tau
    // The freewheel coasts independently of crank angle and shoe contacts.
    if(user.pedalling&&!braked)phase=(phase+speed*dt/(tyre*2.38))%tau
    const pace=Math.min(1,Math.abs(speed)/8)
    stand+=((Math.abs(speed)<.23?1:0)-stand)*(1-Math.exp(-dt*12))
    steer=steering.rotation.y=-turn*.52
    front.rotation.x=rear.rotation.x=-spin
    crankset.rotation.x=-phase
    for(let i=0;i<2;i++)pedalPoint(pedals[i].position,sides[i],phase)
    if(occupied&&rider)rider.pose(time,dt,phase,steer,pace,stand,braked,user.ring)
  }
  user.setRider=state=>{
    occupied=state
    if(rider){rider.actor.visible=state;if(!state)rider.hideHead(false)}
    lastTime=null
  }
  user.setPersona=(id,source)=>{
    if(rider?.id!==id||rider.source!==source){
      rider?.dispose()
      rider=cyclist(id,source)
      obj.add(rider.actor)
      rider.pose(0,0,phase,steer,0,stand)
    }
    rider.actor.visible=occupied
  }
  user.dressCycle=(...args)=>rider?.dress(...args)
  user.releaseOccupant=()=>{rider?.dispose();rider=null}
  user.disposeCycle=()=>{
    user.releaseOccupant()
    for(const child of obj.children)if(child.material?.blending===T.AdditiveBlending)child.material.dispose()
  }
  user.cycleCamera=(cam,{active,look=0,tilt=0,rear=false})=>{
    if(!rider)return false
    rider.hideHead(!!active&&!rear)
    if(!active)return false
    obj.visible=obj.parent.visible=true
    obj.getWorldQuaternion(cam.quaternion)
    if(rear){
      obj.localToWorld(cam.position.set(0,1.42,1.02))
      view.set(-.088,Math.PI,0,'YXZ')
    }else{
      rider.actor.userData.eyePoint(cam.position)
      // Set the lens just behind the eyes to keep both brake levers and
      // the bell in the lower frame without pointing away from traffic.
      cam.position.add(offset.set(0,-.036,.183).applyQuaternion(cam.quaternion))
      view.set(-.392-tilt*.73,look,0,'YXZ')
      // This perspective places the eye within the neck silhouette. Clip
      // only that last part of the collar, keeping the hands in view.
      cam.near=.237
    }
    cam.quaternion.multiply(orientation.setFromEuler(view))
    cam.fov=cam.aspect<1?88:78
    cam.updateProjectionMatrix()
    return true
  }
  user.animate(0,0,false,0)
  return obj
}
