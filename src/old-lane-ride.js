// Things on wheels in the old lanes, as numbers: two cycle rickshaws that meet
// in the narrow place of the goldsmiths' lane and have to agree on who goes
// first, and the handcart that brings bales to Chawk. Nothing is drawn here.
//
// A driver never starts or goes on while the player stands in front. No place on
// the way is ever closed for good: there is room for a person beside a rickshaw
// everywhere, and who has waited long enough rolls back and lets the player by.
import {createWay,yawOf} from './street-flow.js'
import {rng} from './human-geometry.js'

const {abs,cos,exp,hypot,max,min,sin,PI}=Math

// A line for something with two axles. The body hangs between two points of
// it, so it cuts its corners the way wheels do.
export function createTrack(points,reach=.65,ground=()=>0){
  const way=createWay(points,0),a={},b={},n=Math.ceil(way.length/.5)
  const heights=Array.from({length:n+1},(_,i)=>{const p=way.at(i*way.length/n);return ground(p.x,p.z)})
  // Beyond the last point it goes straight on.
  const axle=(s,out)=>{way.at(s,0,out);const over=max(0,s-way.length);out.x+=out.dx*over;out.z+=out.dz*over}
  return {way,length:way.length,points,
    // At the start the hind axle stands on the first point. Where another line
    // starts at the last point, this is the same place.
    end:way.length+reach/2,
    place(s,out){
      axle(s-reach,a);axle(s+reach,b)
      out.x=(a.x+b.x)/2;out.z=(a.z+b.z)/2;out.yaw=yawOf(b.x-a.x,b.z-a.z)
      const t=min(n,max(0,s/way.length*n)),i=min(n-1,Math.floor(t))
      out.y=heights[i]+(heights[i+1]-heights[i])*(t-i)
      return out
    },
    s:(x,z)=>way.near(x,z).s}
}
// How deep a point lies inside a body, in metres. Below 0 it is outside.
// Whoever squeezes past a wheel turns sideways, so a shoulder is enough room.
export function depth(body,x,z,pad=.18){
  const dx=x-body.x,dz=z-body.z,s=sin(body.yaw),c=cos(body.yaw)
  return min(body.wide+pad-abs(dx*c-dz*s),body.long+pad-abs(dx*s+dz*c))
}
// Is somebody in front? `dir` -1 looks behind.
export function inFront(body,dir,x,z,room=1.5,side=.36){
  const dx=x-body.x,dz=z-body.z,s=sin(body.yaw),c=cos(body.yaw),along=(-dx*s-dz*c)*dir
  return along>0&&along<body.long+room&&abs(dx*c-dz*s)<body.wide+side
}
// In a bend the tail swings out and the nose cuts in. Does the next metre bring
// the body over somebody who stands beside it?
const probe={}
export function sweeps(track,body,dir,x,z){
  if(hypot(x-body.x,z-body.z)>3)return false
  const now=depth(body,x,z,0);probe.wide=body.wide;probe.long=body.long
  for(let k=.3;k<1.1;k+=.35){track.place(body.s+dir*k,probe);const d=depth(probe,x,z,0);if(d>-.16&&d>now+.01)return true}
  return false
}
// May the player step from one point to the other? Somebody who already
// overlaps with a wheel may always step out of it and along it.
export function bars(body,x,z,px,pz,pad=.18){
  const to=depth(body,x,z,pad)
  return to>0&&to>max(0,depth(body,px,pz,pad))+1e-4
}
// The shafts and the bar between a cart and the man `p` who holds it. Without
// them there is a gap just wide enough to get caught in.
const pole={x:0,z:0,yaw:0,wide:.12,long:0}
export function shafts(body,p,x,z,px,pz){
  const a=p.x-body.x,b=p.z-body.z
  pole.x=body.x+a/2;pole.z=body.z+b/2;pole.yaw=Math.atan2(a,b);pole.long=max(0,hypot(a,b)/2-.18)
  return bars(pole,x,z,px,pz)
}

// ---- the narrow place ------------------------------------------------------
// In the frame of the goldsmiths' lane. West is +v. One line leads in from
// each street and ends where the other one starts. Round the bend the points
// were searched for: 8 cm to every wall and as much room beside as possible.
const west=[-3.2,22.6],east=[5,-21.7]
export const jamPaths={
  west:[west,[.4,22.6],[1.75,22.05],[2.4,20.8],[2.4,9.2],[2.46,7.7],[2.1,5.9],[.91,2.96],[.2,1.49],[.01,.21],[-.05,-.99],[-.01,-2.46],[-.1,-3.9],[-.5,-5.6],[-.82,-7.6],[-.88,-9],[-.88,-16.4],[-.7,-18.6],[.1,-21.5],[1.6,-23.7],[3.4,-24.3],[6.5,-24.2],[7.8,-23.7],[8.3,-22.9],[7.8,-22.1],[6.7,-21.7],east],
  east:[east,[2.6,-21.7],[1.1,-21.5],[.32,-20.3],[.3,-18.4],[.42,-16],[.42,-8.4],[.2,-6.4],[.01,-4.67],[-.06,-2.57],[-.05,-.9],[.06,.65],[.36,1.96],[1.13,3.14],[2.72,6.17],[3.36,7.53],[3.92,9.2],[3.92,20.6],[3.55,22.7],[2.3,24.15],[.4,25],[-5.6,25],[-6.9,24.6],[-7.4,23.8],[-6.9,23],[-5.8,22.6],west]
}
// Where each of them stops in front of the other, where the one who gives in
// waits, and how far he goes as long as nobody has come in from the other side.
const marks={west:{meet:[.3,1.75],back:[2.4,12.2],early:[2.4,9.4]},east:{meet:[.06,-1.95],back:[.42,-11.2],early:[.42,-8.6]}}

export function createJam({ground,seed=5,first=12,on={}}={}){
  const dice=rng(seed)
  const sides=Object.fromEntries(['west','east'].map(k=>{
    const track=createTrack(jamPaths[k],.65,ground)
    return [k,{track,meet:track.s(...marks[k].meet),back:track.s(...marks[k].back),early:track.s(...marks[k].early)}]
  }))
  const cars=['west','east'].map((from,i)=>{
    const c={i,from,s:0,v:0,want:0,held:0,ring:0,give:0,mark:0,left:0,room:0,wide:.62,long:1.32,x:0,y:0,z:0,yaw:0}
    sides[from].track.place(0,c);return c
  })
  let phase='rest',left=first,yields=0,rounds=0,bell=0,past=0
  const line=c=>sides[c.from],other=c=>cars[1-c.i]
  // The driver has waited long enough: three metres back, or as far as it takes
  // to open the way beside both rickshaws, unless somebody is behind him. There
  // he waits a while for the player to walk past. The one who was giving way
  // has the other one behind him, so that one rolls back as well.
  function wave(c,dir){
    const {track}=line(c),o=other(c),p={},follows=phase==='back'&&c===cars[yields];let s=c.s,n=0
    do{s-=dir*.4;n+=.4;track.place(s,p)}while(n<3.2||!follows&&n<10&&hypot(p.x-o.x,p.z-o.z)<4.4)
    c.held=0;c.give=1;c.left=9;c.room=n+3.5;c.mark=min(track.end,max(0,s));on.wave?.(c)
    if(!follows)return
    const q={};let t=o.s
    do{t-=.4;line(o).track.place(t,q)}while(t>0&&hypot(p.x-q.x,p.z-q.z)<4.9)
    o.held=0;o.give=1;o.left=9;o.room=o.s-t+3.5;o.mark=max(0,t)
  }
  function yieldTo(you,c,back,dt,clear){
    if(c.give===2){
      if((c.left-=dt)<=0||c.left<8&&!(you&&inFront(c,-back,you[0],you[1],c.room,.5)))c.give=0
      return
    }
    const o=other(c),dx=o.x-c.x,dz=o.z-c.z,s=sin(c.yaw),k=cos(c.yaw),behind=(-dx*s-dz*k)*back,far=max(0,(c.mark-c.s)*back)
    const tight=you&&(inFront(c,back,you[0],you[1])||sweeps(line(c).track,c,back,you[0],you[1]))||behind>0&&behind<c.long+o.long+.4&&abs(dx*k-dz*s)<c.wide+o.wide
    c.v+=((tight?0:min(.8,.2+far,clear?.(c,back)??1))-c.v)*(1-exp(-dt*5))
    const step=min(far,c.v*dt)
    c.s+=back*step;c.turn=back;line(c).track.place(c.s,c)
    if(tight&&o.give!==1||far-step<.02){c.give=2;c.v=0}
  }
  // Towards a mark at walking pace, gently off and on, never into the player.
  // `clear` is the pace in m/s that the people in front allow.
  function drive(c,to,speed,dt,you,clear){
    const dir=to>=c.s?1:-1,far=abs(to-c.s)
    if(c.give){yieldTo(you,c,-dir,dt,clear);return false}
    const stop=you&&(inFront(c,dir,you[0],you[1])||sweeps(line(c).track,c,dir,you[0],you[1]))
    let want=stop?0:min(speed,.35+far*1.1)
    if(want&&clear)want=min(want,clear(c,dir))
    // Whoever has walked right up to the wheels wants to get past, and does not
    // have to wait as long as somebody who only stands about.
    const near=stop&&depth(c,you[0],you[1],0)>-.5
    c.held=stop?c.held+dt*(near?4:1):max(0,c.held-2*dt)
    if(c.held>6.5)wave(c,dir)
    c.v+=(want-c.v)*(1-exp(-dt*(want<c.v?9:2.6)))
    if(stop&&c.v<.05)c.v=0
    const step=min(far,c.v*dt)
    c.s+=dir*step;c.turn=dir
    line(c).track.place(c.s,c)
    if(c.held>2.5&&!near&&(c.ring-=dt)<=0){c.ring=3.4;on.bell?.(c);on.please?.(c)}
    if(far-step<.02){c.v=0;return true}
    return false
  }
  return {cars,paths:sides,
    get phase(){return phase},get rounds(){return rounds},get yields(){return cars[yields]},
    // `open` is false at night and while the street is shut: they stay put.
    update(dt,you,open=true,clear){
      if(phase==='rest'){
        if(open&&(left-=dt)<=0){phase='come';for(const c of cars)c.there=false;on.start?.()}
        return
      }
      if(phase==='come'){
        for(const c of cars){
          // Nobody plugs the narrow place while the other one is still held up
          // in the street.
          const o=other(c),alone=o.s<line(o).early-.6,home=drive(c,alone?line(c).early:line(c).meet,1.25,dt,you,clear)
          c.there=home&&!alone
          if(!c.there&&line(c).meet-c.s<5&&!c.rang){c.rang=true;on.bell?.(c)}
        }
        if(cars.every(c=>c.there)){phase='argue';left=6+3*dice();bell=.4;on.argue?.(cars)}
      }else if(phase==='argue'){
        if((bell-=dt)<=0){bell=1.3+1.4*dice();on.bell?.(cars[dice()<.5?0:1])}
        if((left-=dt)<=0){phase='back';on.give?.(cars[yields])}
      }else if(phase==='back'){
        const c=cars[yields],o=other(c)
        // The other one follows slowly, at a distance.
        const back=drive(c,line(c).back,.62,dt,you,clear)
        if(o.give||hypot(o.x-c.x,o.z-c.z)>4.9)drive(o,line(o).track.end,.7,dt,you,clear);else o.v=0
        if(back){phase='pass';on.pass?.(o)}
      }else if(phase==='pass'){
        const c=cars[yields],o=other(c)
        const home=drive(o,line(o).track.end,1.15,dt,you,clear)
        // Behind the one who waited there is room again.
        const dx=o.x-c.x,dz=o.z-c.z,ahead=-dx*sin(c.yaw)-dz*cos(c.yaw)
        if(ahead<-(c.long+o.long+.35)||home){phase='on';past=home?1:0}
      }else if(phase==='on'){
        const c=cars[yields],o=other(c)
        if(!past&&drive(o,line(o).track.end,1.3,dt,you,clear))past=1
        const home=drive(c,line(c).track.end,1.3,dt,you,clear)
        if(past&&home){
          for(const q of cars){q.from=q.from==='west'?'east':'west';q.s=0;q.v=0;q.rang=false}
          phase='rest';left=32+38*dice();yields=1-yields;rounds++;on.end?.()
        }
      }
    }}
}

// ---- the handcart ----------------------------------------------------------
// In the frame of the wholesale lane: from Haji Ballu Road (-v) through the bay
// under the rope to Water Works Road and back. At both ends it turns on its
// two wheels, with the puller in front and the pusher behind walking round. It
// waits short of the pavement, where the city walks, and beside the way of the
// people who turn the corner.
export const cartPath=[[4.3,-26.4],[4.3,-13.8],[4.05,-12.4],[3.15,-10.9],[1.6,-9.8],[.9,-8.6],[.98,-7],[1.72,-4.6],[1.95,-2.6],[1.95,6.4],[2.19,8.6],[2.19,12],[1.8,14.4],[1.15,17.2],[.62,19.4],[.4,21.2],[.08,22.7],[-.62,24.4],[-1.5,26.5]]
const crewAt=[['puller',1.74],['pusher',-1.62]]
// It starts at the end where the player is not.
export function createCart({ground,seed=9,first=4,you,on={}}={}){
  const dice=rng(seed),track=createTrack(cartPath,.7,ground),ends=[3.2,track.length-2.28],bay=track.s(.9,-8.6)
  // `lifts` is true while they put something on it or take it off, `pace` how
  // many seconds a full load takes them.
  const c={s:ends[0],dir:1,v:0,x:0,y:0,z:0,yaw:0,wide:.55,long:1.16,load:0,lifts:false,pace:13,held:0,ring:0,roll:0,puller:{x:0,z:0,yaw:0},pusher:{x:0,z:0,yaw:0}}
  let phase='load',left=first+14,from=0,spin=0,at={}
  const crew=dt=>{
    for(const [k,far] of crewAt){
      const p=c[k];let yaw
      if(phase==='turn'){p.x=c.x-sin(c.yaw)*far;p.z=c.z-cos(c.yaw)*far;yaw=c.yaw+PI/2*(far>0?1:-1)}
      // For the boxes both turn to the cart.
      else{track.way.at(c.s+far*c.dir,0,at);p.x=at.x;p.z=at.z;yaw=c.lifts?yawOf(c.x-p.x,c.z-p.z):at.yaw+(c.dir<0?PI:0)}
      const turn=yaw-p.yaw,d=turn-2*PI*Math.round(turn/(2*PI));p.yaw+=max(-5*dt,min(5*dt,d))
    }
  }
  const lay=dt=>{track.place(c.s,c);if(c.dir<0)c.yaw+=PI;crew(dt)}
  lay(9)
  if(you&&Math.hypot(you[0]-c.x,you[1]-c.z)<4){c.s=ends[1];c.dir=-1;lay(9)}
  function drive(to,speed,dt,you,clear){
    const far=abs(to-c.s),stop=you&&(inFront(c,1,you[0],you[1],2.4)||sweeps(track,c,c.dir,you[0],you[1]))
    let want=stop?0:min(speed,.3+far*.9)
    if(want&&clear)want=min(want,clear(c,1))
    c.held=stop?c.held+dt:0
    c.v+=(want-c.v)*(1-exp(-dt*(want<c.v?7:2)))
    if(stop&&c.v<.05)c.v=0
    const step=min(far,c.v*dt);c.s+=c.dir*step;c.roll+=step/.42
    lay(dt)
    if(c.held>1.2&&(c.ring-=dt)<=0){c.ring=7;on.shout?.(c)}
    if(far-step<.02){c.v=0;return true}
    return false
  }
  return {body:c,track,ends,bay,
    get phase(){return phase},
    update(dt,you,open=true,clear){
      c.lifts=phase==='load'&&c.load<1&&open||(phase==='drop'||!open&&phase==='load')&&c.load>0
      if(phase==='load'||phase==='drop')crew(dt)
      if(phase==='load'){
        // Comes to a stop here for the night, empty.
        if(!open){c.pace=6;c.load=max(0,c.load-dt/c.pace);left=max(left,8);return}
        c.pace=13;c.load=min(1,c.load+dt/c.pace)
        if((left-=dt)<=0&&c.load>=1){phase='go';on.go?.(c)}
      }else if(phase==='go'){
        // Goods for the store go up on the rope; the way back is for the other street.
        const stop=c.dir>0&&c.load>0?bay:ends[c.dir>0?1:0]
        if(drive(stop,c.load?1:1.25,dt,you,clear)){
          if(stop===bay){phase='drop';left=0;on.stop?.(c)}
          else if(c.dir<0){phase='drop';left=0}
          else{phase='turn';from=c.yaw;spin=0}
        }
      }else if(phase==='drop'){
        c.pace=c.dir>0?34:9;c.load=max(0,c.load-dt/c.pace)
        if(!c.load&&(left+=dt)>2){
          if(c.dir>0)phase='go';else{phase='turn';from=c.yaw;spin=0}
        }
      }else if(phase==='turn'){
        // Waits when somebody stands inside the circle.
        const close=you&&Math.hypot(you[0]-c.x,you[1]-c.z)<2.3
        if(!close)spin=min(1,spin+dt/6.5)
        c.yaw=from+PI*spin;crew(dt)
        if(spin>=1){c.dir=-c.dir;phase='load';left=10+16*dice();lay(dt)}
      }
    }}
}
