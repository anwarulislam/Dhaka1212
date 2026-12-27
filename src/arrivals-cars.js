// Cars that fetch somebody at the canopies. A car belongs to one party: it is
// called when they come through customs, turns off the airport road, swings
// into its bay, opens the boot, and leaves when everybody is in. They all use
// the one lane of the forecourt, one behind the other, stop at the crossings
// and for anybody on foot. Numbers only, see arrivals-fleet.js for the bodies.
import {createWay} from './street-flow.js'
import {ahead,bayZ,bays,carWay,crossings,laneZ} from './arrivals-plan.js'

const {abs,atan,cos,max,min,sin,sqrt}=Math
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

export function createCars({dice=Math.random,limit=6,field,hidden=()=>true}={}){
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
  function spawn(){
    if(!waiting.length||list.length>=limit)return
    const c=waiting[0]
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
    }else if(c.s>laneEnd-14)brake(laneEnd-c.s,hidden(c.x,c.z)?4:0)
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
        if(lead<on||lead>18||abs(dx*k-dz*s)>half+o.w*.5+.25)continue
        brake(lead-(nose-axle)-o.l*.5-1.1,0,3)
      }
    }
    return v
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
        move('boot',c.open,1.2);move('door',c.entry,1.5)
        if(c.leaving&&c.boot<.02&&c.door<.02&&free(c)){c.state='out';c.v=.1}
        continue
      }
      const v=pace(c,dt)
      c.brake=v<c.v-.25||v<.2
      c.v=max(0,min(c.v+1.9*dt,max(c.v-5.5*dt,v)))
      c.s+=c.v*dt
      const b=c.bay&&gate(c.bay.no)
      if(c.state==='come'&&c.s>=b-.03){c.s=b;c.v=0;c.state='bay';c.open=1}
      else if(c.state==='out'&&c.s>=b+swingOut){c.state='leave';c.bay.car=null}
      if(c.state==='leave'&&(c.s>laneTo+12&&hidden(c.x,c.z)||c.s>=laneEnd-.4&&hidden(c.x,c.z,1))){list.splice(i,1);c.state='gone';continue}
      pose(c)
    }
  }
  // Is there a gap in the lane, and nobody in front of the car?
  function free(c){
    for(const q of list){
      if(q===c||q.state==='bay')continue
      const d=q.s-c.s
      if(q.state==='out'&&abs(d)<9)return false
      if(lane(q)&&d>-(9+q.v*2.4)&&d<11&&!(q.state==='come'&&gate(q.bay.no)<c.s+2))return false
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
