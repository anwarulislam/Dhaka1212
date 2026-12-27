// Cars of Gulshan 2 and Road 11 that belong to somebody: one that brings a boss
// to the tower, one that stops for a bag of food, those that stand in a yard,
// the one with a kitchen in its boot. All cars of a place are one instanced
// set (arrivals-fleet.js).
//
// A car that comes from the street uses the lane at the kerb like everybody
// else. It holds a short piece of that lane, moving with it, in the list of
// road-reservations.js, so the drivers of the game see it; it keeps its
// distance from whoever drives in front, and it waits for a gap before it goes
// back. Nothing ever stands still on the street, and a piece of lane that is
// not renewed is free again after a second and a half.
import * as T from 'three'
import {createFleet,fleetAhead} from './arrivals-fleet.js'
import {createWay} from './street-flow.js'

const {abs,atan2,cos,exp,hypot,max,min,sin,sqrt}=Math
const swing=v=>atan2(sin(v),cos(v))
export function createCars(w,{room=8}={}){
  const {g,root}=w,list=[],drives=[];let fleet=null,failed=false
  const lamps=new T.InstancedMesh(new T.BoxGeometry(.16,.09,.05),new T.MeshBasicMaterial({color:0xffa01e,toneMapped:false}),4)
  lamps.name='Hazard lights';lamps.count=0;lamps.visible=false;lamps.frustumCulled=false;root.add(lamps)
  const m=new T.Matrix4(),n=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),one=new T.Vector3(1,1,1)
  const add=c=>{const car={type:'sedan',x:0,z:0,yaw:0,ink:0xd8dad6,boot:0,door:0,brake:false,shown:true,...c};list.push(car);return car}
  function draw(){
    if(!fleet){
      // Their shapes are made on the way here. Whoever is quicker sees the cars
      // a moment later.
      if(failed||!list.some(c=>c.shown)||!fleetAhead())return
      try{fleet=createFleet(root,{room,shadow:!w.few})}catch(error){failed=true;console.error(error);return}
    }
    fleet.update(list.filter(c=>c.shown),{night:g.clock?.dark||0})
    // All four corners blink together: I am only here for a minute.
    const c=list.find(c=>c.shown&&c.hazard),on=!!c&&(g.time*1.45)%1<.52
    lamps.visible=on;lamps.count=0
    if(on){m.compose(v.set(c.x,.02,c.z),q.setFromEuler(e.set(0,c.yaw,0)),one);let i=0;for(const s of [-1,1])for(const [z,y] of [[-2.28,.62],[2.29,.76]])lamps.setMatrixAt(i++,n.makeTranslation(s*.76,y,z).premultiply(m));lamps.count=4;lamps.instanceMatrix.needsUpdate=true}
  }
  // Streets that a way touches, found once.
  function streets(way){
    const {segments,nearby}=g.city||{},out=[]
    if(!segments)return out
    const marks=[];for(let s=0;s<=way.length;s+=6){const p=way.at(s);marks.push(w.site.world([p.x,p.z]))}
    for(const s of nearby?[...nearby(w.site.x,w.site.z,230)].sort((a,b)=>a.id-b.id):segments){
      if(!s.length||min(s.start.x,s.end.x)>w.site.x+160||max(s.start.x,s.end.x)<w.site.x-160||min(s.start.z,s.end.z)>w.site.z+160||max(s.start.z,s.end.z)<w.site.z-160)continue
      if(marks.some(p=>{const [l,side]=measure(s,p);return l>0&&l<s.length&&abs(side)<s.width/2+.5}))out.push(s)
    }
    return out
  }
  const measure=(s,p)=>{const x=p.x-s.start.x,z=p.z-s.start.z;return [(x*s.dx+z*s.dz)/s.length,(x*s.dz-z*s.dx)/s.length]}
  // ---- one car that comes, stops where it is told and leaves again
  function drive(name,points,{pace=6.5,ink,body,long=2.4}={}){
    const way=createWay(points,1),car=body?Object.assign(body,{x:0,z:0,yaw:0,shown:false}):add({ink,shown:false}),a={},b={},roads=streets(way),owner=w.id+'-'+name
    const d={car,way,s:0,speed:0,on:false,goal:way.length,held:0,side:0,past:0,
      mark:p=>way.near(...p).s,
      start(s=0){d.s=s;d.speed=s?0:pace*.8;d.on=true;d.held=d.side=d.past=0;car.shown=true;Object.assign(car,{boot:0,door:0,hazard:false});lay();car.yaw=face()},
      stop(){d.on=false;car.shown=false;car.hazard=false},
      // Metres to whatever is in the way: a driver, the player, somebody else.
      ahead(){
        const p=w.site.world([car.x,car.z]),yaw=w.site.yaw+car.yaw,sx=sin(yaw),cx=cos(yaw),reach=long;let best=Infinity
        const see=(x,z,long,wide)=>{const dx=x-p.x,dz=z-p.z,f=-dx*sx-dz*cx,o=abs(dx*cx-dz*sx);if(f>0&&o<wide)best=min(best,f-reach-long)}
        for(const o of g.traffic?.drivers||[])if(o.active&&o.pos)see(o.pos.x,o.pos.z,2.6,1.9)
        // Round a parked car it goes on the side of the street, not of the kerb.
        d.pass=0
        for(const o of g.traffic?.parked||[]){
          const q=o.pos;if(!q)continue
          const dx=q.x-p.x,dz=q.z-p.z,f=-dx*sx-dz*cx,r=dx*cx-dz*sx
          if(f>-4.6&&f<15&&r+d.side>-2.2&&r+d.side<1.6)d.pass=max(d.pass,min(2.6,r+d.side+2.15))
          if(f>0&&abs(r)<1.55)best=min(best,f-reach-2.4)
        }
        if(g.pos&&!g.seat)see(g.pos.x,g.pos.z,g.type==='foot'?.6:2.6,g.type==='foot'?1.35:1.8)
        return best
      },
      // Nobody comes along the lane it is about to join.
      gap(s,back=17){
        const p=way.at(s,0,b),o=w.site.world([p.x,p.z]),q=way.at(min(way.length,s+4),0,a),r=w.site.world([q.x,q.z]),l=hypot(r.x-o.x,r.z-o.z)||1,dx=(r.x-o.x)/l,dz=(r.z-o.z)/l
        return !(g.traffic?.drivers||[]).some(c=>{if(!c.active||!c.pos)return false;const x=c.pos.x-o.x,z=c.pos.z-o.z,f=x*dx+z*dz;return f>-back&&f<9&&abs(x*dz-z*dx)<3})
      },
      update(dt,to=way.length){
        if(!d.on)return true
        d.goal=to;const left=max(0,to-d.s),free=d.ahead()
        // Brakes early enough for the mark and for whoever is in front; slow in
        // the bends of the forecourt.
        const p=way.at(d.s,0,a),q=way.at(min(way.length,d.s+5),0,b),bend=abs(swing(q.yaw-p.yaw)),easy=bend>.12?2.6:pace
        const aim=min(easy,sqrt(2*1.7*max(0,left-.05)),free<Infinity?max(0,(free-.7)*.8):pace)
        d.speed+=(aim-d.speed)*(1-exp(-dt*(aim<d.speed?4.5:.9)));car.brake=aim<d.speed-.15||d.speed<.1
        d.side+=max(-dt*1.1,min(dt*1.4,(d.pass||0)-d.side))*min(1,d.speed+.25);d.held=d.speed<.2&&left>1?d.held+dt:0
        d.s=min(to,d.s+d.speed*dt);lay()
        car.yaw+=swing(face()-car.yaw)*(1-exp(-dt*9))
        if(left<.08)d.speed=0
        return left<.12
      },
      claim(roadsOf){
        if(!d.on||!roadsOf)return
        const p=w.site.world([car.x,car.z]),yaw=w.site.yaw+car.yaw
        for(const s of roads){
          const [l,side]=measure(s,p)
          if(l<-2||l>s.length+2||abs(side)>s.width/2+1)continue
          const along=(s.dx*-sin(yaw)-s.dz*cos(yaw))>0?1:-1
          roadsOf.claim(owner,s,side-(body?.7:1.2),side+(body?.7:1.2),l-long-.7,l+long+.7,along*d.speed,'car')
        }
      },
      end(){g.city?.reservations?.source?.(owner,null);g.city?.reservations?.release?.(owner)}
    }
    // Two points of the car on its line, so it does not turn on a coin.
    const face=()=>{const p=way.at(max(0,d.s-1.3),0,a),x=p.x,z=p.z,r=way.at(min(way.length,d.s+1.3),0,b);return atan2(x-r.x,z-r.z)}
    function lay(){const p=way.at(d.s,d.side,a);car.x=p.x;car.z=p.z}
    // Nobody parks in the part of the kerb lane that is needed to get in and out.
    const kerbs=[]
    if(!body)for(const s of roads){
      let lo=Infinity,hi=-Infinity,side=0,n=0
      for(let k=0;k<=way.length;k+=2){const p=way.at(k,0,a);if(abs(p.x)>48)continue;const [l,o]=measure(s,w.site.world([p.x,p.z]));if(l<0||l>s.length||abs(o)>s.width/2)continue;lo=min(lo,l);hi=max(hi,l);side+=o;n++}
      if(n>2)kerbs.push([s,lo,hi,side/n])
    }
    g.city?.reservations?.source?.(owner,()=>{for(const [s,lo,hi,side] of kerbs)g.city.reservations.claim(owner,s,side-1.7,side+1.7,lo,hi,0,'kerb');d.claim(g.city.reservations)})
    drives.push(d)
    return d
  }
  return {add,drive,list,draw,
    // Beside the middle line of a car, in its own frame: +x to its right.
    beside(c,x,z){const s=sin(c.yaw),k=cos(c.yaw);return [c.x+k*x+s*z,c.z-s*x+k*z]},
    blocked(u,v){
      for(const c of list){
        const x=u-c.x,z=v-c.z;if(!c.shown||abs(x)>2.8||abs(z)>2.8)continue
        const s=sin(c.yaw),k=cos(c.yaw);if(abs(x*k-z*s)<1.12&&abs(x*s+z*k)<2.5)return true
      }
      return false
    },
    dispose(){for(const d of drives)d.end();fleet?.dispose();lamps.removeFromParent();lamps.geometry.dispose();lamps.material.dispose();lamps.dispose()}}
}
