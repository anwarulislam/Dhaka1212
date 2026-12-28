// One place of Uttara or Nikunja while the player is near. What stands there
// is a site (landmark-north.js); who is there, when, and what they say comes
// from uttara-places.js. This file only runs it: people who walk along ways,
// people who come for something and leave again, talks that are overheard,
// calls, sounds and light. Everything follows from the clock, so a jump in
// time, a night's sleep or an arrival in the middle of the day show the place
// as it is at that moment, and nothing is saved.
//
// All positions are those of the plan: the group stands on the plot and is
// turned with it, so u, v of the plan are x, z of everything inside.
import * as T from 'three'
import {createCrowd} from './street-crowd.js'
import {complete,underway} from './build-ahead.js'
import {unveil} from './wake-steps.js'
import {bodyIn,createWheelRoom} from './make-room.js'
import {createFlow,createParked,createParty,createWay,parkedAt,walkRound} from './street-flow.js'
import {rng} from './human-geometry.js'
import {caps,clipOf,holdsFor,shawls} from './uttara-craft.js'
import {dayOf} from './uttara-hours.js'

const {abs,cos,exp,floor,hypot,max,min,PI,round,sin}=Math
export const limitOf=few=>few?20:40
// Metres from a place to the nearest of its rectangles [u0,v0,u1,v1].
export const away=(areas,u,v)=>{
  let best=Infinity
  for(const [a,b,c,d] of areas)best=min(best,hypot(max(0,a-u,u-c),max(0,b-v,v-d)))
  return best
}
// True when the clock did not simply run on since `mark`.
export const jumped=(mark,{ordinal,minute})=>!mark||mark[0]!==ordinal&&!(minute<3&&mark[1]>1437)||abs(minute-mark[1])>4&&abs(minute-mark[1])<1436

// Bodies of the city's pedestrians, see street-crowd.js. The first ones do the
// special things of a place, the others only what everybody does.
const casts=few=>few
  ?{bodies:[[3],[10],[12],[4],[8]],man:[0,1],elder:[2],woman:[3,4],boy:[1,0],girl:[4],work:[0,1]}
  :{bodies:[[3],[10],[12],[6,2],[4],[8],[7]],man:[0,1,3],elder:[2],woman:[4,5,6],boy:[1,3],girl:[5,6],work:[0,1,3]}
const shirts=[0x7d8a84,0x8a7a5e,0x5f6f86,0xcfc8b4,0x6d5a4c,0x4d5c4a,0xa7927a,0x7b3f3a,0x34435c,0x8fa5b5,0xb08a45,0x9c9a8e,0x2f5f6b]
const sport=[0x2f5f8a,0xb23a35,0x3b3f46,0xe4e2da,0x3d7a5a,0xd08a2c,0x6b7f99]
const dresses=[0xa83256,0x2f6b8a,0x7a3f8a,0xb9622a,0x2e7d5b,0xc79a3a,0x8a2f3a,0x3b4f8c,0xb57a9a,0x5c7a3a,0xd8c9a8]
const kids=[0xd9542f,0x2f7fb8,0xe0b52c,0x3c9a5f,0x8a4fa0,0xe8e4d6]
// Who walks: body, pace, gait, what they carry and how often.
const roles={
  passer:{who:'any',pace:1.18,hold:['shopping','jute'],odds:.25,rain:true},office:{who:'man',pace:1.42,hold:['bagBlue'],odds:.6,rain:true},
  walker:{who:'man',pace:1.5,dyes:sport},walkerF:{who:'woman',pace:1.36},jogger:{who:'man',pace:2.3,gait:'jog',dyes:sport,busy:true},old:{who:'elder',pace:.92,gait:'stroll'},
  uncle:{who:'elder',pace:1.12,dye:0xe4e2da},aunt:{who:'woman',pace:1.12,dye:0x3b4f8c},lubna:{who:'woman',pace:1.05,dye:0x2e7d5b},sharmin:{who:'woman',pace:1.05,dye:0xb57a9a},
  mother:{who:'woman',pace:1.22,rain:true},pupil:{who:'kid',pace:1.22,hold:['bagBlue','bagRed','bagGreen'],odds:1,dye:0xf2f3ee},boy:{who:'boy',pace:1.5,dyes:kids},
  student:{who:'man',pace:1.25,hold:['bagBlue','bagGreen'],odds:.8,rain:true},mate:{who:'any',pace:1.25,hold:['bagRed','bagBlue'],odds:.8},
  shopper:{who:'woman',pace:.95,hold:['shopping','jute','greens'],odds:.7,rain:true},buyer:{who:'any',pace:1,hold:['greens','wicker'],odds:.8,rain:true},help:{who:'woman',pace:1.1,hold:['wicker'],odds:.6},
  porter:{who:'work',pace:1.25,gait:'headload',hold:['basket','sack'],odds:1,busy:true,wide:.32},watch:{who:'work',pace:.82,hold:['torch'],odds:1,dye:0x2f4a6b,busy:true,cap:'guardCap'}
}

// A soft round spot of light, for lamps on the ground and lights far away.
let glow
export function halo(){
  if(glow)return glow
  const n=32,data=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){const x=(i%n+.5)/n*2-1,y=(floor(i/n)+.5)/n*2-1,v=max(0,1-hypot(x,y))**2*255;data.set([v,v,v,255],i*4)}
  glow=new T.DataTexture(data,n,n);glow.needsUpdate=true
  return glow
}

export const createPlace=(...a)=>complete(placeSteps(...a))
// The same a part at a time, see wake-steps.js.
export function* placeSteps(g,scene,cam,def,site,{sound,voice,heard=new Map()}={}){
  const {id}=def,few=g.settings?.quality==='Performance',limit=limitOf(few),dice=rng(floor(g.clock?.ordinal||0)*7+id.length*3),pick=a=>a[floor(dice()*a.length)%a.length]
  const root=new T.Group();root.name='Life · '+id
  const [x0,z0]=(p=>[p.x,p.z])(site.world([0,0]))
  root.position.set(x0,0,z0);root.rotation.y=site.yaw;root.visible=false;scene.add(root)
  const at=(u,v)=>site.world([u,v]),local=(x,z)=>site.local(x,z)
  // The floor somebody stands on. Beyond the plots there is only pavement.
  const ground=(u,v,y=.1)=>{const w=at(u,v),h=g.landmarks?.height?.(w.x,w.z,y,.1);return typeof h==='number'?h:h===null?y:def.outside?.(u,v)??.13}
  // The same where a bench or a table is in the way: whatever is beside it.
  const beside=[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5],[.9,.9],[-.9,-.9]]
  const floorBy=(u,v)=>{for(const [a,b] of beside){const w=at(u+a,v+b),h=g.landmarks?.height?.(w.x,w.z,.1,.1);if(typeof h==='number')return h;if(h===undefined)return def.outside?.(u,v)??.13}return 0}
  const actors=casts(few),names=[...new Set(['idle','walk','stroll','talk','listen','phone',...(def.umbrella===false?[]:['umbrella']),...def.clips])],common=new Set(def.common||[]),special=new Set(def.clips)
  const kinds=actors.bodies.map(([body,cut=0],i)=>({body,campus:true,cut,...(actors.work.includes(i)||i<2?{}:{only:names.filter(n=>!special.has(n)||common.has(n))})}))
  const holds=holdsFor([...def.holds,'brolly',...(few?[]:['brollyRed']),...(def.warm===false?[]:[...shawls.slice(0,few?2:4),...caps.slice(0,few?1:2)])])
  const crowd=createCrowd(g,root,cam,{name:id,kinds,clips:Object.fromEntries(names.map(n=>[n,clipOf(n)])),holds,room:limit,range:def.range||105,sharp:13})
  // The first question about the ground puts up the whole site.
  yield;ground(0,0);yield

  const you=g.pos?[...local(g.pos.x,g.pos.z)]:[0,0],ears={x:0,z:0}
  let near=Infinity,today=dayOf(g.clock),state=def.state(g.clock,today),mark=null,fresh=true,woke=false,tick=0,quiet=4,dead=false,time=0
  const world=(u,v)=>{const w=at(u,v);ears.x=w.x;ears.z=w.z;return ears}
  const tell=(line,[u,v],reach=13,opts)=>{if(!line)return;const w=world(u,v);voice?.say(line,{x:w.x,z:w.z,reach},opts)}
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
  const hidden=(u,v)=>{const d=off(u,v);return d>(def.sight||44)||d>7&&(u-eye.x)*look.x+(v-eye.z)*look.z<-1}

  // ---- bodies and clothes. Every body once before the first comes again, in
  // the colour that is least like those of the others who have it.
  const dealt=new Map(),unlike=(a,b)=>hypot((a>>16&255)-(b>>16&255),(a>>8&255)-(b>>8&255),(a&255)-(b&255))
  function deal(who,dyes){
    if(who==='any')who=dice()<.4?'woman':'man'
    if(who==='kid')who=dice()<.5?'girl':'boy'
    const bodies=actors[who]||actors.man,n=dealt.get(who)??floor(dice()*60),kind=bodies[n%bodies.length];dealt.set(who,n+1)
    const list=dyes||(who==='woman'||who==='girl'?dresses:who==='boy'?kids:shirts);let dye=list[0],best=-1
    for(const c of list){
      let d=90
      for(const p of crowd.people)if(p.shape===kind&&p.wears!==undefined)d=min(d,unlike(c,p.wears))
      d+=22*dice();if(d>best){best=d;dye=c}
    }
    return {who,kind,dye}
  }
  // Shawls and caps on a cold morning, for two out of three.
  const wrap=(who,hold,cap)=>{
    const list=[hold,cap].flat().filter(Boolean)
    if(today.cold&&def.warm!==false&&who!=='boy'&&who!=='girl'){
      if(dice()<.66)list.push(shawls[floor(dice()*(few?2:4))])
      if(!cap&&who!=='woman'&&dice()<.55)list.push(caps[floor(dice()*(few?1:2))])
    }else if(today.cold&&def.warm!==false&&!cap&&dice()<.6)list.push(caps[floor(dice()*(few?1:2))])
    return list.length?list:null
  }
  function person(q,where){
    const child=q.who==='kid'||q.who==='boy'||q.who==='girl',{who,kind,dye}=deal(q.who||'man',q.dyes),carry=q.carry!==undefined?q.carry:q.hold&&dice()<(q.odds??1)?pick(q.hold):null
    const p=crowd.add({seed:q.seed??1+floor(dice()*9000),kind,dye:q.dye??dye,scale:(q.scale??(child?.76+.1*dice():.965+.07*dice())),rest:q.rest||'idle',gait:q.gait||'walk',hold:wrap(who,carry,q.cap),x:0,y:.1,z:0,yaw:0,...where})
    if(p){p.shape=kind;p.wears=q.dye??dye;p.sex=who;p.carry=p.hold}
    return p
  }

  // ---- the ways
  const lay=({name,at:points,half,closed,open,y:floorY,level,stops=[]},i)=>{
    const way=createWay(points,half,{closed}),flow=createFlow(way,{stops:stops.map(q=>{const n=way.near(...q.at);return {...q,s:n.s,o:n.o,by:null}}),seed:11+i,polite:true}),n=Math.ceil(way.length)
    let rise=null
    const f={name,way,flow,open,units:[],member:new Map(),rise(s){
      rise??=Float32Array.from({length:n+1},(_,k)=>{const p=way.at(k*way.length/n);return level?level(p.x,p.z):ground(p.x,p.z,floorY)})
      const t=min(n-1e-6,max(0,way.wrap(s)/way.length*n)),k=floor(t);return rise[k]+(rise[min(n,k+1)]-rise[k])*(t-k)
    }}
    for(const q of flow.stops){
      const {who,met,left}=q
      q.who=m=>!m.party&&(!who||who(m,w))
      q.met=m=>{const y=q.y??floorBy(...q.at);m.p.base=y;met?.(m,w)};q.left=m=>{m.p.base=undefined;left?.(m,w)}
    }
    return f
  }
  const flows=[];for(const [i,q] of (def.ways||[]).entries()){flows.push(lay(q,i));yield}
  const flowOf=name=>flows.find(f=>f.name===name)
  const wet=()=>!!g.clock.rain
  function dress(m){
    const {p}=m,out=wet()&&m.kind.rain&&m.brolly
    if(out&&p.gait!=='umbrella'){p.hold=[few?'brolly':m.brolly,...[p.carry].flat().filter(h=>shawls.includes(h)||caps.includes(h))];p.gait='umbrella'}
    else if(!out&&p.gait==='umbrella'){p.hold=p.carry;p.gait=m.kind.gait||'walk'}
  }
  const drop=(f,unit)=>{for(const m of unit.list){f.flow.remove(m);crowd.remove(m.p)}f.units.splice(f.units.indexOf(unit),1)}
  // At the end of a way somebody else comes back, unless you are watching.
  const edge=f=>m=>{
    const unit=m.unit
    if(hidden(m.p.x,m.p.z)&&f.want?.get(unit.key)<count(f,unit.key)){f.gone.push(unit);return true}
    if(!m.follows)for(const q of unit.list){q.dir=-q.dir;q.v=0}
    m.s=min(f.way.length,max(0,m.s))
    return true
  }
  function enter(f,key,s,dir){
    const unit={key,list:[]},names=key.split('+')
    if(crowd.size+names.length>limit)return null
    for(const [i,name] of names.entries()){
      const kind=roles[name],p=person(kind,{})
      if(!p){for(const m of unit.list){f.flow.remove(m);crowd.remove(m.p)}return null}
      p.role=name
      const party=names.length>1,m=f.flow.add(p,{s,dir,speed:kind.pace*(party?1:.9+.2*dice()),wide:kind.wide||(p.size<.9?.2:.25),end:edge(f),kind,unit,role:name,party,busy:!!kind.busy||party,...(party?{keep:i?.12:-.85}:{})})
      m.brolly=dice()<.7?(dice()<.5?'brolly':'brollyRed'):null
      if(i)m.follows=unit.list[0]
      p.member=m;p.y=f.rise(s);unit.list.push(m);dress(m)
    }
    // Two who go together walk side by side, the second one on the inner side.
    if(unit.list.length>1){const [a,...more]=unit.list;unit.party=createParty(f.way,a,more.map(m=>({p:m.p,m,right:a.o*a.dir<0?.58:-.58})));unit.party.lay()}
    f.units.push(unit)
    return unit
  }
  const count=(f,key)=>f.units.reduce((n,u)=>n+(!key||u.key===key?u.list.length:0),0)
  function people(){
    const want=def.crowd(state,few,today,you)
    for(const f of flows){
      f.gone??=[];for(const u of f.gone.splice(0))if(f.units.includes(u))drop(f,u)
      f.want=new Map((want[f.name]||[]).filter(q=>q).map(([key,n])=>[key,key.split('+').length*round(n)]))
      // Too many: whoever is out of sight does not come back.
      for(const u of [...f.units]){
        const over=count(f,u.key)-(f.want.get(u.key)||0)
        if(over>0&&(fresh||u.list.every(m=>!m.stop&&hidden(m.p.x,m.p.z))))drop(f,u)
      }
      const start=dice();let n=0
      for(const [key,most] of f.want)for(let tries=0;count(f,key)<most&&tries<(fresh?most*4:4);tries++){
        const s=f.way.length*((start+n++*.618034)%1),q=f.way.at(fresh||f.way.closed?s:dice()<.5?.05:f.way.length-.05),d=off(q.x,q.z)
        if(!(fresh?d>2.6:hidden(q.x,q.z)||d>30))continue
        const place=f.way.near(q.x,q.z).s,dir=place<1?1:place>f.way.length-1&&!f.way.closed?-1:f.way.closed&&f.open==='one'?1:dice()<.5?1:-1
        if(!enter(f,key,place,dir))break
      }
      for(const m of f.flow.list)if(m.unit)dress(m)
    }
  }

  // The city's own pedestrians use the same pavement and keep their line, so
  // everybody here walks round the nearest of them.
  function stranger(flow,wide=.25,long=.25){
    const m=flow.add({x:0,z:0,yaw:0},{s:0,o:0,wide,long,solid:true});m.wait=Infinity;m.aside=true
    return (x,z)=>{const q=flow.way.near(x,z);m.s=q.s;m.o=q.o;m.p.x=x;m.p.z=z;m.aside=q.d>flow.way.half(q.s)+m.wide}
  }
  const strangers=flows.filter(f=>f.open==='public').flatMap(f=>Array.from({length:few?2:3},()=>({f,to:stranger(f.flow),who:null})))
  function notice(){
    const list=g.traffic?.walkers||[]
    for(const f of flows){
      if(f.open!=='public')continue
      const close=[]
      for(const b of list){
        if(!b.visible)continue
        const [u,v]=local(b.position.x,b.position.z),d=off(u,v)
        if(d>20)continue
        const q=f.way.near(u,v);if(q.d<f.way.half(q.s)+.6)close.push([d,b])
      }
      close.sort((a,b)=>a[0]-b[0]);let i=0
      for(const s of strangers)if(s.f===f)s.who=close[i++]?.[1]||null
    }
  }
  const parked=[],mind=flow=>{parked.push(createParked(flow))}
  for(const f of flows)mind(f.flow)
  function follow(){
    for(const q of strangers){
      if(q.who){const [u,v]=local(q.who.position.x,q.who.position.z);q.to(u,v);q.gone=false}
      else if(!q.gone){q.gone=true;q.to(1e4,1e4)}
    }
  }

  // ---- people with a place of their own. They walk in and out through `from`
  // while you look, and are simply there or gone when you do not.
  const groups=(def.stands||[]).map(d=>({...d,on:false,folk:[]}))
  const seatOf=q=>({x:q.at[0],z:q.at[1],y:q.y??floorBy(...q.at),yaw:q.yaw||0})
  function show(d,q,i,walkIn){
    const p=person({...q,who:q.who||'man'},{...seatOf(q),rest:q.rest||'idle',gait:q.gait||'walk'})
    if(!p)return null
    Object.assign(p,{role:q.role,spot:q,usual:q.rest||'idle',mood:4+8*dice(),settled:!walkIn})
    if(q.beat!==undefined)p.at=q.beat
    // Several groups may come up the same way at the same minute.
    if(walkIn){i=groups.reduce((n,o)=>n+(o.from===d.from?o.folk.filter(q=>!q.settled&&!q.leaving).length:0),0);const [a,...way]=d.from;p.x=a[0]+(i%3-1)*.5;p.z=a[1]+(i%2)*.5;p.px=p.x;p.pz=p.z;p.y=ground(p.x,p.z);p.path=[...way.map(([u,v])=>[u+(i%3-1)*.4,v]),...(q.via||[]),[q.at[0],q.at[1]]];p.face=q.yaw||0;p.wait=i*.9}
    d.folk.push(p)
    return p
  }
  function part(d,quick){
    for(const p of [...d.folk])if(quick||!d.from||off(p.x,p.z)>def.sight){crowd.remove(p);d.folk.splice(d.folk.indexOf(p),1)}
    else{p.leaving=true;p.settled=false;p.rest='idle';p.y=ground(p.x,p.z);p.path=[...(p.spot.via||[]).slice().reverse(),...d.from.slice().reverse()].map(q=>[...q]);p.face=null}
    if(!d.folk.length)d.on=false
  }
  function stage(){
    for(const d of groups){
      const want=!!d.when(state,g.clock,today,few)&&(!d.scarce||!few)
      const list=few?d.people.filter(q=>!q.more):d.people
      if(want&&!d.on&&!d.folk.length){
        const unseen=fresh||list.every(q=>hidden(...q.at))
        if(crowd.size+list.length>limit)continue
        if(!unseen&&!(d.from&&(hidden(...d.from[0])||off(...d.from[0])>14)))continue
        d.on=true;for(const [i,q] of list.entries())show(d,q,i,!unseen)
      }else if(!want&&d.on&&!d.folk.some(p=>p.leaving)){
        if(fresh||d.folk.every(p=>hidden(p.x,p.z)))part(d,true)
        else if(d.from)part(d,false)
      }
    }
  }
  // Everybody with a path of their own goes round the player. Nobody does while
  // the player sits: a seat is out of the way.
  const me={x:0,z:0,room:.62}
  const open=(x,z,p)=>{const q=at(x,z);return g.landmarks?.height?.(q.x,q.z,(p.y||0)+.05,.24)!==null&&!thing(x,z,1e4,1e4)}
  const step=(p,dt,speed)=>walkRound(p,dt,speed,g.seat||abs((p.y||0)-(g.pos?.y||0))>1.4?null:me,open)
  // Everything that stands in this place, without its people.
  const thing=(u,v,pu,pv)=>{for(const s of scenes)if(s.blocked?.(u,v,pu,pv))return true;return false}
  const rolls=(u,v)=>{for(const s of scenes)if(s.wheels?s.wheels(u,v):s.blocked?.(u,v,1e4,1e4))return true;return false}
  function move(dt){
    for(const d of groups)for(let i=d.folk.length;i--;){
      const p=d.folk[i]
      if(p.settled)continue
      if((p.wait=(p.wait||0)-dt)>0)continue
      const there=step(p,dt,1.2)
      p.y+=(ground(p.x,p.z,p.y)-p.y)*min(1,dt*8)
      if(!there)continue
      if(p.leaving){crowd.remove(p);d.folk.splice(i,1);if(!d.folk.length)d.on=false}
      else{p.settled=true;p.y=p.spot.y??floorBy(p.x,p.z);p.rest=p.usual;p.yaw=p.spot.yaw||0}
    }
  }
  // Small changes of what somebody does while nothing else happens.
  function moods(dt){
    for(const d of groups)for(const p of d.folk)if(p.settled&&p.spot.also&&!p.talks&&(p.mood-=dt)<=0){p.mood=6+10*dice();p.rest=dice()<.55?p.usual:pick(p.spot.also)}
  }
  // The person who plays a role now, wherever they are.
  function folk(role){
    for(const d of groups)for(const p of d.folk)if(p.role===role&&p.settled)return p
    for(const s of scenes){const p=s.folk?.(role);if(p)return p}
    for(const f of flows)for(const u of f.units)for(const m of u.list)if(m.role===role)return m.p
    return null
  }

  // ---- what you overhear
  const told=new Map();let last=null
  const fits=(t,m)=>!(t.before&&m>=t.before)&&!(t.after&&m<t.after)&&!(t.friday&&!today.friday)&&!(t.ramadan&&!(today.ramadan&&m<today.sunset))&&!(t.cold&&!today.cold)&&!(t.blackout&&!(g.clock.blackout&&g.clock.dark>.5))&&!(t.night&&!state.night)&&!(t.when&&!state[t.when])
  function chat(dt){
    const line=voice?.speaking
    // Whoever has the word uses their hands, the others listen.
    if(line!==last){
      last=line
      for(const p of talking.splice(0)){p.talks=false;if(p.member){p.rest='idle'}else if(p.settled)p.rest=p.usual}
      if(line){
        const talk=current?.lines.includes(line)?current:null
        for(const role of new Set(talk?talk.lines.map(l=>l.role):[line.role])){
          const p=folk(role)
          if(!p||p.busy)continue
          const q=p.spot||{};p.talks=true;talking.push(p)
          if(!p.member)p.rest=role===line.role?q.say||'talk':q.hear||p.usual
        }
      }
    }
    if((quiet-=dt)>0||voice?.busy||near>14)return
    // First whoever stands in front of you and wants something.
    for(const c of calls)if(c.left<=0&&c.when(state,g.clock,today)){
      const p=folk(c.role)
      if(!p||off(p.x,p.z)>c.reach*.7)continue
      const list=c.lines(today,g.clock,state).filter(l=>!l.cold||today.cold)
      if(!list.length)continue
      c.left=c.every[0]+(c.every[1]-c.every[0])*dice();c.n=(c.n||0)+1
      quiet=2.5+3*dice();tell(list[c.n%list.length],[p.x,p.z],c.reach);c.met?.(w,p)
      return
    }
    const {minute}=g.clock;let best=null,d=def.earshot||9
    for(const t of def.talks||[]){
      if(told.has(t.id)&&time-told.get(t.id)<420||!fits(t,minute))continue
      const p=folk(t.lines[0].role)
      if(!p||p.busy)continue
      const e=off(p.x,p.z)+(told.has(t.id)?4:0)
      if(e<d&&t.lines.every(l=>folk(l.role))){d=e;best=t}
    }
    if(!best){quiet=.6;return}
    told.set(best.id,time);current=best;quiet=(g.seat?.living?6:9)+7*dice()
    for(const l of best.lines){const p=folk(l.role);tell(l,[p.x,p.z],14)}
  }
  let current=null;const talking=[],calls=(def.calls||[]).map(c=>({reach:20,when:()=>true,...c,left:3+c.every[0]*dice()*.5}))
  const hums=(def.hums||[]).map(q=>({q,spot:hum(q.kind,q.at,{reach:q.reach||10,level:q.level??.5,pitch:q.pitch||1,y:q.y??1,on:false})}))

  // ---- light. A soft patch on the ground or on a wall is one drawing for the
  // whole place, and off in a blackout unless it burns oil or a battery.
  const patches=def.glow||[],shine=new T.PlaneGeometry(1,1),haze=new T.MeshBasicMaterial({map:halo(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false})
  const lights=new T.InstancedMesh(shine,haze,max(1,patches.length));lights.name='Light · '+id;lights.count=0;lights.visible=false;lights.frustumCulled=false;root.add(lights)
  let lit=''
  function shining(){
    const dark=max(0,min(1,((g.clock.dark||0)-.3)*1.8)),out=!!g.clock.blackout
    const key=dark.toFixed(2)+out+patches.map(q=>+(!q.when||!!q.when(state))).join('')
    if(key===lit)return
    lit=key;let n=0
    const m=new T.Matrix4(),turn=new T.Quaternion(),e=new T.Euler(),spot=new T.Vector3(),size=new T.Vector3(),c=new T.Color()
    if(dark>0)for(const q of patches){
      if(out&&!q.own||q.when&&!q.when(state))continue
      const [u,v]=q.at,flat=q.yaw===undefined
      turn.setFromEuler(flat?e.set(-PI/2,0,0,'YXZ'):e.set(0,q.yaw,0,'YXZ'))
      lights.setMatrixAt(n,m.compose(spot.set(u,q.y??ground(u,v)+.035,v),turn,size.set(q.size,q.size*(q.flat||1),1)))
      lights.setColorAt(n++,c.setHex(q.color||0xffc98a).multiplyScalar((q.level||.4)*dark))
    }
    lights.count=n;lights.visible=n>0;lights.instanceMatrix.needsUpdate=true;if(lights.instanceColor)lights.instanceColor.needsUpdate=true
  }

  const w={g,id,def,site,root,crowd,cam,flows,flowOf,few,you,dice,pick,voice,sound,heard,ground,world,local,tell,ring,hum,off,hidden,folk,person,stranger,mind,limit,groups,walk:step,
    get today(){return today},get state(){return state},get near(){return near},get fresh(){return fresh},get time(){return time},get ready(){return crowd.ready}}
  const scenes=[];for(const make of def.scenes||[]){const s=make(w);if(s)scenes.push(s);yield}

  function wakeUp(){
    woke=true;fresh=true;aim();today=dayOf(g.clock);state=def.state(g.clock,today)
    for(const f of flows)for(const u of [...f.units])drop(f,u)
    for(const d of groups){for(const p of d.folk)crowd.remove(p);d.folk.length=0;d.on=false}
    talking.length=0;last=null;current=null
    for(const s of scenes)s.set?.()
    stage();rest=true;if(!underway())settle()
  }
  // The ways fill in the frame after.
  let rest=false
  function settle(){rest=false;fresh=true;people();fresh=false;shining()}
  function update(dt,px,pz,distance){
    const [u,v]=local(px,pz);you[0]=me.x=u;you[1]=me.z=v;me.room=g.type&&g.type!=='foot'?1.1:.62;near=distance;time+=dt
    const jump=jumped(mark,g.clock)
    if(!crowd.ready){
      if(crowd.prepare(distance<18))wakeUp()
    }else if(jump||!woke)wakeUp()                    // the last body is often made between two frames
    else if(rest)settle()
    mark??=[0,0];mark[0]=g.clock.ordinal;mark[1]=g.clock.minute
    for(const c of calls)c.left-=dt
    if((tick-=dt)<=0&&!rest){
      tick=.5;aim();today=dayOf(g.clock);state=def.state(g.clock,today)
      if(crowd.ready){stage();people();notice();moods(.5);const cars=parkedAt(g,site,240);for(const look of parked)look(cars)}
      for(const {q,spot} of hums)if(spot)spot.on=!!q.when(state,g.clock,today)
      shining()
    }
    for(const s of scenes)s.update?.(dt)
    if(crowd.ready){
      follow()
      for(const f of flows){
        f.flow.update(dt,you)
        for(const unit of f.units){
          const [a]=unit.list
          if(unit.party){unit.party.update(dt,g.seat?null:you,f.flow.parked);for(const q of unit.party.list){q.m.s=q.s;q.m.o=q.o;q.m.dir=a.dir;q.m.v=a.v;q.m.wait=a.wait}}
          for(const m of unit.list)m.p.y+=((m.p.base??f.rise(m.s))-m.p.y)*min(1,dt*10)
        }
      }
      move(dt)
      crowd.update(dt)
    }
    chat(dt)
  }
  const solid=createWheelRoom(g,site,crowd.people,rolls)
  unveil(g.shadersReady,root)
  return {id,def,site,root,crowd,flows,groups,scenes,update,you,few,folk,w,
    get ready(){return crowd.ready},get size(){return crowd.size},get state(){return state},get today(){return today},
    blocked(px,pz){
      const [u,v]=local(px,pz)
      return hypot(u-you[0],v-you[1])<3&&(thing(u,v,you[0],you[1])||bodyIn(crowd.people,u,v,g.pos.y))
    },
    // The same for wheels, see make-room.js.
    solid,
    ground(px,pz){for(const s of scenes)if(s.floor){const y=s.floor(...local(px,pz),g.pos.y);if(y!==undefined)return y}},
    sees(px,pz){for(const s of scenes)if(s.sees){const v=s.sees(...local(px,pz));if(v!==undefined)return v}},
    prompt(){for(const s of scenes){const q=s.prompt?.();if(q)return q}},
    interact(){for(const s of scenes)if(s.prompt?.())return s.interact()},
    input:code=>scenes.some(s=>s.input?.(code)),
    camera(...a){for(const s of scenes)s.camera?.(...a)},
    get holding(){return scenes.some(s=>s.holding)},
    get help(){for(const s of scenes)if(s.help)return s.help},
    dispose(){
      if(dead)return
      dead=true
      for(const s of scenes)s.dispose?.()
      for(const {spot} of hums)spot?.end()
      for(const f of flows)f.flow.clear()
      crowd.dispose();lights.dispose();shine.dispose();haze.dispose()
      root.removeFromParent()
    }}
}
