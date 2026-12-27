// The goldsmiths' side lane beside Tatibazar Road: small workshops wall to
// wall, two metres of width at the old brick corner, and the tea stall behind
// it. Measures and what they rest on are in old-lane-plan.js.
import {lanes} from './old-lane-plan.js'
import {house,flank,awning,wires,junction,laundry,pot} from './old-lane-house.js'
import {rod,cup,taper,spike} from './old-lane-goods.js'

const {PI}=Math,iron=0x2d3433,wood=0x67432b,pale=0xb1824f,stone=0x857b6d,tin=0x8b8c82,brass=0xd9a945
export const slab=(b,u,v,w,d,y,col,f='stone',yaw=0)=>b.box(u,y-.12,v,w,.12,d,col,f,yaw)

// One stretch of gutter with its concrete covers, some of them broken.
export function drain(b,u,v,l,yaw=0,seed=0){
  b.with(u,0,v,yaw,()=>{
    b.box(0,.02,0,.34,.045,l,0x4a463d,'stone')
    if(b.distant)return
    const n=Math.floor(l/.62)
    for(let i=0;i<n;i++)if((i*7+seed)%9)b.box(0,.05,(i-(n-1)/2)*.62,.36,.035,.55,(i*5+seed)%4?0x958c7c:0xa59a87,'stone',((i*3+seed)%5-2)*.02)
  })
}
// Places where somebody dug for a pipe and closed the way again.
export function mends(b,list,y=.064){
  if(!b.distant)for(const [i,[u,v,w,d]] of list.entries())b.box(u,.01,v,w,y-.01+.001*i,d,[0x837b6d,0x5d564c,0x8a6a57][i%3],i%3===2?'brick':'plaster',.03*(i%4-1.5))
}
// Posters one over the other, and what is left of the older ones.
export function posters(b,u,y,v,yaw,seed=0){
  if(b.distant)return
  b.with(u,y,v,yaw,()=>{for(let i=0;i<5;i++){
    const x=(i-2)*.3+.05*((i*3+seed)%3),h=.12*((i+seed)%3),z=.03+.004*i
    b.box(x,h,z,.27,.38,.006,[0xd8cdb0,0xa9473c,0x42687a,0xc7a044,0xcfcabb][(i*2+seed)%5],'plain')
    b.box(x,h+.25,z+.005,.22,.07,.004,(i+seed)%2?0x2a2a2c:0xf0e6cf,'plain');b.box(x,h+.06,z+.005,.2,.12,.004,[0x7a2f2a,0xd8cdb0,0xe5d9ba,0x4a4a44][(i+seed)%4],'plain')
  }})
}

// The tea stall: a box of a shop with a kerosene stove, glasses and jars.
export function tong(b,[u,v],yaw){
  b.with(u,0,v,yaw,()=>{
    b.solid(0,0,0,1.35,.86,.62,0x2e6a5f,'wood');b.box(0,.86,0,1.45,.05,.72,pale,'wood')
    b.box(0,.3,.32,1.1,.42,.02,0xe0b23c,'plain')
    if(b.distant)return
    b.sign(0,.34,.335,1.02,.34,'গরম চা',0x7f2520,0xfff0cf)
    // Stove, flame, kettle with its spout, the pot with the milk.
    rod(b,.42,.91,-.02,.14,.12,0x3a3d3b);rod(b,.42,1.03,-.02,.1,.02,0x4fa2ff,'light')
    taper(b,.42,1.06,-.02,.13,.17,0xc9cbc6);rod(b,.42,1.23,-.02,.05,.03,iron);b.beam(.32,1.12,.02,.2,1.24,.06,.018,0xc9cbc6);b.beam(.34,1.28,-.02,.5,1.28,-.02,.012,iron)
    cup(b,.06,.91,-.12,.1,.13,0xb7bcb8);rod(b,.06,1.02,-.12,.125,.01,0xc48a55,'plain')
    for(let i=0;i<6;i++)cup(b,-.12-.09*(i%3),.91,.14+.1*Math.floor(i/3),.026,.085,0xd9e6e2,'glass')
    for(let i=0;i<3;i++){rod(b,-.56+.2*i,.91,-.14,.085,.24,0xcfdcd6,'glass');rod(b,-.56+.2*i,.92,-.14,.07,.17,[0xc78a42,0xd9b36a,0xa8622e][i],'plain');rod(b,-.56+.2*i,1.15,-.14,.09,.03,0xb8322b,'plain')}
    // Packets, small breads and bananas hang from the frame.
    for(const s of [-1,1])b.box(.68*s,.86,-.26,.05,1.34,.05,wood,'wood')
    b.box(0,2.16,-.1,1.6,.05,.95,tin,'metal')
    for(let i=0;i<7;i++)b.box((i-3)*.18,1.72-.06*(i%2),-.24,.14,.3,.03,[0xd8323c,0xf2b21c,0x1f7fc4,0x1d9a5a][i%4],'plain')
    for(let i=0;i<5;i++)b.beam(.5+i*.03,2.1,.18,.46+.05*i,1.84,.24,.024,0xe0b52c)
    b.beam(-.5,2.1,.2,-.5,1.86,.2,.006,iron);spike(b,-.5,1.74,.2,.13,.12,0x1f5a50,'metal');rod(b,-.5,1.73,.2,.09,.015,0xffe2ad,'light')
    cup(b,-.95,0,.05,.17,.3,0x2d7ba5,'plain');rod(b,-.95,.24,.05,.2,.012,0x5a4636,'glass')
  })
}
export function seatOf(b,{u,v,l,h,yaw}){
  b.with(u,0,v,yaw+PI,()=>{
    b.box(0,h-.045,0,l,.045,.33,pale,'wood');b.box(0,h-.17,0,l-.1,.09,.05,wood,'wood')
    for(const s of [-1,1])b.box(s*(l/2-.15),0,0,.06,h-.045,.28,wood,'wood')
  })
  b.block(u,0,v,.33,h,l)
}

export function silverLane(b){
  const {houses,beside,behind,fill,tea,tubes}=lanes['tatibazar-lane'],of=id=>houses.find(h=>h.id===id)
  // Ground: a forecourt towards the road, cement with a gutter in the lane.
  slab(b,0,22.5,19.5,3.9,.125,0x9a8f7f);b.floor(0,.13,23,19.5,4.8)
  // The gap to the wall of Lane 12 is outside the plot: paving at street level, no height of its own.
  slab(b,10.3,12.1,1.1,26.5,.01,0x756c60)
  slab(b,3.15,13.7,3.3,13.9,.06,0x6f675c,'plaster');slab(b,1.5,3.9,3.7,8.4,.055,0x6a6257,'plaster',.509)
  slab(b,-1.3,-11.2,5,26.9,.058,0x716a5e,'plaster')
  mends(b,[[3.5,17.2,1.5,1.9],[2.9,12.4,1.1,2.6],[3.6,9.1,1.6,1.2],[-.6,-4.4,1.4,1.7],[-2.6,-5.1,1.5,1.2],[-.1,-9.6,1.7,2.2],[.2,-14.4,1.2,1.5],[-.5,-18.3,1.6,1.3],[-.9,-21.7,2,1.7]])
  slab(b,5.42,-22,8.66,5.3,.12,0x9a8f7f);slab(b,-5.7,-25,8.1,.8,.12,0x9a8f7f)
  b.floor(3.95,.13,-22.4,11.7,6);b.floor(-5.7,.13,-25,8.1,.8)
  for(const [u,v,w,d,yaw] of [[3.15,13.7,3.2,13.8,0],[1.5,3.9,3.5,8.2,.509],[-1.3,-8.6,5,21.6,0]])b.floor(u,.06,v,w,d,yaw)
  drain(b,1.86,13.6,13.2,0,1);drain(b,.6,4.35,6.2,.509,4);drain(b,-1.4,-13.4,11.6,0,2);drain(b,.93,-4.6,4.6,0,3)
  for(const h of houses)house(b,h)
  for(const h of beside)house(b,h)
  for(const [u,v,w,d,n] of behind)b.solid(u,0,v,w,3.3+(n-1)*3.05,d,0xa5917a,'plaster')
  for(const [u,v,w,d] of fill)b.block(u,0,v,w,3,d)
  // Side walls of the corner houses, and the backs towards the yard next door.
  b.solid(1.3,0,7.1,.5,3.6,.45,0x9c5a44,'brick')
  flank(b,[1.55,18.1],PI/2,5,4,0x9fb0a2,0x35524e);flank(b,[4.75,18.1],-PI/2,5,3,0xb9755a,0x3c5a48)
  flank(b,[9.75,13],PI/2,14,3,0xb8b1a1,0x3f5a57);flank(b,[-1.65,-22.1],PI/2,5,3,0xc6b28f,0x6f2f2b)
  flank(b,[1.15,-17.3],-PI/2,4.2,4,0xc9b796,0x6d3a2c);flank(b,[-2.4,-2.1],PI,2.4,4,0xa8a08d,0x4d4a44)
  // Tea in the niche behind the corner, under a sheet of tin.
  tong(b,tea.stall,tea.yaw);seatOf(b,tea.bench)
  for(const [u,v,,kind] of tea.regulars)if(kind==='stool'){rod(b,u,.06,v,.13,.34,wood,'wood');rod(b,u,.4,v,.16,.04,pale,'wood')}
  b.with(-2.62,2.72,-4.75,PI/2,()=>{
    b.box(0,0,0,5.2,.04,2.3,tin,'plain')
    if(!b.distant)for(let i=0;i<17;i++)b.box((i-8)*.3,.035,0,.05,.025,2.3,0x74756c,'plain')
  })
  for(const v of [-7.25,-2.3])b.beam(-1.62,2.72,v,-3.72,3.05,v,.025,iron)
  for(const v of [-7.2,-2.35])b.box(-1.66,.05,v,.07,2.68,.07,wood,'wood')
  if(!b.distant){
    b.box(-2.6,2.58,-3.8,.08,.05,.9,0xfff0d0,'light');b.box(-3.68,1.15,-3.9,.03,.62,2.2,0x2d6f8c,'plain')
    b.sign(-3.64,1.2,-3.9,2,.5,'বসেন ভাই, চা খান',0x2d6f8c,0xfff3d6,PI/2)
    // A wall shrine with a lamp and marigolds, as on many corners here.
    b.box(-1.17,1.25,-1.15,.1,.62,.46,0xa3301f,'plaster');b.box(-1.11,1.3,-1.15,.02,.48,.34,0x2a1512,'plain')
    spike(b,-1.1,1.31,-1.15,.05,.09,brass,'metal');b.ball(-1.09,1.4,-1.15,.016,.03,.016,0xffc45a)
    for(let i=0;i<9;i++)b.ball(-1.08,1.86-.012*(16-(i-4)**2),-1.15+(i-4)*.055,.032,.032,.032,i%2?0xf08a1c:0xf6b51e)
    posters(b,.68,1.5,-1.15,-PI/2,2);posters(b,3.4,1.45,4.65,-1.062,1)
  }
  // Awnings where rain drives people under the wall.
  awning(b,of('l1'),.95,0x8a3b2b);awning(b,of('s1'),.7,0x2c5b6c,2.5);awning(b,of('n2'),.8,0x9a6a2a);awning(b,of('s3'),.75,0x3d6a48)
  awning(b,of('t3'),1.35,0x7a2730);awning(b,of('t5'),1.4,0x2f6b58);awning(b,of('e1'),1.3,0xa5522a);awning(b,of('n5'),1.1,0x28506e)
  // Poles at both mouths and cable across the lane.
  for(const [u,v] of [[9.1,24.7],[9.3,-22.3]]){
    b.solid(u,0,v,.2,8.4,.2,0x9a9284,'stone');b.box(u,7.6,v,1.5,.1,.1,iron,'metal');b.box(u,5.2,v,.5,.7,.42,0x6a6c62,'plain')
  }
  wires(b,[9.1,7.4,24.7],[1.4,7,20.7],5,.7,1);wires(b,[1.5,6.9,20.6],[-9.6,7.2,20.9],4,.5,2);wires(b,[9.1,7.1,24.7],[9.2,7.3,37.5],3,.9,8)
  wires(b,[4.7,5.4,19],[1.6,4.9,14.2],5,.35,3);wires(b,[1.6,5,14.2],[4.7,5.6,9.4],6,.45,4);wires(b,[4.6,5.3,8],[-1.1,5.2,1.6],6,.5,5)
  wires(b,[-1.1,5,.6],[1.1,5.5,-4.4],5,.3,6);wires(b,[1.1,5.3,-4.4],[-1.6,5,-9.4],6,.4,7);wires(b,[-1.6,5.2,-9.4],[1.1,5.6,-14],5,.4,9)
  wires(b,[1.1,5.4,-14],[-1.6,5.8,-20],5,.5,10);wires(b,[9.3,7.2,-22.3],[1.2,6.2,-19.5],5,.6,11);wires(b,[-1.6,6,-21],[1.2,6.1,-19.5],4,.2,12)
  for(const q of tubes)junction(b,...q,1)
  laundry(b,[1.4,8.2,12.4],[4.9,8,12.8],1);laundry(b,[-1.5,7.6,-12],[1,7.9,-12.4],3);laundry(b,[-1.5,8.4,-17],[1,8.2,-16.6],5)
  if(b.distant)return
  // Whatever stands along the walls without taking the way from anybody.
  for(const [u,v,s] of [[-9.3,21,1],[-8.8,21.05,.8],[5.2,21,1.1],[9.3,21.1,.9],[-3.5,-24.9,.9],[9.3,-19.9,1.1]])pot(b,u,.12,v,s,u+v)
  for(const [u,v,k] of [[-3.45,-2.5,3],[.98,-6.75,2],[-1.46,-7.62,2]])for(let i=0;i<k;i++)b.box(u,.06+i*.24,v,.36,.23,.3,[0xa87d4c,0x9d4a34,0x3f6b8c][i%3],'plain',.1*i)
  rod(b,1.72,.06,11.35,.13,.62,0x2f6f9a,'plain');rod(b,4.6,.06,11.35,.12,.5,0x8e3a2c)
  for(let i=0;i<46;i++){const v=-23+(i*7.31)%44,u=(v>6?3.15:v>1?.9:-.2)+((i*.37)%1-.5)*1.7;b.box(u,.064,v,.05+(i%4)*.02,.004,.07,i%4?0xcbbd9e:0x9b3a2a,'plain',i)}
}
