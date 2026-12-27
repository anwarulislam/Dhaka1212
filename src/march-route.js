// The way of the march: from TSC clockwise round Raju, north past Charukala
// with the traffic, and into the slip lane west of the Shahbag junction. It is
// found on the street map from a few corners, so it still holds if edge
// numbers move. Pure geometry, shared by the people, the drivers and the tests.
//
// A place on the way has two numbers. `u` is metres walked along the middle of
// the march's own strip. `side` is metres from the centre line of the road,
// positive towards the kerb on the left.
import {closestPier} from './metro-corridor.js'

export const corners=[[-431,3059],[-448,3061],[-459,3040],[-453,3030],[-455,2963],[-460,2860],[-459,2720],
  [-454,2600],[-456,2539],[-454,2473],[-466,2447]]
// The strip beside the left kerb. Its middle is the line the march walks.
export const strip={lo:2,mid:4.1,hi:6.2}
const step=.5,{hypot,min,max,floor}=Math

function corner(city,[x,z]){
  let best,d=6
  for(const e of city.nearby(x,z,8))for(const n of [e.start,e.end]){
    const q=hypot(n.x-x,n.z-z)
    if(q<d){d=q;best=n}
  }
  return best
}
// Shortest way between two corners. They are at most a few links apart.
function link(from,to){
  const seen=new Map([[from,{node:from,length:0}]]),open=[seen.get(from)]
  while(open.length){
    let k=0
    for(let i=1;i<open.length;i++)if(open[i].length<open[k].length)k=i
    const at=open.splice(k,1)[0]
    if(at.node===to){
      const way=[]
      for(let q=at;q.edge;q=q.back)way.unshift(q.edge)
      return way
    }
    if(at.length>420)break
    for(const e of at.node.links){
      const node=e.start===at.node?e.end:e.start,length=at.length+e.length
      if(length<(seen.get(node)?.length??Infinity)){
        const q={node,length,edge:e,back:at}
        seen.set(node,q);open.push(q)
      }
    }
  }
}
export function findRoute(city){
  const points=corners.map(p=>corner(city,p)),ways=[]
  if(points.some(p=>!p))return null
  for(let i=1;i<points.length;i++){
    const way=link(points[i-1],points[i])
    if(!way?.length)return null
    ways.push(...way)
  }
  let node=points[0],at=0
  return ways.map(edge=>{
    const way=edge.start===node?1:-1,a=node
    node=way>0?edge.end:edge.start
    const leg={edge,way,a,b:node,at,l:edge.length,dx:(node.x-a.x)/edge.length,dz:(node.z-a.z)/edge.length}
    at+=edge.length
    return leg
  })
}

export function createRoute(city){
  const legs=findRoute(city)
  if(!legs)return null
  const road=legs.at(-1).at+legs.at(-1).l,m=floor(road/step)+1
  // Round off the corners of the map: nobody turns on the spot in a crowd.
  const raw=(s,o)=>{
    s=min(road,max(0,s))
    let i=0
    while(i<legs.length-1&&s>legs[i+1].at)i++
    const g=legs[i],t=s-g.at
    o[0]=g.a.x+g.dx*t;o[1]=g.a.z+g.dz*t
    return o
  }
  const cx=new Float64Array(m),cz=new Float64Array(m),q=[0,0],span=13
  for(let i=0;i<m;i++){
    let x=0,z=0,w=0
    const reach=min(span,i,m-1-i)
    for(let j=-reach;j<=reach;j++){
      const k=1+reach-Math.abs(j)
      raw((i+j)*step,q);x+=q[0]*k;z+=q[1]*k;w+=k
    }
    cx[i]=x/w;cz[i]=z/w
  }
  const tx=new Float64Array(m),tz=new Float64Array(m),us=new Float64Array(m),bent=new Float64Array(m)
  for(let i=0;i<m;i++){
    const a=max(0,i-1),b=min(m-1,i+1),l=hypot(cx[b]-cx[a],cz[b]-cz[a])||1
    tx[i]=(cx[b]-cx[a])/l;tz[i]=(cz[b]-cz[a])/l
    if(i){
      const o=strip.mid
      us[i]=us[i-1]+hypot(cx[i]+tz[i]*o-cx[i-1]-tz[i-1]*o,cz[i]-tx[i]*o-cz[i-1]+tx[i-1]*o)
      bent[i]=bent[i-1]+tx[i-1]*tz[i]-tz[i-1]*tx[i]
    }
  }
  const length=us[m-1]
  // How far to either side is still carriageway. Inside a bend the rounded
  // line lies nearer to the kerb than the middle of the road does.
  const edgeOf=(x,z)=>{
    let d=Infinity
    for(const g of legs){
      const t=min(g.l,max(0,(x-g.a.x)*g.dx+(z-g.a.z)*g.dz))
      d=min(d,hypot(x-g.a.x-g.dx*t,z-g.a.z-g.dz*t)-g.edge.width*.5)
    }
    return d
  }
  const kerb=new Float64Array(m)
  for(let i=0;i<m;i++){
    let o=legs[0].edge.width*.5
    while(o>3&&edgeOf(cx[i]+tz[i]*o,cz[i]-tx[i]*o)>0)o-=.05
    kerb[i]=o
  }
  function index(u){
    if(u<=0)return 0
    if(u>=length)return m-1
    let a=0,b=m-1
    // us grows almost evenly, so the first guess is a sample or two away.
    let i=min(m-2,floor(u/length*(m-1)))
    for(let k=0;k<24&&b-a>1;k++){
      if(us[i]>u)b=i
      else if(us[i+1]>u)return i+(u-us[i])/(us[i+1]-us[i])
      else a=i+1
      i=k<3?min(b-1,max(a,i+floor((u-us[i])/step))):(a+b)>>1
    }
    return a+(u-us[a])/((us[a+1]??us[a]+1)-us[a])
  }
  const mix=(list,f)=>{const i=min(m-2,floor(f)),t=f-i;return list[i]+(list[i+1]-list[i])*t}
  // Where is somebody u metres along the way? `out` gets x, z, the direction
  // (dx, dz), the yaw and the place on the road itself. Beyond both ends the
  // line runs on straight.
  function at(u,side=strip.mid,out={}){
    const f=index(u),x=mix(cx,f),z=mix(cz,f)
    let dx=mix(tx,f),dz=mix(tz,f)
    const l=hypot(dx,dz);dx/=l;dz/=l
    const over=u<0?u:u>length?u-length:0
    out.x=x+dz*side+dx*over;out.z=z-dx*side+dz*over
    out.dx=dx;out.dz=dz;out.yaw=Math.atan2(-dx,-dz)
    out.s=f*step;out.kerb=mix(kerb,f)
    return out
  }
  // Somebody on the outside of a bend walks further than the middle does.
  const extra=(u,side)=>(side-strip.mid)*mix(bent,index(u))
  // Metres along the road for metres walked, and the other way round.
  const roadAt=u=>index(u)*step
  function walkAt(s){
    const f=min(m-1,max(0,s/step)),i=min(m-2,floor(f))
    return us[i]+(us[i+1]-us[i])*(f-i)
  }
  // The nearest place of the way for any point. Used now and then, not per person.
  function locate(x,z,from=0,to=length,out={}){
    let best=Infinity,k=0
    const a=max(0,floor(index(from))),b=min(m-1,Math.ceil(index(to)))
    for(let i=a;i<=b;i++){
      const d=(cx[i]-x)**2+(cz[i]-z)**2
      if(d<best){best=d;k=i}
    }
    const u=x-cx[k],v=z-cz[k],t=u*tx[k]+v*tz[k]
    out.side=u*tz[k]-v*tx[k]
    out.u=min(length,max(0,us[k]+t*(k<m-1?(us[k+1]-us[k])/step:1)))
    out.over=k===0&&t<0||k===m-1&&t>0?Math.abs(t):0
    out.distance=hypot(u,v)
    return out
  }
  // Each street under a stretch of the way, with metres from that street's own
  // start and offsets on its own left, as the road reservations want them.
  function streets(from,to,lo,hi,each){
    const a=roadAt(from),b=roadAt(to)
    for(const g of legs){
      const p=max(a,g.at)-g.at,q=min(b,g.at+g.l)-g.at
      if(q-p<.05)continue
      if(g.way>0)each(g.edge,lo,hi,p,q,1)
      else each(g.edge,-hi,-lo,g.l-q,g.l-p,-1)
    }
  }
  // Metro piers near the way. They do not move, but the metro line is still
  // being fitted, so ask the corridor and never copy a list.
  let supports
  function piers(){
    if(supports)return supports
    const found=new Set()
    supports=[]
    for(let i=0;i<m;i+=6){
      const p=closestPier(cx[i],cz[i],11)
      if(!p||found.has(p))continue
      found.add(p)
      const o=locate(p.x,p.z)
      supports.push({x:p.x,z:p.z,u:o.u,side:o.side})
    }
    return supports
  }
  return {legs,length,road,at,extra,locate,streets,roadAt,walkAt,piers,edges:new Set(legs.map(g=>g.edge))}
}
