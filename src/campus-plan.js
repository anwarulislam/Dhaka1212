// The University of Dhaka campus as plain geometry, without Three.js. The
// compile script, the game and the tests share it, so what is drawn, what is
// solid and what is checked are the same shapes. Metres, x east, z south.
import {land} from './campus-land.js'

const {abs,floor,hypot,max,min}=Math
// Everything belongs to the square that holds its middle and streams with it.
export const cell=128
export const cellKey=(x,z)=>floor(x/cell)+','+floor(z/cell)
// Mapped outlines travel as whole decimetres. A corner is only known to half
// a metre, so nothing is lost.
export const pack=ps=>ps.flatMap(([x,z])=>[Math.round(x*10),Math.round(z*10)])
export function unpack(flat){
  const ps=[]
  for(let i=0;i<flat.length;i+=2)ps.push([flat[i]/10,flat[i+1]/10])
  return ps
}
export function area(ps){
  let a=0
  for(let i=0,j=ps.length-1;i<ps.length;j=i++)a+=ps[j][0]*ps[i][1]-ps[i][0]*ps[j][1]
  return a/2
}
export function bounds(ps){
  const b=[Infinity,Infinity,-Infinity,-Infinity]
  for(const [x,z] of ps){b[0]=min(b[0],x);b[1]=min(b[1],z);b[2]=max(b[2],x);b[3]=max(b[3],z)}
  return b
}
export function inside(ps,x,z){
  let hit=false
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    const [a,b]=ps[i],[c,d]=ps[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
  }
  return hit
}
export function toSegment(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)))
  return {t,x:a[0]+dx*t,z:a[1]+dz*t,d:hypot(a[0]+dx*t-x,a[1]+dz*t-z)}
}
export function toLine(x,z,ps,closed=true){
  let best={d:Infinity}
  for(let i=closed?0:1,j=closed?ps.length-1:0;i<ps.length;j=i++){
    const p=toSegment(x,z,ps[j],ps[i])
    if(p.d<best.d)best={...p,i:j}
  }
  return best
}
// Part of a convex piece on the positive side of a straight line.
export function clip(ps,side){
  const out=[]
  for(let i=0,j=ps.length-1;i<ps.length;j=i++){
    const a=ps[j],b=ps[i],u=side(a),v=side(b)
    if(u<0!==v<0){const t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
    if(v>=0)out.push(b)
  }
  return out
}
// Any outline cut by a straight line. Unlike clip() a bent shape may fall
// into several, and none of them is tied to another by a wall of no width.
export function cut(ps,side){
  const n=ps.length,out=[],marks=[]
  const at=ps.map(p=>{const v=side(p);return abs(v)<1e-6?1e-6:v})
  if(at.every(v=>v>0))return [ps]
  if(at.every(v=>v<0))return []
  const ring=[]
  for(let i=0;i<n;i++){
    const j=(i+1)%n,a=ps[i],b=ps[j],u=at[i],v=at[j]
    ring.push({p:a,on:u>0})
    if(u>0!==v>0){
      const t=u/(u-v),m={p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],cross:true,leave:u>0}
      ring.push(m);marks.push(m)
    }
  }
  // Along the line the crossings pair up, one way in with one way out.
  const [f,l]=[marks[0].p,marks.reduce((m,k)=>hypot(k.p[0]-marks[0].p[0],k.p[1]-marks[0].p[1])>hypot(m.p[0]-marks[0].p[0],m.p[1]-marks[0].p[1])?k:m).p]
  marks.sort((a,b)=>(a.p[0]-b.p[0])*(l[0]-f[0])+(a.p[1]-b.p[1])*(l[1]-f[1]))
  for(let i=0;i+1<marks.length;i+=2){marks[i].to=marks[i+1];marks[i+1].to=marks[i]}
  ring.forEach((v,i)=>v.i=i)
  for(const start of marks){
    if(start.leave||start.done)continue
    const shape=[]
    let v=start
    for(let guard=0;guard<4*ring.length;guard++){
      v.done=true;shape.push(v.p)
      if(v.cross&&v.leave){v=v.to;if(!v||v===start)break;continue}
      v=ring[(v.i+1)%ring.length]
      if(v===start)break
    }
    if(shape.length>2&&abs(area(shape))>.5)out.push(shape)
  }
  return out
}
// The four strips round a rectangle, for cutting a passage out of a convex
// piece. `box` is {x,z,yaw,w,d} with half sizes along its own axes.
export function outside(ps,{x,z,yaw,w,d}){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const u=p=>(p[0]-x)*c-(p[1]-z)*s,v=p=>(p[0]-x)*s+(p[1]-z)*c
  const mid=clip(clip(ps,p=>u(p)+w),p=>w-u(p))
  return [clip(ps,p=>-w-u(p)),clip(ps,p=>u(p)-w),clip(mid,p=>-d-v(p)),clip(mid,p=>v(p)-d)]
    .filter(q=>q.length>2&&abs(area(q))>.02)
}

// The straight sides of an outline, each with the direction it looks out to.
// Seen from outside, local x runs along the side and z=0 is the wall face.
export function edges(ring,hole=false){
  const out=[]
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)
    if(l>.3)out.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,l,nx:dz/l,nz:-dx/l,yaw:Math.atan2(dz/l,-dx/l),hole,i})
  }
  return out
}
// Where passages {a,b,w} pierce such a side, as stretches of local x.
export function doorways(e,passages){
  const out=[]
  for(const q of passages){
    const u=q.b[0]-q.a[0],v=q.b[1]-q.a[1],l=hypot(u,v),along=u*e.nx+v*e.nz,facing=abs(along)/l
    if(facing<.4)continue
    const t=((e.x-q.a[0])*e.nx+(e.z-q.a[1])*e.nz)/along
    if(t<-.25||t>1.25)continue
    const x=(q.a[0]+u*t-e.x)*e.nz-(q.a[1]+v*t-e.z)*e.nx,w=q.w/2/facing
    if(abs(x)<e.l/2+w)out.push([max(-e.l/2,x-w),min(e.l/2,x+w)])
  }
  return out.sort((a,b)=>a[0]-b[0])
}
// The side walls of a passage, open where another one crosses it. Points on
// the passage are given as a distance from its middle.
export function flanks(q,all){
  const l=hypot(q.b[0]-q.a[0],q.b[1]-q.a[1]),u=(q.b[0]-q.a[0])/l,v=(q.b[1]-q.a[1])/l,m=[(q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2],out=[]
  for(const s of [-1,1]){
    // Local x of the passage is (v,-u) when it runs along local z.
    const p=[m[0]+v*s*q.w/2,m[1]-u*s*q.w/2],cuts=[]
    for(const o of all){
      if(o===q)continue
      const k=hypot(o.b[0]-o.a[0],o.b[1]-o.a[1]),a=(o.b[0]-o.a[0])/k,b=(o.b[1]-o.a[1])/k,sine=u*b-v*a
      if(abs(sine)<.3)continue
      const t=((o.a[0]-p[0])*b-(o.a[1]-p[1])*a)/sine,x=p[0]+u*t,z=p[1]+v*t,on=(x-o.a[0])*a+(z-o.a[1])*b,h=o.w/2/abs(sine)
      if(on>-.4&&on<k+.4&&abs(t)<l/2+h)cuts.push([t-h,t+h])
    }
    let from=-l/2
    for(const [a,b] of [...cuts.sort((a,b)=>a[0]-b[0]),[l/2,l/2]]){if(a-from>.1)out.push([s,from,min(a,l/2)]);from=max(from,b)}
  }
  return out
}

// Half the width of a trunk, by kind of tree: 0 rain, 1 mast, 2 krishnachura,
// 3 palm, 4 mahogany, 6 areca palm. Shrubs (5) can be brushed aside.
export const treeTrunk=kind=>kind===0?.34:kind===3?.17:kind===6?.12:.24

// Which ground is campus. Answers for whole squares are kept, because the
// street builders ask about every lamp, tree and stall near the university.
const known=new Map(),grid=16
const rings=land.map(unpack),limits=rings.map(bounds)
const on=(x,z)=>rings.some((r,i)=>x>=limits[i][0]&&x<=limits[i][2]&&z>=limits[i][1]&&z<=limits[i][3]&&inside(r,x,z))
export const extent=limits.reduce((a,b)=>[min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3])],[Infinity,Infinity,-Infinity,-Infinity])
export function onCampus(x,z){
  if(x<extent[0]||x>extent[2]||z<extent[1]||z>extent[3])return false
  const i=floor(x/grid),j=floor(z/grid),key=i*4096+j
  let state=known.get(key)
  if(state===undefined){
    const mx=(i+.5)*grid,mz=(j+.5)*grid
    const edge=rings.some((r,k)=>mx>limits[k][0]-grid&&mx<limits[k][2]+grid&&mz>limits[k][1]-grid&&mz<limits[k][3]+grid&&toLine(mx,mz,r).d<grid*.71)
    state=edge?2:on(mx,mz)?1:0
    known.set(key,state)
  }
  return state===2?on(x,z):state===1
}
