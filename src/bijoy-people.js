// People at the Bijoy Sarani crossing: walkers who wait for their half of the
// road, rest on the island and go on, passengers at the bus stop, and the
// officer on the podium. All of them are invented. Drivers see whoever is on
// the asphalt and stop for them, whatever the lights say.
import {arms,corners,free,order,outward,podium} from './bijoy-plan.js'
import {createCrowd,moves} from './street-crowd.js'
import {walk,yawOf} from './street-flow.js'
import {officer} from './poth-roads.js'
import {rng} from './human-geometry.js'

const {abs,hypot,max,min}=Math

// ---- Ways ------------------------------------------------------------------
// Places are the kerb ends of the zebras and, with a '+', the far ends of the
// pavements. A way between two of them is pavement or a zebra in two halves.
const spot={},links={}
const connect=(a,b,data)=>{(links[a]??=[]).push({to:b,...data});(links[b]??=[]).push({to:a,...data,back:true})}
const length=l=>l.slice(1).reduce((s,p,i)=>s+hypot(p[0]-l[i][0],p[1]-l[i][1]),0)
for(const id of order)for(const half of ['entry','exit'])spot[id+'.'+half]=arms[id][half][0]
for(const [a,b,by] of corners)connect(a,b,{points:[spot[a],...by,spot[b]]})
for(const [a,by] of Object.entries(outward)){spot[a+'+']=by.at(-1);connect(a,a+'+',{points:[spot[a],...by]})}
for(const id of order){const {entry:[a,b],exit:[c,d]}=arms[id];connect(id+'.entry',id+'.exit',{arm:id,points:[a,b,d,c]})}
export const places=spot,far=Object.keys(outward).map(k=>k+'+')

// The shortest way, as steps: {path} on the pavement, {gate} over one half.
export function route(from,to){
  const best={[from]:0},by={},open=[from]
  while(open.length){
    let k=0;for(let i=1;i<open.length;i++)if(best[open[i]]<best[open[k]])k=i
    const at=open.splice(k,1)[0]
    if(at===to)break
    for(const l of links[at]){
      const d=best[at]+length(l.points)+(l.arm?14:0)
      if(d<(best[l.to]??Infinity)){best[l.to]=d;by[l.to]=[at,l];open.push(l.to)}
    }
  }
  if(from!==to&&!by[to])return null
  const steps=[]
  for(let at=to;at!==from;){
    const [prev,l]=by[at],points=l.back?[...l.points].reverse():l.points
    if(!l.arm)steps.unshift({path:points.slice(1)})
    else{
      const first=l.back?'exit':'entry',second=l.back?'entry':'exit'
      steps.unshift({gate:l.arm,half:first,from:points[0],to:points[1]},{gate:l.arm,half:second,from:points[2],to:points[3]})
    }
    at=prev
  }
  return steps
}

// May somebody start now, and get over before the traffic does?
export function mayGo(step,signal,speed,o=0){
  const {gate:id,half}=step,l=hypot(step.to[0]-step.from[0],step.to[1]-step.from[1])
  if(signal.mode==='night'||!free(id,half,signal.lights))return false
  const rivals=half==='entry'?[id]:order.filter(a=>arms[a].turns.includes(id))
  return min(...rivals.map(a=>signal.until(a)))>=l/speed-1.2
}

// ---- Walkers ---------------------------------------------------------------
export function createWalkers(signal,{count=16,seed=71,gap=()=>true}={}){
  const dice=rng(seed),list=[],pick=l=>l[Math.floor(dice()*l.length)]
  // Across the way: everybody keeps to a line of their own on the zebra.
  const beside=(a,b,o)=>{const l=hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l*o,(b[0]-a[0])/l*o]}
  function plan(p,from){
    p.at=from
    for(let i=0;i<12;i++){
      const to=pick(far)
      if(to===from)continue
      const steps=route(from,to)
      if(!steps?.some(s=>s.gate)||steps.filter(s=>s.gate).length>4)continue
      p.steps=steps;p.goal=to;p.state='walk'
      return next(p)
    }
    p.steps=[];p.state='gone'
  }
  function next(p){
    const s=p.steps[0]
    if(!s){p.state='there';return}
    if(s.path){
      p.state='walk'
      p.path=s.path.map(([x,z],i)=>{const a=i?s.path[i-1]:[p.x,p.z],[u,v]=beside(a,[x,z],p.o*.36);return [x+u,z+v]})
      // The last point before a zebra is one's own place at the kerb.
      const g=p.steps[1]
      if(g?.gate)p.path[p.path.length-1]=stand(p,g)
    }else{
      p.state='wait';p.waited=0
      const q=stand(p,s)
      if(hypot(q[0]-p.x,q[1]-p.z)>.05)p.path=[q]
      p.face=yawOf(s.to[0]-s.from[0],s.to[1]-s.from[1])
    }
  }
  const stand=(p,s)=>{
    const [a,b]=[s.from,s.to],l=hypot(b[0]-a[0],b[1]-a[1]),[u,v]=beside(a,b,p.o)
    return [a[0]+u-(b[0]-a[0])/l*p.back,a[1]+v-(b[1]-a[1])/l*p.back]
  }
  function add(p,from=pick(far)){
    p.o=-1.45+2.9*dice();p.back=.7*dice();p.speed=1.22+.34*dice();p.push=dice()<.3
    p.x=spot[from][0];p.z=spot[from][1];p.yaw=0;p.crossing=null
    plan(p,from);list.push(p)
    return p
  }
  function update(dt){
    for(const p of list){
      if(p.state==='wait'){
        p.waited+=dt
        if(!walk(p,dt,1.1))continue
        const s=p.steps[0],speed=p.push?p.speed*1.25:p.speed
        if(signal.mode==='night'?!gap(s):!mayGo(s,signal,speed))continue
        const [u,v]=beside(s.from,s.to,p.o),l=hypot(s.to[0]-s.from[0],s.to[1]-s.from[1])
        p.path=[[s.to[0]+u,s.to[1]+v]];p.state='cross';p.face=null
        p.crossing={vx:(s.to[0]-s.from[0])/l*speed,vz:(s.to[1]-s.from[1])/l*speed}
      }else if(p.state==='walk'||p.state==='cross'){
        // Who sees the light change on the way walks faster.
        const late=p.state==='cross'&&!free(p.steps[0].gate,p.steps[0].half,signal.lights)
        if(walk(p,dt,p.speed*(late?1.75:p.push&&p.crossing?1.25:1))){p.crossing=null;p.steps.shift();next(p)}
      }
    }
  }
  return {list,add,plan,update,clear(){list.length=0},get size(){return list.length}}
}

// ---- What the player sees --------------------------------------------------
// At the stop of the Farmgate buses, past the lights, on the kerb side.
export const waitingPlaces=[[-1098.7,-405.4,1.1],[-1098.5,-404,1.4],[-1098.9,-408.3,1.8],[-1098.6,-409.6,.95],[-1099,-407,1.5],[-1097.7,-395.2,1.2]]
export function createBijoyPeople(g,parent,cam,signal){
  const low=g.settings.quality==='Performance',count=low?9:17
  const crowd=createCrowd(g,parent,cam,{name:'Bijoy Sarani people',kinds:low?[3,7,6,10,12]:[3,8,10,4,6,12,7,9,11],room:count+8,range:low?110:170,
    clips:{idle:moves.idle,walk:moves.walk,hurry:moves.hurry,phone:moves.phone,talk:moves.talk,listen:moves.listen}})
  const walkers=createWalkers(signal,{count,gap:s=>quiet(s)}),seen=[],guests=[]
  let police=null,started=false,last=-1
  // At night nobody waits for a lamp that only blinks: they look for a gap.
  function quiet(s){
    const x=(s.from[0]+s.to[0])/2,z=(s.from[1]+s.to[1])/2
    return !(g.traffic?.drivers||[]).some(c=>c.active&&hypot(c.pos.x-x,c.pos.z-z)<8+c.speed*4.4)&&hypot(g.pos.x-x,g.pos.z-z)>7+(g.type==='foot'?0:abs(g.speed||0)*4)
  }
  const many=()=>{
    const h=g.clock.minute/60,share=h<5.5||h>=23?.16:h<7||h>=21.5?.45:h>=8&&h<10||h>=16&&h<20?1:.72
    return Math.round(count*share*(g.clock.rain?.6:1)*(g.clock.hartal?.5:1))
  }
  const inView=(x,z)=>hypot(g.pos.x-x,g.pos.z-z)<95
  function person(o){
    const p=crowd.add(o)
    if(p&&o.walker){
      walkers.add(p)
      const eye={visible:false,position:{x:0,y:0,z:0},userData:{crossing:null}}
      p.eye=eye;seen.push(eye)
    }
    return p
  }
  function gather(){
    const want=many()
    for(let i=walkers.size;i<want;i++)if(!person({walker:true,seed:i*31+7,kind:i}))break
    if(!started){
      started=true
      // Spread them over their ways, as if they had been here all along.
      for(let i=0;i<240;i++){turnBack();walkers.update(.4)}
    }
    const few=min(waitingPlaces.length,low?3:max(1,Math.round(want*.4)))
    while(guests.length<few){
      const i=guests.length,[x,z,yaw]=waitingPlaces[i],p=crowd.add({x,z,y:.13,yaw,seed:i*23+90,kind:i+2,rest:['phone','idle','talk','listen','idle','phone'][i]})
      if(!p)break
      guests.push(p)
    }
  }
  function turnBack(){
    for(const p of walkers.list)if(p.state==='there'||p.state==='gone')walkers.plan(p,p.goal||far[0])
  }
  // Fewer people late at night leave at the far ends, out of sight.
  function thin(){
    const want=many()
    for(let i=walkers.size-1;i>=0&&walkers.size>want;i--){
      const p=walkers.list[i]
      if(p.state!=='there'||inView(p.x,p.z))continue
      walkers.list.splice(i,1);crowd.remove(p);seen.splice(seen.indexOf(p.eye),1)
    }
  }
  function height(x,z){return g.city.surface(x,z,0)?0:g.living?.ground?.(x,z)??.13}
  return {
    seen,walkers,crowd,low,
    update(dt){
      crowd.prepare(!started)
      if(crowd.ready){
        const slot=Math.floor(g.time/2.2)
        if(slot!==last){last=slot;gather();thin()}
        turnBack();walkers.update(dt)
        for(const p of walkers.list){
          const y=height(p.x,p.z)
          p.y+=(y-p.y)*min(1,dt*11)
          const e=p.eye;e.visible=!!p.crossing;e.position.x=p.x;e.position.y=0;e.position.z=p.z;e.userData.crossing=p.crossing
        }
        crowd.update(dt)
      }
      const hour=g.clock.hour,on=hour>=6&&hour<23
      if(!on){if(police)police.body.visible=false;return}
      police??=officer(parent)
      // He turns to whoever may drive and waves them on. While everything is
      // red, and beside working lights, his arm says stop or rests.
      const {dir}=arms[signal.arm],busy=signal.mode==='hand'||signal.mode==='dark'
      const open=signal.step==='green',show=busy||signal.step!=='green'&&signal.left<2.5
      police.stand(podium.x,podium.h,podium.z,yawOf(-dir[0],-dir[1])+(open?.35:-.2),show?open&&busy:null,g.time,dt,busy?7:3)
    },
    clear(){walkers.clear();seen.length=0;guests.length=0;crowd.clear();started=false;last=-1;if(police)police.body.visible=false},
    dispose(){this.clear();crowd.dispose();if(police){
      police.body.removeFromParent()
      police.body.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();else if(o.isMesh)o.geometry.dispose()})
    }police=null},
    get officer(){return police}
  }
}
