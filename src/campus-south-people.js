// The people of campus-south-day.js as bodies of one crowd. The timetable says
// who should be there. Here they come in, take their place, make way for the
// player, say a line now and then, and go again. Nobody appears or vanishes in
// front of the player's eyes: they come and leave on foot, or while nobody
// looks. Only after a skip in time everybody simply is where they belong.
import * as T from 'three'
import {createCrowd} from './street-crowd.js'
import {dyes} from './flashmob-crowd.js'
import {walk,yawOf} from './street-flow.js'
import {clips,facesFor,holdsFor,speaking,women} from './campus-south-moves.js'
import {bell,cast,dayOf,floorOf,most,others} from './campus-south-day.js'
import {bazar,rear} from './campus-south-plan.js'
import {talks} from './campus-south-lines.js'

const {abs,atan2,cos,exp,hypot,max,min,sign,sin}=Math
const anchor=[-75,3590]
const swing=v=>atan2(sin(v),cos(v))
// Where each group finds something to talk about.
export const topics={'minar-steps':'steps','minar-evening':'steps','minar-kerb':'kerb','minar-adda':'ground','curzon-circle':'circle','curzon-bench':'bench','curzon-late':'bench','curzon-gowns':'gowns','bazar-bargain':'bargain','bazar-pair':'lamps','bazar-green':'green'}
const partner={'bazar-bargain':'bazar-clay','bazar-green':'bazar-plants'}
// Ways out, for those who leave while the player looks on.
export function wayOut(place,u,v){
  if(place==='minar'){const s=sign(u)||1,x=s*max(6,min(24,abs(u)));return [...v<-9?[[x,-11.5]]:[],[x,4],[s*9,31],[s*9,44]]}
  if(place==='bazar'){const s=u<8?-1:1,lane=q=>[q,rear(bazar.x+q)-bazar.z+1.9];return [lane(u),lane(s<0?-33:46)]}
  if(place==='doyel'){const a=atan2(u,v),s=sign(a)||1;return Array.from({length:5},(_,i)=>{const b=a+s*(i+1)*.5;return [14.7*sin(b),14.7*cos(b)]})}
  if(v<-1)return [[0,-3],[0,-12.4]]
  return abs(u)>23?[[u,8],[sign(u)*51,8]]:[...v<11?[[sign(u)*1.2||1.2,8.4]]:[],[sign(u)*1.1||1.1,30],[1.1,47]]
}

export function createPeople(g,scene,cam,{site,voice}){
  const node=new T.Group(),view=new T.Frustum(),matrix=new T.Matrix4(),ball=new T.Sphere(new T.Vector3(),1.5),spot={}
  const active=new Map(),leaving=[],frames={}
  let crowd=null,faces=null,few=null,think=0,seen='',fresh=0,quiet=9,talk=null,step=0,idle=0,last=-1,barefoot=0,own=0
  node.name='Campus south people';node.position.set(anchor[0],0,anchor[1])
  // A place as a frame: local metres to the frame of this crowd and back.
  for(const id of ['minar','doyel','curzon']){
    const s=site(id),c=cos(s.yaw),n=sin(s.yaw),x=s.x-anchor[0],z=s.z-anchor[1]
    frames[id]={yaw:s.yaw,to:(u,v)=>[x+c*u+n*v,z-n*u+c*v]}
  }
  frames.bazar={yaw:0,to:(u,v)=>[bazar.x-anchor[0]+u,bazar.z-anchor[1]+v]}
  const seconds=clock=>(clock.ordinal*1440+clock.minute)*2
  const away=(x,z)=>hypot(x+anchor[0]-g.pos.x,z+anchor[1]-g.pos.z)
  const inView=(x,y,z)=>view.intersectsSphere((ball.center.set(x+anchor[0],y+1,z+anchor[1]),ball))
  const hidden=(x,y,z)=>{const d=away(x,z);return d>64||d>5&&!inView(x,y,z)}

  // The place of a role at this moment, in the frame of the crowd.
  function where(m,clock,out){
    const {role,frame,place}=m
    if(role.walk){
      const t=role.once?clock.minute*2-role.t0-m.lag:seconds(clock)+(role.phase||0)-m.lag
      if(role.once&&(t<0||t>=role.walk.length))return null
      role.walk.at(t,out)
      out.y=out.y||floorOf(place,out.u,out.v)
    }else{
      out.u=role.at[0];out.v=role.at[1];out.walking=false;out.gait='walk';out.rest=role.rest;out.hold=role.hold
      out.yaw=role.look?yawOf(role.look[0]-out.u,role.look[1]-out.v):role.yaw||0
      out.y=role.y??floorOf(place,out.u,out.v)
    }
    const [x,z]=frame.to(out.u,out.v)
    out.x=x;out.z=z;out.yaw+=frame.yaw
    return out
  }
  const seedOf=(id,i,ordinal)=>{let h=ordinal;for(const c of id+i)h=Math.imul(h^c.charCodeAt(0),0x01000193);return (h>>>0)%9973}
  function add(m,p){
    const seed=seedOf(m.id,m.i,g.clock.ordinal)
    const body=crowd.add({x:p.x,y:p.y,z:p.z,yaw:p.yaw,seed,kind:faces.kindOf(m.role.who),dye:m.role.dye??dyes[(seed>>>3)%dyes.length],rest:p.rest,gait:p.gait||'walk',hold:p.hold??null})
    if(body)m.body=body
    return !!body
  }
  // Comes in, if that can be done without a trick.
  function enter(m,clock,sudden){
    const p=where(m,clock,spot)
    if(!p)return m.role.once?(m.done=clock.minute*2>m.role.t0,false):false
    const edge=m.role.walk&&(p.left<3||m.role.walk.length-p.left<4)
    if(sudden||edge||hidden(p.x,p.y,p.z)){m.state='set';return add(m,p)}
    if(m.role.walk||m.role.y!==undefined&&m.place!=='minar')return false
    // On foot, from the end of the way out.
    const path=wayOut(m.place,p.u,p.v).reverse(),[u,v]=path[0],[x,z]=m.frame.to(u,v),y=floorOf(m.place,u,v)
    if(away(x,z)<24&&!hidden(x,y,z))return false
    if(!add(m,{...p,x,y,z,rest:'idle',hold:null}))return false
    m.state='coming';m.body.path=[...path.slice(1).map(([a,b])=>m.frame.to(a,b)),[p.x,p.z]]
    return true
  }
  function dismiss(m){
    if(!m.body)return
    if(m.state==='going')return
    m.state='going'
    const [u,v]=local(m),path=wayOut(m.place,u,v)
    m.body.path=path.map(([a,b])=>m.frame.to(a,b));m.body.gait=g.clock.rain?'hurry':'walk';m.body.hold=null;m.body.rest='idle'
    leaving.push(m)
  }
  function local({frame,body}){
    // The frames only turn by half turns, so to() is its own way back.
    const [ox,oz]=frame.to(0,0),dx=body.x-ox,dz=body.z-oz,c=cos(frame.yaw),s=sin(frame.yaw)
    return [c*dx-s*dz,s*dx+c*dz]
  }
  function drop(m){if(m.body){if(talk)talk=null;crowd.remove(m.body);m.body=null}}

  function plan(clock,sudden){
    const list=cast(clock,g.settings.quality),reach=few?58:86,near=[]
    // Hosts and visitors that the landmarks bring along count as well.
    let room=most(g.settings.quality)
    for(const [id,u,v] of others)if(away(...frames[id].to(u,v))<60)room--
    for(const def of list){
      const frame=frames[def.place],[x,z]=frame.to(...def.at),d=away(x,z),have=active.has(def.id)
      if(d<reach+(have?14:0))near.push([d-(def.prio||0)*17-(have?14:0),def])
    }
    near.sort((p,q)=>p[0]-q[0])
    const chosen=new Map()
    for(const [,def] of near)if(def.roles.length<=room){chosen.set(def.id,def);room-=def.roles.length}
    own=0
    for(const [id,group] of active){
      const def=chosen.get(id),same=def&&def.roles.length===group.length&&def.roles.every((r,i)=>r.who===group[i].role.who&&!r.walk===!group[i].role.walk)
      if(same){group.forEach((m,i)=>{if(m.role!==def.roles[i]){const was=m.role;m.role=def.roles[i];if(m.body&&m.state==='set'&&!m.role.walk&&hypot(was.at[0]-m.role.at[0],was.at[1]-m.role.at[1])>.5)m.state='shift'}});continue}
      active.delete(id)
      for(const m of group)if(m.body)sudden?drop(m):dismiss(m)
    }
    for(const [id,def] of chosen)if(!active.has(id))active.set(id,def.roles.map((role,i)=>({id,i,role,place:def.place,frame:frames[def.place],quiet:def.quiet,state:'out',lag:0,body:null})))
    for(const group of active.values())for(const m of group){own++;if(!m.body&&!m.done)enter(m,clock,sudden)}
  }

  // Somebody in the way of a walker is given time to step aside.
  function inWay(p,yaw){
    const dx=g.pos.x-anchor[0]-p.x,dz=g.pos.z-anchor[1]-p.z,d=hypot(dx,dz)
    return d<.95&&-sin(yaw)*dx-cos(yaw)*dz>d*.35&&abs((g.pos.y||0)-p.y)<1.2
  }
  function move(dt,clock){
    barefoot=0
    for(const group of active.values()){
      // A line waits as a whole.
      let halt=false
      if(group[0].quiet)for(const m of group)if(m.body&&m.state==='set'&&inWay(m.body,m.body.yaw))halt=true
      for(const m of group){
        const {body}=m
        if(!body)continue
        if(m.state==='coming'||m.state==='shift'){
          const p=where(m,clock,spot);if(!p){dismiss(m);continue}
          if(m.state==='shift'&&!body.path)body.path=[[p.x,p.z]]
          const [u,v]=local(m);if(walk(body,inWay(body,body.yaw)?0:dt,1.2))m.state='set'
          body.y+=(floorOf(m.place,u,v)-body.y)*(1-exp(-dt*12));body.gait='walk'
          continue
        }
        const p=where(m,clock,spot)
        if(!p){m.done=true;drop(m);continue}
        const wait=p.walking&&(halt||!m.quiet&&inWay(body,p.yaw))
        if(wait)m.lag+=dt;else if(m.lag>0&&!m.role.once&&!m.quiet)m.lag=max(0,m.lag-dt*.12)
        const far=hypot(p.x-body.x,p.z-body.z),k=1-exp(-dt*7)
        if(far>1.6||dt>.4){body.x=p.x;body.z=p.z;body.y=p.y;body.yaw=p.yaw}
        else{body.x+=(p.x-body.x)*k;body.z+=(p.z-body.z)*k;body.y+=(p.y-body.y)*(1-exp(-dt*10));body.yaw+=swing(p.yaw-body.yaw)*(1-exp(-dt*6))}
        const said=talk&&talk.speaker===m&&voice.speaking,listen=talk&&talk.group===group&&!said
        body.rest=said&&!p.walking?speaking[p.rest]||p.rest:listen&&p.rest==='tells'?'floor':p.rest
        body.gait=p.gait==='slow'&&p.hold==='bunch'||p.hold==='bunch'?'slowFlowers':p.gait
        body.hold=p.hold??null
        if(m.place==='minar'&&p.v<-7)barefoot++
      }
    }
    for(let i=leaving.length;i--;){
      const m=leaving[i],{body}=m,[u,v]=local(m)
      const there=walk(body,inWay(body,body.yaw)?0:dt,clock.rain?1.9:1.35)
      body.y+=(floorOf(m.place,u,v)-body.y)*(1-exp(-dt*12))
      if(there||hidden(body.x,body.y,body.z)){leaving.splice(i,1);drop(m)}
    }
  }

  // One conversation at a time, only close by, and none on 21 February.
  function overhear(dt,clock){
    if(talk){
      const {body}=talk.group[0]
      if(!body||away(body.x,body.z)>15){talk=null;voice.stop();return}
      if(!voice.busy){
        const l=talk.lines[step++]
        if(!l){talk=null;idle=11;return}
        const all=[...talk.group,...active.get(partner[talk.group[0].id])||[]].filter(m=>m.body)
        talk.speaker=all.find(m=>m.role.name===l.by)||talk.cast.get(l.by)||all.find(m=>(women.has(m.role.who))===l.female)||all[0]
        talk.cast.set(l.by,talk.speaker)
        const {x,z}=talk.speaker.body;voice.say(l,{x:x+anchor[0],z:z+anchor[1],reach:13})
      }
      return
    }
    if(voice.busy||(idle-=dt)>0)return
    idle=1.5
    if(dayOf(clock).martyrs)return
    let best=null,gap=8.5
    for(const [id,group] of active)if(topics[id]&&group.every(m=>m.body&&m.state==='set')&&(!partner[id]||active.get(partner[id])?.every(m=>m.body))){
      const d=away(group[0].body.x,group[0].body.z);if(d<gap){gap=d;best=group}
    }
    if(!best)return
    const list=talks[topics[best[0].id]];quiet++
    talk={group:best,lines:list[(quiet+clock.ordinal)%list.length].lines,cast:new Map(),speaker:null};step=0
  }

  function release(){
    if(!crowd)return
    talk=null;active.clear();leaving.length=0;crowd.dispose();crowd=null;faces=null;seen='';node.removeFromParent();barefoot=0;last=-1
  }
  return {
    // `gap`: metres to the nearest of the places.
    update(dt,clock,gap){
      const now=g.settings?.quality==='Performance'
      if(few!==now){release();few=now}
      if(gap>165){release();return}
      if(!crowd){
        if(gap>112)return
        faces=facesFor(g.settings?.quality)
        crowd=createCrowd(g,node,cam,{name:'Campus south',kinds:faces.kinds,clips,holds:holdsFor(),room:few?11:30,range:few?70:120,dyes})
        scene.add(node);fresh=1.2;think=0
      }
      if(!crowd.prepare(gap<30))return
      if(cam){cam.updateMatrixWorld();view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))}
      // Slept, waited or loaded: everything is simply as it should be.
      const minute=clock.ordinal*1440+clock.minute,jump=last<0||minute<last-.01||minute-last>2.5+dt
      last=minute
      if(jump){for(const group of active.values())for(const m of group){m.lag=0;m.done=false;m.state='out';drop(m)}active.clear();for(const m of leaving.splice(0))drop(m);fresh=.9;think=0;voice.stop()}
      const key=clock.rain+'/'+bell(clock,dayOf(clock));if(key!==seen){seen=key;think=0}
      if((think-=dt)<=0){think=.4;plan(clock,fresh>0)}
      fresh-=dt
      move(dt,clock);overhear(dt,clock);crowd.update(dt)
    },
    release,get barefoot(){return barefoot},get crowd(){return crowd},get active(){return active},get leaving(){return leaving},get talk(){return talk},
    // World place of somebody with a name, such as the man at the clay stall.
    find(name){for(const group of active.values())for(const m of group)if(m.role.name===name&&m.body&&m.state==='set')return {x:m.body.x+anchor[0],z:m.body.z+anchor[1],member:m};return null},
    speak(name,line){const m=this.find(name);if(m){talk=null;voice.say(line,{x:m.x,z:m.z,reach:14},{now:true})}return !!m},
    blocked(x,z){
      if(!crowd)return false
      const a=x-anchor[0],b=z-anchor[1]
      for(const group of active.values())for(const {body,state} of group)if(body&&state==='set'&&body.speed<.25&&(body.x-a)**2+(body.z-b)**2<.13)return true
      return false
    }
  }
}
