// What stands still at an arrivals canopy: the rail, the customs screen, the
// counters, numbered bays and the way to the shuttle. People and cars follow
// the same numbers, see arrivals-plan.js. Drawn as part of the terminal.
import {bays,bayLines,canopies,cngs,kerb,portal,posts,rail,roadWalk,slips,slipSign,third} from './arrivals-plan.js'
import {allSigns,thirdSigns} from './arrivals-signs.js'
import {bench} from './neighborhood-kit.js'

const sides=[-1,1]
const navy=0x132e48,chrome=0xa9b4b6,steel=0x5b6a6f,white=0xf1efe6,yellow=0xf6bd2f,ink=0x14222b,teal=0x0d6663,wood=0x8a5a38,cream=0xe9dfc5,red=0xb5382f

// A round bar at two heights with a plate at the foot of every post.
function railing(b,x0,z0,x1,z1){
  const l=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(-(z1-z0),x1-x0),n=Math.max(1,Math.round(l/1.25))
  b.with((x0+x1)/2,0,(z0+z1)/2,yaw,()=>{
    b.block(0,0,0,l,1.02,.09)
    b.beam(-l/2,1,0,l/2,1,0,.062,chrome)
    b.beam(-l/2,.56,0,l/2,.56,0,.036,chrome)
    if(!b.distant)for(let i=0;i<=n;i++){
      const x=-l/2+l*i/n
      b.beam(x,.02,0,x,.985,0,.05,steel)
      b.box(x,.016,0,.17,.018,.17,steel,'metal')
    }
  })
}
// A counter against the glass, its clerk behind it, with a name board on top.
function counter(b,x,w,colour,top){
  b.with(x,0,16.55,0,()=>{
    b.solid(0,0,0,w,.99,.62,colour,'metal')
    b.box(0,.99,.02,w+.14,.055,.76,top,'stone')
    b.box(0,.07,.32,w-.1,.09,.03,ink)
    for(const s of sides){
      b.solid(s*(w/2-.05),0,-.24,.08,2.86,.08,steel,'metal')
      b.block(s*(w/2+.02),0,-.75,.1,1.1,.9)
    }
    b.box(0,2.3,-.2,w+.1,.56,.13,colour,'metal')
    b.box(0,2.27,-.1,w-.2,.035,.09,0xfff0cc,'light')
  })
}
function taxiCounter(b,x){
  counter(b,x,3,yellow,ink)
  if(b.distant)return
  b.with(x,1.045,16.55,0,()=>{
    b.box(-.75,0,-.02,.42,.3,.05,ink,'darkglass',.12)
    b.box(.55,0,.08,.3,.02,.21,white)
    b.box(.95,0,.06,.16,.11,.16,red)
    b.box(1.18,0,.14,.1,.16,.06,steel,'metal')
  })
}
function infoDesk(b,x){
  counter(b,x,2.7,navy,white)
  if(b.distant)return
  b.with(x,1.045,16.55,0,()=>{
    b.box(.62,0,-.02,.42,.3,.05,ink,'darkglass',-.12)
    for(let i=0;i<4;i++)b.box(-.95+i*.24,0,.13,.17,.02+.012*i,.24,[teal,yellow,white,red][i])
    b.box(0,0,.16,.1,.13,.1,chrome,'metal')
  })
}
// Tea on a gas ring, glasses in a row, biscuits in jars.
function teaKiosk(b,x){
  counter(b,x,3.1,0x2f6b4f,0xb9c0bf)
  if(b.distant)return
  b.with(x,1.045,16.55,0,()=>{
    b.cyl(-1.05,0,0,.19,.07,ink)
    b.cyl(-1.05,.07,0,.17,.2,0xc3c9c8)
    b.cyl(-1.05,.27,0,.12,.05,0xaab1b0)
    b.cyl(-1.05,.32,0,.03,.04,ink)
    b.beam(-.89,.15,0,-.72,.27,0,.03,0xc3c9c8)
    for(let i=0;i<7;i++)b.cyl(-.48+i*.105,0,.2+.05*(i%2),.032,.08,i%3?0xb9733f:0xdfe8e6)
    for(let i=0;i<4;i++){
      b.cyl(.44+i*.27,0,-.03,.095,.25,[0xd9a55c,0xc9853f,0xe4c98a,0xa9643a][i])
      b.cyl(.44+i*.27,.25,-.03,.1,.035,red)
    }
    b.box(.9,0,.24,.5,.015,.2,cream)
  })
}
// Passengers step out between two screens, so nobody sees where the customs
// hall begins. The middle stays open for whoever goes the other way.
function customs(b,c){
  const {z,gap,to,high}=portal
  for(const s of sides){
    b.solid(c.u+s*(gap+to)/2,0,z,to-gap,high,.13,0xdfe4e3,'tile')
    b.box(c.u+s*(gap+to)/2,.1,z+.075,to-gap,.16,.02,navy)
    b.box(c.u+s*gap,0,z,.09,high,.2,chrome,'metal')
  }
  b.box(c.u,2.34,z,2*gap+.1,high-2.34,.13,navy,'metal')
}
function porch(b,c){
  const {z,from,to,back}=rail
  for(const s of sides){
    railing(b,c.u+s*from,z,c.u+s*to,z)
    railing(b,c.u+s*to,z,c.u+s*to,back)
  }
  taxiCounter(b,c.u+c.taxi.x);infoDesk(b,c.u+c.info.x);teaKiosk(b,c.u+c.tea.x)
  if(b.distant)return
  // The way out is a darker band of tiles, and one arrow each way.
  b.box(c.u,.018,21.2,5.9,.01,12.2,0xb9bdb8,'tile')
  for(const s of sides)b.box(c.u+s*2.95,.02,21.2,.09,.012,12.2,yellow)
  for(const [x,z] of c.benches)bench(b,c.u+x,z)
}
// From the crossing over the forecourt to the edge of the airport road.
function busStop(b,c){
  const {x,z}=c.shelter
  const deep=c.edge-57.9,mid=(c.edge+57.9)/2
  b.box(c.u-1.65,-.03,mid,9.1,.045,deep,0xc4bfb2,'stone')
  b.box(c.u+7.9,-.03,mid,10.2,.045,deep,0xc4bfb2,'stone')
  b.box(c.u+7.9,.012,c.edge-.16,10.2,.02,.16,yellow)
  b.with(c.u+x,0,z,0,()=>{
    b.box(0,2.5,.25,5.7,.09,1.9,teal,'metal')
    b.box(0,2.59,.25,5.4,.05,1.6,0x9cc0bd,'glass')
    for(const s of sides)b.solid(s*2.7,0,-.5,.09,2.5,.09,steel,'metal')
    b.solid(0,.35,-.52,5.3,1.75,.05,0x8fb4b3,'glass')
    b.box(0,2.13,-.52,5.3,.05,.07,steel,'metal')
    b.solid(-1,.4,-.2,3,.06,.4,wood,'wood')
    for(const s of sides)b.box(-1+s*1.3,0,-.2,.06,.4,.34,steel,'metal')
  })
}
// On to the car park: stripes over the airport road, and the last step to
// the footpath on the other side, see airport-legacy-gardens.js.
function roadCrossing(b,c){
  const {x,half}=roadWalk,from=c.id===1?62.7:62.9
  for(let i=0;i<14;i++)b.box(c.u+x,.05,from+i*1.02,2*half,.014,.5,white)
  b.box(c.u-1.4,-.036,79.2,9.6,.057,2.3,0xcebda5,'tile')
}
// Lines on the ground, posts at the kerb.
function forecourtBays(b){
  for(const u of bayLines)b.box(u,.021,31.35,.09,.012,6.05,yellow)
  for(const u of [-98,-42,7,63])b.box(u+17.5,.021,28.33,35,.012,.09,yellow)
  if(!b.distant)for(const {u,use} of bays)for(const [i,x] of posts.entries()){
    const last=i===2
    b.solid(u+x,0,kerb,.11,last?1.95:.92,.11,last?steel:chrome,'metal')
    b.box(u+x,last?.74:.78,kerb,.125,.1,.125,use==='taxi'?yellow:use==='ride'?0x3fa7d6:white)
  }
}
// Two slip roads join the forecourt to the airport road. They begin at the
// edge of the forecourt, whose own lines go on undisturbed.
const mouth=43.66
function slipRoads(b){
  for(const way of slips){
    const line=way.flatMap((p,i)=>i?[1,2,3,4].map(k=>[0,1].map(j=>way[i-1][j]+(p[j]-way[i-1][j])*k/4)):[p])
    const edge=line.map(([x,z],i)=>{
      const a=line[Math.max(0,i-1)],c=line[Math.min(line.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])
      return {x,z,nx:-(c[1]-a[1])/l,nz:(c[0]-a[0])/l}
    })
    const strip=(from,to,y,col)=>{
      for(let i=1;i<edge.length;i++){
        const p=edge[i-1],q=edge[i],at=(e,o)=>[e.x+e.nx*o,y,Math.max(mouth,e.z+e.nz*o)]
        const [a,c,d,e]=[at(p,to),at(q,from),at(p,from),at(q,to)]
        if([a,c,d,e].every(v=>v[2]===mouth))continue
        b.tri(a,c,d,col);b.tri(a,e,c,col)
      }
    }
    strip(-3.1,3.1,.016,0x484d50)
    for(const s of sides)strip(s*2.86-.06,s*2.86+.06,.026,white)
  }
  // A worn shoulder on which the CNGs stand, see arrivals-rank.js.
  for(const [i,c] of cngs.entries())b.with(c.x,0,c.z,c.yaw,()=>{
    b.box(-.1,.002+i*.002,0,2.5,.012,4.4,0x5a5c58,'stone')
    b.block(0,0,0,1.5,1.82,2.62)
  })
}
// A metal case behind every sign, and whatever carries it. The lettering is
// hung up by airport-arrivals.js while somebody is near enough to read it.
const post=(b,x,z,h,yaw=0,x0=0,z0=0)=>b.with(x0,0,z0,yaw,()=>b.solid(x,0,z,.09,h,.09,steel,'metal'))
function plates(b,list){
  const seen=new Set()
  for(const s of list){
    if(s.flat)continue
    const key=[s.cx,s.y,s.cz].map(v=>v.toFixed(2)).join()
    if(seen.has(key))continue
    seen.add(key)
    b.box(s.cx,s.y-.03,s.cz,s.w+.07,s.h+.06,.092,ink,'metal',s.yaw)
  }
}
function cases(b){
  plates(b,allSigns())
  for(const c of canopies){
    for(const s of sides){
      for(const [x,y,z] of [[s*4.2,3.75,20.35],[s*6.7,3.67,25.95],[s*11.3,3.67,25.95]])b.box(c.u+x,y,z,.05,4.56-y,.05,steel,'metal')
      post(b,c.u+c.finger.x+s*1.72,c.finger.z,3.42)
    }
    for(const {x,z} of c.returns)for(const s of sides)post(b,c.u+x+s*.98,z+.45,2.7)
    for(const {x,z} of c.returns){
      b.box(c.u+x,.02,z,3.5,.01,.86,0xd9d3bd,'plain')
      for(const s of sides)b.box(c.u+x,.026,z+s*.43,3.5,.012,.06,yellow)
    }
  }
  for(const s of sides)post(b,s*1.5,0,3.3,slipSign.yaw,slipSign.x,slipSign.z)
}
export function canopyGrounds(b){
  forecourtBays(b);slipRoads(b)
  for(const c of canopies){porch(b,c);customs(b,c);busStop(b,c);roadCrossing(b,c)}
  if(!b.distant)cases(b)
}
// The door of Terminal 3 through which its two flights a day come out.
export function thirdGrounds(b){
  const c=third,{z,from,to,back}=c.rail
  for(const s of sides){
    railing(b,c.u+s*from,z,c.u+s*to,z)
    railing(b,c.u+s*to,z,c.u+s*to,back)
  }
  customs(b,c)
  if(b.distant)return
  b.box(c.u,.004,20.1,5.9,.01,10,0xb9bdb8,'tile')
  for(const s of sides){
    b.box(c.u+s*2.95,.006,20.1,.09,.012,10,yellow)
    post(b,c.u+s*4.62,z,3.16)
  }
  plates(b,thirdSigns())
}
