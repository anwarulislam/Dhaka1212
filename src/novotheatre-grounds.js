// Forecourt, garden, gate and fence of the planetarium. Everything is laid in
// the metres of the house, `a` to the west and `c` to the front. `inSite` and
// `atGate` are for things that follow the avenue or the turned line of the gate.
import {mason,straight} from './sangsad-mason.js'
import {bar,facet,kerb,path,prism} from './novotheatre-parts.js'
import {plot,pond,beds,lawns,rounds,palms,lectern,pole,gate,gateAt,front,parking,booth,railing,tubes,eastWall,westWall,yardEnds,carGate,fromSite,onSite,turn} from './novotheatre-plan.js'
import {basin} from './novotheatre-building.js'

const {PI,abs,cos,floor,hypot,max,min,round,sin}=Math,TAU=PI*2
export const colours={paver:0x874838,brick:0x7c4234,turf:0x5c7836,granite:0x17191b,steel:0x959ea2,pillar:0x6f8294,hedge:0x3f5f2b,tile:0x857e71,wall:0xb9b3a4,blue:0x1f5bb5}
const {paver,brick,turf,granite,steel,pillar,hedge,tile,wall,blue}=colours
const wobble=(i,k=0)=>sin(i*12.9898+k*78.233)*43758.5453%1
export const gateHouse=fromSite(gate.u,gate.v),gateTurn=gate.yaw-turn
const atGate=(m,make)=>m.with(gateHouse[0],0,gateHouse[1],gateTurn,make)
const inHouse=([u,v])=>fromSite(u,v)
const oval=(x,z,r,n=20)=>Array.from({length:n},(_,i)=>[x+r*cos(-i/n*TAU),z+r*sin(-i/n*TAU)])

// A clipped hedge along a line: five faces and leaves that are not all alike.
export function hedgeRow(m,line,{w=.95,h=1.05,col=hedge,step=.85,blossom=0}={}){
  let k=0
  const way=i=>{const [a,b]=line[i-1],[p,q]=line[i],l=hypot(p-a,q-b);return [(p-a)/l,(q-b)/l]}
  // Where two pieces meet, both end on the same slanting cut.
  const bend=(i,j)=>{if(j<1||j>=line.length)return way(i);const p=way(j),q=way(j+1>=line.length?j:j+1),l=hypot(p[0]+q[0],p[1]+q[1])||1;return [(p[0]+q[0])/l,(p[1]+q[1])/l]}
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[p,q]=line[i],l=hypot(p-a,q-b),n=max(1,round(l/step)),[ex,ez]=way(i)
    const ring=j=>{
      const [dx,dz]=j===0?bend(i,i-1):j===n?bend(i,i):[ex,ez]
      const s=l*j/n,g=.09*wobble(k+j,1),t=.1*wobble(k+j,2),y=h*(1+.09*wobble(k+j,3)),x=a+ex*s,z=b+ez*s,at=(d,e)=>[x-dz*d,e,z+dx*d]
      return [at(-w/2-g,0),at(-w/2-.05-t,y*.72),at(-w/4,y),at(w/4,y*1.02),at(w/2+.05+g,y*.7),at(w/2+t,0)]
    }
    for(let j=0;j<n;j++){
      const A=ring(j),B=ring(j+1)
      // Both ends are closed.
      for(const [end,R] of [[i===1&&j===0,[...A].reverse()],[i===line.length-1&&j===n-1,B]])if(end)for(let e=1;e<5;e+=2)m.quad(R[0],R[e],R[e+1],R[min(5,e+2)],'grass',col,{shade:.72})
      for(let e=0;e<5;e++)m.quad(B[e],A[e],A[e+1],B[e+1],'grass',col,{shade:.72+.5*abs(wobble(k*5+j*3+e,4))+(e===2?.12:0)})
      if(blossom&&abs(wobble(k+j,6))<blossom){const c=A[2].map((v,x)=>(v+B[3][x])/2);m.quad([c[0]-.05,c[1]+.04,c[2]+.05],[c[0]+.05,c[1]+.04,c[2]+.05],[c[0]+.05,c[1]+.05,c[2]-.05],[c[0]-.05,c[1]+.05,c[2]-.05],'plain',0xe9e6d8,{n:[0,1,0]})}
    }
    k+=n
  }
}
// Pieces of about `bay` metres along a line, each in its own frame with x
// running along the line and z to its left.
function along(m,line,bay,make){
  let k=0
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[p,q]=line[i],l=hypot(p-a,q-b),n=max(1,round(l/bay))
    for(let j=0;j<n;j++,k++){const t=(j+.5)/n;m.with(a+(p-a)*t,0,b+(q-b)*t,Math.atan2(-(q-b),p-a),()=>make(l/n,k,j===n-1&&i===line.length-1))}
  }
}

// What lies flat, and everything low enough to be stepped over with the eyes.
export function* ground(fine=true){
  const m=mason(),w=plot.w/2,d=plot.d/2
  m.sheet([[-w,-d],[w,-d],[w,d],[-w,d]].map(inHouse),0,'grass',0x5b7437)
  // The public place in front of the gate, up to the pavement of the avenue.
  const [n0]=[gateAt(gate.name[0]-.2,-.2)]
  m.sheet([[-69.4,d],[-68.6,64],[-61.2,46],gateAt(gate.fence,-.1),n0,gateAt(8.3,-.2),[-22.4,front],[-22.4,d]].map(inHouse),.022,'paving',tile)
  m.sheet([[-22.4,front],[69.6,front],[69.8,d],[-22.4,d]].map(inHouse),.02,'paving',tile)
  yield
  // Red brick from the gate to the steps, down the east side and to the west,
  // where cars come in.
  m.sheet([gateAt(gate.fence+.3,-.2),[-68.4,-9.4],onSite(-39.2,-13.5),onSite(-39,20),onSite(0,24),onSite(39,24),[42.4,14],[53.6,20.4],[57.4,22],[68.4,front-.2],[-22.2,front-.2],gateAt(8.1,-.3)].map(inHouse),.03,'paving',paver)
  const {u:pu,w:pw}=parking
  m.sheet([[pu-pw/2-1.3,d],[pu+pw/2+1.3,d],[pu+pw/2,front-.3],[pu-pw/2,front-.3]].map(inHouse),.034,'plain',0x77736a)
  yield
  // Lawns with an edge of brick, a hand high.
  for(const [i,l] of lawns.entries()){m.sheet(l,.1,'grass',turf,{shade:1.04});kerb(m,l,.24,0,.13,'plain',i?wall:brick)}
  // Beds stand up like low tables, and people sit on their edges.
  for(const b of beds){m.sheet(b,.33,'grass',turf);kerb(m,b,.34,0,.36,'paving',brick)}
  for(const [x,z,r] of rounds){m.sheet(oval(x,z,r),.4,'grass',turf);kerb(m,oval(x,z,r),.26,0,.45,'plain',brick)}
  // The pond: a bow of water between two edges of brick.
  kerb(m,pond,.62,0,.46,'paving',brick,{shade:1.02})
  yield
  if(!fine)return m
  // Green pipes with nozzles, and two rings of them.
  const mid=[[17,50.4],[8,53.4],[-4,54.5],[-14,53]],green=0x3f9f86
  path(m,mid.map(([x,z])=>[x,.36,z]),.055,'plain',green,{n:5});path(m,mid.map(([x,z])=>[x-.2,.36,z-3.1]),.055,'plain',green,{n:5})
  for(const [x,z] of [[-3.5,51.9],[9,50.3]]){
    const r=oval(x,z,1.75,14).map(([p,q])=>[p,.3,q])
    path(m,[...r,r[0]],.04,'plain',green,{n:4});for(const p of r)bar(m,p,[p[0],.52,p[2]],.022,'plain',0x2d3a38,{n:4})
  }
  for(let i=0;i<=11;i++){const t=i/11*(mid.length-1),k=min(mid.length-2,floor(t)),f=t-k,x=mid[k][0]+(mid[k+1][0]-mid[k][0])*f,z=mid[k][1]+(mid[k+1][1]-mid[k][1])*f;bar(m,[x,.3,z],[x,.62,z],.035,'plain',0x2d3a38,{n:4})}
  return m
}
export const water={pond,basins:[-1,1].map(s=>basin(s))}

// ----- what stands in the garden and along the street -----
function sago(m,x,z,h,seed){
  // A cycad: a short scaly trunk and stiff arching leaves.
  m.tube(x,.3,z,.17,h,'bark',0x5b4a36,{n:7,top:.14,cap:false})
  const n=19
  for(let i=0;i<n;i++){
    const q=i*2.4+seed,k=.72+.3*abs(wobble(i,seed)),up=.95-.62*(i%3)/2,l=1.35*k,p=t=>[x+cos(q)*l*t,.3+h+l*(up*t-1.05*t*t*(.55+.25*(i%3))),z+sin(q)*l*t],s=[-sin(q),cos(q)]
    let last=p(0)
    for(let j=1;j<=3;j++){
      const o=p(j/3),a=.05+.13*sin((j-1)/3*PI*.8+.5),b=j===3?.015:.05+.13*sin(j/3*PI*.8+.5),c=[last,o]
      for(const e of [-1,1]){
        const f=[[c[0][0],c[0][1],c[0][2]],[c[0][0]+s[0]*a*e*1.7,c[0][1]+.07,c[0][2]+s[1]*a*e*1.7],[c[1][0]+s[0]*b*e*1.7,c[1][1]+.07,c[1][2]+s[1]*b*e*1.7],[c[1][0],c[1][1],c[1][2]]]
        const side=[f[3],f[2],f[1],f[0]]
        m.quad(...(e>0?f:side),'grass',i%4?0x3f6a2c:0x5a7f35,{shade:1+.2*j/3});m.quad(...(e>0?side:f),'grass',0x34582a)
      }
      last=o
    }
  }
}
function lantern(m,x,y,z){
  m.box(x,y,z,.2,.1,.2,'metal',0x1e2022);m.box(x,y+.1,z,.26,.38,.26,'lamp',0xffdca0);m.tube(x,y+.48,z,.25,.2,'metal',0x1e2022,{n:4,top:.03})
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])bar(m,[x+i*.13,y+.1,z+j*.13],[x+i*.14,y+.5,z+j*.14],.014,'metal',0x1e2022,{n:4})
}
export const lanterns=[[gate.name[1]+.24,.02],[gate.wing[0]-.24,.02]]
function entrance(m){
  // Black granite on both sides of the gate. The left one carries the name.
  const slab=(x0,x1,h,planter)=>{
    const w=x1-x0,x=(x0+x1)/2
    m.box(x,0,-.1,w,h,.46,'glass',granite);m.quad([x0,.02,.135],[x1,.02,.135],[x1,.5,.135],[x0,.5,.135],'plain',0x0f1112)
    for(let i=1;i<w/1.22;i++)m.quad([x0+i*1.22-.006,.5,.134],[x0+i*1.22+.006,.5,.134],[x0+i*1.22+.006,h,.134],[x0+i*1.22-.006,h,.134],'plain',0x2b2f31)
    if(!planter)return
    const d=1.25
    m.box(x,0,.14+d/2,w+.1,.46,d,'glass',0x1c1e20,{top:false});m.quad([x0+.1,.42,.14+d-.1],[x1-.1,.42,.14+d-.1],[x1-.1,.42,.16],[x0+.1,.42,.16],'grass',turf)
    for(const [a,b,c,e] of [[x0-.05,x1+.05,.14+d-.1,.14+d],[x0-.05,x0+.06,.14,.14+d],[x1-.06,x1+.05,.14,.14+d]])m.quad([a,.46,e],[b,.46,e],[b,.46,c],[a,.46,c],'glass',0x26292b)
    path(m,[[x0+.05,.72,.2],[x0+.05,.72,.1+d],[x1-.05,.72,.1+d],[x1-.05,.72,.2]],.024,'metal',steel,{n:5})
    for(let i=0;i<=4;i++)bar(m,[x0+.05+(w-.1)*i/4,.46,.1+d],[x0+.05+(w-.1)*i/4,.72,.1+d],.02,'metal',steel,{n:4})
  }
  slab(...gate.name,2.6,true);slab(...gate.wing,2.6,true)
  const [x0,x1]=gate.name
  m.quad([x0+.03,1.5,.142],[x1-.03,1.5,.142],[x1-.03,2.42,.142],[x0+.03,2.42,.142],'plain',blue,{glow:-.35})
  for(const [x,z] of lanterns){m.box(x,0,z,.26,2.62,.3,'glass',0x141618);lantern(m,x,2.62,z)}
  m.quad([-gate.w/2,.036,.3],[gate.w/2,.036,.3],[gate.w/2,.036,-.3],[-gate.w/2,.036,-.3],'plain',0x55524c,{n:[0,1,0]})
}
// The two leaves of the gate: sheet steel with tubes across an open middle.
export function leaf(w,flip){
  const m=mason(),h=2.3,k=flip?-1:1
  const panel=(a,b,y0,y1)=>{for(const e of [-1,1])m.quad(...(e>0?[[a,y0,.035],[b,y0,.035],[b,y1,.035],[a,y1,.035]]:[[b,y0,-.035],[a,y0,-.035],[a,y1,-.035],[b,y1,-.035]]),'metal',0xa9a49a)}
  const at=(p,q)=>[min(k*p,k*q)*w,max(k*p,k*q)*w]
  panel(...at(-.5,-.28),.12,h);panel(...at(.28,.5),.12,h);panel(...at(-.28,.28),.12,.5)
  for(let i=0;i<8;i++){const y=.68+i*.215,[a,b]=at(-.28,.28);bar(m,[a,y,0],[b,y,0],.028,'metal',steel,{n:5})}
  for(const x of [-.5,-.28,.28,.5])m.box(x*w,.08,0,.05,h-.06,.08,'metal',0x8d8a83)
  for(const y of [.1,h])m.box(0,y,0,w,.05,.09,'metal',0x8d8a83)
  for(const x of [-.4,.4])m.tube(x*w,.0,0,.06,.1,'metal',0x3b3d3e,{n:8})
  return m.geometry()
}
// The gate for cars, one low leaf on wheels: a frame with upright tubes, and
// the rail on which it runs.
export function carLeaf(){
  const m=mason(),{w,h}=carGate,n=round(w/.32)
  for(const y of [.12,h-.08])m.box(0,y,0,w,.08,.07,'metal',0x34403c);m.box(0,.62,0,w,.05,.05,'metal',0x34403c)
  for(const x of [-w/2+.04,-w/6,w/6,w/2-.04])m.box(x,.12,0,.08,h-.12,.08,'metal',0x34403c)
  for(let i=1;i<n;i++)bar(m,[-w/2+w*i/n,.2,0],[-w/2+w*i/n,h-.04,0],.014,'metal',0x3f4d48,{n:4})
  for(const x of [-w/2+.7,0,w/2-.7])m.tube(x,.015,0,.07,.11,'metal',0x2a2d2e,{n:8})
  // A white band with red bars, so that a driver sees it at night.
  for(const e of [-1,1])for(let i=0;i<12;i++){const a=-w/2+w*i/12,b=a+w/12,z=e*.045,q=[[a,.78,z],[b,.78,z],[b,.98,z],[a,.98,z]];m.quad(...(e>0?q:[q[1],q[0],q[3],q[2]]),'plain',i%2?0xe8e6df:0xb8322b,{glow:-.2})}
  return m.geometry()
}
export const carHouse=fromSite(carGate.u,carGate.v)
function carWay(m){
  const {w}=carGate
  m.with(carHouse[0],0,carHouse[1],-turn,()=>{
    m.box(-w/2,.024,0,w*2,.02,.06,'metal',0x6d7375)
    // Two posts guide the leaf, one catches it.
    for(const [x,z] of [[-w/2-.12,.12],[-w/2-.12,-.14],[w/2+.1,.12]])m.box(x,0,z,.12,1.75,.1,'metal',0x34403c)
  })
}
function fences(m,fine){
  // Steel tubes between blue grey pillars, east of the name.
  along(m,tubes.map(inHouse),4.1,(l,k,last)=>{
    for(const x of last?[-l/2,l/2]:[-l/2]){m.box(x,0,0,.62,1.95,.42,'plain',pillar);m.box(x,1.95,0,.72,.1,.52,'plain',0x7f92a3)}
    if(!fine)return
    for(let i=0;i<8;i++)bar(m,[-l/2,.3+i*.2,0],[l/2,.3+i*.2,0],.026,'metal',steel,{n:4})
    for(const x of [-l/6,l/6])bar(m,[x,.05,0],[x,1.76,0],.03,'metal',0x6a5d50,{n:4})
  })
  // Iron spears with a hedge behind them, along the avenue.
  const spears=[...railing.slice(0,3)].map(inHouse)
  if(fine)along(m,spears,3.05,l=>{
    m.box(-l/2,0,0,.36,1.9,.36,'plain',0xb9b3a4);m.box(-l/2,1.9,0,.46,.1,.46,'plain',0xcfc9ba);m.box(0,0,0,l,.34,.24,'plain',0xaaa495)
    for(const y of [.5,1.45])m.box(0,y,0,l,.045,.035,'metal',0x26302c)
    for(let i=1;i<12;i++){const x=-l/2+l*i/12;m.box(x,.34,0,.024,1.36,.024,'metal',0x26302c,{top:false});m.tube(x,1.7,0,.03,.16,'metal',0x26302c,{n:4,top:.002,cap:false})}
  })
  hedgeRow(m,[gateAt(8.1,-1.3),[-21.6,front-1.2],[parking.u-parking.w/2-.8,front-1.2]].map(inHouse),{h:1.15,step:fine?.85:3.4})
  // Plastered walls towards the park, the drive next door and the back.
  for(const [line,h] of [[eastWall,1.15],[westWall,1.9]]){
    const l=line.map(inHouse)
    along(m,l,4.2,(n,k)=>{
      m.box(0,0,0,n+.02,h,.24,'plain',wall,{shade:.95+.08*wobble(k,2)});m.box(0,h,0,n+.02,.09,.34,'plain',0xcbc5b6)
      m.box(-n/2,0,0,.42,h+.25,.42,'plain',0xc2bcad)
      if(line===eastWall&&fine){for(const y of [.32,.62])m.box(0,h+y,0,n,.035,.035,'metal',0x3a4440);for(let i=1;i<6;i++)m.box(-n/2+n*i/6,h+.09,0,.03,.6,.03,'metal',0x3a4440)}
    })
  }
  const back=[eastWall.at(-1),westWall.at(-1)].map(inHouse)
  along(m,back,4.2,n=>{m.box(0,0,0,n+.02,1.9,.24,'plain',wall);m.box(0,1.9,0,n+.02,.09,.34,'plain',0xcbc5b6)})
  // Low hedges close the yard beside the house.
  for(const e of yardEnds)hedgeRow(m,e.map(inHouse),{h:1.25,w:1.2,step:fine?.85:3.4})
}
// A small house for two clerks. The window with the counter looks at the gate.
function tickets(m){
  const [x,z]=fromSite(booth.u,booth.v),{w,d}=booth
  m.with(x,0,z,booth.yaw-turn,()=>{
    const line=straight([-w/2,d/2],[w/2,d/2]),deep=-d/2+.1,x1=w/2-.12
    m.box(0,0,0,w+.3,.16,d+.3,'plain',0xb5afa1)
    m.wall(line,.16,2.75,{kind:'plain',col:0xd8dcdc,thick:.16,holes:[{from:w/2-1.05,to:w/2+1.05,low:1.02,high:1.95,cuts:[w/2-1.05,w/2+1.05],span:()=>[1.02,1.95],open:true}],rim:{kind:'plain',col:0x6f8294}})
    // The room behind the window, with a lamp and a shelf of tickets.
    m.quad([-x1,.16,deep],[x1,.16,deep],[x1,2.7,deep],[-x1,2.7,deep],'plain',0xbfc9cc,{glow:.55});m.quad([-x1,.16,d/2-.16],[-x1,.16,deep],[-x1,2.7,deep],[-x1,2.7,d/2-.16],'plain',0xb3bdc0,{glow:.5});m.quad([x1,.16,deep],[x1,.16,d/2-.16],[x1,2.7,d/2-.16],[x1,2.7,deep],'plain',0xb3bdc0,{glow:.5})
    m.quad([-x1,.17,d/2-.16],[x1,.17,d/2-.16],[x1,.17,deep],[-x1,.17,deep],'plain',0x6d7478,{glow:.3});m.quad([-x1,2.7,deep],[x1,2.7,deep],[x1,2.7,d/2-.16],[-x1,2.7,d/2-.16],'plain',0xe4e6e2,{glow:.7})
    m.box(-.6,1.3,deep+.12,1.1,.05,.24,'timber',0x8a6a46,{glow:.5});for(let i=0;i<5;i++)m.box(-1+i*.2,1.35,deep+.12,.14,.2+.05*(i%3),.16,'plain',[0x2f5f9e,0xb5603c,0xd8c27a,0x4f7f6a,0x9a4a5a][i],{glow:.5})
    m.quad([w/2,.16,d/2],[w/2,.16,-d/2],[w/2,2.75,-d/2],[w/2,2.75,d/2],'plain',0xc9cdcd);m.quad([-w/2,.16,-d/2],[-w/2,.16,d/2],[-w/2,2.75,d/2],[-w/2,2.75,-d/2],'plain',0xc9cdcd)
    m.quad([w/2,.16,-d/2],[-w/2,.16,-d/2],[-w/2,2.75,-d/2],[w/2,2.75,-d/2],'plain',0xbfc4c4)
    m.box(0,1,d/2+.14,2.3,.05,.34,'marble',0xd9d5ca)
    m.box(0,2.75,.35,w+.7,.16,d+1.5,'plain',0xe8e6df);m.box(0,2.2,d/2+.03,w-.2,.44,.05,'plain',blue,{glow:-.4})
    for(const s of [-1,1])bar(m,[s*(w/2-.05),0,d/2+1],[s*(w/2-.05),2.75,d/2+1],.045,'metal',steel,{n:6})
  })
}
function flag(m,x,z){
  m.box(x,.36,z,.9,.3,.9,'plain',0xd8d3c6);bar(m,[x,.6,z],[x,10.4,z],.05,'metal',0xc9cccc,{n:6});m.tube(x,10.4,z,.07,.1,'metal',0xcaa54a,{n:6})
  // The national flag, ten to six, the disc a little towards the pole.
  const n=8,w=2.3,h=w*.6,y=8.85,wave=t=>.16*sin(t*5.2)*t,P=(t,v,e=0)=>[x+.06+w*t*.93,y+h*v-.16*t*t,z+wave(t)+e]
  for(let i=0;i<n;i++)for(const e of [1,-1]){
    const a=i/n,b=(i+1)/n,q=[P(a,0),P(b,0),P(b,1),P(a,1)];m.quad(...(e>0?q:[q[1],q[0],q[3],q[2]]),'plain',0x0d6b4c)
    const R=t=>{const k=(t-.45)*w/(h/3)*.6;return abs(k)<1?Math.sqrt(1-k*k)/3:0},r=R(a),s=R(b)
    if(r||s){const c=[P(a,.5-r,.012*e),P(b,.5-s,.012*e),P(b,.5+s,.012*e),P(a,.5+r,.012*e)];m.quad(...(e>0?c:[c[1],c[0],c[3],c[2]]),'plain',0xd3283c)}
  }
}
export function* things(fine=true){
  const m=mason()
  atGate(m,()=>entrance(m));yield
  fences(m,fine);carWay(m);yield
  tickets(m)
  if(fine){
    for(const [i,[x,z]] of palms.entries())sago(m,x,z,.42+.2*abs(wobble(i,5)),i)
    yield
    // A curved rail with a flowering hedge between the pond and the lawn.
    const bow=[[23.4,55.6],[17.6,57.8],[9.4,60.4],[0,61.4],[-9,61.2],[-18.4,59.8],[-25.6,57.6]]
    hedgeRow(m,bow.map(([x,z])=>[x*1.02,z+.95]),{w:.8,h:.72,col:0x4d6f2c,step:.5,blossom:.7})
    for(const y of [.42,.78])path(m,bow.map(([x,z])=>[x,y,z]),.024,'metal',steel,{n:5})
    for(let i=1;i<bow.length;i++)for(let k=0;k<3;k++){const p=bow[i-1].map((v,j)=>v+(bow[i][j]-v)*k/3);bar(m,[p[0],0,p[1]],[p[0],.78,p[1]],.022,'metal',steel,{n:4})}
    // The red desk with the plate, and the flag beside the steps.
    m.with(lectern[0],0,lectern[1],.12,()=>{
      m.box(0,.33,0,1.9,.26,1.3,'paving',brick);prism(m,[[-.8,-.5],[.8,-.5],[.8,.5],[-.8,.5]],.55,1.15,'paving',brick)
      m.quad([-.8,1.15,.5],[.8,1.15,.5],[.8,1.72,-.42],[-.8,1.72,-.42],'paving',brick);m.quad([-.62,1.26,.36],[.62,1.26,.36],[.62,1.68,-.3],[-.62,1.68,-.3],'plain',0xe9e6dc)
      for(const s of [-1,1])facet(m,...(s>0?[[.8,1.15,.5],[.8,1.15,-.5],[.8,1.72,-.42]]:[[-.8,1.15,-.5],[-.8,1.15,.5],[-.8,1.72,-.42]]),'plain',brick)
      m.quad([.8,1.15,-.5],[-.8,1.15,-.5],[-.8,1.72,-.42],[.8,1.72,-.42],'plain',brick)
    })
    flag(m,...pole)
    yield
    // A blue frame that leans, an orange wing, and the pale blue ball behind
    // the fence: three playthings that every photograph of the garden shows.
    m.with(-28.4,.33,46.2,.5,()=>{const p=[[-.75,0],[-.55,2.5],[.75,2.75],[.55,.1]].map(([x,y])=>[x,y,0]);for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];for(const e of [-.12,.12])bar(m,[a[0],a[1],e],[b[0],b[1],e],.13,'plain',0x2a74d2,{n:4})}})
    m.with(4.6,.33,42.2,-.4,()=>{const p=t=>[(t-.4)*1.1,2.5*t*(2-t)*.95,.3*sin(t*3)];for(let i=0;i<6;i++)bar(m,p(i/6),p((i+1)/6),.2-.022*i,'plain',0xd9622b,{n:5})})
    const [gx,gz]=fromSite(...gateAt(-17.6,-3.4))
    m.tube(gx,0,gz,.7,.5,'plain',0xa9b2b7,{n:14});for(let i=0;i<7;i++){const t0=-PI/2+PI*i/7,t1=-PI/2+PI*(i+1)/7,r=1.15;m.tube(gx,.5+r+r*sin(t0),gz,max(.01,r*cos(t0)),r*(sin(t1)-sin(t0)),'plain',i%2?0x9fc3d6:0x8fb6cc,{n:16,top:max(.005,r*cos(t1)),cap:false})}
    for(const [x,z] of [[-22.2,45.6],[14.8,43],[-34,49.4],[24.6,53.2],[-20,38.8]]){m.box(x,0,z,.46,.82,.42,'plain',0x2a63c4);m.box(x,.82,z,.5,.2,.46,'plain',0x3b78d6)}
    // Benches of stone in the shade on the east side.
    for(const c of [-6,2,10,18])m.with(-55.6+c*.1,0,c,PI/2,()=>{m.box(0,.38,0,1.9,.09,.46,'marble',0xcfcabd);for(const s of [-.7,.7])m.box(s,0,0,.16,.38,.4,'plain',0xaaa599)})
    // Painted bays for cars and one for a bus.
    for(let i=0;i<=4;i++){const [x,z]=fromSite(parking.u-3.6-i*2.7*.21+.3,front-8-i*5.8);m.box(x,.034,z,6.2,.006,.11,'plain',0xd9d6cc)}
  }
  return m
}
// A lamp post for the forecourt, one metre of `m` per metre.
export function lampPost(){
  const m=mason()
  m.tube(0,0,0,.16,.35,'plain',0x9aa0a2,{n:8});m.tube(0,.35,0,.055,3.5,'metal',0x3a4244,{n:7,top:.045,cap:false});m.tube(0,3.85,0,.06,.1,'metal',0x3a4244,{n:8,top:.2,cap:false})
  for(let i=0;i<5;i++){const a=-PI/2+PI*i/5,b=-PI/2+PI*(i+1)/5,r=.24;m.tube(0,4.16+r*sin(a),0,max(.01,r*cos(a)),r*(sin(b)-sin(a)),'lamp',0xfff0cf,{n:10,top:max(.004,r*cos(b)),cap:false})}
  return m.geometry()
}
