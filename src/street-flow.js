// Ways that people walk along: a lane, a pavement, the path from a door to a
// waiting car. A place on a way is two numbers, metres along its middle line
// and metres to the right of it, so nobody leaves the corridor whatever the
// crowd around them does. Nothing is drawn here. The travellers are persons of
// street-crowd.js, or anything else with x, z and yaw, such as a handcart.
//
//   const way=createWay([[x,z],…],half)     half: metres to either side, one
//                                           number or one for every point
//   const flow=createFlow(way,{stops:[{s,o,yaw,rest:'talk',time:[6,14],odds:.3}]})
//   const m=flow.add(person,{s,dir:1,speed:1.2,end:'turn'})
//   flow.add(cart,{s,wide:.5,long:1.2,solid:true,crew:[{p:pusher,ahead:-1.5}]})
//   flow.update(dt,[x,z])                   the player, in the same frame
//   flow.blocks(x,z)                        solid things in the player's way
//
// Everybody keeps left, slows down behind somebody slower, goes round whoever
// stands there and makes room for the player. `end` says what happens at the
// end of the way: 'turn' walks back, 'loop' starts again at the other end, and
// a function takes over, or returns nothing to let go of the traveller.
import {rng} from './human-geometry.js'

const {abs,atan2,cos,exp,floor,hypot,max,min,sin,sign}=Math
const clamp=(v,a,b)=>min(b,max(a,v)),swing=v=>atan2(sin(v),cos(v))
export const yawOf=(dx,dz)=>atan2(-dx,-dz)

export function createWay(points,half=1.2,{closed=false}={}){
  const list=closed?[...points,points[0]]:points,n=list.length,marks=[0],dirs=[],normals=[]
  const wide=i=>typeof half==='number'?half:half[i%half.length]
  for(let i=1;i<n;i++){
    const dx=list[i][0]-list[i-1][0],dz=list[i][1]-list[i-1][1],l=hypot(dx,dz)||1e-6
    marks.push(marks[i-1]+l);dirs.push([dx/l,dz/l])
  }
  // The right-hand side at a corner is shared by both of its legs.
  for(let i=0;i<n;i++){
    const a=dirs[i-1]||(closed?dirs[n-2]:dirs[0]),b=dirs[i]||(closed?dirs[0]:dirs[n-2])
    let x=-(a[1]+b[1]),z=a[0]+b[0];const l=hypot(x,z)
    if(l<.05){x=-a[1];z=a[0]}else{x/=l;z/=l}
    const stretch=min(1.5,1/max(.2,x*-a[1]+z*a[0]))
    normals.push([x*stretch,z*stretch])
  }
  const length=marks[n-1],turn=2.4
  function leg(s){
    let a=0,b=n-2
    while(a<b){const m=(a+b+1)>>1;if(marks[m]<=s)a=m;else b=m-1}
    return a
  }
  const wrap=s=>closed?((s%length)+length)%length:clamp(s,0,length)
  // Straight across, and only near a corner more and more along its bisector.
  function across(i,s,out){
    const l=marks[i+1]-marks[i],near=min(turn,l/2),a=s-marks[i],b=marks[i+1]-s,[dx,dz]=dirs[i]
    const corner=a<b?normals[i]:normals[i+1],t=min(1,min(a,b)/near)
    out.rx=corner[0]+(-dz-corner[0])*t;out.rz=corner[1]+(dx-corner[1])*t
    return out
  }
  return {
    points,length,closed,wrap,
    half(s){s=wrap(s);const i=leg(s),t=(s-marks[i])/(marks[i+1]-marks[i]);return wide(i)+(wide(i+1)-wide(i))*t},
    at(s,o=0,out={}){
      s=wrap(s)
      const i=leg(s),t=(s-marks[i])/(marks[i+1]-marks[i]),[ax,az]=list[i],[bx,bz]=list[i+1]
      across(i,s,out)
      out.x=ax+(bx-ax)*t+out.rx*o;out.z=az+(bz-az)*t+out.rz*o
      out.dx=dirs[i][0];out.dz=dirs[i][1];out.yaw=yawOf(out.dx,out.dz)
      return out
    },
    // The nearest place on the way: metres along, metres to the right, distance.
    near(x,z){
      let best=null
      for(let i=0;i<n-1;i++){
        const [ax,az]=list[i],[dx,dz]=dirs[i],l=marks[i+1]-marks[i],t=clamp((x-ax)*dx+(z-az)*dz,0,l)
        const ex=x-ax-dx*t,ez=z-az-dz*t,d=hypot(ex,ez)
        if(!best||d<best.d)best={s:marks[i]+t,o:sign(ex*-dz+ez*dx)*d,d}
      }
      return best
    }
  }
}

export function createFlow(way,{stops=[],seed=7,look=3}={}){
  const list=[],dice=rng(seed),at={}
  for(const s of stops)s.by=null
  const right=m=>m.o*m.dir                              // seen by the traveller
  function add(p,{s=0,dir=1,speed=1.2,wide=.27,long=wide,keep,end='turn',crew=[],solid=false,shy=0,...rest}={}){
    const m={p,s,dir,want:speed,v:speed,wide,long,end,crew,solid,shy,stop:null,wait:0,dead:0,...rest}
    // Left of the middle, but not everybody in single file.
    m.keep=keep??-(.18+.62*dice())
    m.o=rest.o??m.keep*max(0,way.half(s)-wide)*dir
    put(m,0,true);list.push(m)
    return m
  }
  function remove(m){
    const i=list.indexOf(m)
    if(i<0)return false
    if(m.stop){m.stop.by=null;m.stop=null}
    list.splice(i,1)
    return true
  }
  function put(m,dt,now=false){
    const {p}=m,x=p.x,z=p.z
    way.at(m.s,m.o,at)
    p.x=at.x;p.z=at.z
    let want=m.dir>0?at.yaw:at.yaw+Math.PI
    if(m.stop&&m.wait>0)want=m.stop.yaw??want
    else if(!now&&dt>0){
      // Look where you go, also when stepping aside.
      const dx=p.x-x,dz=p.z-z
      if(hypot(dx,dz)>.25*dt)want=m.long>m.wide*1.5?want+clamp(swing(yawOf(dx,dz)-want),-.35,.35):yawOf(dx,dz)
    }
    p.yaw=now?want:p.yaw+swing(want-p.yaw)*(1-exp(-dt*(m.solid?3:7)))
    for(const c of m.crew){
      const a=c.ahead||0,b=c.right||0,s=sin(p.yaw),k=cos(p.yaw)
      c.p.x=p.x-s*a+k*b;c.p.z=p.z-k*a-s*b;c.p.yaw=p.yaw+(c.yaw||0)
    }
  }
  const apart=(a,b)=>{
    let d=b.s-a.s
    if(way.closed){if(d>way.length/2)d-=way.length;else if(d<-way.length/2)d+=way.length}
    return d
  }

  // Somebody or something ahead: slow down, and pass where there is room.
  function mind(m,aim,ds,o,wide,long,theirs,opposite,reach){
    const gap=ds-m.long-long,beside=m.wide+wide+.07,mine=right(m),other=o*m.dir
    if(ds<-(m.long+long)*.6||gap>reach||abs(other-mine)>=beside)return aim
    if(theirs>m.want-.06&&!opposite)return aim
    const room=max(0,way.half(m.s)-m.wide)
    const left=other-beside,rightward=other+beside
    // Two people who meet both keep left.
    const a=left>=-room-.02?abs(left-mine)+(opposite?0:.12):Infinity
    const b=rightward<=room+.02?abs(rightward-mine)+(opposite?.3:0):Infinity
    const hold=max(0,theirs+max(0,gap)*1.6)
    if(a===Infinity&&b===Infinity){m.pace=min(m.pace,hold);return clamp(mine<other?-room:room,-room,room)}
    m.pace=min(m.pace,max(hold,gap>.05?.35:.12))
    return clamp(a<=b?left:rightward,-room,room)
  }

  function update(dt,player=null){
    if(!list.length||dt<=0)return
    for(let i=1;i<list.length;i++){                       // nearly in order already
      const m=list[i];let k=i-1
      while(k>=0&&list[k].s>m.s){list[k+1]=list[k];k--}
      list[k+1]=m
    }
    const n=list.length,you=player?way.near(player[0],player[1]):null
    if(you&&you.d>way.half(you.s)+1.4)you.d=Infinity
    for(let i=0;i<n;i++){
      const m=list[i]
      m.pace=m.want
      if(m.stop){visit(m,dt);continue}
      if(m.wait>0){m.wait-=dt;m.v=0;continue}
      const room=max(0,way.half(m.s)-m.wide)
      let aim=m.keep*room,q
      for(let k=1;k<n;k++){
        const at=i+k*m.dir
        if(!way.closed&&(at<0||at>=n))break
        q=list[((at%n)+n)%n]
        const ds=apart(m,q)*m.dir
        if(ds>look+q.long||ds<0)break
        if(q.aside)continue
        const opposite=q.dir!==m.dir,theirs=q.v*(opposite?-1:1)
        const next=mind(m,aim,ds,q.o,q.wide,q.long,theirs,opposite,look*(opposite?1:.62))
        if(next!==aim){aim=next;break}
      }
      if(you&&you.d<Infinity){
        const ds=apart(m,you)*m.dir
        aim=mind(m,aim,ds,you.o,m.solid?.42:.4,.36,0,false,1.9)
      }
      const drift=clamp(aim-right(m),-1,1)
      // Sidesteps are quick in front of the player and lazy otherwise.
      m.side=(m.side||0)+(clamp(drift*3.4,-.85,.85)*(m.solid?.35:1)-(m.side||0))*(1-exp(-dt*6))
      m.o+=m.side*m.dir*dt;hold(m)
      m.v+=(m.pace-m.v)*(1-exp(-dt*(m.pace<m.v?7:3)))
      const before=m.s
      m.s+=m.v*dt*m.dir
      m.dead=m.v<.08?m.dead+dt:0
      consider(m,before)
    }
    settle(you,min(.05,1.3*dt))
    for(let i=list.length;i--;){
      const m=list[i]
      if(!way.closed&&(m.s<0&&m.dir<0||m.s>way.length&&m.dir>0)&&!m.stop){
        if(typeof m.end==='function'){if(!m.end(m)){list.splice(i,1);continue}}
        else if(m.end==='loop'){m.s=m.dir>0?0:way.length;put(m,0,true);continue}
        else{m.s=clamp(m.s,0,way.length);m.dir=-m.dir;m.wait=.6+2.4*dice();m.v=0}
      }else if(way.closed)m.s=way.wrap(m.s)
      put(m,dt)
    }
  }
  // A shop, a stall or a friend beside the way.
  function consider(m,before){
    if(m.solid||m.crew.length||m.busy)return
    for(const stop of stops){
      if(stop.by||stop.shut||stop===m.last)continue
      const mark=stop.s-m.dir*1.4
      if((before-mark)*(m.s-mark)>0||before===m.s)continue
      if(stop.who&&!stop.who(m)||dice()>(stop.odds??.25))continue
      stop.by=m;m.stop=stop;m.wait=0
      return
    }
  }
  function visit(m,dt){
    const {stop}=m,ds=stop.s-m.s,off=stop.o-m.o,d=hypot(ds,off)
    if(m.wait>0){
      m.v=0;m.aside=abs(stop.o)>way.half(m.s)-m.wide
      if((m.wait-=dt)>0&&!stop.shut)return
      m.wait=0;m.aside=false;m.out=true;m.last=stop;stop.by=null;m.stop=null;m.side=0
      m.p.rest=m.usual;stop.left?.(m)
      if(stop.turns&&dice()<stop.turns)m.dir=-m.dir
      return
    }
    if(d<.05){
      const [a,b]=stop.time||[6,14]
      m.wait=a+(b-a)*dice();m.usual=m.p.rest;m.p.rest=stop.rest||m.p.rest;stop.met?.(m)
      return
    }
    const step=min(d,min(m.want,1)*dt)
    m.s+=ds/d*step;m.o+=off/d*step;m.v=step/dt
  }
  // Nobody stands inside anybody. The heavier one stays where it is.
  function settle(you,most){
    const n=list.length
    for(let i=0;i<n;i++){
      const a=list[i]
      for(let k=i+1;k<n;k++){
        const b=list[k],ds=apart(a,b)
        if(abs(ds)>a.long+b.long){if(ds>2.6)break;continue}
        if(a.aside||b.aside||a.stop&&!a.wait||b.stop&&!b.wait)continue
        const across=b.o-a.o,over=a.wide+b.wide-abs(across)
        if(over<=0)continue
        const heavyA=a.solid||a.wait>0,heavyB=b.solid||b.wait>0,share=heavyA===heavyB?.5:heavyA?0:1,way1=across>=0?1:-1
        a.o-=way1*min(most,over*share);b.o+=way1*min(most,over*(1-share))
        hold(a);hold(b)
        // No room side by side: whoever is behind waits.
        const left=a.wide+b.wide-abs(b.o-a.o)
        if(left>.02){
          const back=min(most,(a.long+b.long-abs(ds))*.5)
          if(!heavyA)a.s-=back*(heavyB?1:.5);if(!heavyB)b.s+=back*(heavyA?1:.5)
        }
      }
      if(you&&you.d<Infinity&&!a.solid&&!a.wait&&!a.stop){
        const ds=apart(a,you),across=a.o-you.o,close=a.wide+.3
        if(hypot(ds,across)<close){
          const wanted=Math.sqrt(max(0,close*close-ds*ds)),room=way.half(a.s)-a.wide
          let to=you.o+(across>=0?wanted:-wanted)
          if(abs(to)>room)to=you.o+(across>=0?-wanted:wanted)
          a.o+=clamp(to-a.o,-most,most);hold(a)
        }
      }
    }
  }
  // Whoever comes back from a shop front is still outside for a moment.
  const hold=m=>{
    if(m.stop)return
    const room=max(0,way.half(m.s)-m.wide)
    if(m.out&&abs(m.o)>room)return
    m.out=false;m.o=clamp(m.o,-room,room)
  }

  return {way,list,stops,add,remove,update,
    blocks(x,z,pad=.28){
      for(const {solid,p,wide,long} of list){
        if(!solid)continue
        const dx=x-p.x,dz=z-p.z,s=sin(p.yaw),c=cos(p.yaw)
        if(abs(dx*c-dz*s)<wide+pad&&abs(-dx*s-dz*c)<long+pad)return true
      }
      return false
    },
    clear(){for(const s of stops)s.by=null;list.length=0},
    get size(){return list.length}}
}

// One person with a path of points, for scenes that are not a stream of
// people. Give them p.path=[[x,z],…] and call this every frame. True once
// they have arrived; then they turn to p.face, if there is one.
export function walk(p,dt,speed=1.24){
  if(p.path?.length){
    let left=speed*(p.hurry||1)*dt
    while(left>0&&p.path.length){
      const [x,z]=p.path[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
      if(d<=left){p.x=x;p.z=z;left-=d;p.path.shift();continue}
      p.x+=dx/d*left;p.z+=dz/d*left;left=0
      p.yaw+=swing(yawOf(dx,dz)-p.yaw)*(1-exp(-dt*7))
    }
    if(p.path.length)return false
    p.path=null
  }
  if(p.face!==undefined&&p.face!==null)p.yaw+=swing(p.face-p.yaw)*(1-exp(-dt*5))
  return true
}
