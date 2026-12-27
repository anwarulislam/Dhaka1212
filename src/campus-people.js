// Students on the lanes between the halls, the library and the faculties, and
// a few who stand talking near a door. They are persons of street-crowd.js and
// have no lines, because stories belong to the places that have them. Nobody
// appears or vanishes where the player is looking.
import {Group,Vector3} from 'three'
import {createCrowd,moves} from './street-crowd.js'
import {rng} from './human-geometry.js'
import {gear} from './human-campus.js'
import {yawOf} from './street-flow.js'
import {bounds,onCampus,toLine} from './campus-plan.js'

const {abs,atan2,cos,exp,floor,hypot,max,min,PI,sin}=Math
const swing=v=>atan2(sin(v),cos(v)),path=-.018,pavement=.128

// Ways {ps,w} as lines measured in metres, tied together where they touch.
// Doors {x,z} mark the short paths that lead up to a house.
export function* network(ways,doors=[]){
  const list=ways.filter(w=>w.surface!=='corridor').map(({ps,w})=>{
    const marks=[0]
    for(let i=1;i<ps.length;i++)marks.push(marks[i-1]+hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]))
    return {ps,marks,l:marks.at(-1),half:w/2,b:bounds(ps),joins:[],door:doors.some(d=>hypot(d.x-ps[0][0],d.z-ps[0][1])<.7)}
  }).filter(w=>w.l>1.5)
  yield
  let n=0
  for(const a of list){
    for(const [s,p] of [[0,a.ps[0]],[a.l,a.ps.at(-1)]]){
      if(a.door&&!s)continue
      for(const b of list){
        const m=b.half+1.3
        if(b===a||p[0]<b.b[0]-m||p[0]>b.b[2]+m||p[1]<b.b[1]-m||p[1]>b.b[3]+m)continue
        const q=toLine(p[0],p[1],b.ps,false)
        if(q.d>m)continue
        const at=b.marks[q.i]+q.t*(b.marks[q.i+1]-b.marks[q.i])
        a.joins.push({s,to:b,at});b.joins.push({s:at,to:a,at:s})
      }
    }
    if(++n%16===0)yield
  }
  return list
}
export function place(w,s,o,out={}){
  let i=1
  while(i<w.ps.length-1&&w.marks[i]<s)i++
  const [a,b]=[w.ps[i-1],w.ps[i]],l=w.marks[i]-w.marks[i-1]||1,t=(s-w.marks[i-1])/l
  out.dx=(b[0]-a[0])/l;out.dz=(b[1]-a[1])/l
  out.x=a[0]+(b[0]-a[0])*t-out.dz*o;out.z=a[1]+(b[1]-a[1])*t+out.dx*o
  return out
}

// Everybody walks on the left, turns off where another way begins and comes
// back from a dead end. `p` is anything with x, z and yaw. free(x,z) says
// where a person may stand, far(x,z) where one may slip through a door, and
// left(m) hears of whoever did.
export function createStroll({free=()=>true,far=()=>false,left=()=>{},seed=11}={}){
  const list=[],dice=rng(seed),at={}
  const edge=m=>max(0,m.way.half-.34)
  function add(p,way,s,{dir=dice()<.5?-1:1,speed=1.02+.42*dice(),pal=null}={}){
    const m={p,way,s,dir,want:speed,v:speed,keep:.25+.6*dice(),wait:0,look:dice(),pal,came:null,gone:false}
    put(m,0,true);list.push(m)
    return m
  }
  function put(m,dt,now){
    // Two friends walk side by side where there is room, else in file.
    const o=-m.dir*m.keep*edge(m),wide=m.way.half>1.3
    set(m,m.p,m.s,o,dt,now)
    if(m.pal)set(m,m.pal,wide?m.s:min(m.way.l,max(0,m.s-m.dir*.95)),wide?o+m.dir*.62*(m.keep>.5?1:-1):o,dt,now)
  }
  function set(m,p,s,o,dt,now){
    place(m.way,s,o,at)
    // Nobody hurries across a corner faster than half a step more.
    const x=p.x,z=p.z,gap=hypot(at.x-x,at.z-z),k=now?1:min(1-exp(-dt*4.5),(m.v*1.35+.35)*dt/(gap||1))
    p.x+=(at.x-x)*k;p.z+=(at.z-z)*k
    const dx=p.x-x,dz=p.z-z
    let yaw=yawOf(at.dx*m.dir,at.dz*m.dir)
    if(!now&&m.wait>0)yaw=p.yaw+.2*dt
    else if(!now&&hypot(dx,dz)>.3*dt)yaw=yawOf(dx,dz)
    p.yaw=now?yaw:p.yaw+swing(yaw-p.yaw)*(1-exp(-dt*6))
  }
  function onto(m,j){
    m.came=m.way;m.way=j.to;m.s=j.at
    m.dir=j.at<1?1:j.at>j.to.l-1?-1:dice()<.5?-1:1
  }
  const welcome=(m,j)=>j.to!==m.came&&(!j.to.door||far(m.p.x,m.p.z))
  function step(m,dt,you){
    if(m.wait>0){m.wait-=dt;m.v=0;return}
    let pace=m.want
    if(you){
      // Slow down for the player and step aside.
      const dx=you.x-m.p.x,dz=you.z-m.p.z,d=hypot(dx,dz)
      if(d<1.7&&-sin(m.p.yaw)*dx-cos(m.p.yaw)*dz>0){pace=d<.75?0:.45;m.keep=min(1,m.keep+dt*1.4)}
    }
    for(const q of list)if(q!==m&&q.way===m.way&&q.dir===m.dir){
      const gap=(q.s-m.s)*m.dir
      if(gap>0&&gap<1.4&&abs(q.keep-m.keep)*edge(m)<.55)pace=min(pace,q.v*.9)
    }
    m.v+=(pace-m.v)*(1-exp(-dt*4))
    const from=m.s,to=from+m.v*dt*m.dir
    m.s=to
    for(const j of m.way.joins)if(j.s>.3&&j.s<m.way.l-.3&&(from-j.s)*(to-j.s)<=0&&from!==to){
      if(welcome(m,j)&&dice()<(j.to.door?.08:j.to.l<9?.1:.34)){onto(m,j);return}
    }
    if(to>0&&to<m.way.l)return
    if(m.way.door&&m.dir<0){
      // Into the house, unless somebody is watching the closed door.
      if(far(m.p.x,m.p.z)){m.gone=true;return}
      m.s=.9
    }else{
      const end=m.dir<0?0:m.way.l,ways=m.way.joins.filter(j=>abs(j.s-end)<.6&&welcome(m,j))
      if(ways.length){onto(m,ways[floor(dice()*ways.length)]);return}
    }
    m.s=min(m.way.l,max(0,m.s));m.dir=-m.dir;m.wait=.8+2.6*dice();m.came=null
  }
  return {list,add,
    remove(m){const i=list.indexOf(m);if(i>=0)list.splice(i,1)},
    update(dt,you){
      for(let i=list.length;i--;){
        const m=list[i]
        step(m,dt,you)
        if(m.gone){list.splice(i,1);left(m);continue}
        // A tree or a bench by the way: nearer to the middle, then back.
        if((m.look-=dt)<0){
          m.look=.35
          const x=m.p.x-sin(m.p.yaw)*.7,z=m.p.z-cos(m.p.yaw)*.7
          if(m.wait<=0&&!free(x,z)){if(m.keep>.08)m.keep*=.4;else{m.dir=-m.dir;m.came=null;m.keep=.5}}
          else if(m.keep<.25)m.keep+=.05
        }
        put(m,dt,false)
      }
    }
  }
}

// How many are out: classes until five, adda until ten, few at night.
export function campusPlan({minute=720,friday,eid,rain,dark}={},quality='High'){
  let n=minute<330||minute>=1380?2:minute<450?7:minute<1020?26:minute<1260?20:10
  if(eid)n*=.3;else if(friday)n*=minute<840?.4:.75
  if(rain)n*=.55
  const k=quality==='Performance'?.38:quality==='Ultra'?1.2:1
  return {walkers:Math.round(n*k),groups:rain||minute<450||minute>=1320?0:quality==='Performance'?1:dark?2:4}
}
const kinds=[[4],[10],[8],[3],[6,2],[11,2]].map(([body,cut])=>({body,campus:true,cut}))
const dyes=[0x8f4b57,0x3d6d8a,0x2f7d72,0xb3762f,0x67598a,0x9da59b,0xd6ccb4,0x4c5d4a,0x9b4539,0x58738a,0xc29b45,0x7a8c58,0x7d6a5a,0xb98aa0]
const clips={idle:moves.idle,walk:moves.walk,hurry:moves.hurry,umbrella:moves.umbrella,talk:moves.talk,listen:moves.listen,phone:moves.phone}
const holds=()=>({bag0:gear('bag',0x2f4358),bag1:gear('bag',0x5a4142),bag2:gear('bag',0x335645),rain0:gear('umbrella',0x2e374c),rain1:gear('umbrella',0x9c2338),rain2:gear('umbrella',0x337781)})

export function createStudents(g,scene,cam,{net,buildings}){
  const few=g.settings.quality==='Performance',room=few?14:g.settings.quality==='Ultra'?46:40
  const root=new Group(),ahead=new Vector3(),dice=rng(1921),groups=[]
  root.name='Campus students';scene.add(root)
  const crowd=createCrowd(g,root,cam,{name:'Campus students',kinds:few?kinds.slice(0,3):kinds,clips,dyes,room,range:118,holds:holds()})
  const away=(x,z)=>hypot(x-g.pos.x,z-g.pos.z)
  function hidden(x,z){
    const d=away(x,z)
    if(d>76)return true
    if(d<16||!cam)return false
    const a=x-cam.position.x,b=z-cam.position.z
    cam.getWorldDirection(ahead)
    return ahead.x*a+ahead.z*b<.25*hypot(a,b)
  }
  const free=(x,z)=>g.city.footpaths.canStand(x,z)
  // The plots of the landmarks have benches, stalls and people of their own.
  const plain=(x,z)=>free(x,z)&&onCampus(x,z)&&!g.landmarks?.sites.some(s=>s.contains(x,z,.6))
  const stroll=createStroll({free,far:hidden,left(m){crowd.remove(m.p);if(m.pal)crowd.remove(m.pal)}})
  // Talk happens near the doors of larger houses, never on the way in.
  const spots=buildings.filter(b=>b.d&&b.area>420&&!['quarters','shed','stalls','kiosk'].includes(b.f)).map((b,i)=>({x:b.d.x,z:b.d.z,nx:b.d.nx,nz:b.d.nz,seed:i}))
  const person=(x,z,yaw,more={})=>{
    const seed=1+floor(dice()*9e3),p=crowd.add({x,y:path,z,yaw,seed,...more})
    if(p){p.bag=dice()<.55?'bag'+seed%3:null;dress(p)}
    return p
  }
  function dress(p){
    const wet=!!g.clock?.rain
    if(p.wet===wet)return
    p.wet=wet
    if(wet&&p.seed%4){p.hold='rain'+p.seed%3;p.gait='umbrella'}
    else{p.hold=p.bag;p.gait=wet?'hurry':'walk'}
  }
  function join(){
    const near=net.filter(w=>w.l>6&&w.b[0]<g.pos.x+105&&w.b[2]>g.pos.x-105&&w.b[1]<g.pos.z+105&&w.b[3]>g.pos.z-105)
    if(!near.length)return
    const at={}
    for(let i=0;i<7;i++){
      const way=near[floor(dice()*near.length)],s=dice()*way.l
      place(way,s,0,at)
      const d=away(at.x,at.z)
      if(d>108||!hidden(at.x,at.z)||!free(at.x,at.z))continue
      const p=person(at.x,at.z,0)
      if(!p)return
      stroll.add(p,way,s,{pal:dice()<.42?person(at.x,at.z,0):null,speed:p.gait==='hurry'?1.8:undefined})
      return
    }
  }
  function gather(){
    const open=spots.filter(s=>!s.by&&away(s.x,s.z)<92&&!s.shut)
    if(!open.length)return
    const s=open[floor(dice()*open.length)],r=rng(s.seed*31+7),n=2+floor(r()*3)
    for(let i=0;i<4;i++){
      const o=3+2.4*r(),u=(r()<.5?-1:1)*(2.5+2.2*r()),x=s.x+s.nx*o-s.nz*u,z=s.z+s.nz*o+s.nx*u
      const ring=Array.from({length:n},(_,k)=>{const a=k*2*PI/n+r()*.5,w=n>3?.78:.62;return [x+w*sin(a),z+w*cos(a),a]})
      if(!ring.every(([a,b])=>plain(a,b))||net.some(w=>x>w.b[0]-3&&x<w.b[2]+3&&z>w.b[1]-3&&z<w.b[3]+3&&toLine(x,z,w.ps,false).d<w.half+.7))continue
      if(!hidden(x,z))return
      const who=ring.map(([a,b,turn])=>person(a,b,turn,{rest:'listen'})).filter(Boolean)
      if(who.length<2){who.forEach(p=>crowd.remove(p));return}
      s.by={x,z,who,next:0,spot:s};groups.push(s.by)
      return
    }
    s.shut=true
  }
  const leave=q=>{q.who.forEach(p=>crowd.remove(p));q.spot.by=null;groups.splice(groups.indexOf(q),1)}
  const drop=m=>{crowd.remove(m.p);if(m.pal)crowd.remove(m.pal);stroll.remove(m)}
  let wait=0,plan=campusPlan(g.clock||{},g.settings.quality)
  return {
    crowd,stroll,groups,
    update(dt){
      if(!crowd.prepare(false)&&!crowd.kinds)return
      if((wait-=dt)<0){
        wait=.3
        plan=campusPlan(g.clock||{},g.settings.quality)
        for(const m of [...stroll.list]){
          const d=away(m.p.x,m.p.z)
          if(d>128||crowd.size>plan.walkers+groups.length*4+2&&hidden(m.p.x,m.p.z))drop(m)
          else{dress(m.p);if(m.pal)dress(m.pal)}
        }
        for(const q of [...groups]){
          if(away(q.x,q.z)>122||groups.length>plan.groups&&hidden(q.x,q.z)){leave(q);continue}
          // One speaks, the others listen or look at a phone.
          if((q.next-=.3)<0){
            q.next=5+6*dice()
            const k=floor(dice()*q.who.length)
            q.who.forEach((p,i)=>{p.rest=i===k?'talk':dice()<.2?'phone':'listen'})
          }
        }
        const walking=stroll.list.reduce((n,m)=>n+1+!!m.pal,0)
        // A place that was just entered fills up quickly.
        for(let i=walking<plan.walkers*.4?4:1;i--;)if(walking<plan.walkers&&crowd.size<room-1)join()
        if(groups.length<plan.groups&&crowd.size<room-4)gather()
      }
      stroll.update(dt,g.pos)
      for(const m of stroll.list){m.p.y=onCampus(m.p.x,m.p.z)?path:pavement;if(m.pal)m.pal.y=onCampus(m.pal.x,m.pal.z)?path:pavement}
      crowd.update(dt)
    },
    clear(){stroll.list.length=0;for(const q of [...groups])leave(q);crowd.clear()},
    dispose(){stroll.list.length=0;groups.length=0;for(const s of spots)s.by=null;crowd.dispose();root.removeFromParent()}
  }
}
