// The Parliament precinct at Sher-e-Bangla Nagar. This file holds what can be
// walked on and bumped into, and the gates. The great shapes that are seen
// from afar are in sangsad-building.js and sangsad-grounds.js, and
// sangsad-visit.js puts them in the city.
import {avenue,precinct,centre,plotted,front,back,sides,lawn,lake,plaza,bridge,ramp,gates,inner,corner,shut,inside} from './sangsad-map.js'
import {planting,lampPosts} from './sangsad-grounds.js'

const [west,eastern]=sides,east=lawn[1],brick=0x83493c,cream=0xd8d1bf,steel=0x56605e
const slope=avenue.yaw-precinct.yaw
export const gateId=i=>'sangsad-gate-'+i
// The visitors' table, the benches (how far out from the fence they stand)
// and the guard.
export const desk={u:93.4},benches={out:2.1,at:[-170,-140,-62,-34,-6,22,50,150,190]}
// More of them on Lake Road. There people have the fence behind them.
export const lakeBenches={v:back-1.1,at:[-90,-62,-34,40,68,96]}
const eastGate=gates[1]
export const spots={guard:[eastGate.u+eastGate.w/2+1.9,front(eastGate.u+eastGate.w/2+1.9)+1.5]}

// The terraces of South Plaza, the drives beside them and the bridge.
function terraces(b){
  const [l,r]=plaza.u,mid=(l+r)/2,w=r-l,top=plaza.top
  let from=plaza.v[0]
  for(const [a,e,high,low] of plaza.flights){
    b.floor(mid,high,(from+a)/2,w,a-from+.06);b.ramp(mid,low,(a+e)/2,w,high-low,e-a)
    b.block(mid,0,(from+a)/2,w-.1,high-.5,a-from);from=e
  }
  for(const [a,e] of [...plaza.arms,...plaza.ramps]){
    const x=(a+e)/2,wide=e-a
    b.floor(x,top,(plaza.v[0]+146)/2,wide,146-plaza.v[0]+.06);b.ramp(x,0,(231+146)/2,wide,top,85)
    b.block(x,0,(plaza.v[0]+146)/2,wide,top-.5,146-plaza.v[0])
    // Solid under the slope: nobody walks into it from the side.
    for(let v=146;v<222;v+=6)b.block(x,0,v+3,wide,Math.max(.1,ramp(v+6)-.42),6)
  }
  for(const [a,e] of [[-84.3,bridge.u[0]],[bridge.u[1],82.8]])b.block((a+e)/2,top,plaza.v[0]+.3,e-a,1,.5)
  for(const x of [-84.3,82.8])b.block(x,0,(plaza.v[0]+146)/2,.6,top+1,146-plaza.v[0])
  const [p,q]=bridge.u,[c,d]=bridge.v
  b.floor((p+q)/2,top,(c+d)/2,q-p,d-c+.4)
  for(const x of [p,q])b.block(x,top-1,(c+d)/2,.44,2.1,d-c)
  // The doors at the far end stay shut.
  b.block((p+q)/2,top,c+.2,q-p,3,.5)
}
function trunks(b,box){
  const {palms,trees}=planting(),there=(x,z)=>x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]
  for(const [list,r] of [[palms,.5],[trees,.62]])for(const [x,z] of list)if(there(x,z))b.block(x,0,z,r,3,r)
  for(const [x,z,y] of lampPosts())if(there(x,z))b.block(x,y,z,.24,3,.24)
}
function fences(b){
  // The avenue side, with openings for the two drives. The gate leaves stop
  // people through sangsad-visit.js, because they move.
  const marks=[lawn[0],...gates.flatMap(g=>[g.u-g.w/2,g.u+g.w/2]),east]
  for(let i=0;i<marks.length;i+=2){
    const a=marks[i],e=marks[i+1]
    b.block((a+e)/2,0,(front(a)+front(e))/2,(e-a)/Math.cos(slope),2.2,.3,slope)
  }
  b.block((west+4.6)/2,0,back,4.6-west,2.2,.3);b.block((15.4+eastern)/2,0,back,eastern-15.4,2.2,.3)
  b.block(10,0,back,10.8,2.2,.3)
  // Only this far. The fence round the west and the east is in sangsad-day.js.
  b.block(west,0,(back+corner[5][1])/2,.3,2.2,corner[5][1]-back)
  // A hedge along the inner drive keeps visitors away from homes and water.
  b.block((west-86)/2,0,inner,-86-west,1.1,1);b.block((85+eastern)/2,0,inner,eastern-85,1.1,1)
}
function layout(p){
  return blocks=>{
    const plain=blocks.height
    blocks.height=(u,v,previous,r)=>{
      const [x,z]=p.from(u,v)
      if((previous??0)<4&&inside(lake,x,z))return null
      return plain(u,v,previous,r)
    }
  }
}
function gate(b,{u,w},i){
  b.with(u,0,front(u),slope,b=>{
    for(const s of [-1,1]){
      b.solid(s*(w/2+.5),0,0,1,2.7,1,brick,'brick');b.box(s*(w/2+.5),2.7,0,1.2,.16,1.2,cream,'stone')
    }
    b.moving(gateId(i),b=>{
      // The leaf runs in front of the pillar, so it can roll past it.
      b.box(0,.16,.6,w,.09,.07,steel,'metal');b.box(0,2.04,.6,w,.09,.07,steel,'metal')
      for(let x=-w/2+.1;x<w/2;x+=.32)b.box(x,.2,.6,.045,1.86,.045,steel,'metal')
    })
    // Guard post, looking down the drive and along the pavement.
    b.with(w/2+3.1,0,-2.3,0,b=>{
      b.solid(0,0,0,2.3,.95,2.3,cream);for(const x of [-1.1,1.1])for(const z of [-1.1,1.1])b.box(x,.95,z,.12,1.35,.12,cream)
      b.box(0,.95,0,2.1,1.3,2.1,0x34444a,'glass');b.box(0,2.3,0,3,.16,3,0x8d4231,'plain')
    })
    b.solid(-w/2-3.2,0,.1,3.4,.3,.5,brick,'brick')
    b.box(-w/2-3.2,.3,.1,3.3,1.6,.16,0x24342f,'metal')
    b.sign(-w/2-3.2,1.12,.2,3,.62,'জাতীয় সংসদ ভবন',0x24342f,0xf3ead2);b.sign(-w/2-3.2,.62,.2,3,.42,'JATIYA SANGSAD BHABAN',0x24342f,0xd9d2bd)
  })
}
const A=plotted(avenue),B=plotted(precinct)
function south(b){
  b.with(...lay(A),A.turn,b=>{
    terraces(b);fences(b);trunks(b,[-400,190,390,420])
    gates.forEach((g,i)=>gate(b,g,i))
    // Benches along the public pavement. People sit facing the lawn.
    for(const u of benches.at){
      b.with(u,0,front(u)+benches.out,slope,b=>{
        b.solid(0,.36,0,1.8,.09,.46,0x7f5a3a,'wood');for(const x of [-.7,.7])b.box(x,0,0,.1,.36,.4,0x70736d,'stone')
      })
    }
    // The visitors' table beside the east gate, under a canopy.
    b.with(desk.u,0,front(desk.u)+1.7,slope,b=>{
      for(const x of [-1.5,1.5])for(const z of [-.9,.9])b.solid(x,0,z,.07,2.5,.07,0xd2d6cf,'metal')
      b.box(0,2.5,0,3.4,.1,2.3,0xe9e6da,'plain');b.solid(0,0,-.1,1.7,.76,.6,0x6b4a33,'wood')
      b.sign(0,2.06,.98,3,.42,'দর্শনার্থী শাখা · VISITORS',0x24342f,0xf3ead2)
    })
  })
}
function north(b){
  b.with(...lay(B),B.turn,b=>{
    terraces(b);fences(b);trunks(b,[-492,-250,390,240])
    // The gates that stay shut, on Lake Road and at both ends of the drive.
    for(const [u,v,turn] of shut)b.with(u,0,v,turn,b=>{
      for(const s of [-1,1]){b.solid(s*5,0,0,1,2.7,1,brick,'brick');b.box(s*5,2.7,0,1.2,.16,1.2,cream,'stone')}
      for(let x=-4.4;x<4.5;x+=.32)b.box(x,.2,0,.045,1.9,.045,steel,'metal')
      b.box(0,.16,0,9,.09,.07,steel,'metal');b.box(0,2.04,0,9,.09,.07,steel,'metal')
    })
    for(const u of lakeBenches.at)b.with(u,0,lakeBenches.v,0,b=>{
      b.solid(0,.36,0,1.8,.09,.46,0x7f5a3a,'wood');for(const x of [-.7,.7])b.box(x,0,0,.1,.36,.4,0x70736d,'stone')
    })
  })
}
const lay=p=>{const [x,z]=p.to(0,0);return [x,0,z]}
const at=(p,u,v)=>p.to(u,v)
const look=(from,to,yaw)=>Math.atan2(from[0]-to[0],from[1]-to[1])-(yaw-precinct.yaw)

export const sites=[
  {id:'sangsad',name:'Jatiya Sangsad Bhaban',bn:'জাতীয় সংসদ ভবন',...centre(avenue),yaw:avenue.yaw,w:avenue.w,d:avenue.d,
    spawn:at(A,88,front(88)+3.4),meet:at(A,desk.u,front(desk.u)+3.1),arrivalYaw:look([88,410],[-8,40],avenue.yaw),
    build:south,layout:layout(A)},
  {id:'crescent-lake',name:'Crescent Lake Road',bn:'ক্রিসেন্ট লেক রোড',...centre(precinct),yaw:precinct.yaw,w:precinct.w,d:precinct.d,
    spawn:at(B,24,back-4),meet:at(B,27,back-3),arrivalYaw:look([24,back-4],[0,-60],precinct.yaw),
    build:north,layout:layout(B)}]
