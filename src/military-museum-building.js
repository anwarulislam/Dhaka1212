// The Military Museum from outside: a long bent wall of upright stone slabs
// that floats over a glazed ground floor, and a glass dome with its foot in a
// pond. One mesh. `fine` false is the picture from the avenue and from the
// planetarium: the same shapes without a joint, a rib or a window bar.
import {mason,round,straight} from './sangsad-mason.js'
import {bar,domeSkin,kerb} from './novotheatre-parts.js'
import {arc,face,faceYaw,soffit,lean,crown,front2,recess,pillars,entrance,bodyLine,bowl,bastion,upper,drum,pond} from './military-museum-plan.js'

const {PI,abs,cos,hypot,max,min,sin}=Math
export const colours={slab:0x9b958a,back:0x857f74,concrete:0x86827a,dark:0x33363a,granite:0x26292b,frame:0x2a3034,glass:0x2a4a50,steel:0xc9cecd,ceiling:0xb6b0a4}
const {slab,back,concrete,dark,granite,frame,glass,steel,ceiling}=colours
export const haze=.42
const wobble=(i,k=0)=>abs(sin(i*12.9898+k*78.233)*43758.5453%1)

// Upright slabs in running bond on a surface `at(t,y)`, which gives a place
// and the way it looks. The joints are the mason's bricks, stood on end and
// drawn six times as large: they thin out with distance and never flicker.
const tall=.25/1.62,wide=.079/.78
function slabs(m,at,from,to,low,high,fine,{seed=0,col=slab,pitch=4}={}){
  const lo=typeof low==='function'?low:()=>low,hi=typeof high==='function'?high:()=>high,P=(t,y)=>{const {p}=at(t,y);return [p[0],y,p[1]]}
  const cells=max(1,Math.round((to-from)/pitch)),own=seed*7*.079
  for(let i=0;i<cells;i++){
    const a=from+(to-from)*i/cells,b=from+(to-from)*(i+1)/cells,U=(t,y)=>[y*tall,own+t*wide],soft=[a,b].map(t=>at(t,lo(t)).n)
    // Rain has drawn darker runs from the top.
    const top=.86+.1*wobble(i,seed),foot=1.03
    m.quad(P(a,lo(a)),P(b,lo(b)),P(b,hi(b)),P(a,hi(a)),'brick',col,{n:[soft[0],soft[1],soft[1],soft[0]],uv:[U(a,lo(a)),U(b,lo(b)),U(b,hi(b)),U(a,hi(a))],shade:[foot,foot,top,.86+.1*wobble(i-1,seed)]})
  }
}
// A straight face that leans back by `k` for every metre up.
const plane=(p,q,k=lean)=>{
  const l=hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l,0,(q[0]-p[0])/l]
  return {length:l,at:(t,y)=>({p:[p[0]+(q[0]-p[0])*t/l-n[0]*k*y,p[1]+(q[1]-p[1])*t/l-n[2]*k*y],n})}
}
// A wall between a line at its foot, p to q, and another one `high` above it.
const between=(p,q,r,s,high)=>{
  const l=hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l,0,(q[0]-p[0])/l],mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
  return {length:l,at:(t,y)=>({p:mix(mix(p,q,t/l),mix(s,r,t/l),y/high),n})}
}
function* longWall(m,fine){
  const wall=(out,k,from)=>(t,y)=>{const a=t/arc.r;return {p:face(t,out-k*(y-from)),n:[sin(a),0,cos(a)]}},one=wall(0,lean,soffit),two=wall(front2.out,.1,0)
  slabs(m,one,arc.from,arc.to,soffit,crown,fine,{pitch:fine?3:5.4});yield
  const o1=t=>-lean*(crown(t)-soffit),n=fine?30:15,at=i=>arc.from+(arc.to-arc.from)*i/n,F=(t,o,y)=>{const [u,v]=face(t,o);return [u,y,v]}
  for(let i=0;i<n;i++){
    // The top of the wall, its back, and the ceiling over the open ground floor.
    const a=at(i),b=at(i+1),ca=crown(a),cb=crown(b)
    m.quad(F(a,o1(a),ca),F(b,o1(b),cb),F(b,o1(b)-.7,cb),F(a,o1(a)-.7,ca),'plain',back)
    m.quad(F(b,o1(b)-.7,5.4),F(a,o1(a)-.7,5.4),F(a,o1(a)-.7,ca),F(b,o1(b)-.7,cb),'plain',back,{shade:.8})
    if(b>front2.from-2&&a<50)m.quad(F(a,-recess-.2,soffit),F(b,-recess-.2,soffit),F(b,0,soffit),F(a,0,soffit),'plain',ceiling,{n:[0,-1,0],glow:-.24})
  }
  slabs(m,two,front2.to,front2.from,front2.low,front2.high,fine,{seed:9,pitch:fine?3:7});yield
  const k2=-.1*front2.high+front2.out,q=8
  for(let i=0;i<q;i++){const a=front2.to+(front2.from-front2.to)*i/q,b=front2.to+(front2.from-front2.to)*(i+1)/q;m.quad(F(a,k2,front2.high),F(b,k2,front2.high),F(b,-.35,front2.high),F(a,-.35,front2.high),'plain',back)}
  const e=front2.from;m.quad(F(e,front2.out,0),F(e,-recess,0),F(e,-recess,front2.high),F(e,k2,front2.high),'plain',concrete,{shade:.9})
  // Two slits in the lower wall, lit from inside.
  for(const [t,w,y,h] of [[-24.2,1.5,.5,2.7],[-20,2.6,2.5,1.1]]){
    const o=y=>front2.out+.03-.1*y;m.quad(F(t-w/2,o(y),y),F(t+w/2,o(y),y),F(t+w/2+.1,o(y+h),y+h),F(t-w/2-.1,o(y+h),y+h),'rooms',0x8b8478,{shade:.6,glow:-.3})
  }
}
function groundFloor(m,fine){
  // Glass far back under the wall, and heavy piers of concrete before it.
  const t0=front2.from,t1=51,R=arc.r-recess,line=round(arc.u,arc.v,R,PI/2-t0/arc.r,PI/2-t1/arc.r,fine?.012:.05),L=line.length,scale=R/arc.r
  const P=(s,y,d=0)=>{const [a,b]=line.point(s),n=line.normal(s);return [a+n[0]*d,y,b+n[1]*d]},N=s=>{const n=line.normal(s);return [n[0],0,n[1]]}
  const step=fine?1.95:7.8,n=Math.round(L/step),door=(entrance.t-t0)*scale
  for(let i=0;i<n;i++){
    const a=L*i/n,b=L*(i+1)/n;m.quad(P(a,.04),P(b,.04),P(b,soffit),P(a,soffit),'glass',glass,{n:N(a),glow:-.36,shade:.9+.12*(i%2),uv:[[a,0],[b,0],[b,soffit],[a,soffit]]})
    if(!fine)continue
    for(const [x,w,y0,y1] of [[a,.045,0,soffit]])m.quad(P(x-w,y0,.05),P(x+w,y0,.05),P(x+w,y1,.05),P(x-w,y1,.05),'metal',frame,{n:N(x)})
    for(const y of [.05,2.9])m.quad(P(a,y,.05),P(b,y,.05),P(b,y+.09,.05),P(a,y+.09,.05),'metal',frame,{n:N(a)})
  }
  // The doors: four leaves under a thin steel roof, with a brighter hall behind.
  const half=entrance.w/2
  m.quad(P(door-half,.04,.09),P(door+half,.04,.09),P(door+half,entrance.h,.09),P(door-half,entrance.h,.09),'glass',0x55767a,{n:N(door),glow:-.62})
  if(fine)for(let i=0;i<=4;i++){const x=door-half+entrance.w*i/4;m.quad(P(x-.05,.04,.13),P(x+.05,.04,.13),P(x+.05,entrance.h,.13),P(x-.05,entrance.h,.13),'metal',steel,{n:N(door)});if(i<4)for(const d of [.3,.95]){const c=x+entrance.w/4*(i%2?.12:.88);if(d<.5)m.quad(P(c-.02,.9,.17),P(c+.02,.9,.17),P(c+.02,1.7,.17),P(c-.02,1.7,.17),'metal',steel,{n:N(door)})}}
  const [du,dv]=[P(door,0,.9)[0],P(door,0,.9)[2]];m.box(du,entrance.h+.08,dv,entrance.w+1.2,.12,1.9,'metal',0x6d7478,{yaw:faceYaw(entrance.t),glow:-.2})
  for(const t of pillars){const [u,v]=face(t,-1.5);m.box(u,0,v,.95,soffit,.7,'plain',concrete,{yaw:faceYaw(t)+.04,top:false})}
}
function* west(m,fine){
  // The dome. Its lower panes are dark, the upper ones hold the sky.
  m.with(bowl.u,0,bowl.v,.32,()=>domeSkin(m,{r:bowl.r,y:bowl.y,foot:bowl.foot,f:fine?6:5,rib:steel,plate:.13,thick:.07,lift:.05,
    paint(i,y){const t=min(1,max(0,(y-1)/11)),k=.86+.26*wobble(i),c=[[0x36,0x56,0x5b],[0x93,0xb4,0xb5]],[r,g,b]=c[0].map((v,x)=>min(255,Math.round((v+(c[1][x]-v)*t)*k)));return r<<16|g<<8|b},
    glow:y=>-.12-.42*max(0,1-y/9)},fine))
  yield
  m.tube(bowl.u,.2,bowl.v,bowl.r+.38,1.02,'plain',concrete,{n:fine?48:24,cap:false})
  if(fine)for(let i=0;i<48;i++){const a=i/48*2*PI,b=(i+1)/48*2*PI,p=(q,r)=>[bowl.u+r*cos(q),1.22,bowl.v+r*sin(q)];m.quad(p(b,bowl.r+.38),p(a,bowl.r+.38),p(a,bowl.r-.2),p(b,bowl.r-.2),'plain',concrete,{n:[0,1,0]})}
  // The leaning block beside it. Its great window looks away from the dome.
  const [A,B,C,D]=bastion.ring,H=bastion.high,out=[1.25,.2],top=[[A[0]+.3,A[1]-.5],[B[0]+out[0],B[1]+out[1]],[C[0]+out[0],C[1]+.1],D]
  // Its top rises from the dome to the window.
  const lay=(p,q,r,s,seed,a=1,b=1)=>{const {length:l,at}=between(p,q,r,s,H);slabs(m,at,0,l,.05,t=>H*(a+(b-a)*t/l),fine,{seed})}
  lay(A,B,top[1],top[0],21,.9);yield
  lay(B,C,top[2],top[1],22);lay(C,D,top[3],top[2],23,1,.9);lay(D,A,top[0],top[3],24,.9,.9)
  m.quad(...top.map(([u,v],i)=>[u,H*(i%3?1:.9),v]),'plain',back,{shade:.9})
  {
    const l=hypot(C[0]-B[0],C[1]-B[1]),n=[(C[1]-B[1])/-l,0,(C[0]-B[0])/l],Q=(k,y,d)=>{const a=[B[0]+(C[0]-B[0])*k,B[1]+(C[1]-B[1])*k],b=[top[1][0]+(top[2][0]-top[1][0])*k,top[1][1]+(top[2][1]-top[1][1])*k],f=y/H;return [a[0]+(b[0]-a[0])*f+n[0]*d,y,a[1]+(b[1]-a[1])*f+n[2]*d]}
    m.quad(Q(.12,1.5,.06),Q(.88,1.5,.06),Q(.88,7.6,.06),Q(.12,7.6,.06),'plain',dark,{n});m.quad(Q(.15,1.8,.09),Q(.85,1.8,.09),Q(.85,7.3,.09),Q(.15,7.3,.09),'glass',glass,{n,glow:-.34})
    if(fine){for(let i=1;i<7;i++){const k=.15+.7*i/7;m.quad(Q(k-.004,1.8,.13),Q(k+.004,1.8,.13),Q(k+.004,7.3,.13),Q(k-.004,7.3,.13),'metal',frame,{n})}for(let i=1;i<5;i++){const y=1.8+5.5*i/5;m.quad(Q(.15,y-.04,.13),Q(.85,y-.04,.13),Q(.85,y+.04,.13),Q(.15,y+.04,.13),'metal',frame,{n})}}
  }
  // Blocks that step up behind the dome, and a round stair tower at the back.
  for(const [k,{ring,high}] of upper.entries()){
    let area=0;ring.forEach(([x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];area+=x*b-a*z})
    const list=area>0?[...ring].reverse():ring
    for(let i=0;i<list.length;i++){const p=list[i],q=list[(i+1)%list.length],{length,at}=plane(p,q,0),front=q[0]>p[0]||q[1]<p[1]&&p[0]>70;slabs(m,at,0,length,k?upper[0].high-.2:0,high,fine&&front,{seed:31+k*5+i,pitch:6})}
    m.sheet(ring,high,'plain',back,{shade:.86});yield
  }
  m.tube(drum.u,0,drum.v,drum.r,drum.high,'plain',back,{n:fine?24:12})
}
function east(m,fine){
  // Over the lake the long wall ends in a box of the same stone. A window as
  // wide as a room looks down on the ships.
  const E1=face(front2.to,front2.out),E2=[-45.6,-24.6],E3=[-32.5,-36.4],E4=bodyLine[0],H=7.4
  // Its corners lean with the wall in front.
  const T1=face(front2.to,front2.out-.1*H),T2=[E2[0]+.2,E2[1]+.06],T3=[E3[0]+.02,E3[1]+.2],side=[between(E2,E1,T1,T2,H),between(E3,E2,T2,T3,H),between(E4,E3,T3,E4,H)]
  for(const [i,{length,at}] of side.entries()){
    slabs(m,at,0,length,0,H,fine&&i<2,{seed:41+i})
    // Seen from the ring one looks over its rim.
    const P=(t,y)=>{const [u,v]=at(t,y).p;return [u,y,v]};m.quad(P(length,6.3),P(0,6.3),P(0,H),P(length,H),'plain',back,{shade:.8})
  }
  // Between the lower wall and the long one its front goes on above.
  {const a=face(front2.to,front2.out-.1*front2.high),b=face(arc.from+.4,front2.out-.1*front2.high),c=face(arc.from+.4,front2.out-.1*H);m.quad([a[0],front2.high,a[1]],[b[0],front2.high,b[1]],[c[0],H,c[1]],[T1[0],H,T1[1]],'plain',back)}
  {const {length:l,at}=side[0],Q=(t,y,o)=>{const {p,n}=at(t,y);return [p[0]+n[0]*o,y,p[1]+n[2]*o]},n=at(0,0).n
    m.quad(Q(l*.12,2.4,.05),Q(l*.9,2.4,.05),Q(l*.9,5.9,.05),Q(l*.12,5.9,.05),'plain',dark,{n});m.quad(Q(l*.14,2.6,.08),Q(l*.88,2.6,.08),Q(l*.88,5.7,.08),Q(l*.14,5.7,.08),'glass',glass,{n,glow:-.4})
    if(fine)for(let i=1;i<8;i++){const t=l*(.14+.74*i/8);m.quad(Q(t-.04,2.6,.12),Q(t+.04,2.6,.12),Q(t+.04,5.7,.12),Q(t-.04,5.7,.12),'metal',frame,{n})}}
  // The plain back of the house and a flat roof behind the long wall.
  const list=[...bodyLine,[86,-34]]
  for(let i=1;i<list.length;i++){m.wall(straight(list[i],list[i-1]),0,8.6,{kind:'plain',col:back,shade:.92});m.wall(straight(list[i-1],list[i]),6.4,8.6,{kind:'plain',col:back,shade:.8})}
  const top=Array.from({length:13},(_,i)=>face(arc.from+(arc.to-arc.from)*i/12,-1.1));m.sheet([...top,...[...bodyLine].reverse(),E3,E2],6.4,'plain',0x7e7b74,{shade:.8})
  if(fine){
    const [mu,mv]=face(6,-9);bar(m,[mu,6.4,mv],[mu,18.6,mv],.05,'metal',0x9aa0a2,{n:4});for(const [a,b] of [[2.2,1.4],[-2.2,1.2],[.2,-2.6]])bar(m,[mu,15.6,mv],[mu+a,crown(6)-.4,mv+b],.012,'metal',0x9aa0a2,{n:3})
    for(const [t,o,w,h,d] of [[-6,-14,5,8.4,3],[22,-16,7,8.9,4]]){const [u,v]=face(t,o);m.box(u,6.4,v,w,h-6.4,d,'plain',back,{yaw:faceYaw(t)})}
  }
}
// The pond before the dome: dark granite, full to the brim.
function basin(m,fine){
  kerb(m,pond.ring,.5,0,pond.rim,'plain',granite,{lid:0x34383a})
  if(!fine)return
  // Courses of stone in the outer wall, and two pipes that keep it running over.
  for(let i=0;i<pond.ring.length;i++){const p=pond.ring[i],q=pond.ring[(i+1)%pond.ring.length];if(i>2)continue
    const {length:l,at}=plane(q,p,0),side=at(0,0).n
    const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2],c=[60,20],flip=(mid[0]-c[0])*side[0]+(mid[1]-c[1])*side[2]<0,f=flip?plane(p,q,0):plane(q,p,0)
    for(const y of [.3,.62])for(let t=.2;t<l-1.2;t+=2.4){const Q=(s,h)=>{const {p,n}=f.at(s,h);return [p[0]+n[0]*.012,h,p[1]+n[2]*.012]};m.quad(Q(t,y),Q(t+2.3,y),Q(t+2.3,y+.02),Q(t,y+.02),'plain',0x4c5254,{n:f.at(0,0).n})}}
}
// `rim` false leaves out the wall of the pond.
export function* building(fine=true,rim=true){
  const m=mason()
  yield* longWall(m,fine);yield
  groundFloor(m,fine);yield
  yield* west(m,fine);yield
  east(m,fine);yield
  if(rim)basin(m,fine)
  return m
}
