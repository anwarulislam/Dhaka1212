// Life in one of the three old places while the player is near: craftsmen and
// shopkeepers behind their shutters, the crowd between the houses, whoever
// waits under an awning in the rain, lamps when the power is off. Everything
// follows from the clock (old-lane-hours.js), so nothing here is ever saved.
// What is special in one place, the rickshaws, the tea, the cart and the rope,
// is in old-lane-scenes.js.
//
// All positions are plan positions: the group stands on the plot and is turned
// with it, so u, v of the plan are x, z of everything inside.
import * as T from 'three'
import {complete} from './build-ahead.js'
import {unveil} from './wake-steps.js'
import {createCrowd,moves} from './street-crowd.js'
import {bodyIn,createWheelRoom} from './make-room.js'
import {createFlow,createParked,createWay,parkedAt} from './street-flow.js'
import {createLamps} from './living-lamps.js'
import {rng} from './human-geometry.js'
import {Batch} from './streetlife-geometry.js'
import {before,lanes,shopsOf} from './old-lane-plan.js'
import {shankhari} from './shankhari-plan.js'
import {clips as work,holdsFor,plainPaint,posts,armShape,swing,strikes,working} from './old-lane-craft.js'
import {crowdFor,dayOf,isOpen,isWork,spanOf,teaOpen} from './old-lane-hours.js'
import {remarks,rush,street} from './old-lane-lines.js'
import {createGhugni,createHaul,createJamScene,createTea,obstacle} from './old-lane-scenes.js'

const {abs,cos,exp,floor,hypot,max,min,PI,round,sin}=Math
export const planOf=id=>id==='shankhari'?shankhari:lanes[id]
export const placeIds=['tatibazar-lane','shankhari','chawk-lane']

// Who may be drawn. The numbers are bodies of the city's pedestrians.
const common=['idle','walk','talk','listen','browse','sell','phone','umbrella','tea','sit','chat','thali','pranam','ride','brew']
const craftOf={
  'tatibazar-lane':['chase','forge','hone','melt','press','headload'],
  shankhari:['saw','file','string','tune','headload'],
  'chawk-lane':['fold','lift','haul','pull','push','headload']
}
const spare={'tatibazar-lane':['thali','pranam'],shankhari:['brew','ride','chat','tea'],'chawk-lane':['thali','pranam','ride','chat','tea','sit']}
const cast=few=>few
  ?{bodies:[[3],[10],[12],[4],[8]],work:[0,1],man:[0,1,2],woman:[3,4],elder:2,keeper:[1,0],boy:1,girl:3}
  :{bodies:[[3],[10],[6,2],[12],[9],[4],[8],[7]],work:[0,1],man:[0,1,2,3,4],woman:[5,6,7],elder:3,keeper:[4,1,0],boy:1,girl:5}
const shirts=[0x7d8a84,0x8a7a5e,0x5f6f86,0xcfc8b4,0x6d5a4c,0x4d5c4a,0xa7927a,0x7b3f3a,0x8c6b55,0x34435c,0x8fa5b5,0xb08a45,0x9c9a8e]
const dresses=[0xa83256,0x2f6b8a,0x7a3f8a,0xb9622a,0x2e7d5b,0xc79a3a,0x8a2f3a,0x3b4f8c,0xb57a9a,0x5c7a3a]
const loads={'tatibazar-lane':['stack','sack'],shankhari:['stack','basket'],'chawk-lane':['bale','stack','sack','tubs','bale']}
// Awnings to stand under, by house.
export const awnings={
  'tatibazar-lane':['l1','s1','n2','s3','t3','t5','e1','n5'],
  'chawk-lane':['c4','d4','d5','c5','d8','a1','a3','b1','f1','f2','g1','g2'],
  shankhari:['brass','music','puja','garland','bangles']
}
// Work or goods that have to be there for the first remark about a place.
const telling={shankhari:['conch','puja'],'tatibazar-lane':['smith'],'chawk-lane':['cartons','sacks','toys','bangles','plastic']}
// Who stops in front of what. Shoppers have come for these.
const wanted=new Set(['jewel','bangles','shakha','cloth','thread','toys','perfume','garland','puja'])

// Where people may stop, for one way of a place. They leave the way 1.4 m
// before it and come straight back to it, and corners are in the way of some:
// `free` knows the ground, `from` keeps the directions that are open.
const stride=1.4
export function reachable(way,q,free){
  const room=max(0,way.half(q.s)-.27),home=min(room,max(-room,q.o)),open=(s,o,n=10)=>{
    for(let k=0;k<=n;k++){const t=k/n,p=way.at(s+(q.s-s)*t,o+(q.o-o)*t);if(!free(p.x,p.z))return false}
    return true
  }
  q.home=home;q.from=open(q.s,home)?[1,-1].filter(dir=>open(q.s-dir*stride,0)&&open(q.s-dir*stride,home)):[]
  return q.from.length>0
}
export const stopsOf=(...a)=>complete(stopSteps(...a))
// One shop after another, because each asks for the ground many times.
function* stopSteps(id,way,few=false,free=()=>true){
  const plan=planOf(id),list=[],put=(h,x,z,rest)=>{
    const [u,v]=before(h,x,z),q=way.near(u,v)
    if(q.d>=5.1)return
    // Beside a bend the nearest place is not quite the one across from it.
    for(let k=0;k<5;k++){const p=way.at(q.s,q.o),a=u-p.x,b=v-p.z;q.s=min(way.length,max(0,q.s+a*p.dx+b*p.dz));q.o+=(a*p.rx+b*p.rz)/(p.rx*p.rx+p.rz*p.rz)}
    const p=way.at(q.s,q.o),stop={s:q.s,o:q.o,u,v,...rest}
    if(hypot(p.x-u,p.z-v)<.1&&reachable(way,stop,free))list.push(stop)
  }
  for(const h of shopsOf(plan)){
    const w=h.bay.w,n=few||w<3.4?1:2
    if(h.step)continue
    // The counters of a workshop are for work, so nobody stops for long.
    if(isWork(h.trade)&&h.trade!=='conch')continue
    for(let i=0;i<n;i++)put(h,n===1?0:(i-.5)*w*.52,.48,{shop:h.id,trade:h.trade,covered:awnings[id].includes(h.id),yaw:h.yaw,rest:i?'talk':'browse',time:[7,19]})
    yield
  }
  for(const name of awnings[id]){
    const h=plan.houses.find(q=>q.id===name)
    for(const s of few?[0]:[-1,1])put(h,s*h.w*.3,.44,{rain:true,yaw:h.yaw+PI,rest:s>0?'listen':'idle',time:[22,60],odds:.85,shut:true})
    yield
  }
  return list
}
export function waysOf(id){
  const plan=planOf(id),make=w=>createWay(w.at,w.half)
  return id==='shankhari'?[[make(plan.way),.58],[make(plan.far),.2],[make(plan.round),.22]]:[[make(plan.way),1]]
}

const slat=()=>{
  // Curved slats: each one bulges a little, so the light draws the lines.
  const b=new Batch(),n=24
  for(let i=0;i<n;i++){
    const y=i/n,m=(i+.55)/n,t=(i+1)/n
    b.quad([-.5,y,0],[.5,y,0],[.5,m,.013],[-.5,m,.013],0xb4bab6);b.quad([-.5,m,.013],[.5,m,.013],[.5,t,0],[-.5,t,0],0xd9dedb)
  }
  b.box(0,.02,.012,1,.04,.034,0x8b918d);b.box(0,.12,.026,.16,.018,.024,0x565c58)
  return b.geometry()
}
const colours=[0x8b9a98,0x6f8a86,0x8a8577,0x7f8f9c,0x94908a,0x7d8c78]
let glow
function halo(){
  if(glow)return glow
  const n=32,data=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){const x=(i%n+.5)/n*2-1,y=(floor(i/n)+.5)/n*2-1,v=max(0,1-hypot(x,y))**2.2*255;data.set([v,v,v,255],i*4)}
  glow=new T.DataTexture(data,n,n);glow.needsUpdate=true
  return glow
}

export const createLaneLife=(...a)=>complete(laneSteps(...a))
// The same a part at a time, see wake-steps.js.
export function* laneSteps(g,scene,cam,site,{sound,voice,heard=new Map()}={}){
  const {id}=site,plan=planOf(id),few=g.settings?.quality==='Performance',dice=rng(floor(g.clock?.ordinal||0)*7+id.length),pick=a=>a[floor(dice()*a.length)%a.length]
  const root=new T.Group();root.name='Life · '+id
  const [x0,z0]=(p=>[p.x,p.z])(site.world([0,0]))
  root.position.set(x0,0,z0);root.rotation.y=site.yaw;root.visible=false;scene.add(root)
  // What the ground is like at a place of the plan. Beyond the plot there is
  // only pavement.
  const ground=(u,v)=>{const w=site.world([u,v]),y=g.landmarks?.height?.(w.x,w.z,.1,.1);return typeof y==='number'&&y<.3?y:y===null?.06:.13}
  const free=(u,v)=>{const w=site.world([u,v]);return g.landmarks?.height?.(w.x,w.z,.1,.15)!==null}
  const actors=cast(few),shops=shopsOf(plan).map((h,i)=>({h,i,trade:h.trade,k:0,to:0,span:null,staff:[],since:99,at:before(h,0,-.055)}))
  // The old man wears a prayer cap, so he does not bring flowers to the shrine.
  const devout=actors.man.filter(k=>k!==actors.elder)
  const names=[...common.filter(n=>!spare[id].includes(n)),...craftOf[id]]
  const clips=Object.fromEntries(names.map(n=>[n,work[n]||moves[n]]))
  const plainOnly=names.filter(n=>!craftOf[id].includes(n))
  const kinds=actors.bodies.map(([body,cut=0],i)=>({body,campus:true,cut,...(actors.work.includes(i)?{}:{only:plainOnly})}))
  const carried=[few?loads[id].slice(0,2):loads[id],...shops.flatMap(s=>(posts[s.trade]?.(3)||[]).map(p=>p.hold||[])),'brolly','shopping','bagBlue','tiffin','torch',
    ...(few?[]:['gamcha','jute','bagRed','brollyRed']),...(id==='shankhari'?['thali']:[]),...(id==='tatibazar-lane'?['kettle','glasses','mug','glass']:[])]
  const holds=holdsFor(carried)
  const crowd=createCrowd(g,root,cam,{name:id,kinds,clips,holds,room:few?56:92,dyes:null,range:105,sharp:13})
  // The first question about the ground puts up the whole site.
  yield;ground(0,0);yield
  const flows=[]
  for(const [i,[way,share]] of waysOf(id).entries()){
    const yard=id==='shankhari'&&i===2,stops=yard?[]:yield* stopSteps(id,way,few,free),flow=createFlow(way,{stops,seed:11+i,polite:true}),n=Math.ceil(way.length)
    const rise=Float32Array.from({length:n+1},(_,k)=>{const p=way.at(k*way.length/n);return ground(p.x,p.z)})
    flows.push({flow,way,share,yard,rise:s=>{const t=min(n-1e-6,max(0,s/way.length*n)),k=floor(t);return rise[k]+(rise[min(n,k+1)]-rise[k])*(t-k)}});yield
  }
  const local=(x,z)=>site.local(x,z),you=g.pos?[...local(g.pos.x,g.pos.z)]:[0,0],ears={x:0,z:0}
  let near=Infinity,inside=false,today=dayOf(g.clock),mark=null,fresh=true,tick=0,quiet=5,linger=0,lastShop=null,bale=0,pupils=0,woke=false,wasDark=null,wasWet=null,whistle=9,calls=8,sky=0,dead=false
  const said=new Map(),dealt=new Map()
  // Somebody with a body that nobody else had just now: every body once before
  // the first one comes again, and then in the colour that is least like those
  // of the others who have it.
  const unlike=(a,b)=>hypot((a>>16&255)-(b>>16&255),(a>>8&255)-(b>>8&255),(a&255)-(b&255))
  const deal=(name,bodies,dyes)=>{
    const n=dealt.get(name)??floor(dice()*60),kind=bodies[n%bodies.length];dealt.set(name,n+1)
    let dye=dyes[0],best=-1
    for(const c of dyes){
      let d=90
      for(const p of crowd.people)if(p.shape===kind&&p.wears!==undefined)d=min(d,unlike(c,p.wears))
      d+=22*dice();if(d>best){best=d;dye=c}
    }
    return {kind,dye}
  }

  // ---- voices and sounds, both in plan positions
  const world=(u,v)=>{const w=site.world([u,v]);ears.x=w.x;ears.z=w.z;return ears}
  const tell=(line,[u,v],reach=13,opts)=>{const w=world(u,v);voice?.say(line,{x:w.x,z:w.z,reach},opts)}
  const ring=(kind,[u,v],opts)=>{const w=world(u,v);return sound?.ring(kind,w.x,w.z,opts)}
  const hum=(kind,[u,v],opts)=>{const w=world(u,v);return sound?.place({kind,x:w.x,z:w.z,...opts})}
  const off=(u,v)=>hypot(u-you[0],v-you[1])
  // Out of the picture: far away, or behind the back of the camera.
  const look=new T.Vector3(),eye=new T.Vector3()
  function aim(){
    if(!cam){eye.set(you[0],1.6,you[1]);look.set(0,0,0);return}
    cam.getWorldDirection(look);eye.setFromMatrixPosition(cam.matrixWorld)
    const [u,v]=local(eye.x,eye.z),[a,b]=local(eye.x+look.x,eye.z+look.z);eye.set(u,eye.y,v);look.set(a-u,0,b-v)
  }
  // The city's own passers-by come and go from 51 m on. The street in front of
  // the shell cutters is straight, and 58 m of it are full of people.
  const hidden=(u,v)=>{const d=off(u,v);return d>60||d>8&&(u-eye.x)*look.x+(v-eye.z)*look.z<-1}

  // ---- shutters
  const leaf=slat(),steel=new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.62})
  const shutters=new T.InstancedMesh(leaf,steel,shops.length);shutters.name='Shutters';shutters.castShadow=false;shutters.receiveShadow=true;shutters.frustumCulled=false
  shops.forEach((s,i)=>shutters.setColorAt(i,new T.Color(colours[(i*5+s.h.floors)%colours.length])))
  root.add(shutters)
  const m4=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),spot=new T.Vector3(),size=new T.Vector3()
  function hang(s){
    const {bay,yaw}=s.h,H=bay.h-bay.y
    m4.compose(spot.set(s.at[0],bay.y+s.k*H,s.at[1]),turn.setFromAxisAngle(up,yaw),size.set(bay.w-.01,H,1))
    shutters.setMatrixAt(s.i,m4);shutters.instanceMatrix.needsUpdate=true
  }
  // Somebody inside a shop is never locked in.
  const within=s=>{
    if(!s.h.step)return false
    const c=cos(s.h.yaw),n=sin(s.h.yaw),a=you[0]-s.h.u,b=you[1]-s.h.v,x=a*c-b*n,z=a*n+b*c
    return abs(x)<s.h.w/2&&z<.7&&z>-(s.h.recess||1.75)
  }
  function staffUp(s){
    if(s.staff.length||!crowd.ready)return
    const list=posts[s.trade]?.(s.h.bay.w,s.h.recess??1.75)||[],{feast}=today
    for(const [i,q] of list.entries()){
      if(few&&i)break
      const [u,v]=before(s.h,q.x,q.z),craft=q.clip!=='sell'
      const p=crowd.add({kind:craft?actors.work[(s.i+i)%actors.work.length]:s.trade==='shakha'||s.trade==='garland'?actors.woman[i%actors.woman.length]:actors.keeper[s.i%actors.keeper.length],
        seed:s.i*13+i*5+3,dye:s.trade==='shakha'?0xb8322e:s.trade==='garland'?0xc79a3a:shirts[(s.i*5+i*3)%shirts.length],
        x:u,y:s.h.bay.y,z:v,yaw:s.h.yaw+PI+(q.yaw||0),rest:q.clip,gait:q.clip,hold:q.hold?(few||(s.i+i)%3?q.hold:[...q.hold,'gamcha']):null})
      if(!p)break
      p.post=q;p.shop=s;p.mood=4+9*dice();s.staff.push(p)
    }
    s.talk=remarks[s.trade]&&[...remarks[s.trade]];if(feast&&rush[feast.id]?.[s.trade])s.talk=[rush[feast.id][s.trade],...(s.talk||[])]
  }
  const staffDown=s=>{for(const p of s.staff)crowd.remove(p);s.staff.length=0}
  function trade(at){
    const n=shops.length,open=g.clock.minute
    for(const s of shops){
      s.span=spanOf(id,s.h,s.i,n,g.clock,today)
      s.to=isOpen(s.span,open)?1:0
      if(at){s.k=s.to||within(s)?1:0;hang(s);if(s.k)staffUp(s);else staffDown(s)}
      else if(s.to&&!s.staff.length)staffUp(s)
    }
    for(const {flow} of flows)for(const q of flow.stops)if(q.shop)q.shut=!shops.find(s=>s.h.id===q.shop)?.to||q.covered&&!!g.clock.rain;else if(q.rain)q.shut=!g.clock.rain
  }
  function roll(dt){
    for(const s of shops){
      if(s.k===s.to||!s.to&&within(s))continue
      if(s.k===(s.to?0:1)){
        const d=off(s.at[0],s.at[1])
        if(d<34)ring('shutter',s.at,{reach:30,level:1,y:1.4,pitch:.92+.16*dice()})
        if(d<9&&quiet<=0){quiet=12;tell(street[s.to?'open':'close'][0],s.at,10)}
      }
      s.k=s.to?min(1,s.k+dt/1.5):max(0,s.k-dt/1.35);hang(s)
      if(!s.k)staffDown(s)
    }
  }

  // ---- lamps while the power is off
  const lampBody=new T.BoxGeometry(.13,.2,.05),lampSkin=new T.MeshBasicMaterial({color:0xfff0d0}),lamps=new T.InstancedMesh(lampBody,lampSkin,shops.length+2)
  const shine=new T.PlaneGeometry(2.9,2.3),haze=new T.MeshBasicMaterial({map:halo(),color:0xb9854a,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}),halos=new T.InstancedMesh(shine,haze,shops.length+2)
  for(const m of [lamps,halos]){m.visible=false;m.count=0;m.frustumCulled=false;root.add(m)}
  function candles(on){
    let n=0
    if(on)for(const s of shops)if(s.k>.5){
      const {h}=s,[u,v]=before(h,h.bay.w*.3,-.5),[a,c]=before(h,h.bay.w*.12,.02);turn.setFromAxisAngle(up,h.yaw)
      lamps.setMatrixAt(n,m4.compose(spot.set(u,h.bay.y+1.18,v),turn,size.set(1,1,1)));halos.setMatrixAt(n++,m4.compose(spot.set(a,h.bay.y+1.2,c),turn,size.set(1,1,1)))
    }
    if(on)for(const [u,v,y,yaw] of scenes.flatMap(s=>s.lamps||[])){
      turn.setFromAxisAngle(up,yaw);lamps.setMatrixAt(n,m4.compose(spot.set(u,y,v),turn,size.set(1,1,1)));halos.setMatrixAt(n++,m4.compose(spot.set(u+.05*sin(yaw),y,v+.05*cos(yaw)),turn,size.set(1,1,1)))
    }
    for(const m of [lamps,halos]){m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}
  }

  // ---- tube lamps on the walls. Their light is a soft patch on the wall and
  // one on the ground, which costs one drawing for a whole lane. Whoever walks
  // by is lit by the picture pass, like under a street lamp but weaker.
  const cold=new T.MeshBasicMaterial({map:halo(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}),tubes=new T.InstancedMesh(shine,cold,max(1,(plan.tubes||[]).length*2))
  tubes.name='Lamp light';tubes.count=0;tubes.visible=false;tubes.frustumCulled=false;root.add(tubes)
  const flat=new T.Euler()
  function lay(){
    let n=0
    for(const [u,y,v,yaw] of plan.tubes||[]){
      const a=sin(yaw),b=cos(yaw),pu=u+.85*a,pv=v+.85*b
      tubes.setMatrixAt(n++,m4.compose(spot.set(u+.05*b+.03*a,y+.42,v-.05*a+.03*b),turn.setFromAxisAngle(up,yaw),size.set(1.15,1.25,1)))
      tubes.setMatrixAt(n++,m4.compose(spot.set(pu,ground(pu,pv)+.03,pv),turn.setFromEuler(flat.set(-PI/2,yaw,0,'YXZ')),size.set(1.25,1.1,1)))
    }
    tubes.count=n;tubes.instanceMatrix.needsUpdate=true
  }
  const bulbs=createLamps(scene);let bright=''
  function glowing(){
    const k=g.clock.blackout?0:max(0,min(1,((g.clock.dark||0)-.3)*1.8)),stalls=k?scenes.flatMap(s=>s.bulbs||[]):[],now=k?'on'+stalls.length:''
    tubes.visible=k>0
    if(k){if(!tubes.count)lay();cold.color.setRGB(.24*k,.3*k,.33*k)}
    if(now===bright)return
    bright=now
    bulbs.set('lane',k?[...(plan.tubes||[]).map(([u,y,v,yaw])=>[u+.45*sin(yaw),y+.3,v+.45*cos(yaw),.34]),...stalls].map(([u,y,v,share])=>{const p=site.world([u,v]);return [p.x,y,p.z,share]}):null)
  }

  // ---- the crowd
  const wet=()=>!!g.clock.rain
  // Six in ten have one with them, black or red.
  const umbrella=()=>{const r=dice();return r<.31?'brolly':r<.62?'brollyRed':null}
  function dress(p,m){
    // Out comes the umbrella, or away it goes.
    const carry=m.role==='passer'||m.role==='shopper'
    if(!carry)return
    // The corridor and the passage are too narrow for one.
    const out=wet()&&!m.yard
    if(out&&m.brolly&&p.gait!=='umbrella'){m.kept=p.hold;p.hold=few?'brolly':m.brolly;p.gait='umbrella'}
    else if(!out&&p.gait==='umbrella'){p.hold=m.kept??null;p.gait='walk'}
  }
  function roleNow(info,f){
    const r=dice(),porters=id==='chawk-lane'?.3:id==='shankhari'?.07:.12,{yard}=f
    const have=role=>flows.reduce((n,q)=>n+q.flow.list.filter(m=>m.role===role).length,0)
    if(info.guard&&!yard&&!have('guard'))return 'guard'
    if(id==='tatibazar-lane'&&info.shoppers&&teaOpen(g.clock)&&!have('teaBoy'))return 'teaBoy'
    // A few pairs of children, however full the lane is.
    if(info.school&&!yard&&r<.16&&have('school')<info.walkers*(id==='chawk-lane'?.08:.17))return 'school'
    if(info.worship&&r<(yard?.4:.14))return 'worship'
    const t=dice()
    if(info.porters&&!yard&&t<porters)return 'porter'
    if(info.tiffin&&!yard&&t<porters+.09)return 'tiffin'
    if(info.shoppers&&!yard&&t<porters+.09+(id==='shankhari'?.34:.22))return 'shopper'
    return 'passer'
  }
  function person(role,at){
    const woman=role==='shopper'?dice()<.8:role==='worship'?dice()<.62:role==='passer'&&dice()<.34
    const works=['porter','tiffin','teaBoy','guard'].includes(role)
    const base={seed:1+floor(dice()*9000),...at,...works?deal('work',actors.work,shirts):woman?deal('woman',actors.woman,dresses):deal('man',role==='worship'?devout:actors.man,shirts),rest:'idle',gait:'walk',hold:null}
    if(role==='school'){
      const girl=pupils++%2>0
      Object.assign(base,{girl,kind:girl?actors.girl:actors.boy,dye:girl?0x3c5a8c:0xf2f3ee,scale:.76+.1*dice(),hold:!few&&dice()<.5?'bagRed':'bagBlue'})
    }else if(role==='porter'){const pile=few?loads[id].slice(0,2):loads[id],load=pile[bale++%pile.length];Object.assign(base,{gait:'headload',rest:'idle',hold:few?load:[load,'gamcha']})}
    else if(role==='tiffin')base.hold='tiffin'
    else if(role==='teaBoy')Object.assign(base,{hold:['kettle','glasses'],scale:.92})
    else if(role==='guard')Object.assign(base,{hold:'torch',dye:0x54603f})
    else if(role==='worship')Object.assign(base,{hold:'thali',gait:'thali',dye:woman?pick([0xb8322e,0xd8a23a,0xa83256]):0xe9dcc0})
    else if(dice()<(role==='shopper'?.75:.25))base.hold=!few&&dice()<.4?'jute':'shopping'
    base.shape=base.kind;base.wears=base.dye
    return crowd.add(base)
  }
  const speeds={porter:1.28,tiffin:1.45,school:1.34,guard:.82,teaBoy:1.3,worship:.92,shopper:.95,passer:1.12}
  // Half a metre between two who pass each other: in a bazaar sleeves touch.
  // In the corridor and the passage they turn their shoulders as well.
  const girth=(role,p)=>role==='porter'?.3:p.size<.9?.2:.23,slim=.2
  // A load on the head stays clear of the awnings in the middle of the way.
  const side=role=>role==='porter'?-.2*dice():-(.18+.62*dice())
  // Where it is narrow, both streams keep so far to the left that nobody has to
  // step aside for whoever comes towards them, and nobody overtakes on the side
  // of the others. If everybody walked where they like, half of them would be
  // standing at any moment. What a customer in front of a shop, a cart, a
  // rickshaw or you leave free is shared: either side of it, or both halves of
  // the wider strip. Where only one person fits they sort it out as they can.
  // And whoever has nobody right in front of them walks on: a sleeve's width
  // is enough, not everybody who comes along is a reason to slow down.
  let here=null
  function part({way,list},m,dt){
    const wide=m.gives>0?m.girth:m.wide,half=way.half(m.s),room=max(.05,half-wide),one=2*min(wide,.24)+.04
    let lo=-half,hi=half,p=Infinity,q=-Infinity,met=false,shut=false,from=Infinity,to=-Infinity
    for(const x of list){
      if(x===m||x.aside)continue
      const d=(x.s-m.s)*m.dir,ds=abs(d)
      if(ds>4)continue
      if(d>0&&d<x.long+1&&abs(x.o-m.o)<x.wide+m.wide-.02+(x.wheels||0))shut=true
      if(x.wheels){
        const l=x.o-x.wide-x.wheels,r=x.o+x.wide+x.wheels
        if(ds<x.long+(d>0?1.6:.3)){p=min(p,l);q=max(q,r)}
        if(d>0&&d<x.long+1.2){from=min(from,l);to=max(to,r)}
      }
      else if(x.stranger){if(ds<1.6)met=true}
      else if(x.stop&&x.wait>0&&ds<1.2){if(x.o>0)hi=min(hi,x.o-x.wide-.04);else lo=max(lo,x.o+x.wide+.04)}
    }
    // Two rickshaws side by side leave no room at all. Whoever meets them turns
    // round and walks ahead of the one that comes, instead of holding it up.
    if(from<to&&!m.stop&&!m.out&&!(m.wait>0)&&max(from-lo,hi-to)<.28){m.dir=-m.dir;m.v=min(m.v,.3);m.stuck=0;return}
    if(here){
      const d=(here.s-m.s)*m.dir
      if(d>0&&d<1.3&&abs(here.o-m.o)<m.wide+.32)shut=true
      if(abs(d)<1.9){p=min(p,here.o-.48);q=max(q,here.o+.48)}
    }
    const pace=m.want*.85
    if(!shut&&!m.stop&&!(m.wait>0)&&m.v<pace)m.v+=(pace-m.v)*(1-exp(-dt*9))
    m.keep=-min(1,max(-m.liking,m.role==='porter'&&room>.8?0:(wide+.05)/room))
    let mid=0,a=lo,b=hi
    const held=p<q
    if(held){
      if(p-lo>=one&&hi-q>=one){if(m.dir>0)b=p;else a=q;mid=null}
      else if(p-lo>hi-q)b=p;else a=q
    }
    if(mid!==null){
      if(b-a<one+.5)return
      // In the middle of the way if there is room on both sides of it,
      // otherwise in the middle of what is left.
      const t=(a+b)/2,e=max(0,(b-a)/2-one-.1)
      mid=min(t+e,max(t-e,0))
      if(m.dir>0)b=mid-.04;else a=mid+.04
    }
    if(held||mid)m.keep=max(-1,min(1,(m.dir>0?max(a+wide,min(b-wide,m.keep*room)):min(b-wide,max(a+wide,-m.keep*room)))/room*m.dir))
    if(half>1.3&&!held||met||m.gives>0||m.out||m.stop)return
    a+=wide;b-=wide
    if(a>b)a=b=(a+b)/2
    m.o+=m.o<a?min(a-m.o,dt):m.o>b?-min(m.o-b,dt):0
  }
  function enter(f,s,dir,role,extra={}){
    const p=person(role,{x:0,z:0,y:.1,yaw:0})
    if(!p)return null
    const m=f.flow.add(p,{s,dir,speed:(speeds[role]||1.1)*(.88+.24*dice()),end:f.yard?leave:edge(f),role,wide:f.yard?slim:girth(role,p),keep:0,liking:side(role),yard:f.yard,busy:!['passer','shopper','worship'].includes(role),...extra})
    m.brolly=umbrella()
    p.member=m;p.y=f.rise(s);dress(p,m)
    return m
  }
  // Two people who meet and step to the same side again and again would stand
  // there for minutes, and so would everybody behind a player in the middle of
  // the way. After a moment they turn their shoulders, and one of them lets the
  // other through. Who still cannot pass the player goes back.
  // Outside the way, in front of a shop, people get pressed aside like all
  // others, but not into the wall beside it.
  const there={}
  const inwards=(way,m,far)=>{m.o=m.o<0?-far:far;way.at(m.s,m.o,there);m.p.x=there.x;m.p.z=there.z}
  function press(way,m,far){
    if(abs(m.o)>far+1e-4){way.at(m.s,m.o,there);if(!free(there.x,there.z))inwards(way,m,far)}
    return abs(m.o)
  }
  function ease(flow,dt){
    here=flow.way.near(you[0],you[1]);if(here.d>flow.way.half(here.s)+.3)here=null
    for(const m of flow.list){
      if(!m.role)continue
      part(flow,m,dt)
      if(m.out&&!m.stop){
        m.far=press(flow.way,m,m.far??9)
        // The next house may stand further out than the shop somebody comes from.
        const most=flow.way.half(m.s)-.14,now=abs(m.o)
        if(now>most){flow.way.at(m.s,m.o,there);if(!free(there.x,there.z))inwards(flow.way,m,max(most,now-2*dt))}
      }
      else if(m.stop&&m.wait>0){
        // A customer whom the cart has brushed steps back to where he stood.
        m.far=press(flow.way,m,m.far??9);m.o+=(m.stop.o-m.o)*min(1,dt)
      }else m.far=undefined
      m.stuck=m.stop||m.wait>0||m.v>.25?max(0,(m.stuck||0)-3*dt):(m.stuck||0)+dt
      if(m.gives>0){
        // Shoulders turned, with the chest towards the middle of the way.
        if(m.v>.08&&!m.stop)m.p.yaw+=(m.o*m.dir<0?-6:6)*dt
        const most=flow.way.half(m.s)-.14;if(!m.out&&!m.stop&&abs(m.o)>most)inwards(flow.way,m,most)
        if((m.gives-=dt)<=0){m.wide=m.girth;if(!m.stop)m.aside=false}
      }
      else if(m.stuck>.6){
        m.gives=1.8;m.girth=m.wide;m.wide=min(m.wide,.12)
        if(m.stuck>(m.dir<0?1.6:4))m.aside=true
        if(m.stuck>7&&off(m.p.x,m.p.z)<1.8){m.dir=-m.dir;m.stuck=0}
      }
    }
  }
  // Who squeezes past somebody or crosses to a shop front takes no notice of
  // what stands in the lane. Round a cart or a rickshaw they go all the same.
  function skirt({flow,way},dt){
    for(const q of flow.list)if(q.wheels&&!q.aside)for(const m of flow.list){
      if(!m.role||m.stop&&m.wait>0)continue
      const ds=m.s-q.s,d=m.o-q.o,need=q.wide+q.wheels+.12,by=need-abs(d),room=way.half(m.s)-.14
      // In front of a shop there is a wall on either side.
      if(by<=0||abs(ds)>=q.long||abs(m.o)>room)continue
      const side=d<0?-1:1
      m.o=side*min(room,m.o*side+min(by,1.6*dt))
      // No room beside it: out at the end that is nearer.
      if(by>.16&&q.o*side+need>room+.2)m.s=min(way.length,max(0,m.s+(ds<0?-1:1)*min(q.long-abs(ds),1.4*dt)))
    }
  }
  const drop=(f,m)=>{f.flow.remove(m);crowd.remove(m.p)}
  const count=f=>f.flow.list.reduce((n,m)=>n+(m.role?1:0),0)
  // Somebody else in the same place. False when there are too many already.
  function swap(f,m){
    crowd.remove(m.p)
    if(count(f)>f.want)return false
    let role=roleNow(info,f)
    // Children never walk to school alone, so there has to be room for two.
    if(role==='school'&&count(f)>=f.want)role='passer'
    const p=person(role,{x:m.p.x,z:m.p.z,y:m.p.y,yaw:m.p.yaw})
    if(!p)return false
    Object.assign(m,{p,role,busy:!['passer','shopper','worship'].includes(role),want:(speeds[role]||1.1)*(.88+.24*dice()),wide:girth(role,p),liking:side(role),brolly:umbrella(),last:null,gives:0,stuck:0,aside:false})
    p.member=m;dress(p,m)
    if(role==='school')enter(f,max(0,min(f.way.length,m.s+m.dir*.75)),-m.dir,role,{speed:m.want})
    return true
  }
  // At the end of the way somebody else comes back, unless you are watching.
  const edge=f=>m=>{
    m.s=min(f.way.length,max(0,m.s))
    if(hidden(m.p.x,m.p.z)&&!swap(f,m))return false
    m.dir=-m.dir;m.v=0;m.turn=undefined
    return true
  }
  // Not all at the same spot, or they would stand in each other's way there.
  function turnBack(f){
    const L=f.way.length
    for(const m of [...f.flow.list]){
      // This runs twice a second, so the rest of a pause is cut off, not walked off.
      if(!m.role||m.stop||m.out||m.wait>(m.halt?.5:0))continue
      m.turn??=1+5.3*dice()
      if((m.dir<0?m.s:L-m.s)>=m.turn)continue
      // Where you can see him he stops first, with a look at the phone or about
      // him. Nobody turns on his heel in the middle of a street.
      const {p}=m
      if(!m.halt&&!hidden(p.x,p.z)){m.halt=true;m.wait=1.6+3.4*dice();m.v=0;if(m.role==='passer'&&p.gait==='walk'&&dice()<.6)p.rest='phone';continue}
      if(m.halt){m.halt=false;m.wait=0;p.rest='idle'}
      if(!edge(f)(m))f.flow.remove(m)
    }
  }
  // Half of the way lies on the pavements outside, and from inside the lane
  // nobody sees round the corners. Whoever has turned one out of sight comes
  // straight back as somebody else, so the crowd stays where you are.
  const {corners}=plan.way,span=[0,flows[0].way.length]
  function unseen(u,v,[cu,cv,t]){
    const k=cv<0?-1:1
    // From the street or from high up all of it is in view.
    if(eye.y>6||(v-cv)*k<.4||(eye.z-cv)*k>-.3||off(u,v)<5)return false
    const wide=plan.plot.w/2,x=eye.x+(u-eye.x)*(cv-eye.z)/(v-eye.z)
    return (x-cu)*t>.4&&(abs(eye.x)<wide||abs(x)<wide-.2)
  }
  function gather(){
    const [f]=flows,{way,flow}=f
    for(const [e,corner] of corners.entries()){
      const out=e?1:-1,q={}
      // The first place round the corner that nobody can see.
      let s=way.near(corner[0],corner[1]).s,from=null
      for(;from===null&&s>0&&s<way.length;s+=out*.5){way.at(s,0,q);if(unseen(q.x,q.z,corner))from=s}
      span[e]=from??(e?way.length:0)
      if(from===null)continue
      let last=null,taken=false
      for(const m of [...flow.list]){
        if(!m.role)continue
        if(abs(m.s-from)<1)taken=true
        if(m.stop||m.out||m.wait>0||(m.s-from)*out<0||!unseen(m.p.x,m.p.z,corner))continue
        if(m.dir===out){if(swap(f,m)){m.dir=-out;m.v=0}else flow.remove(m)}
        if(m.dir!==out&&(!last||(m.s-last.s)*out>0))last=m
      }
      // Those who are still far out on the pavement follow one after another.
      if(last&&!taken&&(last.s-from)*out>1)last.s=from
    }
  }
  // Out of the yard they join the people on the pavement, and some of those
  // turn into the corridor or the passage. Both happens between two steps.
  const crossing=[],leave=m=>{crossing.push({m,to:flows[0]});return false}
  function cross({m,to,s,dir}){
    const {p}=m,{yaw}=p,q=to.way.near(p.x,p.z)
    if(s!==undefined)flows[0].flow.remove(m)
    p.member=to.flow.add(p,{s:s??q.s,o:q.o,dir:dir??(dice()<.5?1:-1),speed:m.want,end:to.yard?leave:edge(to),role:m.role,wide:to.yard?slim:girth(m.role,p),yard:to.yard,busy:m.busy,brolly:m.brolly,kept:m.kept,liking:m.liking,out:true})
    p.yaw=yaw;dress(p,p.member)
  }
  let info=crowdFor(id,g.clock,g.settings?.quality,today)
  function people(){
    info=crowdFor(id,g.clock,g.settings?.quality,today)
    // Between the street and the yard somebody may be counted on either side.
    let spare=info.walkers-flows.reduce((n,f)=>n+count(f),0)
    for(const f of flows){
      f.want=round(info.walkers*f.share)
      let have=count(f);const had=have
      const L=f.way.length,[lo,hi]=f===flows[0]?span:[0,L],start=dice()
      for(let n=0;have<f.want&&have-had<spare&&n<(fresh?80:3);n++){
        // At first they are spread evenly, whatever their number turns out to be.
        const far=dice()<.5,s=fresh?lo+(hi-lo)*((start+n*.618034)%1):far?hi-.05:lo+.05,q=f.way.at(s),d=off(q.x,q.z)
        // Whoever stands at the very end and looks along the street sees both
        // ends. Before it runs empty the far one has to do.
        if(!(fresh?d>3.2:hidden(q.x,q.z)||(far?hi<L:lo>0)||d>40&&have<f.want*.8))continue
        const dir=fresh?(dice()<.5?1:-1):far?-1:1;let role=roleNow(info,f)
        if(role==='school'&&(have>f.want-2||have-had>spare-2))role='passer'
        const m=enter(f,s,dir,role)
        if(!m)break
        have++
        if(role==='school'){if(enter(f,max(0,min(L,s+(dir>0?-.75:.75))),dir,'school',{speed:m.want}))have++}
      }
      spare-=have-had
      if(have>f.want)for(let i=f.flow.list.length;i--&&have>f.want;){const m=f.flow.list[i];if(m.role&&!m.stop&&(fresh||hidden(m.p.x,m.p.z))){drop(f,m);have--}}
      // The weather has changed, and one after the other they notice.
      for(const m of f.flow.list)if(m.role&&(fresh||sky>m.p.seed%13/2))dress(m.p,m)
    }
  }
  // The city's own pedestrians use the same pavement and keep their line, so
  // everybody here walks round the nearest of them.
  const strangers=flows.filter(f=>!f.yard).flatMap(f=>Array.from({length:few?2:4},()=>({f,to:obstacle(f.flow,.25,.25,{stranger:true}),who:null})))
  function notice(){
    const list=g.traffic?.walkers||[]
    for(const f of flows){
      if(f.yard)continue
      const close=[]
      for(const b of list){
        if(!b.visible)continue
        const [u,v]=local(b.position.x,b.position.z),d=off(u,v)
        if(d>20)continue
        const q=f.way.near(u,v)
        if(q.d<f.way.half(q.s)+.6)close.push([d,b])
      }
      close.sort((a,b)=>a[0]-b[0]);let i=0
      for(const s of strangers)if(s.f===f)s.who=close[i++]?.[1]||null
    }
  }
  const parked=flows.filter(f=>!f.yard).map(f=>createParked(f.flow,{wheels:.05}))
  function follow(){
    const c=cos(site.yaw),s=sin(site.yaw)
    for(const q of strangers){
      if(q.who){const a=q.who.position.x-x0,b=q.who.position.z-z0;q.to(a*c-b*s,a*s+b*c);q.gone=false}
      else if(!q.gone){q.gone=true;q.to(1e4,1e4)}
    }
  }
  const hosts=q=>shops.find(s=>s.h.id===q.shop)
  // From a stop far off the way they come straight back before they walk on.
  const back=q=>{const end={s:q.s,o:q.home,time:[.02,.03]};return m=>{if(abs(q.o-q.home)>.3){end.by=m;m.stop=end}}}
  const only=q=>{const {who,left}=q,home=back(q);q.who=m=>q.from.includes(m.dir)&&(!who||who(m));q.left=m=>{left?.(m);home(m)}}
  if(id==='shankhari')for(const [u,s,dir] of [[-4.5,0,1],[9.25,Infinity,-1]]){
    const q=flows[0].way.near(u,11.05),to=flows[2]
    flows[0].flow.stops.push({s:q.s,o:q.o,time:[.02,.03],odds:.85,who:m=>!m.busy&&count(to)<to.want+2,left:m=>crossing.push({m,to,s:min(s,to.way.length),dir})})
  }
  for(const {flow} of flows)for(const q of flow.stops){
    if(!q.rest)continue
    if(q.rain){q.who=m=>!m.p.hold||m.p.gait!=='umbrella';only(q);continue}
    const pull=wanted.has(q.trade)
    q.odds=pull?.4:.16
    q.who=m=>m.role==='shopper'?pull:m.role==='worship'?q.trade==='puja'||q.trade==='garland':true
    q.met=()=>{const p=hosts(q)?.staff.find(o=>!working(o.post.clip)||o.post.usual);if(p){p.rest='sell';p.mood=12}if(q.trade==='bangles'||q.trade==='shakha')ring('clink',[q.u,q.v],{reach:9,level:.7,pitch:1.5})}
    only(q)
  }

  // ---- things of one place only
  const w={g,id,root,site,plan,crowd,flows,flow:flows[0].flow,few,actors,you,ground,free,only,tell,ring,hum,off,hidden,dice,voice,shops,world,local,
    get today(){return today},get near(){return near},get info(){return info}}
  yield
  const scenes=[];for(const make of id==='tatibazar-lane'?[createJamScene,createTea]:id==='chawk-lane'?[createHaul,createGhugni]:[createYard]){scenes.push(make(w));yield}
  // Their people begin and stop work while you are there, but not before your eyes.
  const shifts=scenes.flatMap(s=>s.shifts||[])
  function relieve(){
    for(const q of shifts){
      const hour=q.hour()
      if(hour!==q.was&&q.where().every(([u,v])=>hidden(u,v))){q.was=hour;q.set()}
    }
  }
  const arms=shops.filter(s=>s.trade==='die').map(s=>{
    const mesh=new T.Mesh(armShape(),plainPaint()),[u,v]=before(s.h,-s.h.bay.w*.2,-.95)
    mesh.position.set(u,s.h.bay.y+1.72,v);mesh.rotation.y=s.h.yaw;root.add(mesh)
    return {s,mesh}
  })
  const wheels=shops.filter(s=>s.trade==='polish').map(s=>({s,hum:hum('machine',before(s.h,0,-.6),{reach:9,level:.34,pitch:1.35,on:false,y:1})}))
  const power=hum('generator',plan.houses[id==='shankhari'?5:4]&&before(plan.houses[id==='shankhari'?5:4],0,-1),{reach:20,level:.4,on:false})

  // Hands and ears: every round of a tape starts when its clip starts again.
  let loud=[]
  function strokes(){
    for(const s of shops)for(const p of s.staff){
      const c=p.clip&&clips[p.clip],last=p.beat??p.at;p.beat=p.at
      if(!c||p.clip!==p.post.clip)continue
      if(c.tape){
        if(p.at>=last||!loud.includes(p))continue
        const struck=c.tape==='hammer'||c.tape==='anvil'
        ring(c.tape,[p.x,p.z],{reach:struck?15:13,level:struck?.7:.85,pitch:c.pitch*(c.tape==='hammer'?.94+.03*(s.i%5):1),y:p.y+.5})
      }
      else if(p.clip==='press'&&last<strikes.press&&p.at>=strikes.press&&loud.includes(p))ring('thud',[p.x,p.z],{reach:13,level:.8,y:1})
    }
    for(const {s,mesh} of arms){const p=s.staff.find(o=>o.post.clip==='press');mesh.rotation.y=p&&p.clip==='press'?p.yaw+swing(p.at)-PI/2:s.h.yaw}
  }
  // Shopkeepers look at their phone, at the street, at you.
  function moodOf(dt){
    for(const s of shops)for(const p of s.staff)if((p.mood-=dt)<=0){
      p.mood=6+11*dice()
      const {clip,usual}=p.post
      if(clip==='sell')p.rest=pick(['idle','sell','phone','listen','talk'])
      else if(usual)p.rest=pick([clip,clip,usual])
      else p.rest=dice()<.07?'listen':clip
    }
  }

  // ---- what you overhear
  function chat(dt){
    quiet-=dt;calls-=dt
    const {clock}=g,dark=!!clock.blackout&&clock.dark>.5
    if(wasDark!==null&&dark!==wasDark&&near<6){quiet=14;const s=shops.find(q=>q.k>.5&&off(...q.at)<16);if(s)tell(street[dark?'off':'on'][0],s.at,18,{now:true})}
    if(wasWet===false&&wet()&&near<3&&quiet<8){const q=shops.find(q=>q.k>.5&&off(...q.at)<14);if(q){quiet=14;tell(street.rain[0],q.at,16)}}
    sky=wasWet===wet()?sky+dt:0
    wasDark=dark;wasWet=wet()
    if(near>3||voice?.busy)return
    // Porters shout before they push.
    if(calls<=0)for(const {flow} of flows)for(const m of flow.list){
      if(m.role==='porter'&&m.v>.5){
        const du=you[0]-m.p.x,dv=you[1]-m.p.z,d=hypot(du,dv)
        if(d<4.2&&-du*sin(m.p.yaw)-dv*cos(m.p.yaw)>d*.7){calls=24+16*dice();quiet=max(quiet,5);tell(pick(street.porter),[m.p.x,m.p.z],12,{now:true});return}
      }else if(m.role==='guard'&&off(m.p.x,m.p.z)<7&&!said.has('guard')){said.set('guard',1);tell(street.guard[0],[m.p.x,m.p.z],11);return}
      else if(m.role==='school'&&!m.p.girl&&off(m.p.x,m.p.z)<5&&dice()<.02){calls=40;tell(street.school[clock.minute<600?0:1],[m.p.x,m.p.z],10);return}
    }
    if(quiet>0||!inside)return
    // The first thing you hear is what the place is like, once a day and only
    // while there is something to smell and to hear.
    const first=heard.get(id)
    if(first?.day!==clock.ordinal&&shops.some(s=>s.k>.9&&telling[id].includes(s.trade))){
      const list=street[id];let n=(first?.n??-1)+1
      if(list[n%list.length].sun&&(wet()||clock.dark>.2))n++
      // It waits for somebody who looks like the voice.
      const line=list[n%list.length],m=flows[0].flow.list.find(m=>m.role===line.role&&actors.woman.includes(m.p.shape)===line.female&&off(m.p.x,m.p.z)<9)
      if(m){heard.set(id,{day:clock.ordinal,n});quiet=13;tell(line,[m.p.x,m.p.z],13);return}
    }
    // One remark from whoever you stop in front of.
    let best=null,d=3.1
    for(const s of shops)if(s.staff.length&&s.k>.9&&s.talk?.length){const e=hypot(s.h.u+.5*sin(s.h.yaw)-you[0],s.h.v+.5*cos(s.h.yaw)-you[1]);if(e<d){d=e;best=s}}
    if(best!==lastShop){lastShop=best;linger=0}
    if(best&&(linger+=dt)>1.3&&!said.has(best.h.id+best.talk[0].id)){
      const line=best.talk.shift();best.talk.push(line);said.set(best.h.id+line.id,1);quiet=9+7*dice()
      const p=best.staff[0];if(p.post.clip==='sell')p.rest='talk',p.mood=6
      tell(line,[p.x,p.z],11)
    }
  }

  function wakeUp(){
    woke=true;today=dayOf(g.clock);trade(true);fresh=true
    for(const f of flows)for(const m of [...f.flow.list])if(m.role)drop(f,m)
    aim();if(corners)gather()
    people();fresh=false
    for(const s of scenes)s.set?.()
    for(const q of shifts)q.was=q.hour()
    candles(g.clock.blackout&&g.clock.dark>.5);glowing()
  }
  function update(dt,px,pz,distance){
    const [u,v]=local(px,pz);you[0]=u;you[1]=v;near=distance
    const {ordinal,minute}=g.clock,jump=!mark||mark[0]!==ordinal&&!(minute<3&&mark[1]>1437)||abs(minute-mark[1])>4&&abs(minute-mark[1])<1436
    if(crowd.kinds<kinds.length||!crowd.ready){
      // Bodies come one after another. The shutters are there from the start.
      if(!mark){today=dayOf(g.clock);trade(true);mark=[ordinal,minute]}
      if(crowd.prepare(distance<18))wakeUp()
    }else if(jump||!woke)wakeUp()                     // the last body is often made between two frames
    if(mark){mark[0]=ordinal;mark[1]=minute}
    inside=distance<=0
    if((tick-=dt)<=0){
      tick=.5;aim();today=dayOf(g.clock);trade(false)
      if(crowd.ready){if(corners)gather();for(const f of flows)if(!f.yard)turnBack(f);people();notice();relieve();const cars=parkedAt(g,site,140);for(const look of parked)look(cars)}
      candles(g.clock.blackout&&g.clock.dark>.5);glowing()
      const list=[];for(const s of shops)for(const p of s.staff)if(clips[p.post.clip]?.tape||p.post.clip==='press'){const d=off(p.x,p.z);if(d<17)list.push([d,p])}
      loud=list.sort((a,b)=>a[0]-b[0]).slice(0,few?2:3).map(q=>q[1])
      const lit=!g.clock.blackout
      for(const q of wheels)q.hum&&(q.hum.on=lit&&q.s.staff.some(p=>p.clip==='hone'))
      if(power)power.on=!!g.clock.blackout&&g.clock.dark>.5&&minute<1400
      moodOf(.5)
      const guard=flows[0].flow.list.find(m=>m.role==='guard')
      if(guard&&(whistle-=.5)<0){whistle=16+14*dice();ring('whistle',[guard.p.x,guard.p.z],{reach:30,level:.5})}
    }
    roll(dt)
    for(const s of scenes)s.update?.(dt)
    if(crowd.ready){
      follow()
      for(const f of flows){f.flow.update(dt,you);ease(f.flow,dt);skirt(f,dt)}
      while(crossing.length)cross(crossing.pop())
      for(const f of flows)for(const m of f.flow.list)if(m.role)m.p.y=f.rise(m.s)
      strokes()
      crowd.update(dt)
    }
    chat(dt)
  }
  // The iron shutter of the one shop you can step into.
  function barred(u,v,pu,pv){
    for(const s of shops)if(s.h.step&&s.k<.8){
      const c=cos(s.h.yaw),n=sin(s.h.yaw),a=u-s.h.u,b=v-s.h.v,x=a*c-b*n,z=a*n+b*c
      if(abs(x)<s.h.w/2&&z>-.42&&z<.2){
        // It holds whoever comes from the street, and nobody who is in there,
        // however they got in.
        const p=pu-s.h.u,q=pv-s.h.v
        if(!(abs(p*c-q*n)<s.h.w/2&&p*n+q*c<.2&&p*n+q*c>-(s.h.recess||1.75)-.5))return true
      }
    }
    return false
  }
  const thing=(u,v,pu,pv)=>{if(barred(u,v,pu,pv))return true;for(const s of scenes)if(s.blocked?.(u,v,pu,pv))return true;return false}
  const solid=createWheelRoom(g,site,crowd.people,(u,v)=>thing(u,v,1e4,1e4))
  unveil(g.shadersReady,root)
  return {id,site,root,crowd,flows,shops,scenes,update,you,few,
    get ready(){return crowd.ready},get walkers(){return flows.reduce((n,f)=>n+count(f),0)},get size(){return crowd.size},get info(){return info},get today(){return today},get inside(){return inside},
    blocked(px,pz){
      const [u,v]=local(px,pz)
      if(hypot(u-you[0],v-you[1])>3)return false
      return thing(u,v,you[0],you[1])||bodyIn(crowd.people,u,v,g.pos.y)
    },
    // The same for wheels, see make-room.js.
    solid,
    prompt(){for(const s of scenes){const q=s.prompt?.();if(q)return q}},
    interact(){for(const s of scenes)if(s.prompt?.())return s.interact()},
    input:code=>scenes.some(s=>s.input?.(code)),
    camera(...a){for(const s of scenes)s.camera?.(...a)},
    get help(){for(const s of scenes)if(s.help)return s.help},
    dispose(){
      if(dead)return
      dead=true
      for(const s of scenes)s.dispose?.()
      for(const q of wheels)q.hum?.end();power?.end()
      for(const f of flows)f.flow.clear()
      crowd.dispose()
      bulbs.dispose()
      for(const m of [shutters,lamps,halos,tubes])m.dispose()
      for(const o of [leaf,steel,lampBody,lampSkin,shine,haze,cold])o.dispose()
      root.removeFromParent()
    }}
}

// The yard in Shankhari Bazar: two who finish what the street front has cut,
// and whoever comes to the shrine.
function createYard(w){
  const {crowd,actors,few}=w,list=[]
  const places=[[-5.9,-1.35,PI*.92,'file',['file','ring'],'work'],[-4.95,-1.75,PI*1.12,'file',['file','ring'],'work'],[-5.55,-5.3,PI*.3,'browse',null,'woman'],[1.9,-4.6,-PI*.6,'talk',null,'woman'],[1.1,-5,PI*.25,'listen',null,'man']]
  const [{flow,way}]=[w.flows[2]],q=way.near(-1.35,-3.4)
  // In front of the shrine, one at a time, a plate of flowers put down.
  const altar={s:q.s,o:way.near(-1.35,-5.75).o,yaw:0,rest:'pranam',time:[7,13],odds:.75,who:m=>m.role==='worship',met:m=>{m.plate=m.p.hold;m.p.hold=null;w.ring('chime',[-1.35,-7],{reach:12,level:.4,pitch:.8})},left:m=>{m.p.hold=m.plate}}
  if(reachable(way,altar,w.free)){w.only(altar);flow.stops.push(altar)}
  // Nobody, only visitors, or the two at work as well.
  const hour=()=>{
    const m=w.g.clock.minute,{eid,friday,feast}=w.today
    return m<=430||m>=1240||eid?0:friday||feast?.id==='bishwakarma'&&feast.on?1:2
  }
  function set(){
    for(const p of list.splice(0))crowd.remove(p)
    const now=hour()
    if(!now)return
    for(const [i,[u,v,yaw,rest,hold,who]] of places.entries()){
      if(few&&i>1||who==='work'&&now<2)continue
      const p=crowd.add({kind:who==='work'?actors.work[i%2]:who==='woman'?actors.woman[i%actors.woman.length]:actors.man[1],seed:70+i,dye:who==='woman'?dresses[i*3%dresses.length]:shirts[(i*4+2)%shirts.length],x:u,y:.05,z:v,yaw,rest,gait:rest,hold})
      if(p)list.push(p)
    }
  }
  let beat=0
  return {set,shifts:[{hour,where:()=>places,set}],update(dt){
    if((beat-=dt)>0)return
    beat=2.96
    const p=list.find(o=>o.rest==='file');if(p&&w.off(p.x,p.z)<11&&dt)w.ring(work.file.tape,[p.x,p.z],{reach:10,level:.5,pitch:1.3,y:.6})
  },list}
}
