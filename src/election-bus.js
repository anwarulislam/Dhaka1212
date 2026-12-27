// The late bus. When the campus has voted for it, a red bus of the university
// waits at the kerb of TSC at half past nine and half past ten at night.
// Its place follows from the clock: it comes down the avenue, stands with open
// doors, and leaves round the circle for Nilkhet and Mirpur. Name, line and
// times are invented. Points are in the frame of the TSC site, u west, v north.
import {createVehicle,prepareVehicle} from './vehicles.js'

const {hypot,min,max,atan2,sin,cos,PI}=Math
export const departures=[1290,1350]                       // minutes of the day
export const calls=['নীলক্ষেত','আসাদগেট','শ্যামলী','মিরপুর ১০']
const comes=-54,stands=-42,shuts=-1.4,gone=20             // play seconds round the departure
// The avenue beside TSC, from the circle back. TSC lies on its left.
const from=[-12.5,47.6],along=[.6126,.7904]
export const beside=(s,off)=>[from[0]-along[0]*s+along[1]*off,from[1]-along[1]*s-along[0]*off]
const way=[beside(72,3.2),beside(52,3.2),beside(37,3.6),beside(27,5),beside(20,5.1),beside(12,4.8),beside(4.5,3.5),[-6.4,47.3],[0,48.7],[8,49.9],[14.9,52.7],[21.8,59.2],[30.9,64.1],[59.3,73.8],[95.2,86.1]]
const stop=4,edges=[7426,7051,7052,7427,7423,7421]
// Students wait along the kerb in two loose rows, the first beside the door.
export const waiting=Array.from({length:14},(_,i)=>{
  const [u,v]=beside(16.8+Math.floor(i/2)*1.05+.3*sin(i*7),7.75+.8*(i%2)+.12*sin(i*5))
  return {u,v,y:0,yaw:atan2(-along[1],along[0])+PI+.5*sin(i*3.3),id:'w'+i,seed:520+i*17}
})
export const door=beside(16,6.7),sign=beside(13.4,7.7)

// A smooth line through the points, as a table of places by length.
const track=(()=>{
  const list=[],marks=[]
  let l=0,last=null
  for(let i=0;i<way.length-1;i++){
    const [a,b,c,d]=[way[max(0,i-1)],way[i],way[i+1],way[min(way.length-1,i+2)]]
    marks.push(l)
    for(let k=0;k<16;k++){
      const t=k/16,p=[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))
      if(last)l+=hypot(p[0]-last[0],p[1]-last[1])
      if(!k)marks[i]=l
      list.push([l,p[0],p[1]]);last=p
    }
  }
  return {list,marks,length:l}
})()
export function pointAt(l,out=[0,0]){
  const {list}=track
  let a=0,b=list.length-1
  l=max(0,min(track.length,l))
  while(b-a>1){const m=a+b>>1;if(list[m][0]<=l)a=m;else b=m}
  const p=list[a],q=list[b],t=q[0]>p[0]?(l-p[0])/(q[0]-p[0]):0
  out[0]=p[1]+(q[1]-p[1])*t;out[1]=p[2]+(q[2]-p[2])*t
  return out
}
const halt=track.marks[stop],pull=1.15,cruise=7.6
// Where the bus is, `t` play seconds after its time: metres and speed.
export function busAt(t,out={}){
  out.shown=t>comes&&t<gone;out.speed=0;out.at=halt;out.open=t>stands+1.2&&t<shuts
  if(t<stands){const k=max(0,(t-comes)/(stands-comes));out.at=halt*(1-(1-k)**2);out.speed=2*halt*(1-k)/(stands-comes)}
  if(t>0){const s=min(t,cruise/pull);out.at=halt+.5*pull*s*s+cruise*(t-s);out.speed=pull*s}
  return out
}
// The departure that matters now, and the play seconds since it.
export function nextBus(minute){
  const time=departures.find(d=>minute<d+gone/2)
  return time===undefined?null:{time,t:(minute-time)*2}
}
// How many are waiting: they gather for three quarters of an hour.
export const gathered=(t,most)=>t>=-4?0:t>-22?Math.ceil(most*(-4-t)/18):t<-96?0:Math.ceil(most*min(1,(t+96)/50))

// The path as far as the pole and some way on, in steps of a bus wheel.
const strip=[]
for(let l=0;l<=halt+16;l+=1.5)strip.push(pointAt(l,[]))

export function createLateBus(g,scene,site){
  let bus=null,streets=null,claimed=false,shown=false
  // Seconds behind the timetable: somebody stood in the way. `off` is the
  // departure that did not take place because a car stands at the pole.
  let own=null,last=null,off=null,horn=-9,due=false
  const s={},a=[0,0],b=[0,0],body={rig:null,pos:null,yaw:0,w:2.5,l:11,speed:0,type:'bus'}
  // The cars the player may have left there. All other traffic knows the bus.
  function* standing(){
    if(g.type!=='foot'&&g.body?.pos)yield g.body
    for(const c of g.traffic?.parked||[])if(c.rig?.visible!==false)yield c
  }
  const onPath=c=>strip.some(q=>{
    const p=site.world(q),dx=p.x-c.pos.x,dz=p.z-c.pos.z,k=cos(c.yaw),n=sin(c.yaw)
    return Math.abs(dx*k-dz*n)<c.w*.5+1.35&&Math.abs(dx*n+dz*k)<c.l*.5+1.35
  })
  // Is somebody within reach of the bumper? The driver looks along the way the
  // bus will take, and further when it goes fast.
  function inWay(l,speed){
    const reach=6.4+max(1.6,min(9,speed*speed/5))
    for(let k=5.6;k<=reach;k+=1.1){
      const p=site.world(pointAt(l+k,b))
      if(g.type==='foot'&&Math.abs(g.pos.y)<1&&hypot(p.x-g.pos.x,p.z-g.pos.z)<1.75)return true
      for(const c of standing()){
        const dx=p.x-c.pos.x,dz=p.z-c.pos.z
        if(Math.abs(dx)+Math.abs(dz)>9)continue
        const m=cos(c.yaw),n=sin(c.yaw)
        if(Math.abs(dx*m-dz*n)<c.w*.5+1.35&&Math.abs(dx*n+dz*m)<c.l*.5+.4)return true
      }
    }
    return false
  }
  // Play seconds of the bus itself. It keeps to the timetable, waits for
  // whoever is in front of it, and then runs late to the end of its way.
  function timeOf(t,dt){
    // A jump of the clock starts afresh. That the timetable goes on to the next
    // departure is none: a late bus finishes its way first.
    const goesOn=last>gone-1&&(t==null||t<comes)
    if(!goesOn&&(t==null||last===null||Math.abs(t-last)>dt*1.5+3))own=null
    if(!goesOn||own===null)last=t
    if(own===null){
      if(t==null||!busAt(t,s).shown){if(t==null||t<comes-1)off=null;return null}
      if(off!==null)return null
      const car=[...standing()].find(onPath)
      if(car&&t<shuts){
        off=t
        if(hypot(car.pos.x-g.pos.x,car.pos.z-g.pos.z)<90)g.alert?.('A car stands at the stop of the night bus  ·  It drove on without stopping',5)
        return null
      }
      own=t
    }
    else if(busAt(own,s).speed>.05||own>-.4&&own<.4){
      if(inWay(s.at,s.speed)){
        if(g.time-horn>7){horn=g.time;g.alert?.('The bus waits for you  ·  Step aside',2.4)}
        return own
      }
      own+=dt
    }
    else own+=dt
    if(own<comes||own>=gone){own=null;off=t;return null}
    return own
  }
  function guest(on){
    const list=g.traffic&&(g.traffic.guests??=[]),i=list?list.indexOf(body):-1
    if(on&&list&&i<0)list.push(body)
    else if(!on&&i>=0)list.splice(i,1)
  }
  const road=()=>g.city?.reservations
  function reserve(){
    if(claimed||!road()?.source)return
    claimed=true
    streets=edges.map(id=>g.city.segments.find(e=>e.id===id)).filter(Boolean)
    // Where nobody parks from an hour before: [street, from, to, side].
    const kerbs=[]
    for(const e of streets){
      let f=Infinity,q=-Infinity,side=0
      for(let l=halt-30;l<halt+10;l+=2){
        const p=site.world(pointAt(l,b)),u=p.x-e.start.x,v=p.z-e.start.z,k=(u*e.dx+v*e.dz)/e.length,w=(u*e.dz-v*e.dx)/e.length
        if(k<0||k>e.length||Math.abs(w)>e.width*.5)continue
        f=min(f,k);q=max(q,k);side=w
      }
      if(q>f)kerbs.push([e,f-3,q+3,side])
    }
    // Drivers go round the bus while it stands and while it moves.
    road().source('late-bus',()=>{
      if(due)for(const [e,f,q,side] of kerbs)road().claim('late-bus',e,side-1.8,side+1.8,f,q,0,'kerb')
      if(!shown||!bus)return
      const {x,z}=bus.position
      for(const e of streets){
        const dx=(e.end.x-e.start.x)/e.length,dz=(e.end.z-e.start.z)/e.length,p=x-e.start.x,q=z-e.start.z,l=p*dx+q*dz,side=p*dz-q*dx
        if(l<-2||l>e.length+2||Math.abs(side)>8)continue
        const sign=dx*-sin(bus.rotation.y)-dz*cos(bus.rotation.y)>0?1:-1
        road().claim('late-bus',e,side-1.6,side+1.6,l-6.6,l+6.6,sign*s.speed,'bus')
      }
    })
  }
  function release(){
    if(claimed){road()?.source('late-bus',null);claimed=false}
    if(bus){bus.removeFromParent();bus=null}
    guest(false);shown=due=false;own=last=off=null
  }
  return {
    // `t` as in nextBus, or null when there is no bus tonight.
    update(t,dt=0){
      due=t!=null&&t>-120
      if(due)reserve()
      t=timeOf(t,dt)
      const on=t!=null&&busAt(t,s).shown
      if(!on){if(shown){shown=false;bus.visible=false;guest(false)}return}
      if(!bus){
        if(!prepareVehicle('bus',false))return
        bus=createVehicle('bus',0x9c2b24,true);bus.name='Late campus bus'
        bus.userData.setPaint?.(0x9c2b24)
        bus.userData.setBusService?.({id:'campus',name:'Night Bus',bn:'রাতের বাস',from:'TSC',fromBn:'টিএসসি',to:'Mirpur 10',toBn:calls[3],via:'Nilkhet · Asad Gate · Shyamoli',viaBn:calls.slice(0,3).join(' · '),paint:0x9c2b24})
        scene.add(bus)
      }
      shown=bus.visible=true
      pointAt(s.at,a);pointAt(s.at+.6,b)
      const p=site.world(a),q=site.world(b)
      bus.position.set(p.x,.034,p.z);bus.rotation.y=atan2(p.x-q.x,p.z-q.z)
      body.rig=bus;body.pos=bus.position;body.yaw=bus.rotation.y;body.speed=s.speed;guest(true)
      bus.userData.setBusDoors?.(s.open);bus.userData.animate?.(s.speed,g.time,t<=0,0,0)
    },
    // Nobody walks through eleven metres of steel.
    blocked(x,z){
      if(!shown)return false
      const dx=x-bus.position.x,dz=z-bus.position.z,c=cos(bus.rotation.y),n=sin(bus.rotation.y)
      return Math.abs(dx*c-dz*n)<1.5&&Math.abs(dx*n+dz*c)<5.55
    },
    // Play seconds round its departure, as the people at the pole see it.
    get time(){return own},get shown(){return shown},get state(){return s},get body(){return bus},release
  }
}
