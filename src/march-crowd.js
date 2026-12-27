// Who walks where. Thirty-six people: two carry the banner in front, one leads
// a few steps ahead of it, the others follow about four abreast, and the last
// two are the marshals who keep the traffic behind them. Every place
// follows from the clock alone, so the same minute always looks the same. What
// people do about a car or the player in their way is added by march-walkers.js.
import {strip} from './march-route.js'
import {times,stops,covered,pace} from './march-clock.js'

export const size=36
const {PI,sin,cos,min,max,abs,hypot,atan2,floor}=Math
const seed=(i,k=0)=>{const n=sin(i*91.7+k*47.3+3.1)*43758.5453;return n-floor(n)}
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// From 0 to 1 at an even walk with a soft start and end; `a` is their share.
const walkIn=(k,a)=>{k=min(1,max(0,k));return k<a?k*k/(2*a*(1-a)):k>1-a?1-(1-k)*(1-k)/(2*a*(1-a)):(k-a*.5)/(1-a)}

// Standing, the rows are a good metre apart. Each row waits a moment before it
// follows, and that alone opens the walking crowd to a metre and a half.
// The place next to the kerb in the eighth row is empty. It is the visitor's.
const rows=[3,4,4,4,5,4,4,4,2],gap=[0,0,1.42,1.16,1.09,.88],row0=1.8,spacing=1.03,wait=.3
export const banner=1.55                     // half the way between the two carriers
export const slots=(()=>{
  const list=[-1,1].map(s=>({role:'banner',row:-1,lag:0,side:s*banner,delay:0})),late=[]
  list.push({role:'leader',row:-2,lag:-1.95,side:.25,delay:0})
  rows.forEach((n,r)=>{
    for(let j=0;j<n;j++){
      const i=list.length
      // The flanks run a little ahead, as if to look round the row in front.
      const across=(j-(n-1)/2)*gap[n],arc=.2*(across/1.7)**2
      const s={role:r===rows.length-1?'marshal':'crowd',row:r,lag:row0+r*spacing-arc+(seed(i)-.5)*.3,side:across+(r%2-.5)*.16+(seed(i,1)-.5)*.2,
        delay:wait*(r+1)+(seed(i,2)-.5)*.16}
      if(r===7&&j===n-1)late.push({...s,role:'guest',side:across})
      else list.push(s)
    }
  })
  return [...list,...late].map((s,i)=>({...s,i,sway:.05+.06*seed(i,3),turn:seed(i,4)*2*PI,stride:4.2+3.4*seed(i,5),
    step:seed(i,6)}))
})()
// Somebody who joins them, the visitor, walks here.
export const guest=slots.pop()
// Metres from the leader to the last one, standing and walking.
export const depth={front:1.95,back:max(...slots.map(s=>s.lag)),walking:max(...slots.map(s=>s.lag+s.delay*pace))}

// Before three they come out of TSC and along the pavement, and stand together
// in small circles between the gate and the kerb. [u, side, people]
// The way from the gate, u 7 to 8.5, stays open, and so do the mouths of the
// two streets on either side.
const circles=[[14.3,11.5,4],[12.3,8.7,5],[8.3,8.8,5],[12.5,12.9,4],[4.8,8.9,4],[4.2,12.3,5],[1.8,10.2,4],[.9,14.2,5]]
// Whoever leaves a circle first stands on the side of the road, and the two
// marshals stand where they get out before all others.
const meet=(()=>{
  const list=[],spots=[]
  const order=[...slots].sort((a,b)=>(a.role==='marshal'?3.5:a.i)-(b.role==='marshal'?3.5:b.i))
  circles.forEach(([u,side,n],k)=>{
    const ring=[]
    for(let j=0;j<n;j++){
      const a=(j+.35*seed(k,8))*2*PI/n+k*1.3,r=.62+.07*n+.1*seed(spots.length+j,9)
      ring.push({u:u+r*sin(a),side:side+r*cos(a),cu:u,cs:side})
    }
    spots.push(...ring.sort((a,b)=>a.side-a.u*.6-b.side+b.u*.6))
  })
  order.forEach((s,k)=>list[s.i]=spots[k])
  return list
})()
// Whom to expect from where: [u, side] of the first step, out of sight of the
// gate. Under the TSC arcade, and up the pavement of the avenue from the south.
const doors=[[[8.4,47],[7.7,21]],[[9.4,48],[8.3,21]],[[-17.6,47],[3.2,20.5]],[[7.6,48.5],[7.2,21]]]
const stroll=1.34
// The marshals go out first and hold up the cars. Then come the banner and row
// after row. Nobody is late when the front sets off.
export const holdsUp=15,stepsOut=26
const latest=times.sets-1.5

// How far the crowd has drawn together towards the kerb to let an ambulance
// by, from 0 to 1. See march-road.js for the times.
const inner=5.95,drawn=.36
export const squeezed=(side,k)=>k>0?side+(inner-side)*drawn*k:side

// Afterwards people leave by the pavement: the front to the metro stairs, the
// middle on the path to the museum, the last ones back the way they came. Each
// way is a list of [u, side].
const walkout=[8.15,8.95]
function wayHome(i,u,side,ended){
  const row=slots[i].row,kerb=walkout[i%2]+(seed(i,21)-.5)*.3
  const points=[[u,side],[u+(seed(i,23)-.5)*2.4,kerb]]
  if(ended&&row<2)points.push([634,kerb+.6],[635,50])
  else if(ended&&row<6)points.push([629+(seed(i,24)-.5)*1.6,kerb+.2],[629+(seed(i,24)-.5)*1.6,52])
  // Near either end of the way there is only one way along the pavement.
  else points.push([u+(ended||u>560?-1:u<75||row<3?1:-1)*74,kerb])
  return points
}

// People who cross each other's way wait a moment for a gap instead of walking
// through somebody. The gaps are looked for once, in a fixed order, so the
// same minute still always looks the same. A mover may start between `soonest`
// and `latest`, `waits` where it is before that and `stays` where it ends, and
// lets the one it comes `after` go first. If somebody stands in the way for good, a small curve to either side is tried.
const tick=.3,room=.62
function gaps(movers,every=.5){
  // Close to the deadline a tighter gap has to do.
  let need=room
  const point={}
  let from=Infinity,to=-Infinity
  const draw=(m,curve)=>{
    m.curve=curve
    for(let k=0;k<m.n;k++){m.at(min(1,k*tick/m.time),point,curve);m.x[k]=point.x;m.z[k]=point.z}
  }
  for(const m of movers){
    const n=m.n=Math.ceil(m.time/tick)+1
    m.x=new Float32Array(n);m.z=new Float32Array(n);m.start=Infinity
    draw(m,0)
    from=min(from,m.soonest);to=max(to,m.latest)
  }
  function free(m,start){
    for(const o of movers){
      if(o===m)continue
      const idle=o.start===Infinity
      if(idle&&!o.waits)continue
      for(let k=0;k<m.n;k++){
        let j=0
        if(!idle){
          j=Math.round((start-o.start)/tick)+k
          if(j<0){if(!o.waits)continue;j=0}
          else if(j>=o.n){if(!o.stays)break;j=o.n-1}
        }
        const dx=o.x[j]-m.x[k],dz=o.z[j]-m.z[k]
        // Neighbours who stand close already may leave each other.
        if(dx*dx+dz*dz<need*need&&!(k<4&&idle))return false
      }
    }
    return true
  }
  const open=[...movers]
  for(let t=from;open.length&&t<=to+every;t+=every)for(let i=0;i<open.length;i++){
    const m=open[i]
    if(t<m.soonest||m.after?.start===Infinity&&t<=m.latest)continue
    need=room*min(1,max(.6,.6+(m.latest-t)*.1))
    let ok=free(m,t)
    if(!ok&&m.curves&&t>m.soonest+1){
      for(const c of m.curves){draw(m,c);if(ok=free(m,t))break}
      if(!ok)draw(m,0)
    }
    if(!ok&&t<=m.latest)continue
    m.start=min(t,m.latest);open.splice(i--,1)
  }
  return movers
}

export function createCrowd(route){
  const exits=[],out0={},spot={},aside=[],next=[],none=Object.assign([0,0],{walked:0,moving:false})
  let exitKey='',came=false,formed=false
  // Ways on foot are measured on the ground. Metres of `u` would not do beside
  // a bend, where the pavement is longer than the road.
  const on=(u,side)=>{route.at(u,side,spot);return {u,side,x:spot.x,z:spot.z,at:0}}
  // Corners as a line, with the metres up to each of its points. From the
  // corner `follow` on the pieces keep beside the road where it bends.
  function line(corners,follow=Infinity){
    const p=[on(...corners[0])]
    for(let k=1;k<corners.length;k++){
      const [a,b]=corners[k-1],[c,d]=corners[k],n=k>=follow?Math.ceil(max(abs(c-a),1)/4):1
      for(let j=1;j<=n;j++)p.push(on(a+(c-a)*j/n,b+(d-b)*j/n))
    }
    for(let k=1;k<p.length;k++)p[k].at=p[k-1].at+hypot(p[k].x-p[k-1].x,p[k].z-p[k-1].z)
    return {p,length:p.at(-1).at,last:p.at(-1).at-p.at(-2).at}
  }
  // A place on a line. `curve` bends the last piece sideways.
  function along({p},d,out,curve=0){
    let k=1
    while(k<p.length-1&&d>p[k].at)k++
    const a=p[k-1],b=p[k],l=b.at-a.at||1,t=min(1,max(0,(d-a.at)/l))
    out.x=a.x+(b.x-a.x)*t;out.z=a.z+(b.z-a.z)*t
    out.u=a.u+(b.u-a.u)*t;out.side=a.side+(b.side-a.side)*t
    const hx=(b.x-a.x)/l,hz=(b.z-a.z)/l,bow=curve&&k===p.length-1,slope=bow?curve*PI*cos(PI*t)/l:0
    out.hx=hx+hz*slope;out.hz=hz-hx*slope
    if(bow){const o=curve*sin(PI*t);out.x+=hz*o;out.z-=hx*o}
    return out
  }
  const paths=slots.map((s,i)=>{
    const spot=meet[i],[from,by]=doors[(i*7+3)%doors.length]
    const way=line([[from[0]+(seed(i,11)-.5)*1.6,from[1]+(seed(i,12)-.5)*1.4],[by[0]+(seed(i,13)-.5)*1.8,by[1]+(seed(i,14)-.5)*.8],...(spot.u>9.5?[[12.2,16.6]]:[]),[spot.u,spot.side]])
    const c=on(spot.cu,spot.cs),e=way.p.at(-1)
    // A third are there at three. The last ones turn up half a minute later.
    const there=i%3===0||s.role==='marshal'?-6-9*seed(i,15):2+20*seed(i,15)
    // In the circle they look at its middle.
    return {...way,face:atan2(e.x-c.x,e.z-c.z),curve:0,from:there-way.length/stroll}
  })
  // Along the pavement first and off the kerb beside one's own row: nobody cuts
  // through the cars that wait behind the marshals. `reach` holds the metres
  // walked at every tenth of the bow, so the pace stays even.
  const parts=10
  const lineUp=slots.map((s,i)=>{
    const l={...on(stops.start-s.lag,strip.mid+s.side),a:paths[i].p.at(-1),go:s.role==='marshal'?holdsUp:stepsOut,
      pave:7.7+1.7*seed(i,31),reach:new Float32Array(parts+1),curve:null}
    bend(l,0);l.length=l.reach[parts];l.time=max(l.length/1.4+.5,1)
    return l
  })
  function bend(l,curve){
    l.curve=curve;l.b=on(l.u+(l.a.u-l.u)*.1+curve,l.pave)
    let x=l.a.x,z=l.a.z
    for(let k=1;k<=parts;k++){bowed(l,k/parts,out0);l.reach[k]=l.reach[k-1]+hypot(out0.x-x,out0.z-z);x=out0.x;z=out0.z}
  }
  function bowed(l,t,out){
    const p=l.a,q=l.b,a=(1-t)*(1-t),b=2*t*(1-t),c=t*t
    out.x=a*p.x+b*q.x+c*l.x;out.z=a*p.z+b*q.z+c*l.z
    out.u=a*p.u+b*q.u+c*l.u;out.side=a*p.side+b*q.side+c*l.side
    out.hx=(1-t)*(q.x-p.x)+t*(l.x-q.x);out.hz=(1-t)*(q.z-p.z)+t*(l.z-q.z)
    return out
  }
  // From the circle to one's place in the row, e from 0 to 1.
  function stepUp(l,e,out,curve=l.curve){
    if(l.curve!==curve)bend(l,curve)
    const d=e*l.reach[parts]
    let k=0
    while(k<parts-1&&d>l.reach[k+1])k++
    return bowed(l,(k+(d-l.reach[k])/(l.reach[k+1]-l.reach[k]||1))/parts,out)
  }
  const pull=l=>min(.4,.5/l.time)
  // Not on a short piece: there a wide curve would be a sprint.
  const bends=length=>[.8,-.8,1.5,-1.5].filter(c=>abs(c)<.27*length)
  function arrivals(){
    came=true
    const movers=paths.map((p,i)=>({i,stays:true,time:p.length/stroll,soonest:p.from,latest:stepsOut-1-p.length/stroll,curves:bends(p.last),
      at:(k,o,c)=>along(p,k*p.length,o,c)}))
    movers.sort((a,b)=>a.soonest-b.soonest)
    for(const m of gaps(movers)){paths[m.i].from=m.start;paths[m.i].curve=m.curve}
  }
  function forming(){
    formed=true
    // Within a row the one furthest from the kerb goes first, or the others
    // would stand in the way.
    const inner=i=>slots.filter(s=>s.row===slots[i].row&&s.side<slots[i].side).length
    const movers=lineUp.map((l,i)=>({i,waits:true,stays:true,time:l.time,curves:bends(l.length),
      soonest:l.go+(slots[i].role==='marshal'?(i&1)*.6:max(0,slots[i].row)*1.1+inner(i)*.6),latest:slots[i].role==='marshal'?l.go+6:latest-l.time,
      at:(k,o,c)=>stepUp(l,walkIn(k,pull(l)),o,c)}))
    for(const m of movers)m.after=movers.filter(o=>slots[o.i].row===slots[m.i].row&&slots[o.i].side<slots[m.i].side).sort((a,b)=>slots[b.i].side-slots[a.i].side)[0]
    movers.sort((a,b)=>a.soonest-b.soonest)
    for(const m of gaps(movers,.3)){lineUp[m.i].go=m.start;if(lineUp[m.i].curve!==m.curve)bend(lineUp[m.i],m.curve)}
  }
  // Metres along the way for one person who has not been held up by anything.
  function marched(s,t,stopped=Infinity){
    // Called off: a last step or two, then everybody stands.
    let extra=0
    if(t>stopped){extra=t>times.sets?.775*(1-Math.exp((stopped-t)*2)):0;t=stopped}
    const d=t-s.delay
    const p=d<times.goes?stops.start+covered(d-times.sets,stops.address-stops.start):
      stops.address+covered(d-times.goes,stops.end-stops.address)
    const moving=d>times.sets&&(d<times.halts||d>times.goes)&&d<times.ends
    return p+(moving?extra:0)
  }
  // In the rows: `side` and the metres along the way for a place in them.
  function inRow(s,t,out,stopped,squeeze,last){
    const m=marched(s,min(t,last+4),stopped),off=s.i===speaker?stepOut(min(t,stopped),aside):none
    const u=m-s.lag+off[0],side=squeezed(strip.mid+s.side+sway(s,m),squeeze)+off[1]
    route.at(u,side,out)
    out.road=side<6.6;out.u=u;out.side=side
    out.speed=t<last?max(0,(m-marched(s,t-.05,stopped))/.05):0
    out.yaw+=attention(s,t,u,side)
    if(off.moving&&t<stopped){
      // Looking where she goes, and round to the others in the last steps.
      const {x,z,yaw}=out,k=smooth(off.t/.6)*smooth((detour.takes-off.t)/.6)
      stepOut(t+.1,next);route.at(m-s.lag+next[0],side-off[1]+next[1],spot)
      out.speed=hypot(spot.x-x,spot.z-z)/.1
      out.yaw=yaw+turn(yaw,atan2(x-spot.x,z-spot.z))*k
    }
    return off.walked+m-stops.start+route.extra(u,strip.mid+s.side)-route.extra(stops.start-s.lag,strip.mid+s.side)
  }
  // The visitor's place in the eighth row, as `place` gives the others'.
  function visitor(t,out,stopped=Infinity,squeeze=0){
    out.here=true;out.gone=0;out.role='guest'
    out.step=inRow(guest,t,out,stopped,squeeze,min(stopped,times.ends+guest.delay))
    return out
  }
  const sway=(s,m)=>s.sway*(sin((m-stops.start)/s.stride+s.turn)-sin(s.turn))
  // On a line over the ground: the road's own axes from the map, the place from
  // the line.
  function ground(q,out){
    route.at(q.u,q.side,out)
    out.x=q.x;out.z=q.z;out.u=q.u;out.side=q.side
    return atan2(-q.hx,-q.hz)
  }
  // Fill `out` for person i at t play seconds: x, z, yaw, the direction of the
  // road (dx, dz), the metres walked so far (`step`), the speed, and whether
  // they are on the road.
  function place(i,t,out,stopped=Infinity,squeeze=0){
    const off=stopped
    if(!came)arrivals()
    if(!formed&&t>=holdsUp)forming()
    const s=slots[i],p=paths[i],l=lineUp[i]
    // Called off while somebody is still on the way: they get there first.
    if(stopped<Infinity)stopped=max(stopped,p.from+p.length/stroll)
    out.here=true;out.road=false;out.role=s.role;out.gone=0
    if(t<l.go&&t<stopped){
      // On the way to the others, then standing in a circle with them.
      const d=(t-p.from)*stroll
      if(d<0){out.here=false;return out}
      const way=ground(along(p,min(d,p.length),out0,p.curve),out)
      out.speed=d<p.length?stroll:0;out.step=min(d,p.length)+s.step
      // Turn in to the circle during the last steps instead of on arrival.
      out.yaw=way+turn(way,p.face)*smooth(1-(p.length-d)/.9)
      return out
    }
    const start=p.length+l.length
    if(t<l.go+l.time&&t<stopped){
      const k=(t-l.go)/l.time,a=pull(l),e=walkIn(k,a)
      const way=ground(stepUp(l,e,out0),out),front=out.yaw+(s.role==='marshal'?PI:0)
      let yaw=p.face+turn(p.face,way)*smooth(k*l.time/.8)
      yaw+=turn(yaw,front)*smooth(1-(1-k)*l.time/.8)
      out.road=out.side<6.6
      out.speed=l.length/l.time*min(1,k/a,(1-k)/a)/(1-a);out.step=p.length+l.length*e+s.step;out.yaw=yaw
      return out
    }
    const last=min(stopped,times.ends+s.delay)
    const early=stopped<l.go+l.time,x=t<last?null:leave(i,stopped,off),d=x?(t-x.go)*x.speed:-1
    if(d<=0){
      let step
      // Called off before anybody was in line: go home from the circle.
      if(early){
        const e=walkIn((stopped-l.go)/l.time,pull(l))
        const way=ground(stepUp(l,e,out0),out)
        out.yaw=p.face+turn(p.face,way)*smooth((stopped-l.go)/.8);out.speed=0;step=p.length+l.length*e
        out.road=out.side<6.6
      }else{
        step=start+inRow(s,t,out,stopped,squeeze,last)
        // Until everybody is in line the marshals face the cars.
        if(s.role==='marshal'&&t<times.sets)out.yaw+=PI*(1-smooth((t-times.sets+5)/1.8))
      }
      out.step=step+s.step
      return out
    }
    if(d>=x.length){out.here=false;return out}
    const way=ground(along(x,d,out0),out)
    out.road=out.side<6.6
    out.speed=x.speed;out.step=x.step+d+s.step;out.gone=d
    out.yaw=x.yaw+turn(x.yaw,way)*smooth(d/.7)
    return out
  }
  // Everybody's way home starts where they came to a stand.
  function leave(i,stopped,off=stopped){
    const key=off===Infinity?'end':String(off)
    if(key!==exitKey){
      exitKey=key;exits.length=0
      const ended=off===Infinity
      slots.forEach((s,i)=>{
        const p=paths[i],l=lineUp[i],stopped=ended?Infinity:max(off,p.from+p.length/stroll),last=min(stopped,times.ends+s.delay)
        let u,side,yaw,step
        if(stopped<l.go+l.time){
          const e=walkIn((stopped-l.go)/l.time,pull(l)),q=stepUp(l,e,out0)
          u=q.u;side=q.side;yaw=p.face+turn(p.face,atan2(-q.hx,-q.hz))*smooth((stopped-l.go)/.8);step=p.length+l.length*e
        }else{
          const m=marched(s,last+4,stopped)
          const o=i===speaker?stepOut(stopped,aside):none
          u=m-s.lag+o[0];side=strip.mid+s.side+sway(s,m)+o[1]
          yaw=route.at(u,side,out0).yaw+(s.role==='marshal'&&last+4<times.sets?PI:0)
          step=p.length+l.length+o.walked+m-stops.start+route.extra(u,strip.mid+s.side)-route.extra(stops.start-s.lag,strip.mid+s.side)
        }
        const x={...line(wayHome(i,u,side,ended),2),yaw,step,u,side,go:0,speed:stroll}
        x.soonest=last+2.4+seed(i,25)*4
        exits.push(x)
      })
      // Whoever stands nearest to the pavement goes first.
      const movers=exits.map((x,i)=>({i,waits:true,time:x.length/x.speed,soonest:x.soonest,latest:x.soonest+26,at:(k,o)=>along(x,k*x.length,o)}))
      movers.sort((a,b)=>exits[b.i].p[0].side-exits[a.i].p[0].side)
      for(const m of gaps(movers)){
        const x=exits[m.i]
        x.go=m.start;x.yaw+=attention(slots[m.i],x.go,x.u,x.side)
      }
    }
    return exits[i]
  }
  return {size,slots,place,visitor,marched,
    get first(){if(!came)arrivals();return min(...paths.map(p=>p.from))},
    get ready(){if(!came)arrivals();if(!formed)forming();return max(...lineUp.map(l=>l.go+l.time))},
    // The moment the last one has left the road, and has gone altogether.
    over(stopped=Infinity){leave(0,stopped);return {road:max(...exits.map(x=>x.go+x.p[1].at/x.speed)),gone:max(...exits.map(x=>x.go+x.length/x.speed))}}}
}
const turn=(a,b)=>{const d=(b-a)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d}
// Who speaks at the stop: the one next to the kerb in the first row. She goes
// round the end of the banner to the front once everybody stands, and back to
// her place while the clapping ends. Metres ahead of her place and to its side.
export const speaker=5
const detour={takes:4.3,out:times.halts+.6,home:times.goes-4.5,way:(()=>{
  // A soft curve through these points, with the metres walked until each.
  const p=[[0,0],[.75,.86],[1.75,.94],[2.75,.86],[3.35,.3]],n=p.length-1,list=[[0,0,0]]
  for(let k=1;k<=60;k++){
    const x=k/60*n,i=min(n-1,floor(x)),f=x-i,o=list[k-1],[u,v]=[0,1].map(c=>{
      const [a,b,e,d]=[-1,0,1,2].map(j=>p[max(0,min(n,i+j))][c])
      return b+.5*f*(e-a+f*(2*a-5*b+4*e-d+f*(3*(b-e)+d-a)))
    })
    list.push([u,v,o[2]+hypot(u-o[0],v-o[1])])
  }
  return list
})()}
// The speech has to fit in between.
export const talks={from:detour.out+detour.takes+.3,to:detour.home-3}
export function stepOut(t,o){
  const {way,takes,out,home}=detour,long=way.at(-1)[2],go=walkIn((t-out)/takes,.25),come=walkIn((t-home)/takes,.25),s=(go-come)*long
  let i=1
  while(way[i][2]<s&&i<way.length-1)i++
  const a=way[i-1],b=way[i],f=(s-a[2])/(b[2]-a[2])
  o[0]=a[0]+(b[0]-a[0])*f;o[1]=a[1]+(b[1]-a[1])*f
  o.walked=(go+come)*long;o.moving=go>0&&go<1||come>0&&come<1;o.t=t<home?t-out:t-home
  return o
}
// While the front stands still for the address the two in front turn round to
// the others, and they look at whoever is speaking.
export function attention(s,t,u,side){
  const k=smooth((t-times.halts-1)/1.5)*(1-smooth((t-times.goes+2.4)/1.6))
  if(!k)return 0
  if(s.role==='leader')return PI*.84*k
  if(s.i===speaker)return -PI*.94*smooth((t-detour.out-detour.takes+.6)/1.1)*(1-smooth((t-detour.home-detour.takes+.8)/.8))
  const [ahead,beside]=detour.way.at(-1),lu=stops.address-slots[speaker].lag+ahead,ls=strip.mid+slots[speaker].side+beside
  return k*.82*turn(0,atan2(ls-side,max(.8,lu-u)))
}
