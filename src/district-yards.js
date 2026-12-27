// Ground floors that belong to one part of the city: the walled forecourts of
// the housing quarters, with a gate and parking under the flats, and the
// raised restaurant fronts of Banani. Local X runs along the footpath, Z
// points out to it, and everything here stays behind the plot line at z = 0.
import {bay,white,iron,blend,crate,pillar,within} from './city-facade-parts.js'
import {streetBoard} from './street-signs.js'
import {hash,random} from './city-build-plots.js'
import {gateside,motorcycle} from './district-furniture.js'

const steel=0x2b2f31,shade=0x5a564e,paving=0xa59c8d,lampColour=0xffe0a6
const cars=[0xe9e9e6,0xb9bec2,0x2b2e33,0x7c1f22,0x35506b,0xd9d2c1]
const gates=[0x22282b,0x5a2420,0x1f4d3d,0x27466b,0x3b3f42,0x7a5a34]

// How each quarter closes its plots. `high` is masonry, `rail` the open
// ironwork above it, `pier` the distance between two piers. Along Airport Road
// a wall of about four feet with creepers was built in 2017.
const fences={
  estate:{high:2.35,rail:0,gate:3.5,tall:2.6,pier:4.4,vine:.72,wall:['trim','render','trim'],closed:true,colours:[0,0,4,5]},
  model:{high:1.5,rail:.78,gate:3.1,tall:2.25,pier:3.2,vine:.66,wall:['coursing','render','render'],colours:[2,1,3,4]},
  sector:{high:1.85,rail:.5,gate:3.3,tall:2.35,pier:3,vine:.34,wall:['render','coursing','render'],colours:[1,2,0,4]},
  garden:{high:.92,rail:.84,gate:3.1,tall:1.9,pier:2.6,vine:.6,wall:['trim','trim','render'],colours:[3,0,2,4]},
  compound:{high:1.2,rail:.95,gate:4.4,tall:2.1,pier:3.4,vine:.62,wall:['concrete','render','concrete'],colours:[0,4,2,0]}
}
// The gate stands at one end of the plot, or as far along as it takes to get
// clear of the trees and poles at the kerb. A car has to come out of it.
function opening(a,gate,s){
  const end=a.w/2-gate/2-.36
  let best=s*end,least=Infinity
  for(let k=0;k<=end*2+.01;k+=.4){
    const x=s*(end-k)
    const over=Math.max(0,...(a.kerb??[]).map(([u,r])=>gate/2+r-.2-Math.abs(u-x)))
    if(over<least-.05){least=over;best=x}
    if(!over)break
  }
  return best
}
// Everything about a yard that the far mesh and the close detail both need:
// `x` and `gate` are the middle and the width of the drive.
export function yardPlan(a){
  const {w,look,seed}=a,f=fences[look.walled],s=look.turn
  const gate=Math.min(f.gate,w*.52),x=opening(a,gate,s)
  const l=x-gate/2+w/2,r=w/2-x-gate/2
  // Ends of the wall on both sides of the gate, as centre and width.
  const walls=[[-w/2+l/2,l],[w/2-r/2,r]].filter(([,n])=>n>.3)
  const tone=look.houses[0].look.wall,kind=(seed>>>4)%3
  return {f,s,gate,x,walls,kind,tone,back:look.yard,paint:gates[f.colours[(seed>>>9)%4]],
    face:look.walled==='estate'&&kind===2?blend(tone,0xc9b28c,.5):kind===0?tone:blend(tone,0xffffff,.35),
    // The first blocks of Banani, the small villas and most houses of
    // Nikunja 1 have a flat downstairs, the others park their cars there.
    flat:h=>h.look.form==='villa'||look.walled==='model'&&h.seed%3===0||look.walled==='garden'&&h.seed%4>0||look.walled==='compound'}
}

export function yard(b,a){
  const {w}=a,{f,s,gate,x,walls,kind,back,paint,face,flat}=yardPlan(a),{high,rail,tall}=f,tex=f.wall[kind],r=w/2
  const far=-back-Math.min(4.8,a.look.houses[0].d-.4)
  b.quad([-r,.05,0],[r,.05,0],[r,.05,far],[-r,.05,far],paving,'plaster',.86)
  for(const [u,n] of walls){
    // Brick keeps its scale by repeating along a long wall.
    const parts=tex==='coursing'?Math.max(1,Math.round(n/2.6)):1
    for(let i=0;i<parts;i++)b.panel(u+((i+.5)/parts-.5)*n,.03,0,n/parts,high,tex,tex==='coursing'?0xfff0e4:face,1,.86)
    b.quad([u+n/2,.03,-.2],[u-n/2,.03,-.2],[u-n/2,high,-.2],[u+n/2,high,-.2],face,'render',.8)
    // A stained base and piers give a long wall its scale.
    if(tex!=='coursing')b.panel(u,.03,.012,n,.26,'plaster',blend(face,0x8a8172,.62))
    const piers=Math.max(1,Math.round(n/f.pier)),tone=tex==='coursing'?white:blend(face,kind===1?0x9b8f7c:0xffffff,.3),t=high+(rail?rail+.12:0)
    for(let i=0;i<piers;i++){
      const x=u+((i+(s>0?0:1))/piers-.5)*n+(s>0?.15:-.15)
      b.panel(x,.03,.06,.28,t-.03,'trim',tone)
      b.quad([x-.14,.03,-.14],[x-.14,.03,.06],[x-.14,t,.06],[x-.14,t,-.14],tone,'trim',.8)
      b.quad([x+.14,.03,.06],[x+.14,.03,-.14],[x+.14,t,-.14],[x+.14,t,.06],tone,'trim',.8)
    }
    b.panel(u,high,.07,n,.09,'trim',white)
    b.quad([u-n/2,high+.09,.07],[u+n/2,high+.09,.07],[u+n/2,high+.09,-.26],[u-n/2,high+.09,-.26],white,'trim')
    if(rail)b.panel(u,high+.09,-.08,n,rail,kind===1?'castIron':'rail',blend(paint,0xb9b4a6,.25))
  }
  for(const t of [-1,1]){
    const u=x+t*(gate/2+.17)
    pillar(b,u,.02,-.12,.34,tall+.22,.36,tex==='coursing'?0xfff0e4:face,tex)
    crate(b,u,tall+.24,-.12,.46,.1,.48,white)
  }
  // Leaves of sheet steel in Gulshan, bars everywhere else.
  if(f.closed)b.panel(x,.08,-.1,gate,tall-.12,'stripe',paint,.94)
  else{
    b.panel(x,.08,-.1,gate,tall-.1,kind===1?'cage0':'cage1',blend(paint,0xffffff,.16))
    b.panel(x,.08,-.105,gate,.62,'trim',paint,.92)
  }
  b.panel(x,tall-.06,-.055,gate,.09,'trim',paint)
  // Inner faces of the walls shared with the neighbours. A shallow plot has
  // no yard: its wall closes the space between the columns.
  if(back>.2)for(const t of [-1,1]){
    const u=t*(r-.05),A=t<0?0:-back,B=t<0?-back:0
    b.quad([u,.03,A],[u,.03,B],[u,1.8,B],[u,1.8,A],0xd6d0c3,'render',.86)
  }
  for(const h of a.look.houses)within(b,h.x,h.z,()=>flat(h)?downstairs(b,h,back):parking(b,h,-h.x+x))
}
// Flats stand on columns above their cars.
function parking(b,h,gx){
  const {w,look}=h,r=w/2,deep=Math.min(4.8,h.d-.4),n=Math.max(2,Math.round(w/3.7)),t=3.42
  b.panel(0,.05,-deep,w,4.2,'render',0x87807a,.62)
  b.quad([-r,t,-deep],[r,t,-deep],[r,t,0],[-r,t,0],look.wall,'plaster',.42)
  for(const s of [-1,1]){
    const x=s*r,A=s<0?0:-deep,B=s<0?-deep:0
    b.quad([x,.05,A],[x,.05,B],[x,t,B],[x,t,A],0xa9a299,'render',.7)
  }
  // Nobody sees the backs of the columns: the rear wall is close behind.
  const tone=blend(look.wall,0x9a958a,.22),top=t-.02
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(w-.42),l=x-.21,q=x+.21
    b.panel(x,.05,-.03,.42,top,'render',tone)
    if(i)b.quad([l,.05,-.45],[l,.05,-.03],[l,top,-.03],[l,top,-.45],tone,'render',.84)
    if(i<n)b.quad([q,.05,-.03],[q,.05,-.45],[q,top,-.45],[q,top,-.03],tone,'render',.84)
  }
  b.panel(0,t,.02,w,bay-t,'render',look.wall,.96)
  b.quad([gx*.4-.6,t-.03,-2],[gx*.4+.6,t-.03,-2],[gx*.4+.6,t-.03,-1.82],[gx*.4-.6,t-.03,-1.82],0xfff1cf,'lamp')
}
// A lived-in ground floor with barred windows and a door. Its canopy and step
// end behind the boundary wall, however shallow the yard is.
function downstairs(b,h,back){
  const {w,look,seed}=h,n=Math.max(2,Math.round(w/3)),door=(seed>>>3)%n
  b.panel(0,.05,.03,w,.5,'plaster',0x9b8f80)
  for(let i=0;i<n;i++)b.panel(((i+.5)/n-.5)*w,.5,.003,w/n,3.4,i===door?'veranda0':i%2?'slider0':'slider2',look.wall,.98,.9)
  b.panel(0,3.9,.003,w,bay-3.9,'trim',look.wall)
  const x=((door+.5)/n-.5)*w
  const out=Math.min(1.1,back-.1)
  if(out<.4)return
  crate(b,x,3.05,out/2,w/n*.96,.13,out,look.accent)
  crate(b,x,.05,out*.45,w/n*.8,.3,out*.82,0xb9ad9a,'plaster')
}

export function yardDetail(b,f,a){
  const {w,look,seed}=a,p=yardPlan(a),{s,gate,x,walls,back,paint,face}=p,{high,rail,tall}=p.f,rnd=random(seed^0x47c1d3)
  const kind=look.walled
  for(const t of [-1,1]){
    const u=x+t*(gate/2+.17)
    b.box(u,tall+.34,-.12,.05,.12,.05,iron)
    f.lathe(u,tall+.44,-.12,[[0,.07],[.09,.13],[.2,.13],[.29,.05],[.3,0]],lampColour,'lamp',7)
  }
  // Hinges, latch and the wicket in one leaf.
  if(p.f.closed)for(let i=0;i<=4;i++)b.box(x+(i/4-.5)*(gate-.1),.1,-.065,.06,tall-.2,.05,blend(paint,0xffffff,.1))
  b.box(x-s*gate*.24,.1,-.05,.05,1.9,.05,blend(paint,0xffffff,.22));b.box(x+s*.02,1.02,-.03,.2,.09,.05,0xb9b4a6)
  // A grating carries the rain across the driveway.
  f.box(x,.045,.12,gate,.02,.24,0x3a3a38,'stripe')
  const [u,n]=walls.reduce((m,v)=>v[1]>m[1]?v:m,walls[0]??[0,0])
  if(n>1.2){
    // House number and letter box beside the gate.
    const v=x-s*(gate/2+.72)
    f.box(v,1.36<high?1.18:high-.42,.02,.42,.27,.03,[0x23392f,0x5a2420,0x2b3b52,0xe9e4d6][seed%4])
    f.box(v-s*.42,.92,.02,.2,.26,.08,paint)
    const {vine}=p.f
    // Creepers and bougainvillea over the wall, hedges and pots behind it.
    const tint=kind==='model'&&seed%2?0xe59cc4:0xc3d89a
    for(let i=0,m=Math.max(1,Math.round(n/2.2));i<m;i++){
      const q=u+((i+.5)/m-.5)*n
      if(rnd()<vine)f.panel(q,high+(rail?rail*.55:.12)-.86,.055,n/m*1.02,1,'leaves',tint)
      if(rnd()<vine+.2)hedge(f,q,-.62,n/m*.96,high+.18+rnd()*.42,kind==='compound'?0x9fbf72:0xb7cf95)
    }
  }
  gateside(f,a,x-s*(gate/2+.36),-s,n)
  // The guard has his box inside, where the yard is deep enough for one.
  if(back>1.35&&(kind==='estate'||kind==='compound'))guardBox(b,f,x-s*(gate/2+1.05),Math.max(-back+.62,-.95),look.houses[0].look.wall)
  for(const h of look.houses)if(!p.flat(h)){
    const deep=Math.min(4.8,h.d-.4),slots=Math.max(1,Math.floor(h.w/3.2))
    for(let i=0;i<slots;i++)if(rnd()<(kind==='estate'?.8:.56))
      within(f,h.x+((i+.5)/slots-.5)*(h.w-.6),h.z,()=>car(f,-Math.min(2.6,deep-2.1),cars[Math.floor(rnd()*cars.length)]))
  }
  if((kind==='model'||kind==='sector')&&seed%5===0&&n>1.6)f.panel(u,.62,.03,.62,.86,'paste5-1-240',0xf3eee0)
}
// Crossed cards of leaves stand up as a clipped hedge.
export function hedge(b,x,z,w,h,tint){
  for(let i=0;i<3;i++){
    const l=x-w/2,r=x+w/2,k=z-.24+i*.2,y=h-i*.1
    b.quad([r,y,k],[l,y,k],[l,.04,k-.1],[r,.04,k-.1],i===1?blend(tint,0x6f8f4c,.4):tint,'leaves')
  }
}
export function guardBox(b,f,x,z,col=white){
  b.box(x,.05,z,1.14,.92,1.06,col)
  b.box(x,.97,z,1.1,.98,1.02,0x31424a,'glassRail')
  for(const s of [-1,1])for(const t of [-1,1])b.box(x+s*.54,.97,z+t*.5,.07,.98,.07,col)
  b.box(x,1.95,z,1.4,.12,1.2,col)
  f.box(x,1.86,z,.5,.06,.1,lampColour,'lamp')
}
// A saloon seen between bars or in the shade of the flats. Nose to the gate.
function car(b,z,col){
  const glass=0x1d262b,r=.86,l=-r,f=z+2.05,k=z-2.05
  b.box(0,.34,z,1.72,.46,4.1,col)
  const y=.8,t=1.42
  b.quad([l,y,f-1.2],[r,y,f-1.2],[r-.16,t,f-1.85],[l+.16,t,f-1.85],glass,'glassRail')
  b.quad([l+.16,t,f-1.85],[r-.16,t,f-1.85],[r-.16,t,k+1.1],[l+.16,t,k+1.1],col,'trim')
  b.quad([l,y,k+.55],[l,y,f-1.2],[l+.16,t,f-1.85],[l+.16,t,k+1.1],glass,'trim',.9)
  b.quad([r,y,f-1.2],[r,y,k+.55],[r-.16,t,k+1.1],[r-.16,t,f-1.85],glass,'trim',.9)
  b.quad([r,y,k+.55],[l,y,k+.55],[l+.16,t,k+1.1],[r-.16,t,k+1.1],glass,'trim',.8)
  for(const s of [-1,1]){
    b.box(s*.62,.52,f+.01,.34,.15,.04,0xf6f1dc)
    for(const v of [f-.82,k+.8])b.box(s*.8,.05,v,.2,.58,.6,0x1c1c1c)
  }
  b.box(0,.42,f+.01,.62,.12,.03,0xf2f0e8)
}

// Banani Road 11: every narrow house has its own raised eating place or shop
// behind glass, a few steps up from the footpath, and a stair to the floors
// above. Trades follow the atlas display that stands in the window.
const rooms=[
  {view:'battens',tint:0xd9a878,sign:9,warm:true},{view:'shop8',tint:0xf6d9b4,sign:8,warm:true},{view:'glazing1',tint:0xf0ece0,sign:32},
  {view:'shop13',tint:0xf4e6d2,sign:4},{view:'battens',tint:0x8d6a52,sign:37,warm:true},{view:'shop14',tint:0xf4e2c8,sign:8,warm:true},
  {view:'glazing2',tint:0xf4f0e4,sign:20},{view:'shop19',tint:0xf4e6d2,sign:13},{view:'shop3',tint:0xe8e4da,sign:36},{view:'brick',tint:0xf0d8c4,sign:21,warm:true}
]
const room=(h,i)=>rooms[(hash(h.seed%8191,7)+i*3)%rooms.length]
const awnings=[0x7c2f2a,0x1f4d3d,0x2b3b52,0xc98a2e,0x3b3f42,0x8c4b2c]
export function cafes(b,a){
  const {w}=a
  b.panel(0,.05,-2.5,w,4.2,'plaster',shade,.6)
  for(const [i,h] of a.look.houses.entries())within(b,h.x,0,()=>{
    const {w,look:f,seed}=h,r=w/2,s=f.turn,door=1.15,run=w-door-.3,x0=-s*(door+.02)/2,floor=.46,deep=1.05,p=room(h,i)
    // Plinth with three steps cut into it.
    const sw=Math.min(2.4,run*.45),sx=x0+s*(run/2-sw/2),rest=run-sw,rx=x0-s*sw/2
    crate(b,rx,.02,-deep/2-.02,rest,floor,deep,0xb7ada0,'plaster')
    for(let k=0;k<3;k++)crate(b,sx,.02,-deep/2-.02-k*.17,sw,floor*(k+1)/3,deep-k*.34,k%2?0xc4bbad:0xb1a798,'plaster')
    // Shop window, glazed doors, and dark reveals on both sides.
    const n=Math.max(1,Math.round(run/3.4))
    for(let j=0;j<n;j++)b.panel(x0+((j+.5)/n-.5)*run,floor,-deep-.62,run/n,2.76,p.view,p.tint,.95,.8)
    b.panel(sx,floor,-deep,Math.min(sw,1.9),2.62,'entry',0xfff1d8)
    b.quad([-r,floor,0],[-r,floor,-deep-.62],[-r,bay,-deep-.62],[-r,bay,0],f.wall,'trim',.7)
    b.quad([r,floor,-deep-.62],[r,floor,0],[r,bay,0],[r,bay,-deep-.62],f.wall,'trim',.7)
    b.quad([-r,3.16,-deep-.62],[r,3.16,-deep-.62],[r,3.16,0],[-r,3.16,0],0x8f8779,'plaster',.5)
    b.box(x0,3.06,-deep+.3,run*.8,.05,.1,p.warm?0xffc987:0xfff0d2,'lamp')
    // The stair to the upper floors, open to the street day and night.
    const dx=s*(r-door/2-.12)
    b.panel(dx,.05,-1.5,door,3.1,'concrete',0x76706a,.7)
    for(let k=0;k<4;k++)crate(b,dx,.02,-.45-k*.27,door,.19*(k+1),.28,0x9d9588,'plaster')
    b.box(dx,2.94,-.6,.5,.05,.09,0xf3f6ea,'lamp')
    pillar(b,dx-s*(door/2+.07),.02,-.1,.16,3.14,.24,f.wall,'trim')
    for(const t of [-1,1])pillar(b,t*(r-.1),.02,-.06,.2,4.3,.26,f.wall,'trim')
    b.panel(0,3.14,.02,w,bay-3.14,'trim',blend(f.wall,f.accent,.72))
    const bw=Math.min(run,5.4)
    b.box(x0,3.17,.1,bw,1.12,.16,steel)
  })
  // Lettering is placed in plot metres. A name from the city map goes to the
  // widest front, the others are invented like everywhere else.
  const known=a.shops[0]?.mapped&&a.look.houses.reduce((p,q)=>q.w>p.w?q:p)
  for(const [i,h] of a.look.houses.entries()){
    const door=1.15,run=h.w-door-.3,x=h.x-h.look.turn*(door+.02)/2,bw=Math.min(run,5.4),p=room(h,i)
    if(h===known)streetBoard(b,a,x,3.2,.2,bw-.1,1.06,'front'+a.logo,a.shops[0],a.logo)
    else if(p.sign===9&&h.seed%2)streetBoard(b,a,x,3.2,.2,bw-.1,1.06,'front11',{label:11,code:h.seed>>>12},11)
    else streetBoard(b,a,x,3.2,.2,bw-.1,1.06,'sign'+p.sign,{sign:p.sign,code:h.seed>>>12})
  }
}
export function cafesDetail(b,f,a){
  for(const [i,h] of a.look.houses.entries())within(b,h.x,0,()=>within(f,h.x,0,()=>{
    const {w,look:k,seed}=h,s=k.turn,door=1.15,run=w-door-.3,x0=-s*(door+.02)/2,floor=.46,deep=1.05,p=room(h,i),rnd=random(seed^0x7b3d1)
    const sw=Math.min(2.4,run*.45),rest=run-sw,rx=x0-s*sw/2,sx=x0+s*(run/2-sw/2)
    if(p.warm){
      // Fabric over the steps, warm lamps, a table for two on the plinth.
      const col=awnings[(seed>>>5)%awnings.length],l=x0-run/2,r=x0+run/2
      if(seed%3)for(const [dim,flip] of [[1,0],[.6,1]]){
        const q=[[l,2.72,.72],[r,2.72,.72],[r,3.16,.06],[l,3.16,.06]]
        b.quad(...(flip?[q[1],q[0],q[3],q[2]]:q),seed%5===0?0xffffff:col,seed%5===0?'awning':'plaster',dim)
      }
      for(let j=0;j<3;j++){
        const u=x0+(j-1)*run*.28
        f.box(u,2.56,-.8,.02,.6,.02,iron);f.lathe(u,2.4,-.8,[[0,.13],[.12,.1],[.19,.03]],0xb98a4a,'trim',7);f.box(u,2.39,-.8,.12,.04,.12,0xffc77a,'lamp')
      }
      f.box(rx,floor+.7,-.55,.6,.04,.6,0x8d6a4a,'plank');f.box(rx,floor,-.55,.07,.7,.07,iron)
      for(const t of [-1,1]){f.box(rx+t*.55,floor+.42,-.55,.36,.04,.38,0x6a4936,'plank');f.box(rx+t*.7,floor+.42,-.55,.04,.44,.36,0x6a4936,'plank');f.box(rx+t*.55,floor,-.55,.3,.42,.04,iron)}
    }else{
      f.box(rx,2.86,-.7,rest*.8,.05,.07,0xf6f3e6,'lamp')
      for(let j=0;j<2;j++)f.box(rx+(j-.5)*rest*.5,floor,-.7,rest*.34,.85,.4,j?0xd8cbb4:0x4a4036)
    }
    // Planter against the plinth, menu board by the steps, meters by the stair.
    hedge(f,rx,-.05,rest*.9,floor+.55,0xa9c47e)
    f.quad([sx-.36,.02,.34],[sx-.02,.02,.34],[sx-.02,.86,.2],[sx-.36,.86,.2],p.warm?0x2b2a26:0xe8e0cc,'trim')
    f.quad([sx-.02,.02,.06],[sx-.36,.02,.06],[sx-.36,.86,.2],[sx-.02,.86,.2],0x4a4036,'trim')
    const dx=s*(w/2-door/2-.12)
    for(let j=0;j<3;j++)f.box(dx+s*(door/2-.03),1.3+j*.42,-.5,.05,.34,.24,j%2?0x7b8486:0x5b6467)
    for(let j=0;j<4;j++)f.panel(dx+(j%2-.5)*.44,2.06+(j>>1)*.36,-1.49,.4,.3,'sign'+[32,20,24,14,8,30][(seed+j*5)%6],0xf3eee0)
    if(rnd()<.5)f.box(x0+run*.5-.2,2.2,.12,.24,.34,.2,0xe9e4d6)
    if(seed%3===1&&rest>2.1)motorcycle(f,rx,.44,seed>>>5,s)
  }))
}

// Small shops of the old lanes sit on a raised floor. The keeper's platform
// comes forward to the plinth and a stone step leads up to it.
// Shops with a glass counter in front have no room for it.
const counters=new Set([1,3,6,11,12,14])
export function platforms(f,a){
  const {shops,storeWidth,seed}=a
  for(const [i,shop] of shops.entries()){
    const {x,sw,shut,code,merchandise}=shop,edge=Math.abs(x)-sw/2
    if(shut||sw<2.2||storeWidth&&edge<storeWidth/2+.35||(code+i)%5>2||counters.has(merchandise))continue
    const s=code%2?1:-1,step=.62,run=sw-step-.42,u=x+s*(step+.12)/2
    f.box(u,.03,.3,run,.4,.58,[0x8a5a38,0x74503a,0x9b9284][seed%3],seed%3===2?'plaster':'plank')
    f.box(u,.43,.3,run+.05,.045,.63,0xb28b69,'plank')
    f.box(x-s*(sw/2-step/2-.14),.03,.24,step,.2,.42,0xa59b8c,'concrete')
    // Folded mat, scales or a stack of boxes on the platform.
    if(code%3===0)f.box(u-run*.24,.475,.3,.62,.06,.42,0xc7a86a,'sheet')
    else if(code%3===1){f.box(u+run*.2,.475,.3,.46,.32,.36,0xb99566,'plank');f.box(u+run*.2-.1,.795,.3,.34,.24,.3,0xc7a77c,'plank')}
    else{f.lathe(u,.475,.3,[[0,.16],[.04,.17],[.26,.04]],iron,'trim',6);f.lathe(u,.73,.3,[[0,.19],[.03,.2]],0xb9b4a6,'trim',8)}
  }
}
