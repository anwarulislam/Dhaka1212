// The thirty-six people as they really stand on the road. The clock says where
// each of them ought to be (march-crowd.js). Here they step round a parked car,
// leave the player some room and do not walk through each other. That moves
// somebody sideways. Only when a car stops right in front of their feet do they
// wait, go round it and catch up again, so the march as a whole stays on time.
//
// Every entry of `list` also looks like a pedestrian to the drivers: it has
// `visible`, `position` and `userData.crossing` with the real velocity.
import {strip} from './march-route.js'
import {times} from './march-clock.js'
import {createCrowd,guest,slots} from './march-crowd.js'

const {PI,sin,cos,min,max,abs,hypot,atan2,exp,sign}=Math
const angle=d=>{d%=2*PI;return d>PI?d-2*PI:d<-PI?d+2*PI:d}
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// Where a person's middle may be: a foot from the kerb, and clear of the piers
// beside the median when a stopped car makes everybody go round it. `far` is
// for a bus that stands across the whole road.
export const reach={kerb:.34,lo:2.05,hi:5.95,inner:-3,far:-4.5}
const body=.43,wide=reach.hi-reach.lo
// Nobody falls further behind than this, whatever stands in the way. The last
// row needs most of it when all go one by one past the end of a bus.
const latest=26

export function createWalkers(route){
  const crowd=createCrowd(route),plan={},spot={},q={}
  // `late`: metres behind one's own place. `go`: metres ahead in this step.
  const person=s=>({i:s.i,role:s.role,visible:false,road:false,position:{x:0,y:0,z:0},yaw:0,speed:0,step:0,u:0,side:0,
    late:0,go:0,due:0,dev:0,rate:0,ox:0,oz:0,pvx:0,pvz:0,wx:0,wz:0,fresh:true,userData:{crossing:{vx:0,vz:0},march:s.i}})
  const list=slots.map(person)
  // The empty place in the eighth row moves like a person as well, so somebody
  // who walks along goes round a parked car together with the others.
  const visitor=person(guest),crew=[...list,visitor]
  const things=[],here={},middle={}
  let count=0,held=0,narrow=false,rear=0
  // Cars, carts and the player's own vehicle, as ranges along and across the
  // way. Only those that stand or creep near the strip matter.
  function thing(o,near,far,tail=-Infinity){
    if(!o?.pos||hypot(o.pos.x-middle.x,o.pos.z-middle.z)>54)return
    route.locate(o.pos.x,o.pos.z,max(0,near-9),min(route.length,far+9),spot)
    if(spot.distance>12||spot.over>6)return
    const base=route.at(spot.u,0,q),a=abs(cos(o.yaw-base.yaw)),b=abs(sin(o.yaw-base.yaw))
    const l=(o.l*a+o.w*b)*.5,w=(o.w*a+o.l*b)*.5
    // Who drives along behind them is nobody's obstacle.
    if(spot.u+l<tail+.6)return
    const t=things[count]??(things[count]={});count++
    t.u0=spot.u-l;t.u1=spot.u+l;t.lo=spot.side-w-body;t.hi=spot.side+w+body
    // Whichever side leaves more room, but the road side needs clearly less.
    const left=reach.hi-t.hi
    t.inner=left<.5&&t.lo-reach.inner<.7?reach.far:reach.inner
    t.left=left>2.7||left>t.lo-t.inner-.8
    t.speed=o.speed||0
    // Not room for a whole row side by side.
    if(t.hi>reach.lo&&t.lo<reach.hi&&(t.left?left:t.lo-t.inner)<2.5)narrow=true
  }
  // Past it on the left? Whoever is beside the car already leaves on that side,
  // and nobody cuts back right in front of the bumper. The two with the banner
  // go together: the way of the one who is beside it first, or the shorter way
  // when it stops right in front of their feet. `now` is where p really is.
  function leftOf(p,u,now,t){
    if(t.hi>reach.hi-.1)return false
    if(u>t.u0-.15)return now>(t.lo+t.hi)*.5
    const mate=p.i<2?list[1-p.i]:null
    if(mate?.line){
      if(mate.u>t.u0-.15)return mate.side>(t.lo+t.hi)*.5
      const near=now+mate.side>t.lo+t.hi
      if(max(u,mate.u)>t.u0-3.2&&(near?reach.hi-t.hi:t.lo-t.inner)>1.2)return near
    }
    return t.left
  }
  // Shift the whole row a little instead of only the one behind the bumper.
  function round(p,u,side,t){
    if(t.hi<reach.lo||t.lo>reach.hi||u>t.u1+3.8)return 0
    const left=leftOf(p,u,p.fresh?side:p.side,t)
    let a,b
    if(left){b=reach.hi;a=min(b,max(reach.lo,t.hi))}
    else{b=min(reach.hi,t.lo);a=max(t.inner,b-wide)}
    if(!left&&b-a<.4)return 0
    const to=b-(reach.hi-side)*(b-a)/wide-side
    // The further to the side, the earlier they begin.
    const ahead=max(5.2,1+abs(to)*1.8)
    return to*smooth((u-t.u0+ahead)/(ahead-.6))*(1-smooth((u-t.u1-.4)/3.4))
  }
  // How far somebody gets in this step. `step` is what the clock would like.
  // A bumper or a back in front of them stops anybody, then they catch up.
  function forward(p,u,step,dt){
    let go=step+min(.9,p.late*.8)*(1-min(1,abs(p.rate))*.8)*dt
    if(p.late<latest)for(let k=0;k<count;k++){
      const o=things[k],gap=o.u0-.36-u
      if(gap<-.5||gap>2||o.speed>1.2)continue
      const right=p.side<o.lo+.16,left=p.side>o.hi-.16
      if(p.i>1?left||right:leftOf(p,u,p.side,o)?left:right)continue
      go=min(go,max(0,gap)*3*dt)
    }
    if(held||narrow||p.late){
      // One behind the other where the way is narrow.
      const beside=p.pass?.34:.48,room=p.pass?.6:.78
      for(const q of crew){
        const d=q.u-u
        if(q===p||!q.visible||!q.line||d<-.03||d>1.4||d<.03&&q.i>p.i||abs(q.side-p.side)>beside)continue
        go=min(go,max(0,q.go+(d-room)*3*dt))
      }
      // The two with the banner stay beside each other, and everybody else
      // follows them: while they are held up nobody hurries past, and whoever
      // is in front of them already walks slowly until they are through.
      const mate=p.i<2?list[1-p.i]:null
      if(mate?.line&&mate.late>p.late+.12)go=min(go,step*.3)
      if(!mate&&max(list[0].late,list[1].late)>p.late+.3)go=min(go,step*.5)
    }
    return go
  }
  // Somebody late goes back to the front between the others, not behind them.
  function between(p,u,side){
    let push=0
    p.pass=false
    for(const q of crew){
      const d=q.u-u
      if(q===p||!q.visible||!q.line||d<-.5||d>2.6||q.late>p.late-.1)continue
      p.pass=true
      const s=side-q.side,need=.62-abs(s)
      if(need>0)push+=need*(s>.02||s>=-.02&&(p.i&1)?1:-1)
    }
    return max(reach.lo-.5-side,min(reach.hi+.1-side,push))
  }
  // t: play seconds of the march clock. `world` brings what is in the way:
  // vehicles (a list of lists), the player on foot, the height of the ground.
  // `joined` is true while the player walks in the visitor's place.
  function update(t,dt,{stopped=Infinity,squeeze=0,vehicles,own,foot,ground,tail,joined=false}={}){
    count=0;narrow=false
    const head=crowd.marched(slots[0],t,stopped),back=head-24-(held?latest:0)
    route.at(head-10,strip.mid,middle)
    // Whoever is held up may be behind where the march should end by now.
    if(held&&tail!==undefined)tail=min(tail,rear-1)
    if(vehicles)for(const some of vehicles)for(const o of some)if(o.active!==false)thing(o,back,head+8,tail)
    if(own)thing(own,back,head+8)
    const turn=1-exp(-dt*9),soft=1-exp(-dt*8)
    let behind=0,end=Infinity
    for(const p of crew){
      if(p!==visitor)crowd.place(p.i,t,plan,stopped,squeeze)
      else if(joined)crowd.visitor(t,plan,stopped,squeeze)
      else{p.visible=false;p.fresh=true;continue}
      p.visible=plan.here
      if(!plan.here){p.fresh=true;p.late=p.go=p.dev=p.rate=p.ox=p.oz=p.pvx=p.pvz=p.wx=p.wz=p.speed=0;p.userData.crossing.vx=p.userData.crossing.vz=0;continue}
      let want=0
      const line=plan.road&&!plan.gone,o=p.position
      if(p.fresh)p.late=0
      const step=p.fresh||abs(plan.u-p.due)>1?0:plan.u-p.due
      p.due=plan.u
      if(line&&t>times.sets){
        const u=plan.u-step-p.late,go=!dt||p.fresh?step:forward(p,u,step,dt)
        // Too little to see: in place again.
        p.late=max(0,p.late+step-go);if(p.late<.004)p.late=0
        p.go=go
      }else if(p.late){
        // On the way home from wherever one is.
        route.at(plan.u,plan.side+p.dev,here)
        p.ox=o.x-here.x;p.oz=o.z-here.z;p.late=p.go=0
      }
      if(p.late>.3)behind++
      const at=plan.u-p.late
      if(line)for(let k=0;k<count;k++)want+=round(p,at,plan.side+want,things[k])
      if(p.late>.1&&!want)want=between(p,at,plan.side)
      else p.pass=false
      // Give the player on foot a shoulder's width, and look ahead a little.
      if(foot&&plan.road){
        const u=at-foot.u,side=plan.side+want-foot.side
        const w=smooth((u+3)/1.7)*(1-smooth((u-.35)/.9)),need=.78-abs(side)
        if(w>0&&need>0){
          const right=plan.side+want+need>reach.hi+.15
          want+=w*need*(right?-1:side<0?-1:1)
        }
      }
      if(p.fresh){p.dev=want;p.rate=0}
      else{
        // A quick sidestep, never a jump.
        const goal=min(1.35,max(-1.35,(want-p.dev)*3.2))
        p.rate+=(goal-p.rate)*(1-exp(-dt*7))
        p.dev+=p.rate*dt
      }
      const side=plan.road?min(plan.side+p.dev,plan.kerb+(plan.gone||plan.side>reach.hi+.1?2:-reach.kerb)):plan.side+p.dev
      // Left of the road's direction is (dz, -dx).
      const over=side-plan.side
      // What the others pushed for in the last step, taken up gently.
      const wx=p.wx*7-p.ox*1.2,wz=p.wz*7-p.oz*1.2,w=min(1,1.15/(hypot(wx,wz)||1))
      p.pvx+=(wx*w-p.pvx)*soft;p.pvz+=(wz*w-p.pvz)*soft
      p.ox+=p.pvx*dt;p.oz+=p.pvz*dt;p.wx=p.wz=0
      let pace=plan.speed
      if(p.late){
        // The same place in the row, but where the others were a moment ago.
        const was=atan2(-plan.dx,-plan.dz)
        route.at(at,plan.side,here)
        plan.x=here.x;plan.z=here.z;plan.dx=here.dx;plan.dz=here.dz;plan.yaw+=angle(here.yaw-was)
        if(dt>0)pace=p.go/dt
      }
      const x=plan.x+plan.dz*over+p.ox,z=plan.z-plan.dx*over+p.oz,c=p.userData.crossing
      const still=pace<.02&&abs(p.rate)<.02
      if(p.fresh||dt<=0){c.vx=c.vz=0;p.yaw=plan.yaw}
      else{
        c.vx=(x-o.x)/dt;c.vz=(z-o.z)/dt
        // A new clock, not a step: a skipped hour or a loaded game.
        if(c.vx*c.vx+c.vz*c.vz>36)c.vx=c.vz=0
        const lean=still?0:atan2(p.rate,max(.7,pace))
        // Nobody spins on the spot: half a turn takes most of a second.
        p.yaw+=max(-dt*5,min(dt*5,angle(plan.yaw+lean-p.yaw)*turn))
      }
      o.x=x;o.z=z;o.y=plan.road&&side<plan.kerb?0:ground?ground(x,z):.13
      if(line)end=min(end,at)
      p.u=at;p.side=side;p.speed=hypot(pace,p.rate);p.step=plan.step-p.late;p.road=plan.road;p.gone=plan.gone;p.line=line
      p.fresh=false
    }
    held=behind;rear=end
    // Coming and going they cross each other's way: brush past, not through.
    if(dt>0)for(let i=1;i<list.length;i++){
      const a=list[i]
      if(!a.visible)continue
      for(let j=0;j<i;j++){
        const b=list[j]
        if(!b.visible||a.line&&b.line&&a.late+b.late<.1&&a.speed>.3&&b.speed>.3)continue
        const x=a.position.x-b.position.x,z=a.position.z-b.position.z,d2=x*x+z*z
        if(d2>.3844||d2<1e-9)continue
        const d=Math.sqrt(d2),push=.62-d
        // Partly to the side, so two who meet head-on do not stop dead.
        const u=(x*.8-z*.6)/d*push,v=(z*.8+x*.6)/d*push
        const k=a.speed>.1&&b.speed<.1?1.6:b.speed>.1&&a.speed<.1?.4:1
        a.wx+=u*k;a.wz+=v*k;b.wx-=u*(2-k);b.wz-=v*(2-k)
      }
    }
    return list
  }
  function clear(){for(const p of crew){p.visible=false;p.fresh=true;p.late=p.go=p.dev=p.rate=p.ox=p.oz=p.pvx=p.pvz=p.wx=p.wz=0}count=held=0}
  // The road they take up right now, for the reservation: along and across.
  function extent(out={}){
    out.from=Infinity;out.to=-Infinity;out.lo=Infinity;out.hi=-Infinity
    for(const p of list)if(p.visible&&p.road){
      out.from=min(out.from,p.u);out.to=max(out.to,p.u);out.lo=min(out.lo,p.side);out.hi=max(out.hi,p.side)
    }
    return out.to>=out.from?out:null
  }
  // `held`: how many wait behind something or are still catching up.
  return {list,visitor,crowd,update,clear,extent,get held(){return held},get things(){return things.slice(0,count)}}
}
