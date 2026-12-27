// The people of campus-west-day.js as bodies of one crowd, for four places
// that lie up to three hundred metres apart. Whoever is nearest to the player
// is there first, and all of them together never go over the budget. Nobody
// appears or vanishes in front of the player's eyes: they come and leave on
// foot, or while nobody looks. Only after a skip in time everybody simply is
// where they belong. The model for this is campus-south-people.js.
import * as T from 'three'
import {createCrowd} from './street-crowd.js'
import {dyes} from './flashmob-crowd.js'
import {walk,yawOf} from './street-flow.js'
import {clips,facesFor,holdsFor,speaking,women} from './campus-west-moves.js'
import {bell,cast,dayOf,floorOf,most,others,places} from './campus-west-day.js'
import {talks} from './campus-west-lines.js'

const {abs,atan2,cos,exp,hypot,max,min,sign,sin}=Math
const anchor=[-610,2880]
const swing=v=>atan2(sin(v),cos(v))
// Where each group finds something to talk about.
export const topics={'arts-class':'lesson','arts-notice':'notice','arts-bottola':'bottola','arts-corridor':'corridor','arts-bench':'corridor','arts-shelter':'rain',
  'library-counter':'counter','library-line':'line','library-steps':'steps','library-evening':'steps','library-bench':'steps','library-night':'night','library-late':'night','library-shelter':'rain',
  'charukala-masks':'masks','charukala-paint':'masks','charukala-press':'press','charukala-clay':'clay','charukala-draw':'draw','charukala-shelter':'draw','charukala-bench':'garden','charukala-lamps':'garden',
  'hakim-shelter':'rain','hakim-iftar':'iftar','hakim-counter':'tea','hakim-table':'table','hakim-mat':'books','hakim-carrom':'carrom','hakim-adda':'adda'}
const partner={'hakim-counter':'hakim-tea','hakim-mat':'hakim-books'}
// Ways out, for those who leave while the player looks on.
export function wayOut(place,u,v){
  const s=sign(u)||1,x=abs(u)
  if(place==='arts'){
    if(v<-14)return [[0,-20],[0,-30]]
    if(v<-6.4&&u>12.8&&u<23.2)return [[14,-8.9],[14,-7],[14,-4.6],[20.36,-4.4],[20.36,-1.6],[20.36,8.6],[13.2,14.4],[8.7,18.6],[8.2,31],[4.4,52],[4.4,69]]
    if(v<-2.9&&x>6){const k=x<33?20.36:45.8;return [[s*k,-4.4],[s*k,-1.6],[s*k,8.6],[s*70,9.4]]}
    if(v<5)return [[0,-4],[0,5],[0,8.8],[s*9,9],[s*70,9.4]]
    if(hypot(u-31,v-33)<8)return [[23.8,28],[20,34],[4.4,56],[4.4,69]]
    return v<14?[[s*70,9.4]]:[[s*7.4,max(20,v)],[s*5.4,52],[s*4.4,69]]
  }
  if(place==='library'){
    if(v<5)return [...v<1?[[u,-.6]]:[],[-.6,.8],[-32.6,-.7],[-32.6,-10.4]]
    return [[u,v<11?11.6:v+1],[s*20,11.9],[s*41,12.4]]
  }
  if(place==='charukala'){
    if(v>40)return [[u,43.4],[s*24,45.4]]
    if(v<-11.4)return [[u,-14.2],[s*26,-14.2],[s*26,-20]]
    return v>16?[[s*8,26.6],[s*1.2,26.6],[s*1.2,46]]:[...abs(u)>15?[[s*21.5,14],[s*21.5,26.6],[s*1.2,26.6]]:[[s*1.2,9],[s*1.2,17]],[s*1.2,46]]
  }
  return v<-3?[[s*min(3,x),-2.4],[s*.9,0],[s*.9,12.4],[s*22,12.4]]:[[s*max(3.6,min(4.6,x)),max(v,1)],[s*3.6,12.4],[s*22,12.4]]
}

export function createPeople(g,scene,cam,{site,voice,away:absent=()=>false}){
  const node=new T.Group(),view=new T.Frustum(),matrix=new T.Matrix4(),ball=new T.Sphere(new T.Vector3(),1.5),spot={}
  const active=new Map(),leaving=[],frames={}
  let crowd=null,faces=null,few=null,think=0,seen='',fresh=0,quiet=9,talk=null,step=0,idle=0,last=-1
  node.name='Campus west people';node.position.set(anchor[0],0,anchor[1])
  // A place as a frame: local metres to the frame of this crowd and back.
  for(const id of places){
    const s=site(id),c=cos(s.yaw),n=sin(s.yaw),x=s.x-anchor[0],z=s.z-anchor[1]
    frames[id]={yaw:s.yaw,to:(u,v)=>[x+c*u+n*v,z-n*u+c*v],from:(a,b)=>[c*(a-x)-n*(b-z),n*(a-x)+c*(b-z)]}
  }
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
    if(!p){if(m.role.once)m.done=clock.minute*2>m.role.t0;return false}
    const edge=m.role.walk&&(p.left<3||m.role.walk.length-p.left<4)
    if(sudden||edge||hidden(p.x,p.y,p.z)){m.state='set';return add(m,p)}
    // Upstairs, and on their round, only while nobody looks.
    if(m.role.walk||p.y>1)return false
    const path=wayOut(m.place,p.u,p.v).reverse(),[u,v]=path[0],[x,z]=m.frame.to(u,v),y=floorOf(m.place,u,v)
    if(away(x,z)<24&&!hidden(x,y,z))return false
    if(!add(m,{...p,x,y,z,rest:'idle',hold:null}))return false
    m.state='coming';m.body.path=[...path.slice(1).map(([a,b])=>m.frame.to(a,b)),[p.x,p.z]]
    return true
  }
  const local=({frame,body})=>frame.from(body.x,body.z)
  function dismiss(m){
    if(!m.body||m.state==='going')return
    m.state='going'
    const [u,v]=local(m)
    m.body.path=m.body.y>2?[[m.body.x,m.body.z]]:wayOut(m.place,u,v).map(([a,b])=>m.frame.to(a,b));m.body.gait=g.clock.rain?'hurry':'walk';m.body.hold=null;m.body.rest='idle'
    leaving.push(m)
  }
  function drop(m){if(m.body){talk=null;crowd.remove(m.body);m.body=null}}

  function plan(clock,sudden){
    const list=cast(clock,g.settings.quality),reach=few?58:86,near=[]
    let room=most(g.settings.quality)
    for(const [id,u,v] of others)if(away(...frames[id].to(u,v))<60)room--
    for(const def of list){
      // Where a vote or a campaign has brought its own people, ours stay away.
      if(absent(def.place))continue
      const [x,z]=frames[def.place].to(...def.at),d=away(x,z),have=active.has(def.id)
      if(d<min(reach,def.reach??reach)+(have?14:0))near.push([d-(def.prio||0)*17-(have?14:0),def])
    }
    near.sort((p,q)=>p[0]-q[0])
    const chosen=new Map()
    for(const [,def] of near)if(def.roles.length<=room){chosen.set(def.id,def);room-=def.roles.length}
    for(const [id,group] of active){
      const def=chosen.get(id),same=def&&def.roles.length===group.length&&def.roles.every((r,i)=>r.who===group[i].role.who&&!r.walk===!group[i].role.walk)
      if(same){group.forEach((m,i)=>{if(m.role!==def.roles[i]){const was=m.role;m.role=def.roles[i];if(m.body&&m.state==='set'&&!m.role.walk&&hypot(was.at[0]-m.role.at[0],was.at[1]-m.role.at[1])>.5)m.state='shift'}});continue}
      active.delete(id)
      for(const m of group)if(m.body)sudden?drop(m):dismiss(m)
    }
    // Those on their way out still count, or a change of hour would double
    // the number of people for a minute.
    let free=most(g.settings.quality)-leaving.length
    for(const [id,u,v] of others)if(away(...frames[id].to(u,v))<60)free--
    for(const group of active.values())for(const m of group)if(m.body)free--
    for(const [id,def] of chosen)if(!active.has(id))active.set(id,def.roles.map((role,i)=>({id,i,role,place:def.place,frame:frames[def.place],state:'out',lag:0,body:null})))
    for(const group of active.values())for(const m of group)if(!m.body&&!m.done&&free>0&&enter(m,clock,sudden))free--
  }

  // Somebody in the way of a walker is given time to step aside.
  function inWay(p,yaw){
    const dx=g.pos.x-anchor[0]-p.x,dz=g.pos.z-anchor[1]-p.z,d=hypot(dx,dz)
    return d<.95&&-sin(yaw)*dx-cos(yaw)*dz>d*.35&&abs((g.pos.y||0)-p.y)<1.2
  }
  function move(dt,clock){
    for(const group of active.values())for(const m of group){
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
      if(p.walking&&inWay(body,p.yaw))m.lag+=dt;else if(m.lag>0&&!m.role.once)m.lag=max(0,m.lag-dt*.12)
      const far=hypot(p.x-body.x,p.z-body.z),k=1-exp(-dt*7)
      if(far>1.6||dt>.4){body.x=p.x;body.z=p.z;body.y=p.y;body.yaw=p.yaw}
      else{body.x+=(p.x-body.x)*k;body.z+=(p.z-body.z)*k;body.y+=(p.y-body.y)*(1-exp(-dt*10));body.yaw+=swing(p.yaw-body.yaw)*(1-exp(-dt*6))}
      const said=talk&&talk.speaker===m&&voice.speaking
      body.rest=said&&!p.walking?speaking[p.rest]||p.rest:p.rest
      body.gait=p.gait;body.hold=p.hold??null
    }
    for(let i=leaving.length;i--;){
      const m=leaving[i],{body}=m,[u,v]=local(m)
      const there=walk(body,inWay(body,body.yaw)?0:dt,clock.rain?1.9:1.35)
      if(body.y<2)body.y+=(floorOf(m.place,u,v)-body.y)*(1-exp(-dt*12))
      if(there||hidden(body.x,body.y,body.z)){leaving.splice(i,1);drop(m)}
    }
  }

  // One conversation at a time, only close by. Whoever sits down with an adda
  // hears more of it.
  function overhear(dt,clock){
    const seated=g.seat?.west
    if(talk){
      const {body}=talk.group[0]
      if(!body||away(body.x,body.z)>15){talk=null;voice.stop();return}
      if(!voice.busy){
        const l=talk.lines[step++]
        if(!l){talk=null;idle=seated?4:11;return}
        const all=[...talk.group,...active.get(partner[talk.group[0].id])||[]].filter(m=>m.body)
        talk.speaker=all.find(m=>m.role.name===l.by)||talk.cast.get(l.by)||all.find(m=>women.has(m.role.who)===l.female&&!m.role.name)||all[0]
        talk.cast.set(l.by,talk.speaker)
        const {x,z}=talk.speaker.body;voice.say(l,{x:x+anchor[0],z:z+anchor[1],reach:13})
      }
      return
    }
    if(voice.busy||(idle-=dt)>0)return
    idle=1.5
    let best=null,gap=8.5
    for(const [id,group] of active)if(topics[id]&&group.every(m=>m.body&&m.state==='set')&&(!partner[id]||active.get(partner[id])?.every(m=>m.body))){
      const d=away(group[0].body.x,group[0].body.z);if(d<gap){gap=d;best=group}
    }
    if(!best)return
    const women0=best.some(m=>women.has(m.role.who)),men0=best.some(m=>!women.has(m.role.who)),day=dayOf(clock)
    // A talk needs somebody for each voice in it.
    const list=talks[topics[best[0].id]].filter(t=>(!t.when||t.when(clock,day))&&t.lines.every(l=>partner[best[0].id]||best.some(m=>m.role.name===l.by)||(l.female?women0:men0)))
    if(!list.length)return
    quiet++
    talk={group:best,lines:list[(quiet+clock.ordinal)%list.length].lines,cast:new Map(),speaker:null};step=0
  }

  function release(){
    if(!crowd)return
    talk=null;active.clear();leaving.length=0;crowd.dispose();crowd=null;faces=null;seen='';node.removeFromParent();last=-1
  }
  return {
    // `gap`: metres to the nearest of the places.
    update(dt,clock,gap){
      const now=g.settings?.quality==='Performance'
      if(few!==now){release();few=now}
      if(gap>125){release();return}
      if(!crowd){
        if(gap>78)return
        faces=facesFor(g.settings?.quality)
        crowd=createCrowd(g,node,cam,{name:'Campus west',kinds:faces.kinds,clips,holds:holdsFor(),room:few?9:26,range:few?70:120,dyes})
        scene.add(node);fresh=1.2;think=0
      }
      if(!crowd.prepare(gap<30))return
      if(cam){cam.updateMatrixWorld();view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))}
      // Slept, waited or loaded: everything is simply as it should be.
      const minute=clock.ordinal*1440+clock.minute,jump=last<0||minute<last-.01||minute-last>2.5+dt
      last=minute
      if(jump){for(const group of active.values())for(const m of group){m.lag=0;m.done=false;m.state='out';drop(m)}active.clear();for(const m of leaving.splice(0))drop(m);fresh=.9;think=0;voice.stop()}
      const key=clock.rain+'/'+bell(clock)+places.map(p=>absent(p)?1:0);if(key!==seen){seen=key;think=0}
      if((think-=dt)<=0){think=.4;plan(clock,fresh>0)}
      fresh-=dt
      move(dt,clock);overhear(dt,clock);crowd.update(dt)
    },
    release,origin:anchor,get crowd(){return crowd},get active(){return active},get leaving(){return leaving},get talk(){return talk},
    // World place of somebody with a name, such as whoever makes the tea.
    find(name){for(const group of active.values())for(const m of group)if(m.role.name===name&&m.body&&m.state==='set')return {x:m.body.x+anchor[0],z:m.body.z+anchor[1],y:m.body.y,member:m};return null},
    speak(name,line){const m=this.find(name);if(m){talk=null;voice.say(line,{x:m.x,z:m.z,reach:14},{now:true})}return !!m},
    blocked(x,z){
      if(!crowd)return false
      const a=x-anchor[0],b=z-anchor[1]
      for(const group of active.values())for(const {body,state} of group)if(body&&state==='set'&&body.speed<.25&&abs(body.y-(g.pos.y||0))<1.2&&(body.x-a)**2+(body.z-b)**2<.13)return true
      return false
    }
  }
}
