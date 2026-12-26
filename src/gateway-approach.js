import {createAirportTraffic} from './gateway-traffic.js'
import {railGardens} from './airport-rail-gardens.js'
import {parkingGardens} from './airport-legacy-gardens.js'
import {approachGardens} from './airport-three-gardens.js'
import {compileSite} from './landmark-kit.js'
import {drives,sample,shuttleAt,driveway,nearDrive} from './gateway-paths.js'

const white=0xf0ebd8,steel=0x697878,navy=0x073952,yellow=0xffc655
function across(p,w,h=0){
  return [p.x+w*Math.cos(p.yaw),p.y+h,p.z-w*Math.sin(p.yaw)]
}
function road(b,line){
  const ribbon=(a,c,l,r,h,col,t=h)=>{
    const v1=across(a,l,h),v2=across(c,l,h),v3=across(a,r,t),v4=across(c,r,t)
    b.tri(v1,v2,v3,col);b.tri(v3,v2,v4,col)
  }
  for(let i=1;i<line.length;i++){
    const a=line[i-1],c=line[i],raised=a.y>.01||c.y>.01
    ribbon(a,c,-7.35,7.35,.033,0x404749)
    if(raised)ribbon(a,c,-7.3,7.3,-.66,0x948f80)
    if(i%3===1)ribbon(a,c,-.09,.09,.052,white)
    for(const s of [1,-1]){
      ribbon(a,c,s*6.62,s*6.81,.057,yellow)
      if(!raised){
        ribbon(a,c,s*7.33,s*8.9,.023,0xbab2a6)
        continue
      }
      // Break in the inner parapet at the pedestrian link.
      if(s===1&&Math.abs(c.at-shuttleAt['terminal-3']+79)<6)continue
      ribbon(a,c,s*7.3,s*7.3,-.66,0xc0bdb1,.89)
      ribbon(a,c,s*7,s*7.3,.9,white)
      ribbon(a,c,s*7,s*7,.03,0xc7c3b4,.9)
      ribbon(a,c,s*6.99,s*6.99,.42,i%2?yellow:0x232b2e,.62)
      b.beam(...across(a,7.16*s,1.08),...across(c,7.16*s,1.08),.085,steel)
    }
    if(i%8===0)b.with(a.x,a.y,a.z,a.yaw,()=>{
      const s=i%16?1:-1,x=s*7.3
      const [px,,pz]=across(a,x)
      if(a.y<1&&drives.some(other=>line!==other&&other.some(p=>Math.hypot(p.x-px,p.z-pz)<9)))return
      b.cyl(x,0,0,.109,7.7,steel,.07,8,'metal')
      b.beam(x,7.65,0,x-2*s,8.15,0,.075,steel)
      b.box(x-2*s,8.03,0,1.18,.145,.4,steel,'metal')
      b.box(x-2*s,8.01,0,.99,.042,.35,0xffe6a9,'light')
      if(a.y>2.4){
        b.cyl(0,-a.y,0,1.21,a.y-1.18,0x999994,1.41,12,'stone')
        b.box(0,-1.39,0,10.85,.79,2.4,0xb7b4a5,'stone')
        for(const side of [-1,1])b.beam(0,-2.4,0,4.6*side,-1,0,.54,0xa8a89e)
      }
    })
  }
}
function board(b,line,at,first,second){
  const p=sample(line,at)
  b.with(p.x,p.y,p.z,p.yaw,()=>{
    for(const s of [-1,1])b.cyl(7.55*s,0,0,.14,8.31,steel)
    b.box(0,7.92,0,15.34,.39,.32,steel,'metal')
    for(const [x,label,dir] of [[-3.46,first,1],[3.46,second,-1]]){
      b.box(x,5.91,0,6.44,2.02,.22,white,'metal')
      b.sign(x,6,.132,6.25,1.85,label,dir>0?navy:0x006449,white)
    }
  })
}
function fountain(b){
  b.with(803,0,-9980,2.22,()=>{
    b.cyl(0,.01,0,27.35,.31,0xdcddcf,27.35,64)
    b.cyl(0,.32,0,26.93,.035,0x688741,26.93,64,'grass')
    b.cyl(0,.36,0,15.22,.85,0xccbc9a,15.3,48,'stone')
    b.cyl(0,1.19,0,14.51,.04,0x3c9296,14.51,48,'glass')
    b.cyl(0,1.22,0,3.56,1.32,0x3a5560,2.19,24,'tile')
    for(let i=0;i<32;i++)b.with(0,0,0,i*Math.PI/16,()=>{
      b.ball(0,.32,21,2.54,.64,2.33,i%3?0x48682e:0x608235)
      for(let j=-1;j<2;j++)b.ball(j*1.41,1.06,22.3,.52,.4,.51,i%4?0xef8748:0xf1c149)
      b.box(0,.08,27.24,4.87,.29,.34,i%2?white:0x2b3531)
      if(i%4===0)b.tree(0,18.45,7.7)
      for(let j=0;j<6;j++){
        const y=t=>1.25+t*(6-t)*.35
        b.beam(0,y(j),12-j,0,y(j+1),11-j,.052,0xabe0df)
      }
      if(i%4===0){
        b.beam(0,2.48,1,0,7.9,4.8,.34,0xa5c8c9)
        b.beam(0,7.9,4.8,0,11.4,.81,.3,0xe2ece0)
      }
    })
    b.ball(0,8.68,0,2,2,2,0xcb3932)
    b.box(0,.21,24.8,22.5,2.3,.76,navy,'tile')
    b.sign(0,.49,25.19,21.9,1.87,'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর\nHAZRAT SHAHJALAL INTERNATIONAL AIRPORT',navy,white)
  })
}
function carPark(b){
  // Open-sided parking with a repeating screen and a vertical stair tower.
  b.with(734,0,-9618,2.18,()=>{
    b.solid(0,0,0,104,10.56,51,0x38454c,'darkglass')
    for(let k=0;k<4;k++){
      b.box(0,3.52*k,0,106,.57,52,0xcecec5,'stone')
      for(let j=-12;j<=12;j++){
        b.box(j*4,3.52*k,26.01,.32,3.4,.26,0xd4d2bf,'metal')
        b.box(j*4,3.52*k+.44,26.16,3.86,.8,.06,k%2?0x809a9c:0x587378,'metal')
        if(k<3)b.box(j*4,3.52*k+2.49,25.55,1.38,.06,.08,0xf9e9b7,'light')
      }
    }
    b.solid(0,0,26.3,9,15.7,4,0xe5ddcd,'tile')
    b.sign(0,9,28.31,6,5.31,'P',navy,white)
    b.sign(0,3.7,28.31,8.92,2.4,'গাড়ি পার্কিং\nCAR PARK',navy,white)
  })
}
function roadNetwork(b){
  // Broad grass infields sit below the terminal paving and the city street
  // layer. Smaller verge plantings and parking islands sit on top of them.
  b.with(870,0,-9660,2.22,()=>{
    b.box(0,-.16,0,1480,.113,585,0x91a266,'grass')
    b.box(72,-.16,-420,1390,.112,255,0x798e59,'grass')
  })
  for(const line of drives)road(b,line)
  const line=drives[0]
  board(b,line,55,'↑  মসজিদ\nMOSQUE','↑  টার্মিনাল ১ ও ২\nTERMINALS 1 & 2')
  board(b,line,shuttleAt.t2-43,'↑  আগমনী\nARRIVALS','↑  টার্মিনাল ২\nTERMINAL 2')
  board(b,line,shuttleAt.t1-29,'↑  বহির্গমন\nDEPARTURES','↑  টার্মিনাল ১\nTERMINAL 1')
  board(b,line,shuttleAt['terminal-3']-354,'↖  এয়ারপোর্ট রোড\nAIRPORT ROAD','↑  টার্মিনাল ৩\nTERMINAL 3')
  board(b,line,shuttleAt['terminal-3']-147,'↑  ঢাকা\nDHAKA','↗  যাত্রী নামানো\nT3  •  DROP OFF')
  board(b,drives[1],drives[1].at(-1).at-27,'↑  উত্তরা\nUTTARA','↑  রেলওয়ে স্টেশন\nRAILWAY STATION')
  b.with(1115,5.76,-9240,2.18,()=>{
    b.box(80,-.48,99.9,5,.49,10,0xbdbbab,'stone')
    for(const s of [-1,1])for(const h of [.48,1.08])b.box(80+2.42*s,h,99.8,.1,.1,9.65,steel,'metal')
    for(let i=0;i<4;i++)for(const s of [-1,1])b.cyl(80+2.42*s,0,95+3*i,.06,1.14,steel)
    b.sign(80,2.8,103,5.45,.79,'T3   •   বহির্গমন',navy,white)
    for(const s of [-1,1])b.cyl(80+s*2.42,0,103,.072,3.47,steel)
  })

  for(let j=0;j<3;j++)for(let i=0;i<19;i++){
    const p=sample(line,404+j*387+13*i)
    const [x,,z]=across(p,j===0?-18:19)
    if(driveway(x,z,0,.1,true)===undefined&&z< -9475&&Math.hypot(x-803,z+9980)>54)b.tree(x,z,6+i%5)
  }
}
// Frustum culling cannot prune individual instances in a large shared
// batch. Keep the three gardens and the junction independent of the deck.
const zones=[
  [870,-9660,1060,roadNetwork],
  [680,-9800,490,b=>{fountain(b);carPark(b);parkingGardens(b)}],
  [1142,-9360,605,approachGardens],
  [915,-10170,448,railGardens]
]
export function approach(b){
  for(const [,,,build] of zones)build(b)
}
export function createApproach(scene,g){
  const traffic=createAirportTraffic(scene)
  const layers=zones.map(([x,z,r,build])=>({x,z,r,build}))
  function update(p){
    const near=p.x>90&&p.x<1850&&p.z> -10650&&p.z< -8800
    for(const layer of layers){
      const visible=near&&(layer===layers[0]||Math.hypot(p.x-layer.x,p.z-layer.z)<layer.r)
      if(visible&&!layer.art){
        const art=layer.art=compileSite({x:0,z:0,build:layer.build,name:'Airport • '+layer.build.name})
        scene.add(art.node)
      }
      if(layer.art)layer.art.node.visible=visible
    }
    if(g)traffic(g,near)
  }
  return {update,nearDrive,driveway,
    blocked(x,z,y,r){
      if(y>.65||!layers[0].art?.node.visible)return false
      return Math.hypot(x-803,z+9980)<27.5+r||layers.some(({art})=>art?.node.visible&&art.blocks.height(x,z,0,r)===null)
    }}
}
