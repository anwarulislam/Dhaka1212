// Exteriors for the University of Dhaka. Every building stands on its mapped
// outline. Storeys, colour and the kind of façade come from photographs where
// one was found, otherwise from what is usual there, and the inventory in
// docs/du-campus-inventory.md says which. There is nothing behind the walls,
// except in a passage that leads through a building.
//
// `p` draws, see campus-pen.js. A building is {i,f,k,l,r,d,p,b}: name, family,
// look, storeys, outlines in metres, door, passages, name board.
import {doorways,edges,flanks} from './campus-plan.js'
import {portraits} from './campus-portraits.js'

const {abs,atan2,floor,hypot,max,min,PI}=Math
export {edges}
export const storey=3.4
const floorHeight=storey
// The shared wall material splits a pane into windows of this width.
const pane=2.92
const split=l=>max(1,floor((l-.1)/pane+.5))
const glass=0x35464c
const leafy=[0x3f6b3a,0x5b7d3c,0x486f45]

export function hash(name){
  let h=2166136261
  for(let i=0;i<name.length;i++)h=Math.imul(h^name.charCodeAt(i),16777619)
  return h>>>0
}
const within=(ring,x,z)=>{
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
  }
  return hit
}

// Which look a family has. Colours vary with the building, never at random.
const pick=(seed,list)=>list[seed%list.length]
function styleFor(b,seed){
  const pale=[0xe9e2d0,0xe6dcc0,0xdfe0d8,0xece6d4,0xe2d6bb]
  const base={wall:0xe8e2d2,band:0xdcd4c0,tex:'plaster',trim:0xf0ece0,plinth:0x8d8478,parapet:null,pier:.5,proud:.04,sill:.92,head:.5,shade:.55,glass}
  const at=o=>({...base,...o})
  switch(b.f){
    case 'modern':{
      const band=pick(seed,[0xcfd3cf,0xb9c3c6,0xc8b79c,0xd9d6ca])
      // Pairs of upright posts between the windows, a ledge on every floor.
      if(b.k==='fins')return at({wall:0xecebe4,band:0xe6e5dd,pier:.3,proud:.1,fins:1,shade:0})
      if(b.k==='infill')return at({wall:0xe6e4dc,band:0x7c3f31,bandTex:'brick',pier:.44,proud:.16,shade:.2})
      if(b.k==='ledges')return at({wall:0xd9dbd9,band:0xf0efe9,trim:0xcfd1ce,plinth:0x4a4d52,parapet:0xe9e9e4,pier:.42,proud:.24,shade:.38,ledge:true,sill:1.05,head:.62,crest:b.i==='iml'?0x5a5e63:0,top:b.l,board:b.i==='iml'?[0xf3f2ec,0x2a2f3a]:[0x24479b,0xf4f6f8]})
      if(b.k==='school')return at({wall:0xb3b8b9,band:0xc3c7c6,trim:0xe0ded4,pier:1.15,proud:.05,shade:.3,sill:1.25,head:.7,board:[0x1f4f9c,0xf4f6f8]})
      if(b.k==='eaves')return at({wall:0xf0eee6,band:0xe6e3d8,pier:.34,proud:.06,shade:1.35,open:true})
      if(b.k==='blankend')return at({wall:0xefede5,band:0xb9b5a8,pier:.4,shade:.5,blank:18})
      if(b.k==='admin')return at({wall:0xe9dfc4,band:0xdccfae,pier:.6,shade:.75})
      if(b.k==='white')return at({wall:0xf0eee7,band:0xe9e7de,pier:.95,shade:.32})
      if(b.k==='bands')return at({wall:0xf1efe8,band:0xefede5,pier:.44,proud:.2,shade:0,sill:1.45,head:.72,board:[0xf1efe8,0x23406e]})
      if(b.k==='hoods')return at({wall:0xecebe4,band:0xecebe4,pier:1.5,proud:0,shade:0,sill:1.05,head:.9,hoods:true,ends:true})
      return at({wall:pick(seed>>>4,[0xe9e7de,0xe2ddcd,0xdfe2df]),band,pier:.36,proud:.06,shade:.5})
    }
    case 'tile':{
      if(b.k==='blue')return at({wall:0xc3d3dc,band:0xa9543c,tex:'plaster',pier:.9,shade:.3})
      // Beige brick with thin pale joints between grey strips of windows.
      if(b.k==='march')return at({wall:0xb1978a,band:0x9b9ea1,tex:'brick',bandTex:'plaster',pier:1.5,proud:.1,shade:0,parapet:0xa3a5a7,trim:0x8b8e91,course:0xe2dcd2,plinth:0x85888a})
      const wall=pick(seed,[0xe6e1d3,0xd9ddd9,0xe8d9bf,0xe2e2dc])
      return at({wall,band:pick(seed>>>3,[0xb5694b,0xcfcabb,0x9fa8a4]),pier:.86,shade:.28,tex:'plaster'})
    }
    case 'tower':return at({wall:pick(seed,[0xe9e6da,0xe5dfcf]),band:0xe0dbcc,pier:.7,shade:.34,ends:0xa9553b})
    case 'brick':return at({wall:0xb2614a,band:0xb2614a,tex:'brick',pier:1.25,shade:.45,trim:0xe5ddca,course:0xddd2bb,plinth:0x7c4434,parapet:0xb2614a})
    case 'concrete':
      if(b.k==='slab')return at({wall:0x9c9b93,band:0x94938b,tex:'stone',pier:1.25,proud:.05,shade:.7,trim:0xa9a89f,plinth:0xd2ab58,balcony:true})
      return at({wall:0xa5a49c,band:0x8f8f88,tex:'stone',pier:.44,proud:.5,shade:.9,sill:1.05,plinth:0x74726b})
    case 'quarters':return at({wall:pick(seed,pale),band:pick(seed,pale),pier:1.42,shade:.5,balcony:true,trim:pick(seed>>>5,[0xc5b28c,0xb5b9b2,0xc99e84])})
    case 'plain':return at({wall:pick(seed,pale),band:pick(seed,pale),pier:1.42,shade:.6})
    case 'gallery':
      // The Medical Centre: weathered white, balusters between tall flat piers.
      if(b.k==='verandah')return at({wall:0xe4e0d2,rail:0xd8d3c4,trim:0xc9c4b4,shutter:0xc9b27e,plinth:0x8f8a7e,balusters:true})
      if(b.k==='pink')return at({wall:0xdba793,band:0xdba793,trim:0x66747f,plinth:0x6b2a23,shutter:0x7a4a2c,parapet:0xdba793})
      return at({wall:pick(seed,[0xe9dfc0,0xe8e4d6,0xe6d9b8,0xdfe2da]),rail:pick(seed>>>4,[0xe9e2cc,0xd9d6c8,0xd7c7a2]),trim:0xcfc4a6,shutter:pick(seed>>>7,[0x3f6656,0x6b4a34,0x4d6577])})
    case 'curzon':
      // Salimullah Hall is cream with ochre bands, not red like its age mates.
      if(b.k==='sm')return at({wall:0xeae1c9,band:0xeae1c9,trim:0xd9b767,rail:0xd9b767,plinth:0xb7a88b,course:0xd9b767,parapet:0xeae1c9,pier:1.5,tall:4.3})
      // Parapets are brick too, with a pale coping.
      return at({wall:0xa84a33,band:0xa84a33,tex:'brick',trim:0xe6dcc6,plinth:0x9b8f7c,parapet:0xa84a33,course:0xe6dcc6,pier:1.25})
    default:return at({})
  }
}

// A stretch of wall with windows: one sheet of glass, bands over it at every
// floor, piers between the bays. Local z=0 is the mapped outline.
function grid(p,st,x0,x1,from,to){
  const storey=st.tall||floorHeight,l=x1-x0,m=(x0+x1)/2,y=from*storey,h=(to-from)*storey
  if(l<1.5){p.box(m,y,-.15,l,h,.3,st.wall,st.tex);return}
  const nb=split(l),w=l/nb
  p.box(m,y,-.25,l-.1,h,.1,st.glass,'darkglass')
  for(let k=from;k<=to;k++){
    const a=k>from?k*storey-st.head:y,b=k<to?k*storey+st.sill:y+h
    if(b-a>.05)p.box(m,a,-.17,l-.16,b-a,.28,st.band,st.bandTex||st.tex)
  }
  const pw=min(st.pier,w*.62)
  for(let i=0;i<=nb;i++){
    const end=i===0||i===nb,q=end?pw*.5+.1:pw
    p.box(i===0?x0+q/2:i===nb?x1-q/2:x0+i*w,y,-.13+st.proud/2,q,h,.32+st.proud,st.wall,st.tex)
  }
  if(st.shade)for(let k=from;k<to;k++)p.box(m,(k+1)*storey-st.head,st.shade/2-.02,l-.04,.09,st.shade,st.trim,'plaster')
  // A slanting concrete hood over every single window.
  if(st.hoods)for(let i=0;i<nb;i++)for(let k=from;k<to;k++){
    const x=x0+(i+.5)*w,t=(k+1)*storey-st.head+.06,o=w-pw+.24
    p.beam(x,t+.24,-.02,x,t-.18,.74,.07,st.trim,'plaster',o)
    p.fine(()=>{for(const s of [-1,1])p.box(x+s*o/2,t-.16,.3,.06,.36,.6,st.trim,'plaster')})
  }
  if(st.fins){
    for(let i=0;i<=nb;i++)for(const s of i?i<nb?[-.31,.31]:[-.12]:[.12])p.box(x0+i*w+s,y,.2,.17,h,.5,st.wall,st.tex)
    for(let k=from+1;k<=to;k++)p.box(m,k*storey-.18,.24,l,.2,.6,st.wall,'plaster')
  }
  // Ledges below the windows as well as above.
  if(st.ledge)for(let k=from;k<to;k++)p.box(m,k*storey+st.sill-.12,.15,l-.04,.1,.34,st.trim,'plaster')
  // Dark panels between the piers, up in the parapet.
  if(st.crest&&to===st.top){
    for(let i=0;i<nb;i++)p.box(x0+(i+.5)*w,to*storey+.1,.01,w-pw-.12,.66,.06,st.crest,'plaster')
    for(let i=0;i<=nb;i++)p.box(min(x1-pw/2,max(x0+pw/2,x0+i*w)),to*storey,0,pw,1.02,.52,st.wall,'plaster')
  }
  // A small gable over every window.
  if(st.peaks)for(let i=0;i<nb;i++)for(let k=from;k<to;k++){
    const x=x0+(i+.5)*w,t=(k+1)*storey-.2,o=(w-pw)/2+.06
    for(const s of [-1,1])p.beam(x+s*o,t-.5,.3,x,t,.3,.09,st.trim,'plaster',.72)
  }
  if(st.course)for(let k=from+1;k<=to;k++)p.box(m,k*storey-.06,.03,l+.06,.2,.12,st.course,'plaster')
  p.fine(()=>{
    for(let i=0;i<nb;i++)for(let k=from;k<to;k++){
      const x=x0+(i+.5)*w,s=(i*7+k*13+floor(l))%11
      // A mullion, and here and there an air conditioner or a grille.
      if(pw>.75)for(const u of [-.28,.28])p.box(x+u*(w-pw),k*storey+st.sill,-.2,.05,storey-st.sill-st.head,.06,0x6c6a62,'metal')
      if(s===3)p.box(x+.1,k*storey+.24,.22,.82,.58,.34,0xd9d8d0,'metal')
      if(s===6&&k===from&&from===0)for(let j=0;j<6;j++)p.box(x-.55*(w-pw)*.8+j*(w-pw)*.18,k*storey+st.sill,-.06,.025,storey-st.sill-st.head,.03,0x4b4f4d,'metal')
    }
  })
}

// Halls have open galleries. The wall with doors stands back, and the space
// in front of it is real, with washing on the line where people live.
function gallery(p,st,x0,x1,from,to,home){
  const l=x1-x0,m=(x0+x1)/2,y=from*storey,h=(to-from)*storey,back=1.78
  if(l<5){grid(p,{...st,pier:1.4},x0,x1,from,to);return}
  const nb=max(2,Math.round(l/3.15)),w=l/nb
  p.box(m,y,-back-.1,l-.3,h,.2,st.wall,'plaster')
  for(const s of [-1,1])p.box(m+s*(l/2-.14),y,-back/2-.12,.2,h,back+.2,st.wall,'plaster')
  for(let k=from;k<to;k++){
    const f=k*storey
    p.box(m,f+storey-.24,-back/2,l-.06,.24,back+.3,st.trim,'plaster')
    if(st.balusters&&(k||from)){
      for(const [at,h] of [[0,.16],[.84,.12]])p.box(m,f+at,-.1,l-.08,h,.2,st.rail,'plaster')
      p.fine(()=>{const n=Math.round(l/.3);for(let i=0;i<n;i++)p.box(x0+(i+.5)*l/n,f+.14,-.1,.1,.72,.09,st.rail,'plaster')})
    }else if(k||from)p.box(m,f,-.08,l-.08,.94,.14,st.rail??st.wall,'plaster')
    if(st.panel&&k)for(let i=0;i<nb;i++)if((i+floor(k/6))%4<2)p.box(x0+(i+.5)*w,f+.08,.02,w-.44,.78,.16,st.panel,'plaster')
    p.box(m,f+1,-back+.04,l-.5,1.35,.06,glass,'darkglass')
  }
  for(let i=0;i<=nb;i++)p.box(min(x1-.17,max(x0+.17,x0+i*w)),y,-.15,.34,h,.34,st.wall,'plaster')
  if(st.balusters)for(let i=0;i<=nb;i+=3)p.box(min(x1-.45,max(x0+.45,x0+i*w)),y,.12,.9,h+.5,.5,st.wall,'plaster')
  p.fine(()=>{
    for(let i=0;i<nb;i++)for(let k=from;k<to;k++){
      const x=x0+(i+.5)*w,f=k*storey,s=(i*5+k*11+floor(l*3))%13
      p.box(x-.7,f+.02,-back+.06,.94,2.1,.1,st.shutter??0x5d4633,'wood')
      p.box(x+.62,f+.96,-back+.08,.1,1.42,.07,st.shutter??0x5d4633,'wood')
      if(home&&(s===2||s===7||s===9)){
        p.box(x,f+2.36,-.35,w-.5,.02,.02,0x7a7a72,'metal')
        for(let j=0;j<4;j++)p.box(x-w*.32+j*w*.2,f+1.62+(j%2)*.14,-.35,w*.15,.74-(j%2)*.14,.025,pick(s+i*3+j*5+k,[0xc7c2b4,0x8a3a34,0x2f5d7c,0xd8c36a,0x4b7a52,0xe4e2dc]))
      }
    }
  })
}

// The two old houses of Jagannath Hall. Flat walls with single shuttered
// windows, dark red below and pink above, blue-grey bands and a top floor that
// stands a little forward.
function shuttered(p,st,x0,x1,from,to){
  const l=x1-x0,m=(x0+x1)/2,low=0x7c2f27
  if(!from)p.box(m,0,-.15,l,storey,.3,low,'brick')
  if(to>max(1,from))p.box(m,max(1,from)*storey,-.15,l,(to-max(1,from))*storey,.3,st.wall,'plaster')
  if(to>2)p.box(m,(to-1)*storey+.05,.06,l+.24,storey-.05,.36,st.wall,'plaster')
  for(let k=max(1,from);k<=to;k++)p.box(m,k*storey-.1,k<to-1?.02:.14,l+.1,.17,.36,st.trim,'plaster')
  if(l<1.7)return
  const n=max(1,Math.round(l/2.9)),w=l/n
  for(let i=0;i<n;i++)for(let k=from;k<to;k++){
    const x=x0+(i+.5)*w,y=k*storey+1,z=k&&k===to-1?.25:.01
    p.box(x,y,z,1.02,1.5,.05,glass,'darkglass');p.box(x,y-.08,z+.04,1.2,.08,.16,k?st.trim:0xd8cdb8,'plaster')
    p.fine(()=>{
      for(const s of [-1,1])if((i*3+k*5+(s>0))%7)p.box(x+s*.77,y,z+.03,.5,1.5,.05,st.shutter,'wood')
      for(let j=0;j<3;j++)p.box(x-.3+j*.3,y,z+.04,.025,1.5,.03,0x4a3a30,'metal')
      if((i+k*2)%5===1)p.box(x+.1,y+.55,z+.07,.5,.72,.03,pick(i*3+k,[0x8a3a34,0x2f5d7c,0xd8c36a,0x4b7a52,0xe4e2dc]))
    })
  }
}
// Corner bay in the court, and the way in under the name of the house.
function pinkHouse(p,b,st){
  const ring=b.r[0],n=ring.length,brick=0x9a3f30,top=b.l*storey
  const turn=i=>{const a=ring[(i+n-1)%n],c=ring[i],d=ring[(i+1)%n];return (c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0])}
  for(const e of edges(ring)){
    // A short slanting side between two corners that point inward.
    if(e.l<3.4||e.l>10||abs(e.nx*e.nz)<.12||turn(e.i)>0||turn((e.i+1)%n)>0)continue
    const r=e.l*.56
    p.with(e.x,0,e.z,e.yaw,()=>{
      const z=-r*.52
      p.cyl(0,-.05,z,r,top-.2,brick,r,20,'brick')
      for(let k=0;k<b.l;k++){
        p.cyl(0,k*storey+1,z,r+.03,1.4,glass,r+.03,20,'darkglass');p.cyl(0,(k+1)*storey-.32,z,r+.1,.2,0xd9ccb4,r+.1,20,'plaster')
        for(let j=-3;j<=3;j++){const a=j*.42;p.box(Math.sin(a)*(r+.03),k*storey+.95,z+Math.cos(a)*(r+.03),.46,1.5,.12,brick,'brick',a)}
      }
      p.block?.(0,z,2*r*.9,2*r*.9)
    })
  }
  const q=b.p[0]
  let at=b.d&&[b.d.x,b.d.z,atan2(b.d.nx,b.d.nz)],w=3.2
  if(q){
    // The end of the passage that looks into the open court.
    const yaw=atan2(q.a[0]-q.b[0],q.a[1]-q.b[1]),front=b.d||q.a[0]>q.b[0]?[...q.a,yaw]:[...q.b,yaw+PI]
    at=front;w=q.w
  }
  if(!at)return
  p.with(at[0],0,at[1],at[2],()=>{
    p.bay('round',0,0,.32,w/.66,3.5,.56,0x7c2f27,'brick')
    if(!q){p.box(0,0,.02,w,2.9,.1,0x241713,'plain');for(const s of [-1,1])p.box(s*.62,0,.1,1.1,2.2,.07,0x4c3322,'wood')}
    p.box(0,-.05,1,w+1.2,.16,1.5,0xb1aa9b,'stone')
    p.box(0,3.5,.3,w/.66,3.4,.5,st.wall,'plaster');p.box(0,6.9,.95,w/.66+1.4,.2,2.1,st.trim,'plaster')
    p.sign(0,3.86,.57,min(6,w/.66-.1),.62,b.b||'','transparent',0x2a2a30)
    p.box(0,4.75,.57,1.1,1.5,.05,glass,'darkglass');for(const s of [-1,1])p.box(s*.8,4.75,.58,.5,1.5,.05,st.shutter,'wood')
  })
}

// Red brick of the Curzon quarter: an arcade on every floor, a lattice rail,
// and the rooms behind a verandah.
function arcade(p,st,x0,x1,from,to,kind='pointed'){
  const storey=st.tall||floorHeight,l=x1-x0,m=(x0+x1)/2,back=2
  const brick=st.brick??0xa84a33,cream=st.cream??0xe8dfc9,stuff=st.base??'brick'
  if(l<2.6){p.box(m,from*storey,-.18,l,(to-from)*storey,.36,brick,stuff);return}
  const nb=max(1,Math.round(l/(st.span??3.3))),w=l/nb
  p.box(m,from*storey,-back-.1,l-.3,(to-from)*storey,.2,st.inner??0xc6a98c,'plaster')
  if(l>5)for(const s of [-1,1])p.box(m+s*(l/2-.14),from*storey,-back/2-.14,.2,(to-from)*storey,back+.2,brick,stuff)
  for(let k=from;k<to;k++){
    const y=k*storey,top=y+storey-.42
    for(let i=0;i<nb;i++)p.bay(kind,x0+(i+.5)*w,y,-.2,w,storey-.42,.4,k&&st.upper?st.upper:brick,k&&st.upper?'plaster':stuff)
    p.box(m,top,-.17,l+.04,.42,.46,cream,'plaster')
    p.box(m,top+.1,-back/2-.05,l-.1,.2,back,0xb9ae98,'plaster')
    p.box(m,y+1,-back+.04,l-.6,1.5,.06,glass,'darkglass')
    if(k||from)p.box(m,y,-.2,l-.06,.12,.24,cream,'stone')
    if(st.rail&&(k||from))p.box(m,y+.1,-.14,l-.1,.86,.12,st.rail,'plaster')
  }
  p.fine(()=>{
    for(let k=from;k<to;k++)for(let i=0;i<nb;i++){
      const x=x0+(i+.5)*w,y=k*storey,o=w*.66
      p.box(x-.05,y+.02,-back+.07,1.06,2.2,.1,0x4c3322,'wood')
      if(!k&&!from)continue
      p.box(x,y+.84,-.2,o,.09,.13,cream,'stone')
      for(let j=0;j<7;j++)p.box(x-o/2+(j+.5)*o/7,y+.12,-.2,.06,.74,.08,cream,'stone')
      p.box(x,y+.45,-.2,o,.06,.07,cream,'stone')
    }
  })
}

// Long shed: low walls, a strip of windows, a gable of corrugated sheets.
function shed(p,b,big){
  const ring=b.r[0],h=big?7.2:3.1,wall=big?0xd9d4c4:pick(hash(b.i),[0xd8cfb6,0xc9b79a,0xc4ccc6])
  for(const e of edges(ring))p.with(e.x,0,e.z,e.yaw,()=>{
    p.box(0,-.05,-.12,e.l,h+.05,.24,wall,'plaster')
    if(e.l>3.4){const n=max(1,floor(e.l/3.6));for(let i=0;i<n;i++)p.box((i+.5)*e.l/n-e.l/2,big?4.2:1.25,.01,min(1.7,e.l/n*.6),big?1.7:1.05,.06,glass,'darkglass')}
    if(big&&e.l>8){const n=floor(e.l/6);for(let i=0;i<=n;i++)p.box(i*e.l/n-e.l/2,0,.12,.4,h,.4,0xb9b2a0,'plaster')}
  })
  gabled(p,b,h,big?4.2:1.7,wall)
}
// The gable follows the longest wall. Odd outlines get a flat sheet roof.
function gabled(p,b,h,most,wall,tin=b.tin){
  const ring=b.r[0]
  let long=null
  for(const e of edges(ring))if(!long||e.l>long.l)long=e
  const u=[long.nz,-long.nx],v=[long.nx,long.nz]
  const us=ring.map(q=>q[0]*u[0]+q[1]*u[1]),vs=ring.map(q=>q[0]*v[0]+q[1]*v[1])
  const a=min(...us)-.35,c=max(...us)+.35,d=min(...vs)-.55,e=max(...vs)+.55,mid=(d+e)/2
  let area=0;ring.forEach((q,i)=>{const n=ring[(i+1)%ring.length];area+=q[0]*n[1]-n[0]*q[1]})
  const at=(s,t,y)=>[u[0]*s+v[0]*t,y,u[1]*s+v[1]*t]
  if(abs(area/2)<(c-a-.7)*(e-d-1.1)*.78){p.roof(b.r,h+.02,'tin');return}
  const rise=min(most,(e-d)*.2),low=h-.14
  p.slope([at(a,d,low),at(c,d,low),at(c,mid,h+rise),at(a,mid,h+rise)],'tin',tin)
  p.slope([at(a,mid,h+rise),at(c,mid,h+rise),at(c,e,low),at(a,e,low)],'tin',tin)
  // Close both gables with narrowing boards.
  const span=e-d-1.1,yaw=atan2(u[0],u[1])
  for(const s of [a+.45,c-.45])for(let k=0;k<4;k++){
    const [x,,z]=at(s,mid,0)
    p.box(x,h+k*rise/4-.04,z,span*(1-(k+.5)/4)+.3,rise/4+.05,.16,wall,'plaster',yaw)
  }
}

const mosque=0xf2f0e8
// The onion of a small dome with its finial.
function dome(p,x,y,z,r,col,tex='plaster',ribs=0,gold=0xc9a24a){
  p.cyl(x,y,z,r*1.02,r*.34,col,r*1.02,16,tex)
  p.ball(x,y-r*.62+r*.3,z,r,r*.98,r,col,tex)
  if(ribs)p.fine(()=>{for(let i=0;i<ribs;i++)p.ball(x+Math.cos(i/ribs*2*PI)*r*.2,y-r*.6+r*.3,z+Math.sin(i/ribs*2*PI)*r*.2,r*.84,r*.99,r*.84,col,tex)})
  p.cyl(x,y+r*1.28,z,r*.16,r*.34,gold,r*.04,8,'metal')
  p.ball(x,y+r*1.5,z,r*.1,r*.1,r*.1,gold,'metal')
}

// The side of a stall that sells, or of a stand with the steps: the one
// towards the way or the field, else the longest.
function toward(b){
  const v=b.v||b.d&&[b.d.nx,b.d.nz],all=edges(b.r[0])
  const good=least=>v?all.filter(e=>(e.nx*v[0]+e.nz*v[1])/hypot(...v)>least):[]
  // A way that passes a corner still gets one of the two sides next to it.
  return [good(.8),good(.5),all].find(l=>l.length).reduce((a,c)=>c.l>a.l?c:a)
}

const special={
  // Musa Khan's mosque, measured by M A Bari in Banglapedia: a vaulted
  // platform 17.68 by 14.02 m and 3.05 m high, a prayer hall of 14.94 by
  // 7.62 m on its western half, three domes, four octagonal corner towers.
  musa(p,b){
    const ring=b.r[0],long=edges(ring).sort((a,c)=>c.l-a.l),east=long.filter(e=>abs(e.l-long[0].l)<2).sort((a,c)=>c.nx-a.nx)[0]
    const cx=ring.reduce((n,q)=>n+q[0],0)/ring.length,cz=ring.reduce((n,q)=>n+q[1],0)/ring.length
    const lime=0xd9d0bc,dark=0xb8ad97
    p.with(cx,0,cz,east.yaw,()=>p.old(()=>{
      // Front, local +z, faces east. Vaulted rooms open below on that side.
      p.box(0,-.05,0,17.68,3.1,14.02,dark,'plaster')
      for(let i=0;i<5;i++){const x=(i-2)*3.3;p.bay('round',x,0,7.06,3,2.75,.3,lime,'plaster');p.box(x,0,7,1.9,2.2,.1,0x1d1a17,'plain')}
      for(const s of [-1,1]){p.box(s*8.7,3.05,0,.28,.5,14.02,lime,'plaster');p.box(0,3.05,s*6.87,17.68,.5,.28,lime,'plaster')}
      p.with(0,3.05,-3.0,0,()=>{
        p.box(0,0,0,14.94,5.3,7.62,lime,'plaster')
        p.box(0,0,3.95,4.4,5.8,.5,lime,'plaster')
        for(const [x,w,h] of [[0,2,3.3],[-4.7,1.35,2.6],[4.7,1.35,2.6]]){
          p.bay('pointed',x,0,x?3.86:4.25,w*1.52,h*1.22,.24,lime,'plaster')
          p.box(x,0,x?3.8:4.18,w,h,.12,0x2c211a,'wood')
        }
        for(let i=0;i<19;i++)p.box(-7.2+i*.8,5.3,3.62,.5,.55,.3,lime,'plaster')
        for(const x of [-1,1])for(const z of [-1,1]){
          p.cyl(x*7.5,0,z*3.85,.72,6.4,lime,.66,8,'plaster')
          p.cyl(x*7.5,6.4,z*3.85,.82,.16,dark,.82,8,'plaster')
          dome(p,x*7.5,6.62,z*3.85,.56,lime)
        }
        p.cyl(0,5.3,0,2.5,1.1,lime,2.4,8,'plaster');dome(p,0,6.4,0,2.3,lime)
        for(const x of [-1,1]){p.cyl(x*4.7,5.3,0,1.75,.8,lime,1.7,8,'plaster');dome(p,x*4.7,6.1,0,1.6,lime)}
      })
      // Stair to the platform on the south side.
      for(let i=0;i<12;i++)p.box(-9.6+.4,0,6.2-i*.52,1.5,3.05*(12-i)/12,.52,dark,'stone')
    }))
  },
  // Read from a photograph of 2015 of the Shiva temple by the pond: a square
  // shrine under a curved Bengal cornice, four corner turrets and a tall
  // eight-sided spire. Heights are estimated from its width.
  temple(p,b){
    const ring=b.r[0],e=edges(ring).sort((a,c)=>c.l-a.l)[0],[cx,cz]=heart(ring),yaw=b.d?atan2(b.d.nx,b.d.nz):e.yaw
    const c=Math.cos(yaw),s=Math.sin(yaw),reach=f=>2*max(...ring.map(([x,z])=>abs(f(x-cx,z-cz))))
    const u=reach((x,z)=>c*x-s*z),v=reach((x,z)=>s*x+c*z),w=min(u*.58,v*.58,4.6),clay=0xd07a5e,light=0xdb8e72,foot=.55,h=foot+w*.72
    p.with(cx,0,cz,yaw,()=>{
      p.box(0,-.05,0,u,foot+.05,v,0xb7ad9c,'plaster')
      p.box(0,.2,v/2+.16,w*.8,.18,.34,0xb7ad9c,'stone');p.box(0,-.02,v/2+.3,w*.8,.22,.6,0xb7ad9c,'stone')
      p.box(0,foot,0,w,w*.72,w,clay,'plaster');p.box(0,foot,0,w*1.08,.22,w*1.08,0x9c4a38,'plaster')
      p.box(0,foot+.2,w/2+.01,w*.24,w*.4,.05,0x2a1a14,'wood')
      for(let k=0;k<4;k++)p.with(0,0,0,k*PI/2,()=>{
        // The cornice hangs in a bow, higher in the middle.
        const y=t=>h-.02+w*.13*(1-t*t)
        for(let i=0;i<8;i++){const a=i/4-1,q=a+.25,m=a+.125;p.box(m*w/2,h-.1,w/2-.1,w/8+.01,y(m)-h+.1,.2,clay,'plaster');p.beam(a*w*.55,y(a),w/2+.05,q*w*.55,y(q),w/2+.05,.2,light)}
        p.box(w*.42,h-.3,w*.42,w*.17,.3+w*.36,w*.17,clay,'plaster');p.cyl(w*.42,h+w*.36,w*.42,w*.11,w*.3,light,.03,8,'plaster')
        p.fine(()=>{
          if(k)p.box(0,foot+.5,w/2+.01,w*.24,w*.34,.04,0xb7644c,'plaster')
          else p.bay('pointed',0,foot+.2,w/2+.06,w*.36,w*.5,.1,light,'plaster')
          for(const x of [-.42,.42])p.box(x*w,foot+.2,w/2+.03,w*.07,w*.5,.07,light,'plaster')
          p.bay('pointed',0,h+w*.14,w*.33+.03,w*.3,w*.42,.08,light,'plaster')
        })
      })
      const y=h+w*.58
      p.box(0,h-.1,0,w*.66,w*.58+.1,w*.66,clay,'plaster')
      p.cyl(0,y,0,w*.4,w*.09,light,w*.36,8,'plaster');p.cyl(0,y+w*.09,0,w*.34,w*1.08,clay,w*.05,8,'plaster')
      p.ball(0,y+w*1.2,0,w*.07,w*.06,w*.07,light);p.cyl(0,y+w*1.22,0,.05,.9,light,.02,6,'metal')
    })
  },
  gurdwara(p,b){
    walls(p,b,{...styleFor({...b,f:'plain'},3),wall:mosque,band:mosque,trim:0xe7e2d2,pier:1.1,plinth:0xc9c2b0},(q,st,x0,x1,from,to)=>
      x1-x0>6?arcade(q,{brick:mosque,base:'plaster',cream:0xe6dcc2,inner:0xefe9da,upper:mosque,span:3.6},x0,x1,from,to,'round'):grid(q,st,x0,x1,from,to))
    const c=heart(b.r[0]),y=b.l*storey
    p.cyl(c[0],y,c[1],3,1.2,mosque,3,16,'plaster');dome(p,c[0],y+1.2,c[1],2.9,0xd9ae4d,'metal',8)
  },
  // Inside the hall's roof on the map. The dome of the hall stands for it.
  dome(){},
  // Central mosque: one storey behind a verandah of pointed arches, a higher
  // prayer hall whose roof slopes down to the east. Read from two photographs
  // of 2015 and 2018, heights estimated from the people in them.
  mosque(p,b){
    const ring=b.r[0],white=0xf1efe8,band=0xdedace,h=4.4
    for(const e of edges(ring))p.with(e.x,0,e.z,e.yaw,()=>{
      const n=max(1,Math.round(e.l/3.1)),w=e.l/n,blind=e.nx<-.7
      p.box(0,0,-3,e.l-.5,h,.2,0xe7e4d9,'plaster');p.box(0,0,-2.88,e.l-.6,.95,.06,0x9d543c,'brick')
      for(let i=0;i<n;i++){
        const x=(i+.5)*w-e.l/2,lattice=blind||e.nz<-.7&&i<n*.45
        p.bay('pointed',x,0,-.2,w,h-.3,.42,white,'plaster')
        if(lattice){
          p.box(x,0,-.3,w*.7,1.7,.12,0x9d543c,'brick');p.box(x,1.7,-.32,w*.68,2,.05,0x55625f,'darkglass')
          p.fine(()=>{for(let j=0;j<7;j++)p.box(x-w*.3+j*w*.1,1.7,-.24,.04,1.9,.06,0xeceae2,'plaster');for(let j=0;j<6;j++)p.box(x,1.8+j*.3,-.24,w*.64,.04,.06,0xeceae2,'plaster')})
        }else{p.box(x,1.05,-2.86,w*.5,1.5,.05,0x4b5856,'darkglass');if(i%2)p.box(x,0,-2.84,1.2,2.3,.06,0x5b4230,'wood')}
      }
      p.box(0,h-.42,-.18,e.l+.02,.52,.5,white,'plaster');p.box(0,h+.1,.12,e.l+.9,.2,1.3,band,'plaster')
      p.box(0,-.05,-1.4,e.l-.3,.1,3,0xc9c5b8,'stone')
    })
    p.roof(b.r,h+.32,'roof',0xe6e5dd)
    const c=ring.reduce((a,q)=>[a[0]+q[0]/ring.length,a[1]+q[1]/ring.length],[0,0]),east=edges(ring).sort((a,q)=>q.nx-a.nx)[0],top=9.2
    p.with(c[0],0,c[1],east.yaw,()=>{
      // Local z points east, x north.
      p.box(0,h,-2.2,25,top-h,18.4,white,'plaster');p.box(0,top-.02,-2.2,25.5,.24,18.9,band,'plaster')
      for(let i=0;i<14;i++)p.box(0,h,7+(i+.5)*.4,24.9,(top-h)*(1-(i+1)/14)+.02,.41,white,'plaster')
      p.slope([[-12.5,top+.1,7],[12.5,top+.1,7],[12.5,h+.4,12.7],[-12.5,h+.4,12.7]],'concrete',0xf2f0ea)
      for(const s of [-1,1]){p.beam(s*12.42,top,6.9,s*12.42,h+.3,12.7,.7,white,'plaster',.22);for(let i=0;i<6;i++){p.bay('pointed',s*12.52,5.6,-9+i*2.8,1.5,2.4,.14,band,'plaster',PI/2);p.box(s*12.52,5.7,-9+i*2.8,.05,1.7,.9,0x4b5856,'darkglass')}}
    })
    if(b.d)p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>p.sign(0,h-.36,.12,min(8.6,b.d.l-2),.44,b.b||'',white,0x24584a))
  },
  // Its minarets: a wide drum up to a round balcony, a slender shaft with a
  // pointed window, black rings round the lantern, a plain dome.
  minaret(p,b){
    const c=heart(b.r[0]),white=0xefede5,ink=0x3a3f43,low=12.4
    p.with(c[0],0,c[1],.3,()=>{
      p.cyl(0,-.05,0,2.9,low,white,2.75,20,'plaster');p.cyl(0,-.05,0,3,.6,0xb9b4a6,3,20,'stone')
      for(const y of [4.4,8.4,low-.5])p.cyl(0,y,0,2.98,.18,0xdcd8cc,2.98,20,'plaster')
      p.cyl(0,low-.05,0,3.15,.26,white,3.25,20,'plaster')
      for(let i=0;i<20;i++){const a=i/20*2*PI,q=(i+1)/20*2*PI;p.beam(Math.sin(a)*3.05,low+1.15,Math.cos(a)*3.05,Math.sin(q)*3.05,low+1.15,Math.cos(q)*3.05,.035,ink,'metal');p.fine(()=>p.cyl(Math.sin(a)*3.05,low+.2,Math.cos(a)*3.05,.025,.95,ink,.025,6,'metal'))}
      p.cyl(0,low,0,1.68,8.3,white,1.46,20,'plaster')
      for(let i=0;i<4;i++)p.with(0,low+.2,0,i*PI/2,()=>{p.bay('pointed',0,0,1.62,1.35,2.5,.12,0xd9d5c9,'plaster');p.box(0,.1,1.6,.82,1.85,.05,0x4b5856,'darkglass')})
      p.cyl(0,low+8.1,0,1.72,.36,ink,1.72,20,'plaster');p.cyl(0,low+8.4,0,1.5,1.9,white,1.5,20,'plaster')
      for(let i=0;i<8;i++)p.with(0,low+8.6,0,i*PI/4,()=>{p.box(0,.1,1.47,.5,1.1,.08,0x2f3538,'darkglass');p.bay('pointed',0,0,1.5,.82,1.6,.08,white,'plaster')})
      p.cyl(0,low+10.2,0,1.72,.34,ink,1.72,20,'plaster')
      p.ball(0,low+9.1,0,1.6,1.62,1.6,0xe3e1d8,'plaster');p.cyl(0,low+12.2,0,.1,1.5,ink,.02,8,'metal');p.ball(0,low+12.3,0,.17,.2,.17,ink,'metal')
      p.fine(()=>{for(const a of [.6,2.4,4.4])p.with(Math.sin(a)*1.75,low+7.4,Math.cos(a)*1.75,a,()=>{p.beam(0,0,0,0,.04,.5,.16,0xb9bcbc,'metal');p.cyl(0,-.1,.52,.24,.28,0xb9bcbc,.24,10,'metal')})})
    })
  },
  // One-storey house with a hipped tile roof.
  hip(p,b){
    const ring=b.r[0],das=b.k==='das',wall=das?0x8c3f30:0xd8cfb4,tile=das?0xb39a68:0x3f6a4d,long=edges(ring).sort((a,c)=>c.l-a.l)[0],h=2.9
    for(const e of edges(ring))p.with(e.x,0,e.z,e.yaw,()=>{
      p.box(0,-.05,-.12,e.l,h+.05,.24,wall,das?'brick':'plaster')
      if(e.l>2.2){p.box(0,1,.02,e.l*.6,1.15,.08,0x3a2c22,'wood');p.box(0,.94,.16,e.l*.66,.07,.42,0xd3c9b1,'wood')}
    })
    const u=[long.nz,-long.nx],v=[long.nx,long.nz],us=ring.map(q=>q[0]*u[0]+q[1]*u[1]),vs=ring.map(q=>q[0]*v[0]+q[1]*v[1])
    const a=min(...us)-.6,c=max(...us)+.6,d=min(...vs)-.6,e=max(...vs)+.6,m=(d+e)/2,half=(e-d)/2,rise=half*.72,r0=min(a+half,(a+c)/2),r1=max(c-half,(a+c)/2)
    const at=(s,t,y)=>[u[0]*s+v[0]*t,y,u[1]*s+v[1]*t]
    p.slope([at(a,d,h-.1),at(c,d,h-.1),at(r1,m,h+rise),at(r0,m,h+rise)],'step',tile);p.slope([at(r0,m,h+rise),at(r1,m,h+rise),at(c,e,h-.1),at(a,e,h-.1)],'step',tile)
    p.slope([at(a,d,h-.1),at(r0,m,h+rise),at(a,e,h-.1)],'step',tile);p.slope([at(c,d,h-.1),at(c,e,h-.1),at(r1,m,h+rise)],'step',tile)
    if(b.b&&b.d)p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>p.sign(0,2.24,.1,min(3.4,b.d.l-.4),.46,b.b,0xf1ecdd,0x8c1f1c))
  },
  // Street front of the poet's tomb: one long flat roof on thin posts, shops
  // behind dark louvres at both ends, the middle open to the garden. After
  // photographs of 2017 to 2024.
  portico(p,b){
    const sides=edges(b.r[0]).sort((a,c)=>c.l-a.l),e=sides[0].nx>0?sides[0]:sides[1],o=sides[0].nx>0?sides[1]:sides[0]
    const deep=abs((o.x-e.x)*e.nx+(o.z-e.z)*e.nz)||4.7,q=b.p[0],l=e.l,mid=-deep/2,grey=0xb4b1a7
    const at=q?((q.a[0]+q.b[0])/2-e.x)*e.nz-((q.a[1]+q.b[1])/2-e.z)*e.nx:0,half=q?q.w/2:0
    p.with(e.x,0,e.z,e.yaw,()=>{
      p.box(0,-.05,mid,l+.4,.09,deep+.8,0xa9a59a,'stone')
      p.box(0,3.12,mid,l+1.5,.4,deep+1.7,grey,'plaster');p.box(0,3.5,mid,l+1.6,.07,deep+1.8,0x8f8c83,'stone')
      const n=Math.round(l/3)
      for(let i=0;i<=n;i++)for(const z of [-.08,-deep+.08])p.box(i*(l-.2)/n-l/2+.1,-.05,z,.16,3.2,.16,0xc9c6bc,'plaster')
      for(const [a,c] of q?[[-l/2,at-half],[at+half,l/2]]:[[-l/2,l/2]]){
        const w=c-a,m=(a+c)/2
        if(w<1)continue
        p.box(m,-.05,mid,w-.3,3.2,deep-1.1,0x6b5647,'plaster')
        // Brown louvres below, pale green ribbed sheets above.
        for(const [z,s] of [[-.5,1],[-deep+.5,-1]]){
          p.box(m,2.15,z+s*.04,w-.4,.95,.05,0xa9bda3,'metal')
          p.fine(()=>{const k=Math.round((w-.4)/.24);for(let i=0;i<k;i++)p.box(m-(w-.4)/2+(i+.5)*(w-.4)/k,.12,z+s*.06,.07,2.02,.12,i%2?0x4f3f35:0x5b493d,'wood')})
        }
      }
      p.fine(()=>{
        if(q)for(let i=0;i<Math.round(q.w/1.5);i++)for(let j=0;j<3;j++)p.box(at-half+(i+.5)*1.5,3.02,-deep*(j+.5)/3,1.16,.1,deep/3-.3,0x9b988e,'plaster')
        for(const s of [-1,1])p.box(at+s*half*.5,3.05,mid,.9,.06,.16,0xfff1cf,'light')
      })
    })
  },
  // Prayer hall of Jagannath Hall, open on all sides behind low pink walls.
  // Inside one sees no more than a screen of shade.
  open(p,b){
    const pink=0xd9a08f,red=0x8f4437,beige=0xb9b3a2
    for(const e of edges(b.r[0]))p.with(e.x,0,e.z,e.yaw,()=>{
      const l=e.l,n=max(1,Math.round(l/3.4)),w=l/n,way=b.d&&abs(e.x-b.d.x)+abs(e.z-b.d.z)<max(3,l/2)&&e.nx*b.d.nx+e.nz*b.d.nz>.9
      const door=way?min(n-1,max(0,floor(((b.d.x-e.x)*e.nz-(b.d.z-e.z)*e.nx+l/2)/w))):-1
      for(let i=0;i<=n;i++)p.box(min(l/2-.2,max(.2-l/2,i*w-l/2)),-.05,-.2,.4,3,.4,pink,'plaster')
      for(let i=0;i<n;i++)if(i!==door)p.box((i+.5)*w-l/2,-.05,-.2,w,.95,.22,pink,'plaster')
      p.box(0,2.62,-.2,l,.36,.3,red,'plaster');p.box(0,2.95,-.16,l+.1,1.1,.12,beige,'metal')
      p.box(0,-.05,-3.4,max(.5,l-6),3.9,.12,0x3a332d,'plaster');p.box(0,-.05,-1.7,l-.2,.12,3.2,0xa39b8b,'stone')
      if(door>=0){
        const x=(door+.5)*w-l/2
        p.box(x,-.05,.45,w,.16,.8,0xb9b2a2,'stone')
        if(b.b)p.sign(x,2.98,-.08,min(5.4,l-1),.56,b.b,'transparent',0x7a1f1c)
      }
      p.fine(()=>{for(let i=0;i<n;i++)if((i*5+floor(l))%4===1)p.box((i+.5)*w-l/2,2.2,-3.3,1.1,.05,.16,0xfff1cf,'light')})
    })
    gabled(p,b,4.05,2.6,beige,0xb3bcc4)
  },
  // Covered stand beside a playing field, steps painted red, white and blue.
  stand(p,b){
    const sides=edges(b.r[0]).sort((a,c)=>c.l-a.l),e=toward(b),deep=sides.find(q=>abs(q.nx*e.nx+q.nz*e.nz)<.3)?.l??7
    p.with(e.x,0,e.z,e.yaw,()=>{
      const l=e.l,n=Math.round(l/4.4),paint=[0xb5463b,0xe6e3d9,0x3f639c]
      for(let i=0;i<6;i++){p.box(0,-.05,-1.1-i*.82,l,.45*(i+1)+.05,.83,0xb9b4a6,'stone');p.box(0,.45*i+.05,-.68-i*.82,l,.34,.02,paint[i%3],'plaster')}
      p.box(0,-.05,-deep+.1,l,4.5,.2,0x4d8262,'plaster')
      for(let i=0;i<=n;i++)p.box(i*(l-.3)/n-l/2+.15,-.05,-.3,.3,4.5,.3,0xeeece4,'plaster')
      p.box(0,4.4,-deep/2+.1,l+.9,.24,deep+1.4,0xe4e1d6,'plaster');p.box(0,4.42,.82,l+.9,.34,.08,0x4f9a72,'plaster')
      p.box(0,4.6,.3,13,1.15,.3,0xeeece4,'plaster');if(b.b)p.sign(0,4.72,.47,9.5,.86,b.b,0xeeece4,0x2b2b2b)
    })
  },
  platform(p,b){
    const h=b.k==='low'?.3:.95
    for(const e of edges(b.r[0]))p.with(e.x,0,e.z,e.yaw,()=>{p.box(0,-.05,-.2,e.l,h,.4,0xb9b2a2,'stone');p.box(0,h-.09,-.16,e.l+.1,.1,.56,0xd2ccbc,'stone')})
    p.roof(b.r,h-.03,'concrete')
  },
  // A sheet-metal kiosk. `v` points to the way its counter looks at.
  kiosk(p,b){
    const seed=hash(b.i),col=pick(seed,[0x3f6f7d,0x8c3b34,0x4d7350,0xc39a3f]),cap=pick(seed>>>4,[0xc9682f,0x2f7a68,0xb23a3a]),front=toward(b)
    for(const e of edges(b.r[0]))p.with(e.x,0,e.z,e.yaw,()=>{
      const l=e.l,w=min(1.9,l*.6)
      p.box(0,-.05,-.04,l,.5,.18,0x6e675c,'stone');p.box(0,2.56,.16,l+.46,.2,.6,cap,'metal')
      for(const s of [-1,1])p.box(s*(l/2-.05),.4,-.02,.1,2.2,.18,0xe6e2d6,'metal')
      if(e.i!==front.i){
        // Closed sides: ribbed sheet with a flap, shut.
        p.box(0,.44,-.06,l,2.2,.12,col,'metal')
        if(l>1.7){p.box(0,1.02,.01,w,1.12,.06,0xd9d5c8,'metal');p.box(0,1.56,.05,w,.05,.03,0x7d786d,'metal')}
        p.fine(()=>{for(let i=1,n=max(2,Math.round(l/.42));i<n;i++)p.box(i*l/n-l/2,.46,.02,.03,l>1.7&&abs(i*l/n-l/2)<w/2+.05?.5:2.1,.03,0x2b2f2e,'metal')})
        return
      }
      if(b.k==='atm'){
        // A bank booth: glass front, one door, a lit board.
        p.box(0,.44,-.3,l-.2,2.1,.06,0xdfe6ea,'plaster');p.box(0,.44,-.04,l-.2,2.12,.04,glass,'glass')
        p.box(0,.05,0,.06,2.4,.08,0xcfd4d6,'metal');p.box(-l*.22,.5,-.24,.7,1.5,.3,0x3c4a58,'metal');p.box(0,2.42,-.2,l-.5,.05,.2,0xfff1cf,'light')
      }else{
        p.box(0,.44,-.06,l,.52,.12,col,'metal');p.box(0,2.2,-.06,l,.42,.12,col,'metal');p.box(0,.9,-1,l-.24,1.36,.06,0x8f7f66,'wood')
        p.box(0,.92,.1,l-.1,.07,.6,0xcfc6b0,'wood');p.box(0,2.3,.72,l+.3,.05,1.3,cap,'metal')
        p.fine(()=>{
          for(const y of [1.32,1.76])p.box(0,y,-.86,l-.3,.04,.24,0x9a7a52,'wood')
          for(let i=0,n=max(4,floor(l/.34));i<n;i++){
            const x=(i+.5)*(l-.4)/n-(l-.4)/2,c=k=>pick(i*3+k+seed,[0xd9a441,0xb23a3a,0xe8e3d2,0x2f6b8f,0x5b8d4c,0xc96f3a])
            p.box(x,.99,.08,.2,.16+.07*(i%3),.22,c(0));p.box(x,1.36,-.86,.18,.26,.16,c(1));p.box(x,1.8,-.86,.2,.22,.16,c(2))
          }
          p.box(0,2.16,-.4,.5,.05,.14,0xfff1cf,'light')
        })
      }
      if(b.b)p.sign(0,2.8,.42,min(max(1.8,b.b.length*.22),l+.4),.44,b.b,0x17423b,0xf4efdd)
    })
    p.roof(b.r,2.74,'tin')
  },
  stalls(p,b){
    const ring=b.r[0],open=toward(b)
    for(const e of edges(ring))p.with(e.x,0,e.z,e.yaw,()=>{
      if(e.i!==open.i){p.box(0,-.05,-.1,e.l,3.05,.2,0xcdbf9f,'plaster');return}
      const n=max(1,Math.round(e.l/3)),w=e.l/n
      p.box(0,2.5,-.1,e.l,.5,.2,0xcdbf9f,'plaster')
      p.box(0,0,-1.9,e.l,2.6,.1,0x8f7f66,'plaster')
      for(let i=0;i<=n;i++)p.box(min(e.l/2-.1,max(.1-e.l/2,i*w-e.l/2)),0,-1,.18,2.6,1.9,0xbdae8e,'plaster')
      for(let i=0;i<n;i++){
        const x=(i+.5)*w-e.l/2,s=hash(b.i+i)
        if(s%5===0)p.box(x,0,-.12,w-.2,2.5,.08,0x6f7d80,'metal')
        else{
          p.box(x,0,-.45,w-.5,.88,.5,pick(s,[0x7d5a3a,0x4a6a72,0x8c3b34]),'wood')
          p.fine(()=>{
            for(let k=0;k<3;k++)p.box(x,1.1+k*.45,-1.72,w-.4,.04,.3,0x9a7a52,'wood')
            for(let j=0;j<9;j++)p.box(x-w*.36+j*w*.09,1.14+(j%3)*.45,-1.72,.17,.24,.18,pick(s+j*7,[0xd9a441,0xb23a3a,0xe8e3d2,0x2f6b8f,0x5b8d4c,0xc96f3a]))
            for(let j=0;j<4;j++)p.box(x-w*.25+j*w*.16,.88,-.45,.2,.16,.24,pick(s+j,[0xe0c25a,0xc8452f,0x86a94f,0xe9e4d6]))
          })
        }
        p.box(x,2.62,.5,w-.06,.05,1.3,pick(s>>>6,[0x2f7a68,0xb23a3a,0xc9912f,0x35638a]),'metal')
      }
    })
    p.roof(b.r,3,'tin')
  },
  // The Vice-Chancellor's house, seen over its garden wall.
  bungalow(p,b){
    const st={...styleFor({...b,f:'plain'},1),wall:0xf0ede3,band:0xf0ede3,trim:0xe2dccb,pier:1.3}
    walls(p,b,st,(q,s,x0,x1,from,to)=>x1-x0>9?arcade(q,{brick:0xf0ede3,base:'plaster',cream:0xe6e0d0,inner:0xe9e4d6,upper:0xf0ede3,span:3.4},x0,x1,from,to,'round'):grid(q,s,x0,x1,from,to))
  }
}

// A point well inside the outline, for a stair head or a dome.
export function heart(ring){
  const x=ring.reduce((n,q)=>n+q[0],0)/ring.length,z=ring.reduce((n,q)=>n+q[1],0)/ring.length
  if(within(ring,x,z))return [x,z]
  const e=edges(ring).sort((a,c)=>c.l-a.l)[0]
  for(const d of [4,3,2,1])if(within(ring,e.x-e.nx*d,e.z-e.nz*d))return [e.x-e.nx*d,e.z-e.nz*d]
  return ring[0]
}

// Walk round the outline and let `draw` fill each stretch. A passage leaves
// the ground floor open where it goes through.
function walls(p,b,st,draw){
  const top=b.l*(st.tall||storey)
  b.r.forEach((ring,k)=>{for(const e of edges(ring,k>0)){
    const holes=doorways(e,b.p||[])
    p.with(e.x,0,e.z,e.yaw,()=>{
      if(!holes.length)draw(p,st,-e.l/2,e.l/2,0,b.l,e)
      else{
        let from=-e.l/2
        for(const [a,c] of holes){
          if(a-from>.4)draw(p,st,from,a,0,b.l,e)
          if(b.l>1){
            draw(p,st,a,c,1,b.l,e)
            // Rooms are higher than a passage in the old halls.
            if(st.tall)p.box((a+c)/2,3.05,-.15,c-a,st.tall-3.02,.3,st.wall,st.tex)
          }else p.box((a+c)/2,3.05,-.15,c-a,top-3.05,.3,st.wall,st.tex)
          from=c
        }
        if(e.l/2-from>.4)draw(p,st,from,e.l/2,0,b.l,e)
      }
      if(st.plinth){
        let from=-e.l/2
        for(const [a,c] of [...holes,[e.l/2,e.l/2]]){if(a-from>.3)p.box((a+from)/2,-.06,.03,a-from+.04,.5,.16,st.plinth,'stone');from=c}
      }
      p.box(0,top,-.11,e.l,.92,.22,st.parapet??st.wall,st.tex)
      p.box(0,top+.92,-.11,e.l+.06,.08,.32,st.trim,'plaster')
    })
  }})
  p.roof(b.r,top,'roof')
  for(const q of b.p||[]){
    const l=hypot(q.b[0]-q.a[0],q.b[1]-q.a[1])
    p.with((q.a[0]+q.b[0])/2,0,(q.a[1]+q.b[1])/2,atan2(q.b[0]-q.a[0],q.b[1]-q.a[1]),()=>{
      for(const [s,from,to] of flanks(q,b.p))p.box(s*(q.w/2+.09),-.05,(from+to)/2,.18,3.12,to-from,st.wall,st.tex)
      p.box(0,3.05,0,q.w+.4,.22,l-.1,st.trim,'plaster')
      for(let i=0,n=max(1,Math.round(l/8));i<n;i++)p.box(0,3,(i+.5)*l/n-l/2,.9,.05,.16,0xfff1cf,'light')
      for(const s of [-1,1])p.box(0,2.72,s*(l/2-.1),q.w,.35,.3,st.trim,'plaster')
    })
  }
}

// Stair head, water tanks and a dish. Black plastic tanks stand on every roof.
function rooftop(p,b,st,seed){
  const ring=b.r[0],y=b.l*(st.tall||storey),big=edges(ring).sort((a,c)=>c.l-a.l)
  let left=min(3,1+floor(big[0].l/45))
  for(const e of big){
    if(!left)break
    if(e.l<9)break
    for(const t of [.24,.74]){
      const s=(t-.5)*e.l,x=e.x+e.nz*s-e.nx*3.1,z=e.z-e.nx*s-e.nz*3.1
      if(!left||![[1.9,2.3],[-1.9,2.3],[1.9,-2.3],[-1.9,-2.3]].every(([u,v])=>within(ring,x+e.nz*u+e.nx*v,z-e.nx*u+e.nz*v))||b.r.slice(1).some(r=>within(r,x,z)))continue
      left--
      p.with(x,y,z,e.yaw,()=>{
        p.box(0,0,0,3.1,2.5,3.7,st.wall,st.tex==='brick'?'brick':'plaster');p.box(0,2.5,0,3.5,.14,4.1,st.trim,'plaster')
        p.box(.4,0,1.87,.9,2.05,.05,0x4b5a55,'metal')
        for(let i=0;i<1+seed%2;i++){p.cyl(-.7+i*1.35,2.64,-.4,.56,1.15,0x25282a,.52,12,'plain');p.cyl(-.7+i*1.35,3.79,-.4,.3,.12,0x25282a,.279,12,'plain')}
      })
      p.fine(()=>p.with(x,y,z,e.yaw,()=>{
        p.cyl(2.9,0,-.5,.03,3.2,0x8c8f8c,.03,6,'metal')
        p.box(-3.6,0,.4,1.1,.5,.8,0xb7b3a6,'metal')
      }))
    }
  }
}

function entrance(p,b,st,seed){
  if(!b.d)return
  const {x,z,nx,nz,l}=b.d,name=b.b,grand=(name||b.area>420)&&l>4.6
  const red=st.tex==='brick'
  p.with(x,0,z,atan2(nx,nz),()=>{
    if(!grand){
      p.box(0,0,.03,1.5,2.5,.12,st.trim,'plaster')
      p.box(0,0,.08,1.02,2.12,.08,pick(seed,[0x5a3b26,0x3f5d58,0x6b6f70]),'wood')
      p.box(0,2.5,.42,1.9,.1,.92,st.trim,'plaster')
      p.box(0,-.05,.5,1.5,.1,.9,0xa39c8e,'stone')
    }else{
      // A porch, wide enough for the crowd that waits out a shower there.
      const w=min(l-.6,b.area>1500?6.4:4.8)
      p.box(0,0,.03,w,3.02,.16,red?0xe0d6c0:st.wall,'plaster')
      p.box(0,0,.1,1.9,2.2,.08,pick(seed,[0x4c3322,0x37504d,0x5c4a3a]),'wood');p.box(0,2.24,.1,1.9,.5,.08,glass,'darkglass')
      for(const s of [-1,1])p.box(s*w*.33,.9,.1,w*.17,1.3,.06,glass,'darkglass')
      p.box(0,-.05,1.2,w,.1,2.5,0xb1aa9b,'stone')
      p.box(0,3.02,1.3,w+.3,.24,2.9,st.trim,'plaster')
      for(const s of [-1,1]){p.box(s*(w/2-.22),0,2.32,.3,3.02,.3,st.wall,st.tex);p.block?.(s*(w/2-.22),2.32,.3,.3)}
      p.fine(()=>{
        p.box(0,.02,.14,.04,2.16,.1,0x2c211a,'wood')
        for(const s of [-1,1]){p.cyl(s*(w/2-.75),.05,1.95,.2,.36,0xa5583a,.26,10,'plain');p.ball(s*(w/2-.75),.38,1.95,.34,.36,.34,pick(seed>>>3,leafy))}
        p.box(0,2.96,1.3,.9,.05,.14,0xfff1cf,'light')
      })
    }
    if(name){
      const w=min(max(l-.5,2.2),max(2.4,name.length*.24),grand?9:4.6),h=w<3?.5:.66
      const [bg,fg]=st.board||(grand&&red?[0xefe6d0,0x5b2016]:[0x17423b,0xf4efdd])
      if(grand)p.sign(0,3.3,2.78,min(w,(b.area>1500?6.4:4.8)+2.6),h,name,bg,fg)
      else p.sign(0,2.66,.1,w,h,name,bg,fg)
    }
  })
}

function balconies(p,b,st,seed){
  for(const e of edges(b.r[0])){
    if(e.l<8)continue
    const nb=split(e.l),w=e.l/nb
    p.with(e.x,0,e.z,e.yaw,()=>{
      for(let i=1;i<nb;i+=3)for(let k=1;k<b.l;k++){
        const x=(i+.5)*w-e.l/2,y=k*storey
        p.box(x,y-.14,.6,w-.3,.14,1.24,st.trim,'plaster')
        p.box(x,y,1.16,w-.3,.86,.09,st.trim,'plaster')
        for(const s of [-1,1])p.box(x+s*(w/2-.2),y,.6,.08,.86,1.1,st.trim,'plaster')
        p.fine(()=>{
          for(let j=0;j<7;j++)p.box(x-(w-.5)/2+j*(w-.5)/6,y+.86,1.16,.025,1.7,.025,0x55605c,'metal')
          p.box(x,y+2.54,1.16,w-.4,.04,.05,0x55605c,'metal')
          if((i+k+seed)%2)for(let j=0;j<3;j++)p.box(x-.6+j*.6,y+1.3,1.0,.46,.84,.02,pick(seed+i+j*3+k*5,[0x8a3a34,0x2f5d7c,0xd8c36a,0x4b7a52,0xe4e2dc,0xb8748a]))
          else p.ball(x+.5,y+.02,.7,.24,.34,.24,pick(seed+k,leafy))
        })
      }
    })
  }
}

export function building(p,b){
  const seed=hash(b.i)
  if(special[b.f]){special[b.f](p,b);if(b.b&&!['temple','musa','kiosk','stalls','mosque','minaret','hip','stand','portico','open'].includes(b.f))entrance(p,b,styleFor({f:'plain'},seed),seed);return}
  if(portraits[b.k]){portraits[b.k](p,b,kit);return}
  if(b.f==='shed'){shed(p,b,b.k==='hall');entrance(p,b,styleFor({f:'plain'},seed),seed);return}
  if(b.f==='blank'){
    const st={...styleFor({f:'plain'},seed),wall:0xd6d2c6,band:0xd6d2c6,parapet:0xc2bdaf}
    walls(p,b,st,(q,s,x0,x1,from,to)=>{
      q.box((x0+x1)/2,from*storey,-.15,x1-x0,(to-from)*storey,.3,s.wall,'plaster')
      if(x1-x0>3)for(let k=0;k<=floor((x1-x0)/3);k++)q.box(x0+.2+k*(x1-x0-.4)/floor((x1-x0)/3),from*storey,.06,.24,(to-from)*storey,.22,s.trim,'plaster')
    })
    entrance(p,b,st,seed);return
  }
  const st=styleFor(b,seed),long=edges(b.r[0]).reduce((a,c)=>c.l>a.l?c:a)
  const draw=b.f==='curzon'?(q,s,x0,x1,from,to,e)=>{
      // Verandahs run along the long sides and round the courts. Short ends
      // are brick walls with windows.
      if(b.k==='sm'){
        if(x1-x0>7||e.hole)arcade(q,{tall:s.tall,brick:s.wall,base:'plaster',cream:s.trim,inner:0xe2d3ae,rail:s.rail,span:3.7},x0,x1,from,to)
        else grid(q,s,x0,x1,from,to)
      }else if(x1-x0>9||e.hole)arcade(q,{cream:0xe6dcc6},x0,x1,from,to,b.g==='curzon'?'cusped':'pointed')
      else grid(q,{...styleFor({f:'brick'},seed)},x0,x1,from,to)
    }
    :b.k==='pink'?shuttered
    :st.ends===true?(q,s,x0,x1,from,to,e)=>{
      // Closed end walls, but only at the two outer ends of the whole block.
      const u=[long.nz,-long.nx],at=e.x*u[0]+e.z*u[1],all=edges(b.r[0]).map(v=>v.x*u[0]+v.z*u[1])
      if(abs(e.nx*long.nx+e.nz*long.nz)<.3&&min(at-min(...all),max(...all)-at)<2.5)q.box((x0+x1)/2,from*storey,-.15,x1-x0,(to-from)*storey,.3,s.wall,s.tex)
      else grid(q,s,x0,x1,from,to)
    }
    :b.f==='gallery'?(q,s,x0,x1,from,to,e)=>{
      const front=e.hole||b.d&&e.nx*b.d.nx+e.nz*b.d.nz>.86||e.l>42&&e.i%2===0
      // Nobody dries clothes at a school or a surgery.
      if(front&&x1-x0>8)gallery(q,s,x0,x1,from,to,!['medical','lab','welfare','udayan','nilschool','annexe','registrar'].includes(b.g))
      else grid(q,{...s,pier:1.42},x0,x1,from,to)
    }
    :st.blank?(q,s,x0,x1,from,to,e)=>{
      // Only the ends of the long block are closed, as in the photographs.
      if(e.l<st.blank&&e.l>5&&abs(e.nx*long.nz-e.nz*long.nx)>.8)q.box((x0+x1)/2,from*storey,-.15,x1-x0,(to-from)*storey,.3,s.wall,s.tex)
      else grid(q,s,x0,x1,from,to)
    }
    :b.f==='tower'?(q,s,x0,x1,from,to,e)=>{
      if(s.ends&&e.l<9)q.box((x0+x1)/2,from*storey,-.15,x1-x0,(to-from)*storey,.3,s.ends,'brick')
      else grid(q,s,x0,x1,from,to)
    }
    :st.open?(q,s,x0,x1,from,to,e)=>{
      // Business Studies: slender posts run from the ground to deep folded
      // eaves, and the floors stand back behind them.
      if(from===0&&x1-x0>12){
        const l=x1-x0,mid=(x0+x1)/2,m=Math.round(l/2.7),w=l/m,back=1.7,top=to*storey
        q.with(0,0,-back,0,()=>grid(q,s,x0+.3,x1-.3,0,to))
        for(let i=0;i<=m;i++)q.box(min(x1-.17,max(x0+.17,x0+i*w)),0,-.3,.34,top-.3,.6,s.wall,'plaster')
        for(const x of [x0+.1,x1-.1])q.box(x,0,-back/2-.1,.2,top,back+.1,s.wall,'plaster')
        q.box(mid,-.05,-back/2,l-.2,.1,back,0xb9b4a6,'stone');q.box(mid,top-.3,.35,l,.3,2.9,s.trim,'plaster')
        for(let i=0;i<=m;i++)q.box(min(x1-.17,max(x0+.17,x0+i*w)),top-.84,.75,.3,.56,2.1,s.wall,'plaster')
      }else grid(q,s,x0,x1,from,to)
    }:grid
  if(['plain','gallery','quarters','brick','curzon','concrete'].includes(b.f))p.old(()=>walls(p,b,st,draw))
  else walls(p,b,st,draw)
  if((b.k==='towers'||b.k==='drumtowers')&&b.p.length)gateTowers(p,b)
  if(st.balcony)balconies(p,b,st,seed)
  if(b.k==='admin')crown(p,b,st)
  if(b.k==='march')parapetName(p,b,st)
  if(b.k==='solar')solar(p,b)
  if(b.k==='sm')hallCrown(p,b,st)
  if(b.k==='pink')pinkHouse(p,b,st)
  if(b.l<=12||b.f==='tower')rooftop(p,b,st,seed)
  if(b.k==='bands')carPorch(p,b,st)
  else if(b.i==='iml')namedCanopy(p,b,st)
  else if(b.k!=='pink')entrance(p,b,st,seed)
}

// Two stair towers flank the way into Shahidullah Hall (eight-sided, with a
// small pavilion on top) and Fazlul Huq Hall (round), as photographed.
function gateTowers(p,b){
  const q=b.p[0]
  // The end of the passage that is not in the court is the street side.
  const ring=b.r[0],gap=v=>min(...edges(ring).map(e=>abs((v[0]-e.x)*e.nx+(v[1]-e.z)*e.nz)+max(0,abs((v[0]-e.x)*e.nz-(v[1]-e.z)*e.nx)-e.l/2)))
  const [front,back]=gap(q.a)<gap(q.b)?[q.a,q.b]:[q.b,q.a],yaw=atan2(front[0]-back[0],front[1]-back[1])
  const sides=b.k==='towers'?8:18,top=(b.l+.75)*storey,r=2.35,brick=0xa84a33,cream=0xe6dcc6
  p.with(front[0],0,front[1],yaw,()=>{
    for(const s of [-1,1])p.with(s*(q.w/2+r+.5),0,-.5,0,()=>{
      p.cyl(0,-.05,0,r,top,brick,r,sides,'brick');p.cyl(0,-.05,0,r+.12,.55,0x9b8f7c,r+.12,sides,'stone')
      for(let k=1;k<=b.l;k++)p.cyl(0,k*storey-.3,0,r+.1,.32,cream,r+.1,sides,'plaster')
      for(let k=0;k<b.l;k++)for(const a of [-.8,0,.8])p.box(Math.sin(a)*(r-.02),k*storey+1,Math.cos(a)*(r-.02),.62,1.5,.14,glass,'darkglass',a)
      p.cyl(0,top-.05,0,r+.3,.28,cream,r+.3,sides,'plaster')
      if(b.k==='towers'){
        for(let i=0;i<8;i++){const a=(i+.5)*PI/4;p.cyl(Math.cos(a)*1.75,top+.2,Math.sin(a)*1.75,.13,2,cream,.13,6,'plaster')}
        p.cyl(0,top+2.2,0,2.3,.2,cream,2.3,8,'plaster');dome(p,0,top+2.4,0,1.55,0xb9553d)
      }else p.cyl(0,top+.2,0,r-.1,.8,brick,r-.1,sides,'brick')
      p.block?.(0,0,2*r*.92,2*r*.92)
    })
    // The arch between them carries the name.
    p.bay('pointed',0,0,.35,q.w+1.5,storey+1.1,.5,cream,'plaster')
    if(b.b)p.sign(0,storey+1.16,.36,min(6.4,q.w+3.6),.7,b.b,0xe9e2cf,0x6b1f16)
  })
}

// Domes, gate front and covered walk of Salimullah Muslim Hall. Where they
// stand was read from an aerial photograph of 2019 against the mapped outline.
const turrets=[[-867.1,3363.5],[-867.1,3373.2],[-878.7,3363.2],[-868,3470.8],[-868,3481.2],[-877.9,3480.9],[-1016.5,3480],[-1026.1,3469.4],[-1026.7,3480],[-1014.2,3362.3],[-1025.6,3362.3],[-1025.6,3372.7],[-904.3,3479.4],[-911.4,3479.4],[-982.7,3478.6],[-990.1,3478.6]]
function hallCrown(p,b,st){
  const y=b.l*st.tall,cream=st.wall,ochre=st.trim,grey=0xcfc7b2
  const turret=(x,z,r,h,from=y)=>p.with(x,0,z,0,()=>{
    p.cyl(0,from,0,r,y-from+h,cream,r*.96,8,'plaster');p.cyl(0,y+h-.3,0,r*1.05,.16,ochre,r*1.05,8,'plaster')
    p.cyl(0,y+h,0,r*1.42,.18,cream,r*1.42,8,'plaster')
    for(let i=0;i<8;i++){const a=(i+.5)*PI/4;p.cyl(Math.sin(a)*r*.86,y+h+.18,Math.cos(a)*r*.86,r*.1,r*1.05,cream,r*.1,6,'plaster')}
    p.cyl(0,y+h+.18,0,r*.5,r*1.05,0x9c927b,r*.5,8,'plaster')
    p.cyl(0,y+h+.18+r*1.05,0,r*1.3,.15,cream,r*1.3,8,'plaster')
    dome(p,0,y+h+.33+r*1.05,0,r*.88,grey,'plaster',0,0xb9ae93)
  })
  p.old(()=>{
    for(const [x,z] of turrets)turret(x,z,1.12,1.5)
    const q=b.p[0]
    if(!q)return
    p.with(q.a[0],0,q.a[1]-.55,0,()=>{
      // The way in: a tall arched front with a tower on either side.
      const w=q.w+1.1,h=y+2.5
      for(const s of [-1,1]){
        p.box(s*(w/2+1.5),-.05,.35,3,h,1.1,cream,'plaster');p.box(s*(w/2+1.5),.9,.92,1.5,3.4,.06,0xddd0ab,'plaster');p.box(s*(w/2+1.5),5.2,.92,1.5,3,.06,0xddd0ab,'plaster')
        p.block?.(s*(w/2+1.5),.35,3,1.1)
      }
      p.bay('pointed',0,0,.35,w*1.5,h*.8,1,cream,'plaster');p.box(0,h*.79,.35,w+.1,h*.21,1.1,cream,'plaster')
      p.box(0,h-.05,.35,w+6.5,.22,1.7,ochre,'plaster');for(let i=0;i<11;i++)p.box((i-5)*(w+5.6)/11,h+.17,.6,.5,.62,.4,cream,'plaster')
      p.sign(0,h*.83,.92,min(6.2,w+1.6),.86,b.b||'',cream,0x5b3d16)
    })
    for(const x of [-938.1,-956.8])turret(x,3484.4,1.75,1.7)
    // A covered walk crosses the court, with an eight-sided pavilion half way.
    const x=-945.5,z0=3394,z1=3447,m=3420.5
    for(let i=0;i<=14;i++){
      const z=z0+.4+(z1-z0-.8)*i/14
      if(abs(z-m)<3.4)continue
      for(const s of [-1,1]){p.box(x+s*1.45,-.05,z,.26,3.1,.26,cream,'plaster');p.block?.(x+s*1.45,z,.26,.26)}
    }
    for(const [a,c] of [[z0,m-3.2],[m+3.2,z1]]){p.box(x,-.05,(a+c)/2,3.3,.08,c-a,0xb9b2a2,'stone');p.box(x,3.02,(a+c)/2,3.7,.2,c-a,cream,'plaster');p.box(x,3.2,(a+c)/2,3.3,.1,c-a,0xb4ab98,'stone')}
    p.with(x,0,m,PI/8,()=>{
      p.cyl(0,-.05,0,3.5,.08,0xb9b2a2,3.5,8,'stone')
      for(let i=0;i<8;i++){const a=(i+.5)*PI/4;p.cyl(Math.sin(a)*3.1,-.05,Math.cos(a)*3.1,.2,3.9,cream,.18,8,'plaster');p.block?.(Math.sin(a)*3.1,Math.cos(a)*3.1,.36,.36)}
      p.cyl(0,3.8,0,3.7,.26,cream,3.7,8,'plaster');p.cyl(0,4.06,0,3.1,.8,cream,2.9,8,'plaster');p.cyl(0,4.8,0,3.05,.14,ochre,3.05,8,'plaster');dome(p,0,4.9,0,2.5,grey,'plaster',0,0xb9ae93)
    })
  })
}

// The blank entrance tower of the registrar's building with its pointed panels.
function crown(p,b,st){
  if(!b.d)return
  const {x,z,nx,nz}=b.d,y=b.l*storey
  p.with(x,0,z,atan2(nx,nz),()=>{
    p.box(-6.2,0,.7,5.2,y+2.4,1.6,0xe9dfc4,'plaster')
    for(let k=0;k<2;k++)for(let i=0;i<3;i++)p.bay('pointed',-7.8+i*1.6,1.2+k*5.4,1.56,1.5,4.6,.12,0xf3ecd9,'plaster')
  })
}
// The 7 March building carries its name on a tall grey parapet.
function parapetName(p,b,st){
  if(!b.d||!b.b)return
  p.with(b.d.x,b.l*storey,b.d.z,atan2(b.d.nx,b.d.nz),()=>{
    p.box(0,0,.02,min(12,b.d.l),2.7,.5,st.parapet,'plaster');p.sign(0,.5,.3,min(10,b.d.l-1),1.8,b.b,'transparent',0xa8322a)
  })
}
// The white porch for cars of the Centre for Advanced Research in Sciences.
function carPorch(p,b,st){
  if(!b.d)return
  p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>{
    p.box(0,0,.04,6.4,3,.3,0x23282b,'darkglass');p.box(0,-.05,2.3,9.4,.1,4.6,0xb1aa9b,'stone')
    for(const x of [-4.4,-1.5,1.5,4.4]){p.box(x,-.05,4.3,.46,3.4,.46,st.wall,'plaster');p.block?.(x,4.3,.46,.46)}
    for(let k=0;k<3;k++)p.box(0,3.3+k*.26,2.35+k*.12,9.5+k*.5,.28,4.7+k*.34,k%2?0xe2dfd5:st.wall,'plaster')
    if(b.b)p.sign(0,3.34,4.72,8.4,.46,b.b,'transparent',0x23406e)
  })
}
// Institute of Modern Languages: a white canopy with the name along its edge
// on two round pillars of mosaic, a lattice over the door.
function namedCanopy(p,b,st){
  if(!b.d)return
  p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>{
    p.box(0,0,.1,4.6,2.9,.5,0xd9d2c4,'stone');p.box(0,0,.38,1.7,2.5,.06,0x2a2522,'darkglass')
    p.box(0,2.96,2,6.6,.62,4.3,0xf3f2ec,'plaster');p.box(0,-.05,1.9,5.8,.12,3.8,0xb1aa9b,'stone')
    for(const s of [-1,1]){p.cyl(s*2.5,-.05,3.7,.27,3.05,0xe3dccd,.27,14,'stone');p.block?.(s*2.5,3.7,.5,.5)}
    if(b.b)p.sign(0,3.03,4.17,6.2,.46,b.b,...st.board)
    p.box(0,storey+.5,.36,4.3,2.5,.05,0x5d6467,'darkglass')
    p.fine(()=>{for(let i=0;i<=14;i++)p.box(-2.15+i*4.3/14,storey+.5,.42,.07,2.5,.07,0xe9e6dc,'plaster');for(let i=0;i<=8;i++)p.box(0,storey+.5+i*2.44/8,.42,4.3,.07,.07,0xe9e6dc,'plaster')})
  })
}
// Rows of tilted panels on the roof of the Institute of Energy.
function solar(p,b){
  const ring=b.r[0],e=edges(ring).reduce((a,c)=>c.l>a.l?c:a),c=heart(ring),y=b.l*storey+.25
  p.with(c[0],y,c[1],e.yaw,()=>{
    for(let i=0,n=floor((e.l-3)/2.3);i<n;i++)for(const z of [-1.7,1.1]){
      const x=(i-(n-1)/2)*2.3
      p.beam(x,.35,z+.75,x,1.05,z-.7,.06,0x26384f,'metal',2.1);for(const s of [-1,1])p.box(x+s*.8,0,z-.6,.06,.95,.06,0x9a9d9c,'metal')
    }
  })
}
// What a portrait of a single building borrows from here.
const kit={edges,walls,grid,gallery,arcade,rooftop:(p,b,st,seed)=>rooftop(p,b,st,seed),entrance:(p,b,st,seed)=>entrance(p,b,st,seed),style:styleFor,storey}
