// What is left of a surveyed house once the streets have their playable width
// and the generated plots their place. The part that would stand in the way is
// cut off along a straight line, so the rest still fills the ground behind the
// first row. Outlines are rings of Vector2 (y holds z), never changed here.
import {Vector2} from 'three'
const {abs,ceil,hypot,max,min,sqrt}=Math

export const areaOf=p=>{
  let sum=0
  for(let i=0,j=p.length-1;i<p.length;j=i++)sum+=p[j].x*p[i].y-p[i].x*p[j].y
  return abs(sum)/2
}
export function within(p,x,z){
  let inside=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[i],b=p[j]
    if((a.y>z)!==(b.y>z)&&x<(b.x-a.x)*(z-a.y)/(b.y-a.y)+a.x)inside=!inside
  }
  return inside
}
const off=(x,z,a,b)=>{
  const u=b.x-a.x,v=b.y-a.y,t=max(0,min(1,((x-a.x)*u+(z-a.y)*v)/(u*u+v*v||1)))
  return hypot(x-a.x-t*u,z-a.y-t*v)
}
const turn=(a,b,x,z)=>(b.x-a.x)*(z-a.y)-(b.y-a.y)*(x-a.x)
// Metres between an outline and the middle line of a street.
export function clearOf(p,e){
  const {start:s,end:t}=e,q={x:s.x,y:s.z},r={x:t.x,y:t.z}
  let best=within(p,s.x,s.z)?0:Infinity
  for(let i=0,j=p.length-1;best&&i<p.length;j=i++){
    const a=p[j],b=p[i]
    if(turn(a,b,q.x,q.y)*turn(a,b,r.x,r.y)<0&&turn(q,r,a.x,a.y)*turn(q,r,b.x,b.y)<0)return 0
    best=min(best,off(a.x,a.y,q,r),off(q.x,q.y,a,b),off(r.x,r.y,a,b))
  }
  return best
}
// Whether an outline reaches into a plot, whose origin is the middle of its
// shopfront. `air` is added on every side.
export function meets(p,l,air=0){
  const w=l.w/2+air,to=l.d+air
  let inside=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const place=q=>{const x=q.x-l.x,z=q.y-l.z;return [x*l.fz-z*l.fx,-x*l.fx-z*l.fz]},[a,b]=place(p[j]),[c,d]=place(p[i])
    let s=0,t=1
    for(const [k,m] of [[a-c,a+w],[c-a,w-a],[b-d,b+air],[d-b,to-b]]){
      if(!k){if(m<0)t=-1}
      else if(k<0)s=max(s,m/k)
      else t=min(t,m/k)
    }
    if(s<t)return true
    if((b>to/2)!==(d>to/2)&&0<(c-a)*(to/2-b)/(d-b)+a)inside=!inside
  }
  return inside
}
// The part of an outline on one side of a line.
function side(p,nx,nz,c){
  const out=[]
  const add=(x,y)=>{const q=out.at(-1);if(!q||hypot(q.x-x,q.y-y)>.05)out.push(new Vector2(x,y))}
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],u=a.x*nx+a.y*nz-c,v=b.x*nx+b.y*nz-c
    if(u>=0)add(a.x,a.y)
    if(u*v<0){const t=u/(u-v);add(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)}
  }
  while(out.length>1&&hypot(out[0].x-out.at(-1).x,out[0].y-out.at(-1).y)<.05)out.pop()
  return out
}
function largest(p,lines,least){
  let best,most=least
  for(const [nx,nz,c] of lines){
    const q=side(p,nx,nz,c),area=q.length>2?areaOf(q):0
    if(area>most){most=area;best=q}
  }
  return best
}
// A cut through the wings of a U leaves them joined by a wall without depth.
const pinched=p=>p.some((q,i)=>p.some((a,j)=>{
  const k=(j+1)%p.length
  return i!==j&&i!==k&&off(q.x,q.y,a,p[k])<.03
}))
export const least=55
// `roads` and `plots` only need to hold what comes near. Returns nothing when
// too little of the house is left.
export function cutBack(ring,roads,plots,verge=5.1){
  let p=ring
  for(let round=0;round<3;round++){
    let done=true
    for(const e of roads){
      const far=e.width/2+verge
      if(clearOf(p,e)>=far-.01)continue
      const u=e.dx/e.length,v=e.dz/e.length,o=e.start.z*u-e.start.x*v,s=e.start.x*u+e.start.z*v
      p=largest(p,[[-v,u,o+far],[v,-u,far-o],[u,v,s+e.length+far],[-u,-v,far-s]],least)
      if(!p)return
      done=false
    }
    for(const l of plots){
      if(!meets(p,l,.2))continue
      const f=l.x*l.fx+l.z*l.fz,a=l.x*l.fz-l.z*l.fx,air=l.w/2+.35
      p=largest(p,[[-l.fx,-l.fz,l.d+.35-f],[l.fz,-l.fx,a+air],[-l.fz,l.fx,air-a]],least)
      if(!p)return
      done=false
    }
    if(done)return p.length<40&&!pinched(p)?p:undefined
  }
}
// Points along the walls and inside, close enough for a yard or a pond.
export function* samples(p,gap=3){
  let x=Infinity,z=Infinity,u=-Infinity,v=-Infinity
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[j],b=p[i],n=ceil(hypot(b.x-a.x,b.y-a.y)/gap)
    for(let k=0;k<n;k++)yield [a.x+(b.x-a.x)*k/n,a.y+(b.y-a.y)*k/n]
    x=min(x,b.x);z=min(z,b.y);u=max(u,b.x);v=max(v,b.y)
  }
  for(let s=x+gap;s<u;s+=gap*1.6)for(let t=z+gap;t<v;t+=gap*1.6)if(within(p,s,t))yield [s,t]
}
export const centreOf=p=>{
  let x=0,z=0,sum=0
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const k=p[j].x*p[i].y-p[i].x*p[j].y
    sum+=k;x+=(p[j].x+p[i].x)*k;z+=(p[j].y+p[i].y)*k
  }
  return {x:x/3/sum,z:z/3/sum,r:sqrt(max(...p.map(q=>(q.x-x/3/sum)**2+(q.y-z/3/sum)**2)))}
}
