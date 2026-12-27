// Cars that fetch somebody at the canopies. A car belongs to one party: it is
// called when they come through customs, turns off the airport road, swings
// into its bay, opens the boot, and leaves when everybody is in. They all use
// the one lane of the forecourt, one behind the other, stop at the crossings
// and for anybody on foot. Numbers only, see arrivals-fleet.js for the bodies.
import {createWay} from './street-flow.js'
import {ahead,bayZ,bays,carWay,crossings,laneZ} from './arrivals-plan.js'

const {PI,abs,atan,cos,max,min,sin,sqrt}=Math
// How far two vehicles are inside each other, negative for the room between
// them. In the frame of either of them the other one is a box.
export function deep(ax,az,ayaw,aw,al,bx,bz,byaw,bw,bl){
  const dx=bx-ax,dz=bz-az,a=abs(cos(ayaw-byaw)),b=abs(sin(ayaw-byaw))
  let s=sin(ayaw),c=cos(ayaw),room=max(abs(dx*c-dz*s)-(aw+bw*a+bl*b)/2,abs(dx*s+dz*c)-(al+bl*a+bw*b)/2)
  s=sin(byaw);c=cos(byaw);room=max(room,abs(dx*c-dz*s)-(bw+aw*a+al*b)/2,abs(dx*s+dz*c)-(bl+al*a+aw*b)/2)
  return -room
}
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)},slope=t=>t<=0||t>=1?0:6*t*(1-t)
// The rear axle follows the way. Everything else is measured from there.
export const axle=1.32
const nose=3.62,tail=.96,half=.95
// Long enough for a real steering lock, short enough to clear the neighbours,
// see the test: out of the lane, and back into it.
const swingIn=11.4,swingOut=11,side=bayZ-laneZ
const drive=createWay(carWay,3)
const markOf=u=>drive.near(u,laneZ).s
const gate=(()=>{const list=bays.map(b=>markOf(b.u+ahead-axle));return no=>list[no-1]})()
const laneFrom=markOf(-95),laneTo=markOf(95),laneEnd=drive.length
const zebra=crossings.map(c=>({u:c.u,from:markOf(c.u-c.half),to:markOf(c.u+c.half)}))
const inks=[0xd9d6cc,0x23282f,0x8d9297,0x2f4c66,0x6d2a2c,0xf0eee6,0x51606a]

export function createCars({dice=Math.random,limit=6,field,hidden=()=>true,shut=()=>false}={}){
  const list=[],waiting=[],want=new Map(),at={}
  let n=0
  // The bays outlive their cars.
  for(const b of bays)b.car=null
  function call({bay,type='sedan',party,at:start=0}){
    const c={id:++n,bay,type,party,s:start,o:0,v:6.4,x:0,z:0,yaw:0,state:'called',boot:0,door:0,open:0,entry:0,brake:false,ink:type==='taxi'?0xf2b41b:type==='micro'?[0xf1efe7,0xb9bec1,0x6f7a80][Math.floor(dice()*3)]:inks[Math.floor(dice()*inks.length)],
      // Everybody is in: shut the boot and go as soon as the lane is free.
      go(){this.open=this.entry=0;this.leaving=true},
      get ready(){return this.state==='bay'&&this.v<.05}}
    waiting.push(c)
    return c
  }
  // Not to that bay any more: somebody else stands there, or its family has
  // gone home on foot. Whoever still waits for it has to ask for another one.
  function lose(c){
    c.lost=true;c.bay.car=null
    if(c.party?.car===c)c.party.car=null
  }
  function spawn(){
    if(!waiting.length||list.length>=limit)return
    const c=waiting[0]
    if(shut(c.bay)){waiting.shift();lose(c);return}
    drive.at(c.s,0,at)
    if(list.some(q=>abs(q.s-c.s)<11)||!hidden(at.x,at.z,1))return
    waiting.shift();c.state='come';list.push(c);pose(c)
  }
  function pose(c){
    const b=c.bay&&gate(c.bay.no);let t=0,l=1,d=0
    if(c.state==='come'){t=(c.s-(b-swingIn))/swingIn;l=swingIn;d=side}
    else if(c.state==='bay'){t=1;d=side}
    else if(c.state==='out'){t=1-(c.s-b)/swingOut;l=-swingOut;d=side}
    c.o=d*smooth(t)
    drive.at(c.s,c.o,at)
    const turn=atan(d/l*slope(t)),yaw=at.yaw-turn
    c.yaw=yaw;c.x=at.x-sin(yaw)*axle;c.z=at.z-cos(yaw)*axle
  }
  const lane=c=>c.o>side*.62
  function pace(c,dt){
    let v=c.s>laneFrom-6&&c.s<laneTo+4?5:6.6
    const b=c.bay&&gate(c.bay.no),brake=(d,to=0,a=1.7)=>{v=min(v,sqrt(to*to+2*a*max(0,d)))}
    if(c.state==='come'){
      if(c.s<b-swingIn)brake(b-swingIn-c.s,2.5);else v=min(v,2.6)
      brake(b-c.s+.004,.03,1.1)
    }else if(c.state==='out'){v=min(v,1.4+c.s-b)
    }else if(c.s>laneEnd-14)brake(laneEnd-c.s,hidden(c.x,c.z,1)?4:0)
    for(const q of list){
      if(q===c||q.s<=c.s||!lane(q)&&q.state!=='out')continue
      // Somebody who has not reached the lane yet stays where they are.
      if(c.state==='out'&&q.state==='come'&&q.o<side*.3)continue
      const gap=q.s-c.s-nose-tail
      if(gap<26)brake(gap-1.3,q.v*.85,2.2)
    }
    // Zebra crossings, where people are on them or wait at the kerb.
    for(const z of zebra){
      const line=z.from-1.1-(c.s+nose)
      if(line<-.8||line>24)continue
      if((want.get(z.u)||0)<=0&&!onZebra(z.u))continue
      if(line>c.v*c.v/5.6-.3)brake(line,0,2.4)
    }
    if(dt>0){
      const s=sin(c.yaw),k=cos(c.yaw),far=2+c.v*1.4,on=axle+1
      const near=field?field.strip(c.x-s*(nose-axle-.1),c.z-k*(nose-axle-.1),c.yaw,far,half+.12):Infinity
      if(near<far){brake(near-.8,0,3.4);c.waits=near<1.6?(c.waits||0)+dt:0}else c.waits=0
      for(const o of blockers){
        const dx=o.x-c.x,dz=o.z-c.z,lead=-dx*s-dz*k
        if(lead<on||lead>18)continue
        // It may stand across the lane.
        const a=abs(cos((o.yaw??c.yaw)-c.yaw)),b=abs(sin((o.yaw??c.yaw)-c.yaw))
        if(abs(dx*k-dz*s)>half+(o.w*a+o.l*b)*.5+.25)continue
        brake(lead-(nose-axle)-(o.l*a+o.w*b)*.5-1.1,0,3)
      }
    }
    return v
  }
  // The player may cut in where nobody can brake in time. Then a car stops on
  // the spot rather than drive through theirs.
  function bumps(c,s){
    const {x,z,yaw}=c;let hit=false
    pose(c)
    for(const o of blockers){
      if(!o.hard||abs(o.x-c.x)>8||abs(o.z-c.z)>8)continue
      const d=deep(c.x,c.z,c.yaw,1.9,4.6,o.x,o.z,o.yaw,o.w,o.l)
      if(d>-.1&&d>deep(x,z,yaw,1.9,4.6,o.x,o.z,o.yaw,o.w,o.l)+1e-7){hit=true;break}
    }
    if(hit){c.s=s;c.v=0;c.x=x;c.z=z;c.yaw=yaw}
    return hit
  }
  let blockers=[]
  const onZebra=u=>!!field&&field.strip(u,laneZ+3,0,6.2,2.9)<Infinity
  function update(dt,{others=[]}={}){
    blockers=others
    for(const [u,t] of want)want.set(u,t-dt)
    spawn()
    for(let i=list.length;i--;){
      const c=list[i]
      const move=(k,to,rate)=>{c[k]+=max(-rate*dt,min(rate*dt,to-c[k]))}
      if(c.state==='bay'){
        c.v=0;c.rest=(c.rest||0)+dt
        // Somebody has parked where the trolley must stand to be unloaded. The
        // driver calls the family from another bay before they have come.
        if(!c.entry&&!c.leaving&&!c.lost&&(c.shut=behind(c)?(c.shut||0)+dt:0)>1.5){c.lost=true;if(c.party?.car===c)c.party.car=null;c.go()}
        move('boot',c.open,1.2);move('door',c.entry,1.5)
        if(c.leaving&&c.boot<.02&&c.door<.02&&free(c)){c.state='out';c.v=.1}
        continue
      }
      const mark=c.bay&&gate(c.bay.no)-swingIn
      if(c.state==='come'&&c.s<mark-.4&&(c.leaving||shut(c.bay))){lose(c);c.state='leave'}
      // From here on nobody else may drive into the bay, see airport-arrivals.js.
      c.turning=c.state==='come'&&c.s>mark-3
      // Far enough away, or behind the back of whoever could look after it.
      if(c.state==='leave'&&c.s>laneTo+12&&hidden(c.x,c.z,c.s>laneEnd-.4?1:3)){list.splice(i,1);c.state='gone';continue}
      if(yields(c,dt))continue
      const v=pace(c,dt)
      c.brake=v<c.v-.25||v<.2
      c.v=max(0,min(c.v+1.9*dt,max(c.v-5.5*dt,v)))
      const from=c.s
      c.s+=c.v*dt
      if(bumps(c,from))continue
      const b=c.bay&&gate(c.bay.no)
      if(c.state==='come'&&c.s>=b-.03){c.s=b;c.v=0;c.state='bay';c.open=c.leaving?0:1;c.turning=false}
      else if(c.state==='out'&&c.s>=b+swingOut){c.state='leave';c.bay.car=null}
      pose(c)
    }
  }
  // On the narrow ways in and out the player's car and this one can hold each
  // other side by side, and neither could ever move again. So this driver gives
  // way: some metres back, and then a while for the other to go first.
  function yields(c,dt){
    if(c.s<8||c.s>laneFrom-2&&c.s<laneTo+2){c.held=c.back=c.wait=0;return false}
    if(c.back>0){
      const s=c.s,a=sin(c.yaw),k=cos(c.yaw);let room=!field||field.strip(c.x+a*2.4,c.z+k*2.4,c.yaw+PI,1.4,half+.2)===Infinity
      for(const q of list)if(q!==c&&q.s<s&&s-q.s<nose+tail+1)room=false
      c.v=0;c.brake=true;c.back-=.9*dt
      if(room){c.s-=.9*dt;if(bumps(c,s))room=false}
      if(!room||c.back<=0){c.back=0;c.wait=5}
      return true
    }
    if(c.wait>0){c.wait-=dt;c.v=0;return true}
    let near=false
    if(c.v<.1)for(const o of blockers)if(o.hard&&abs(o.x-c.x)<8&&abs(o.z-c.z)<8&&deep(c.x,c.z,c.yaw,1.9,4.6,o.x,o.z,o.yaw,o.w,o.l)>-.35){near=true;break}
    if((c.held=near?(c.held||0)+dt:0)>3){c.held=0;c.back=5}
    return false
  }
  // Does a vehicle that is not one of these stand behind the car?
  function behind(c){
    for(const o of blockers)if(o.hard&&abs(o.v||0)<.3){
      const yaw=o.yaw??c.yaw,a=abs(cos(yaw)),b=abs(sin(yaw)),x=(o.w*a+o.l*b)/2,z=(o.l*a+o.w*b)/2
      if(o.x+x>c.bay.u-5.7&&o.x-x<c.bay.u-2.2&&o.z+z>27.9&&o.z-z<31.7)return true
    }
    return false
  }
  // Is there a gap in the lane, and nobody in front of the car?
  function free(c){
    for(const q of list){
      if(q===c||q.state==='bay')continue
      const d=q.s-c.s
      if(q.state==='out'&&abs(d)<9)return false
      if(lane(q)&&d>-(9+q.v*2.4)&&d<11&&!(q.state==='come'&&gate(q.bay.no)<c.s+2))return false
    }
    // Nor one of the player, who comes along beside it. One that stands behind
    // its tail is in nobody's way.
    for(const o of blockers){
      const yaw=o.yaw??c.yaw,a=abs(cos(yaw)),b=abs(sin(yaw)),x=(o.w*a+o.l*b)/2,z=(o.l*a+o.w*b)/2
      const v=abs(o.v||0)
      if(o.x+x>c.x-(v<.1?1.2:4+v*2.4)&&o.x-x<c.x+9&&o.z+z>bayZ+1.2&&o.z-z<laneZ+1.3)return false
    }
    return !field||field.strip(c.x-sin(c.yaw)*2.4,c.z-cos(c.yaw)*2.4,c.yaw,3.4,half+.55)===Infinity
  }
  return {
    list,waiting,call,update,pose,
    cancel(c){const i=waiting.indexOf(c);if(i>=0)waiting.splice(i,1);else c.go?.()},
    // Somebody waits at a crossing. True when every car can still stop.
    mayCross(u){
      want.set(u,.7)
      const z=zebra.find(z=>z.u===u)
      for(const c of list){
        if(c.state==='bay')continue
        const line=z.from-.7-(c.s+nose)
        if(c.s-tail<z.to+.3&&line<c.v*c.v/5+.2&&c.v>.25)return false
        if(line<0&&c.s-tail<z.to)return false
      }
      return true
    },
    // What a person on foot would bump into.
    inside(x,z,r=.3){
      for(const c of list){
        const dx=x-c.x,dz=z-c.z
        if(abs(dx)>4||abs(dz)>4)continue
        const s=sin(c.yaw),k=cos(c.yaw)
        if(abs(dx*k-dz*s)<half+r&&abs(dx*s+dz*k)<2.32+r)return true
      }
      return false
    },
    discs(out=[]){
      out.length=0
      for(const c of list){
        if(c.state==='bay'||c.v<.1)continue
        const s=sin(c.yaw),k=cos(c.yaw)
        for(const a of [2.6,1.2,-.4,-1.6])out.push({x:c.x-s*a,z:c.z-k*a,r:1,vx:-s*c.v,vz:-k*c.v})
      }
      return out
    },
    clear(){list.length=0;waiting.length=0;want.clear();for(const b of bays)b.car=null},
    get size(){return list.length+waiting.length},limit,way:drive
  }
}
