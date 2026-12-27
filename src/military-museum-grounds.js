// The land of the Military Museum: the plaza between lawn and pond, the trench
// along the avenue, and in the east a round lake with a ring of grass above it
// that carries the tanks. Metres of the lot, `u` to the west, `v` to the front.
import {mason} from './sangsad-mason.js'
import {kerb,path} from './novotheatre-parts.js'
import {hedgeRow} from './novotheatre-grounds.js'
import {undergrowth} from './military-museum-plants.js'
import {land,face,recess,seatWall,plaza,lawn,strip,beds,lake,promenade,ring,ramp,rampAt,around,trench,bridge,drive,service,walls,low,hedges,yardGate,barrier,laneGate} from './military-museum-plan.js'

const {PI,abs,cos,hypot,max,min,round,sin}=Math
const slab=0x7f7b73,pale=0x96928a,turf=0x576a31,rough=0x4b5a35,brick=0x7b5547,walk=0x8a7d72,concrete=0x807c74,asphalt=0x504e4a,hedge=0x44522f
const wobble=(i,k=0)=>abs(sin(i*12.9898+k*78.233)*43758.5453%1)
const deg=PI/180

// ----- round pieces -----
// Angles run from the west to the front, counted from the middle of the lake.
const at=(r,a,y)=>{const [u,v]=around(r,a);return [u,y,v]}
const cut=(a,b,step)=>{const n=max(1,round((b-a)/step));return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)}
const level=y=>typeof y==='function'?y:()=>y
// A flat or rising band between two radii.
function band(m,r0,r1,a0,a1,y,kind,col,{step=3.4*deg,shade=1,down=false,glow=0}={}){
  const h=level(y),list=cut(a0,a1,step)
  for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],q=[at(r1,b,h(b)),at(r1,a,h(a)),at(r0,a,h(a)),at(r0,b,h(b))];m.quad(...(down?q.reverse():q),kind,col,{n:[0,down?-1:1,0],shade,glow})}
}
// An upright band. `out` shows the side away from the lake.
function drum(m,r,a0,a1,y0,y1,kind,col,{step=3.4*deg,shade=1,out=true,glow=0}={}){
  const lo=level(y0),hi=level(y1),list=cut(a0,a1,step)
  for(let i=1;i<list.length;i++){
    const a=list[i-1],b=list[i],k=out?1:-1,N=q=>[k*cos(q),0,k*sin(q)],q=[at(r,b,lo(b)),at(r,a,lo(a)),at(r,a,hi(a)),at(r,b,hi(b))],n=[N(b),N(a),N(a),N(b)],uv=[[-b*r,lo(b)],[-a*r,lo(a)],[-a*r,hi(a)],[-b*r,hi(b)]]
    m.quad(...(out?q:[q[1],q[0],q[3],q[2]]),kind,col,{n:out?n:[n[1],n[0],n[3],n[2]],uv:out?uv:[uv[1],uv[0],uv[3],uv[2]],shade:typeof shade==='function'?shade(i):shade,glow})
  }
}
// Concrete with rows of square holes, the parapet and the wall by the water.
function lattice(m,r,a0,a1,y,h,{out,fine,step=3.1*deg}){
  drum(m,r,a0,a1,y,y+h,'plain',concrete,{out})
  if(!fine)return
  const e=out?.012:-.012,rows=max(2,round(h/.4)),list=cut(a0,a1,step/4)
  for(let i=1;i<list.length;i++)for(let j=0;j<rows;j++){
    const a=list[i-1]+(list[i]-list[i-1])*.2,b=list[i]-(list[i]-list[i-1])*.2,p=y+h*(j+.2)/rows,q=y+h*(j+.78)/rows,c=[at(r+e,b,p),at(r+e,a,p),at(r+e,a,q),at(r+e,b,q)],n=[cos((a+b)/2)*(out?1:-1),0,sin((a+b)/2)*(out?1:-1)]
    m.quad(...(out?c:[c[1],c[0],c[3],c[2]]),'plain',0x4a4945,{n,shade:.8+.3*wobble(i,j)})
  }
}
const strips=(m,line,w,y,kind,col,shade=1)=>{
  // A road along a line, mitred at its bends.
  const side=line.map((p,i)=>{const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2]})
  for(let i=1;i<line.length;i++){
    const [p,q]=[line[i-1],line[i]],[a,b]=[side[i-1],side[i]],c=[[p[0]+a[0],y,p[1]+a[1]],[q[0]+b[0],y,q[1]+b[1]],[q[0]-b[0],y,q[1]-b[1]],[p[0]-a[0],y,p[1]-a[1]]]
    m.quad(...c,kind,col,{n:[0,1,0],shade})
  }
}
const rect=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
export const sunk=trench.parts.map(([a,b])=>rect(a,trench.in,b,trench.out))

export function* ground(fine=true){
  const m=mason(),x0=land.u-land.w/2,x1=land.u+land.w/2,z0=land.v-land.d/2,z1=land.v+land.d/2
  // Rough grass everywhere, but not over the trench.
  m.sheet(rect(x0,z0,x1,trench.in),0,'grass',rough);m.sheet(rect(x0,trench.out,x1,z1+2.4),0,'grass',rough)
  m.sheet(rect(x0,trench.in,trench.parts[0][0],trench.out),0,'grass',rough);m.sheet(rect(trench.parts[1][1],trench.in,x1,trench.out),0,'grass',rough)
  m.sheet(rect(trench.parts[0][1],trench.in,trench.parts[1][0],trench.out),0,'plain',slab)
  yield
  // The way in over the trench, then large grey slabs up to the house.
  m.sheet(rect(bridge.from-1.4,trench.out-.4,bridge.to+1.4,z1+2.5),.03,'plain',slab,{shade:.96});m.sheet(rect(bridge.from,57.6,bridge.to,trench.out),.04,'plain',slab)
  m.sheet(plaza,.035,'marble',slab)
  {const t=Array.from({length:9},(_,i)=>-14+8.1*i);m.sheet([...t.map(t=>face(t,1.2)),...t.reverse().map(t=>face(t,-recess-.3))],.036,'marble',slab,{shade:.96})}
  yield
  // The bright lawn, the strip along the avenue and the service road between.
  m.sheet(lawn,.06,'grass',turf,{shade:1.12});kerb(m,lawn,.16,0,.085,'plain',pale)
  m.sheet(strip,.05,'grass',turf);m.sheet(service,.03,'plain',slab,{shade:.86});strips(m,drive,5,.028,'plain',asphalt);strips(m,[[barrier.u,75.2],[barrier.u,z1+2.4]],6,.03,'plain',asphalt)
  for(const b of beds){m.sheet(b,.2,'soil',0x4b3b2c);kerb(m,b,.18,0,.24,'plain',pale)}
  undergrowth(m,hedgeRow,fine)
  // A low wall to sit on along the pond, and one in front of it.
  const [p,q]=seatWall;m.box((p[0]+q[0])/2,0,(p[1]+q[1])/2,.52,.46,abs(p[1]-q[1]),'plain',pale)
  m.box(59.2,0,52.4,41.6,.5,.55,'plain',pale);m.sheet(rect(38.6,50,79.8,52.2),.04,'plain',0x6f6b63)
  yield
  // The avenue side: a kerb on both banks, low hedges, a chain of posts.
  for(const [a,b] of trench.parts)for(const v of [trench.in-.14,trench.out+.14]){m.box((a+b)/2,0,v,b-a,.16,.28,'plain',pale);if(fine)hedgeRow(m,v>64?[[b,v+.75],[a,v+.75]]:[[a,v-.8],[b,v-.8]],{w:.8,h:.55,step:1.5,col:hedge})}
  for(const s of [bridge.from-.12,bridge.to+.12]){m.box(s,0,(trench.in+trench.out)/2,.24,1,trench.out-trench.in+.3,'plain',pale);if(fine)path(m,[[s,1.05,trench.in],[s,1.05,trench.out]],.03,'metal',0x8f979b,{n:4})}
  // Plain walls towards the neighbours.
  for(const line of walls)for(let i=1;i<line.length;i++){
    const [a,b]=[line[i-1],line[i]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/6))
    m.with((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),()=>{
      m.box(0,.3,0,l,1.85,.2,'plain',0x8a8579,{top:false});m.box(0,0,0,l+.1,.3,.34,'plain',0x6d6960);m.box(0,2.15,0,l+.2,.1,.36,'plain',pale)
      if(fine)for(let k=0;k<=n;k++)m.box(-l/2+l*k/n,0,0,.42,2.34,.42,'plain',0x938e82,{shade:.94+.1*wobble(k,3)})
    })
  }
  // The gate behind the house: two leaves of sheet steel, a chain between them.
  m.with(laneGate.u,0,laneGate.v,0,()=>{for(const s of [-1,1]){const w=laneGate.w/2;m.box(s*w/2,.09,0,w-.06,2.05,.05,'metal',0x4b5a55);for(const y of [.09,1.1,2.09])m.box(s*w/2,y,0,w-.06,.06,.1,'metal',0x3c4945);for(const x of [.05,w-.05])m.box(s*x,.09,0,.07,2.06,.1,'metal',0x3c4945)};m.box(0,1.16,0,.2,.05,.14,'metal',0x9aa0a2)})
  for(const [p,q] of low){const l=hypot(q[0]-p[0],q[1]-p[1]);m.box((p[0]+q[0])/2,0,(p[1]+q[1])/2,l,1.05,.24,'plain',pale,{yaw:Math.atan2(-(q[1]-p[1]),q[0]-p[0])})}
  for(const line of hedges)if(fine)hedgeRow(m,line,{w:.9,h:1.15,step:1.6,col:hedge});else{const [p,q]=line,l=hypot(q[0]-p[0],q[1]-p[1]);m.box((p[0]+q[0])/2,0,(p[1]+q[1])/2,l,1.15,.9,'grass',hedge,{yaw:Math.atan2(-(q[1]-p[1]),q[0]-p[0])})}
  {const {u,v,w}=yardGate;for(const y of [.35,.7,1.05])path(m,[[u,y,v-w/2],[u,y,v+w/2]],.03,'metal',0x8f979b,{n:fine?5:3});for(const k of [-1,-.33,.33,1])m.box(u,0,v+k*w/2,.09,1.1,.09,'metal',0x8f979b)}
  // From the plaza one walks in between the wall and the ramp.
  m.sheet([[-10.4,3.1],[-7.7,2.1],[-11.8,-.5],around(ring.to,ring.start+.02),around(ring.from-1,ring.start+.02),[-20,-7],[-10.4,-7]],.034,'plain',slab,{shade:.95})
  yield
  yield* theRing(m,fine)
  return m
}
function* theRing(m,fine){
  const {from,to,y,slab:thick,start:s,end:e}=ring,w=promenade,step=fine?3.4*deg:8*deg,out=e+w.past,low=y-thick
  // Round the water runs a way with a wall of pierced concrete, for most of
  // its length under a roof, which is the ring of grass.
  band(m,w.from+.25,w.to,s,out,w.y,'paving',walk,{step});band(m,w.from-.05,w.from+.25,s,out,w.y+.85,'plain',pale,{step})
  drum(m,w.from-.05,s,out,lake.y-.3,w.y+.85,'plain',concrete,{step,out:false});if(fine)lattice(m,w.from-.06,s,out,lake.y+.12,.93,{out:false,fine:true})
  drum(m,w.from+.25,s,out,w.y,w.y+.85,'plain',concrete,{step});yield
  band(m,from,to,s,e,y,'grass',turf,{step,shade:.97})
  band(m,from,w.to,s,e,low,'plain',0xcfcabf,{step,down:true})
  drum(m,w.to,s,e,w.y,low,'brick',brick,{step,out:false,shade:.8})
  // Inner and outer edge of the ring.
  lattice(m,from-.14,s,e,y-.5,1.27,{out:false,fine});drum(m,from+.22,s,e,y,y+.77,'plain',pale,{step});band(m,from-.16,from+.24,s,e,y+.77,'plain',pale,{step})
  drum(m,to,ramp.end,e,0,y+.1,'brick',brick,{step});yield
  // Both ends, where one walks in under it.
  for(const [a,k] of [[s,-1],[e,1]]){
    const face=(r0,r1,y0,y1,kind,col)=>{const p=at(r0,a,0),q=at(r1,a,0),f=[[p[0],y0,p[2]],[q[0],y0,q[2]],[q[0],y1,q[2]],[p[0],y1,p[2]]];m.quad(...(k>0?f:[f[1],f[0],f[3],f[2]]),kind,col)}
    face(w.to,to,0,y+.1,'brick',brick);face(from-.16,w.to,low,y+.1,'plain',concrete)
    const n=[(k>0?-1:1)*sin(a)*.12,(k>0?1:-1)*cos(a)*.12];const p=around(from,a),q=around(to,a);m.box((p[0]+q[0])/2-n[0],y,(p[1]+q[1])/2-n[1],to-from,.77,.24,'plain',pale,{yaw:-a})
  }
  // Behind the end of the ring a plain wall closes the way round the water.
  drum(m,w.to,e,out,0,2.2,'plain',concrete,{step,out:false,shade:.9});drum(m,w.to+.24,e,out,0,2.2,'plain',concrete,{step});band(m,w.to,w.to+.24,e,out,2.2,'plain',pale,{step})
  {const p=around(w.from,out),q=around(w.to+.24,out);m.box((p[0]+q[0])/2,0,(p[1]+q[1])/2,w.to+.24-w.from,2.2,.24,'plain',concrete,{yaw:-out})}
  for(let a=s+4*deg;a<e;a+=(fine?8.4:16.8)*deg){const [u,v]=around(from+.75,a);m.box(u,w.y,v,.55,low-w.y,.55,'plain',concrete,{yaw:PI/2-a,top:false})}
  // The ramp and its brick wall. The creepers over it are in the file of plants.
  const {start,end,landing}=ramp,r1=ramp.to
  band(m,to,r1,start,end,a=>rampAt(a)+.03,'paving',walk,{step});band(m,to,r1,end,landing,y+.03,'paving',walk,{step})
  drum(m,to,s,end,a=>rampAt(a),y+.1,'brick',brick,{step});drum(m,to,start,s,0,a=>rampAt(a)+.03,'brick',brick,{step,out:false});const top=a=>rampAt(a)+.95
  drum(m,r1+.12,start,landing,0,top,'brick',brick,{step});drum(m,r1-.12,start,landing,a=>rampAt(a),top,'brick',brick,{step,out:false,shade:.85});band(m,r1-.12,r1+.12,start,landing,top,'plain',pale,{step})
  {const p=at(to,landing,0),q=at(r1+.12,landing,0),t=top(landing);m.quad([q[0],0,q[2]],[p[0],0,p[2]],[p[0],t,p[2]],[q[0],t,q[2]],'brick',brick);m.quad([p[0],0,p[2]],[q[0],0,q[2]],[q[0],t,q[2]],[p[0],t,p[2]],'brick',brick)}
  {const p=at(r1-.12,start,0),q=at(r1+.12,start,0);m.quad([q[0],0,q[2]],[p[0],0,p[2]],[p[0],.95,p[2]],[q[0],.95,q[2]],'brick',brick);m.quad([p[0],0,p[2]],[q[0],0,q[2]],[q[0],.95,q[2]],[p[0],.95,p[2]],'brick',brick)}
  yield
  if(!fine)return
  // Green on the outer edge, hanging a good way down the brick.
  const row=(r,a,b,y0,o)=>{const list=cut(a,b,3*deg).map(q=>around(r,q));m.with(0,y0,0,0,()=>hedgeRow(m,list,{col:hedge,...o}))}
  row(to-.55,ramp.landing,e,y,{w:.9,h:.75,step:1.3});row(to-.4,s+14*deg,ramp.end-3*deg,y,{w:.55,h:.7,step:1.3})
}
// What lies below the level of the street: the trench, whose bed is grass.
export function* below(){
  const m=mason(),d=-trench.deep,{in:a,out:b}=trench
  for(const [x0,x1] of trench.parts){
    const n=round((x1-x0)/9)
    for(let i=0;i<n;i++){const p=x0+(x1-x0)*i/n,q=x0+(x1-x0)*(i+1)/n,k=.62+.1*wobble(i)
      m.quad([p,d,a],[q,d,a],[q,0,a],[p,0,a],'brick',brick,{shade:.8});m.quad([p,d,a+1.7],[q,d,a+1.7],[q,d,a],[p,d,a],'grass',rough,{shade:k})
      m.quad([p,d,a+1.7],[q,d,a+1.7],[q,-.02,b],[p,-.02,b],'grass',rough,{n:[0,.8,-.6],shade:k*1.1});m.quad([q,d,a+1.7],[p,d,a+1.7],[p,-.02,b],[q,-.02,b],'grass',rough,{n:[0,.8,-.6],shade:k*1.1})}
    for(const x of [x0,x1])m.quad(...(x===x0?[[x,d,b],[x,d,a],[x,0,a],[x,0,b]]:[[x,d,a],[x,d,b],[x,0,b],[x,0,a]]),'plain',concrete,{shade:.7})
  }
  return m
}
export const lid=()=>{const m=mason();for(const s of sunk)m.sheet(s,-.012,'plain',0);return m.geometry()}
