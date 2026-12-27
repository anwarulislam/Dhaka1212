import {createWalker} from './streetlife-people.js'
import {campusGear} from './human-campus.js'

const twoPi=2*Math.PI
const campuses=new Set(['curzon','tsc','arts','library','alia','charukala','modhu','hakim','ducsu'])
const markets=new Set(['tatibazar','nilkhet','newmarket','kawran','sadar','chawk','townhall','geneva','jamuna','bashundhara-city','cox-bazar'])
const hosts={tsc:3,curzon:10,arts:4,library:11,dmc:7,alia:12,chawk:6,nsu:8,brac:3,aiub:7,iub:10,uiu:4,
  doyel:5,minar:7,nilkhet:13,newmarket:11,lalbagh:9,sadar:6,kawran:5,farmgate:3,gulshan:4,mirpur:10}
const tops=[0xb15137,0x168176,0x76485a,0x48718f,0xd69948,0xb0b39f,0x465355,0xe5bd87,0x557059,0x52859b,0x9f4c54,0x363e58,0xb87646]
const young=[3,4,6,7,8,10,11]
const residents=[3,4,5,6,7,8,9,10,11,12,13]
function hash(text){
  let h=2166136261
  for(let j=0;j<text.length;j++)h=Math.imul(h^text.charCodeAt(j),16777619)
  return (h^h>>>16)>>>0
}
function keyOf(site,person){
  if(!person||person.host)return site.id+'/host'
  return site.id+'/'+Math.round(person.x*100)+'/'+Math.round(person.z*100)+'/'+Math.round(person.y*100)
}
// The key uses the authored home, never the traveller's current position or
// its index in a distance-sorted array. Revisiting a site restores its cast.
export function campusIdentity(site,person){
  const key=keyOf(site,person),seed=hash(key)
  const host=!person||person.host,id=site.id
  const student=site.university||campuses.has(id),ids=student?young:residents
  let body=host&&Object.hasOwn(hosts,id)?hosts[id]:ids[(seed>>>9)%ids.length]
  let role=student?'student':'visitor'
  if(markets.has(id)&&(host||seed%4===0))role='seller'
  if(student&&!host&&seed%6===0)role='staff'
  if(id==='dmc'&&(host||seed%3===0)){
    role='medic'
    body=host?7:[3,4,7,8,10][seed%5]
  }
  if(id==='banani'&&(host||person.y>20&&site.local(person.x,person.z)[1]<-8))role='staff'
  if(id==='alia'&&!host&&seed%3===1)body=12
  if(['minar','library','sadar','lalbagh','gulshan','airport','terminal-3','airport-rail','kamalapur-rail','motijheel-bank'].includes(id)&&host)role='staff'
  const female=[4,7,8,11].includes(body)
  const shirt=role==='medic'?host?0xeff3f7:0x65b7ae:body===12?0xede7d6:tops[seed%tops.length]
  return {key,seed,body,role,female,shirt,scale:.948+(seed>>>18)%111*.001}
}

const heading=(dx,dz)=>Math.atan2(-dx,-dz)
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const clamp=x=>Math.max(0,Math.min(1,x))
const damp=(n,m,k,dt)=>n+(m-n)*(1-Math.exp(-k*dt))

// Test a pavement or gallery for a clear out-and-back walk. Reuse the same
// height and wall checks as the player so a stroll cannot cut through a bay.
function pathFor(g,person,seed){
  if(person.a.id==='banani'&&person.y>20)return null
  const {x,z,y=0,a}=person
  if(!g.landmarks?.height||!a.contains)return null
  const start=(seed%17)*twoPi/17
  let best
  for(let n=0;n<6;n++){
    const dx=Math.sin(start+n*1.047),dz=Math.cos(start+n*1.047)
    const total=5+(seed>>>7)%6
    let distance=0,level=y
    for(let t=.25;t<=total;t+=.25){
      const px=x+dx*t,pz=z+dz*t
      if(!a.contains(px,pz,-.64))break
      const next=g.landmarks.height(px,pz,level,.36)
      if(next==null||Math.abs(next-level)>.18)break
      if(g.city?.surface(px,pz,.17))break
      if(a.host&&Math.hypot(px-a.host.x,pz-a.host.z)<1.28)break
      distance=t;level=next
    }
    if(distance>2.8&&distance>(best?.distance||0))best={dx,dz,distance}
    if(distance===total)break
  }
  return best
}
function newActor(g,person,identity){
  const actor=createWalker(identity.body,{campus:true})
  const {seed,key,role}=identity
  actor.name='Dhaka · '+key
  actor.scale.setScalar(identity.scale)
  actor.userData.setOutfit(identity.shirt)
  actor.userData.identity=identity
  actor.rotation.y=person.yaw+Math.PI
  const gear=campusGear(actor,identity)
  const walker=!person.host&&role!=='seller'&&(seed%9<5||role==='medic')
  const path=walker&&pathFor(g,person,seed)
  const live={x:person.x,y:person.y||0,z:person.z}
  return {actor,identity,gear,live,path,key,offset:(seed%1903)/73,detail:false,held:0,at:0,dir:1,
    elapsed:0,moved:0,pace:0,rest:(seed%28)*.1,talk:0,wet:0,read:0}
}
function visible(g,person,seed){
  if(person.a.id==='banani'&&person.y>20)return true
  if(person.host||person.d<8||g.speakingSite===person.a.id)return true
  const clock=g.clock
  if(!clock)return true
  const quiet=clock.hour<6||clock.hour>=22
  if(quiet&&person.a.id!=='dmc'&&!markets.has(person.a.id))return seed%4===0
  if((clock.friday||clock.eid)&&person.a.university)return seed%3!==0
  return true
}
function walk(g,state,p,dt,stop){
  const {path,live,identity:{seed}}=state
  if(!path)return
  const destination=state.dir===1?path.distance:0
  const remaining=Math.abs(destination-state.at)
  let speed=.94+((seed>>>15)%42)*.01
  if(g.rain)speed*=1.24
  const goal=stop||state.rest>0?0:Math.min(speed,.34+2*remaining)
  state.pace=damp(state.pace,goal,9,dt)
  state.rest=Math.max(0,state.rest-dt)
  if(state.pace<.02)return
  const dist=Math.min(remaining,dt*state.pace)
  const at=state.at+dist*state.dir
  const x=p.x+path.dx*at,z=p.z+path.dz*at
  const y=g.landmarks.height(x,z,live.y,.23)
  if(y!=null){
    live.x=x;live.z=z;live.y=y;state.at=at;state.moved+=dist
  }
  if(dist>=remaining||y==null){
    state.dir=-state.dir
    state.rest=g.rain?.83:1.88+(seed%17)*.14
    state.pace=0
  }
}
function closest(state,states){
  const a=state.live
  let best,range=2.56
  for(const other of states){
    if(state===other||other.pace>.18)continue
    const b=other.live,d=Math.hypot(a.x-b.x,a.z-b.z)
    if(d<range&&d>.5&&Math.abs(a.y-b.y)<.52){range=d;best=other}
  }
  return best
}

export function createCampusCrowd(g,scene){
  const actors=new Map()
  let current=[],oldList,lastTime=0,lastFilter=0
  // Remove evicted skeleton textures and private colour uniforms. The common
  // geometry and the shared clothing textures live in the character cache.
  function retire(state){
    const mesh=state.actor.children[0]
    mesh.skeleton.dispose()
    mesh.material.dispose()
    state.actor.removeFromParent()
    actors.delete(state.key)
  }
  function refresh(list,now){
    for(const old of current)old.actor.visible=false
    current=[]
    for(const p of list){
      const key=keyOf(p.a,p)
      const identity=actors.get(key)?.identity??campusIdentity(p.a,p)
      if(!visible(g,p,identity.seed)){p.live=p.actor=null;continue}
      let state=actors.get(key)
      if(!state){
        state=newActor(g,p,identity)
        actors.set(key,state)
        scene.add(state.actor)
      }
      state.seen=now
      state.person=p
      p.live=state.live;p.actor=state.actor
      state.actor.visible=true
      current.push(state)
    }
    for(const entry of actors.values()){
      if(!entry.actor.visible&&(actors.size>34||now-entry.seen>15||entry.seen>now))retire(entry)
    }
    oldList=list;lastFilter=now
  }
  function update(dt,list,who,t){
    const now=g.time,low=g.settings.quality==='Performance'
    if(!who&&(oldList!==list||now-lastFilter>.82||now<lastTime))refresh(list,now)
    lastTime=now
    let detailed=0,changed=false
    for(const state of current){
      const {actor,person:p,live,identity:{seed},offset}=state
      const distance=Math.hypot(g.pos.x-live.x,g.pos.z-live.z)
      if(who&&who.live!==live)continue
      if(!who)walk(g,state,p,Math.min(dt,.1),distance<1.65)
      const y=g.landmarks?.height(live.x,live.z,live.y,.04)
      if(y!=null)live.y=y
      actor.position.set(live.x,live.y,live.z)
      const close=!!who||distance<(low?3.1:5.1)+(state.detail?.8:0)&&detailed<(low?1:3)
      if(close)detailed++
      // Make the close body while the visitor is still a few steps away. A
      // conversation cannot wait for it, an arrival can for a few frames.
      if(!close&&distance<(low?5.3:7.9)&&detailed<(low?1:3))actor.userData.prepare?.()
      if(!close)state.held=0
      const wait=close&&!state.detail&&!who&&actor.userData.prepare?.(true)===false&&++state.held<=24
      if(close!==state.detail&&!wait&&(!changed||!close)){
        state.detail=close
        actor.userData.detail(close)
        if(close)changed=true
      }
      const dx=g.pos.x-live.x,dz=g.pos.z-live.z
      const near=!!who||distance<(p.host?5.3:2.6)
      let direction=p.yaw+Math.PI
      const peer=!near&&state.pace<.13&&!p.host?closest(state,current):null
      if(near)direction=heading(dx,dz)
      else if(peer)direction=heading(peer.live.x-live.x,peer.live.z-live.z)
      else if(state.path)direction=heading(state.path.dx*state.dir,state.path.dz*state.dir)
      const delta=turn(actor.rotation.y,direction)
      actor.rotation.y+=delta*(dt>0?1-Math.exp(-dt*5.5):1)
      state.elapsed+=dt
      // Keep the full gait clock nearby and amortise distant poses.
      const period=distance<9?0:distance<20?(low?.075:.04):(low?.15:.092)
      if(dt>0&&state.elapsed<period&&state.posed)continue
      const elapsed=Math.min(.2,state.elapsed),time=now+offset+(who?t:0)
      state.posed=true
      actor.children[0].castShadow=distance<(low?13:24)
      actor.userData.travel(state.moved,elapsed,time,offset)
      state.moved=0;state.elapsed=0
      const responding=who?g.speakingSite===p.a.id:p.host&&g.speakingSite===p.a.id
      const speech=responding?g.placeSpeech?.(elapsed):undefined
      const speaking=speech?.level>0||peer&&Math.sin(now*1.21+peer.offset+offset)*(seed<peer.identity.seed?1:-1)>.04
      const talk=speech?.accent??(speaking?.44:0)
      const umbrella=!who&&!!g.rain&&distance<34&&seed%5!==1&&live.y<.25
      const reading=!near&&!speaking&&!umbrella&&state.pace<.1&&state.identity.role==='student'&&Math.sin(time*.55)>.15
      state.read=damp(state.read,+reading,10,elapsed)
      state.wet=damp(state.wet,+umbrella,12,elapsed)
      state.talk=damp(state.talk,talk,21,elapsed)
      state.gear(distance<34,state.read>.72,state.wet>.58)
      actor.userData.social({time,speech,accent:state.talk,focus:Math.sin(delta),cover:state.wet,
        reading:state.read,pace:who?0:clamp(state.pace),attention:near?1:0})
    }
  }
  return update
}
