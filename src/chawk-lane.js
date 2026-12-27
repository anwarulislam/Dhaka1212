// The wholesale side lane at Chawk: store rooms behind iron shutters, cartons
// and sacks up to the lintel, a bay where the handcart is unloaded and a rope
// that takes the bundles to the upper floor. Measures and what they rest on
// are in old-lane-plan.js.
import {lanes} from './old-lane-plan.js'
import {house,flank,awning,wires,junction,laundry,pot} from './old-lane-house.js'
import {slab,drain,posters,mends} from './old-lane-silver.js'
import {rod,cup} from './old-lane-goods.js'

const {PI}=Math,iron=0x2d3433,wood=0x67432b,pale=0xb1824f,card=0xa87d4c,jute=0xb59a6c
const vivid=[0xd8323c,0x1f7fc4,0xf2b21c,0x1d9a5a,0xd63f94,0xf07b22,0x6a3fae,0x12a2a8]

// A heap of cartons or sacks against a wall, l metres long.
function heap(b,u,v,yaw,l,rows,kind,seed=0){
  b.with(u,0,v,yaw,()=>{
    const step=kind==='sack'?.62:.5,n=Math.floor(l/step)
    for(let j=0;j<rows;j++)for(let i=0;i<n-j%2;i++){
      const x=(i-(n-1-j%2)/2)*step,q=i*3+j*5+seed
      if(kind==='sack')b.box(x,.06+j*.27,0,.58,.26,.4,[jute,0xc9b889,0xa58a5c][q%3],'plain',(q%5-2)*.04)
      else{b.box(x,.06+j*.38,0,.47,.37,.38,[card,0xb58a55,0x977047,0x8b6a43][q%4],'plain',(q%5-2)*.02);if(q%2)b.box(x,.06+j*.38+.13,.195,.48,.07,.01,q%4>1?0xd9c79d:0x2f6c8a,'plain',(q%5-2)*.02)}
    }
  })
}
export function chawkLane(b){
  const {houses,beside,behind,hoist,tubes}=lanes['chawk-lane'],of=id=>houses.find(h=>h.id===id)
  slab(b,0,-24.1,20.4,4.4,.125,0x978c7c);b.floor(0,.13,-24.1,20.4,4.4)
  slab(b,0,24.2,20.4,4.4,.125,0x978c7c);b.floor(0,.13,24.2,20.4,4.4)
  slab(b,4.3,-16.6,3.3,11.2,.06,0x6e665b,'plaster');slab(b,2.4,-8.6,7.4,6.4,.055,0x8a5f4e,'brick');slab(b,1.9,3,2.8,17.2,.06,0x6a6257,'plaster')
  slab(b,2.5,14.5,4.9,6.3,.055,0x865c4b,'brick');slab(b,-.35,16.05,1.4,3.2,.055,0x865c4b,'brick');slab(b,.4,19.9,2.9,4.8,.06,0x70685c,'plaster')
  mends(b,[[4.6,-18.5,1.4,1.8],[4,-14,1.6,1.3],[2.1,-3.4,1.2,2.1],[1.6,1.2,1.3,1.6],[2.2,6.4,1.1,2.4],[.6,19.4,1.5,1.9]])
  for(const [u,v,w,d] of [[4.3,-16.6,3.2,11],[2.4,-8.6,7.4,6.4],[1.9,3,2.8,17.2],[2.5,14.5,4.9,6.3],[-.35,16.05,1.4,3.2],[.4,19.9,2.8,4.9]])b.floor(u,.06,v,w,d)
  drain(b,5.6,-15.6,11,0,2);drain(b,2.95,1.9,14.6,0,5);drain(b,-.7,20,4.4,0,3)
  for(const h of houses)house(b,h)
  for(const h of beside)house(b,h)
  for(const [u,v,w,d,n] of behind)b.solid(u,0,v,w,3.3+(n-1)*3.05,d,0x9d917f,'plaster')
  flank(b,[5.9,-19.7],-PI/2,4.4,3,0xd0b17f,0x71302b);flank(b,[2.7,-19.7],PI/2,4.4,4,0xb2b6ac,0x35545f)
  flank(b,[.75,-12],0,3.8,3,0x9d5b46,0x2f544c,'brick');flank(b,[-1,19.8],PI/2,4.4,4,0xb2a48f,0x3a5560);flank(b,[-.35,14.5],0,1.3,4,0xc7a077,0x7a3429)
  flank(b,[1.8,20.1],-PI/2,5,3,0xbd7c5a,0x31564d);flank(b,[3.4,17.6],PI,3,3,0xbd7c5a,0x31564d);flank(b,[3.9,11.4],0,2,3,0x9b5945,0x3b4f4a,'brick')
  // The beam over the bay, its wheel and the opening on the second floor.
  const [hu,hv]=hoist.at
  b.box(hu-.7,hoist.beam,hv,2.1,.16,.16,wood,'wood');b.beam(hu-1.3,hoist.beam-.9,hv,hu-.1,hoist.beam,hv,.05,wood)
  b.beam(hu,hoist.beam-.12,hv-.05,hu,hoist.beam-.12,hv+.05,.14,iron);b.box(-1.14,6.62,hv,.08,1.9,1.5,0x1a2121,'darkglass')
  b.box(-.98,6.5,hv,.5,.1,1.9,0x8e8474,'stone')
  // Cartons and sacks stand where the way is wide.
  heap(b,-.86,-11.1,PI/2,1.5,4,'carton',1);heap(b,-.86,-6.35,PI/2,1.4,3,'sack',2);heap(b,4.6,12.2,-PI/2,1.4,3,'sack',4);heap(b,4.6,16.6,-PI/2,1.7,4,'carton',5)
  heap(b,-9.2,-22.3,PI,1.6,3,'carton',2);heap(b,-9.3,22.4,0,1.5,3,'carton',3);heap(b,9.4,-22.3,PI,1,2,'sack',1)
  for(const [u,v,w,h,d] of [[-.86,-11.1,.44,1.5,1.5],[-.86,-6.35,.44,.9,1.4],[4.6,12.2,.44,.9,1.4],[4.6,16.6,.44,1.5,1.7]])b.block(u,0,v,w,h,d)
  for(const [u,v] of [[-9.2,-22.3],[-9.3,22.4],[9.4,-22.3]])b.block(u,0,v,1.6,1.1,.44)
  // A weighing machine and a bench where the porters wait for work.
  b.solid(4.55,0,14.4,.5,.22,.62,0x38556b,'metal');b.box(4.72,.22,14.4,.1,1,.1,0x38556b,'metal');b.box(4.68,1.2,14.4,.12,.34,.34,0xdfe3da,'metal')
  b.box(-1.02,.44,-8.75,.3,.05,1.9,pale,'wood');for(const s of [-1,1])b.box(-1.02,0,-8.75+s*.8,.26,.44,.06,wood,'wood');b.block(-1.02,0,-8.75,.3,.44,1.9)
  awning(b,of('c4'),.75,0x8c3a2c);awning(b,of('d4'),.7,0x2d6a72);awning(b,of('d5'),.7,0x7d3f7a);awning(b,of('c5'),.75,0xa36a28);awning(b,of('d8'),1.1,0x3a6b4b)
  awning(b,of('a1'),1.3,0x2b5c84);awning(b,of('a3'),1.2,0x9a4a26);awning(b,of('b1'),1.2,0x7b2f45);awning(b,of('f1'),1.2,0x3f6c55);awning(b,of('f2'),1.3,0x8d2f4e);awning(b,of('g1'),1.3,0xa9722c);awning(b,of('g2'),1.2,0x2f5f7c)
  for(const [u,v] of [[-6,-24.55],[9.6,24.9]]){b.solid(u,0,v,.2,8.4,.2,0x9a9284,'stone');b.box(u,7.6,v,1.5,.1,.1,iron,'metal');b.box(u,5.2,v,.5,.7,.42,0x6a6c62,'plain')}
  wires(b,[-6,7.5,-24.5],[2.6,6.6,-21.9],5,.7,1);wires(b,[2.7,6.5,-21.8],[5.8,5.6,-17],5,.3,2);wires(b,[5.8,5.6,-17],[2.8,5.2,-12.2],6,.45,3)
  wires(b,[2.7,5.2,-12.1],[3.6,5.5,-6.4],5,.6,4);wires(b,[3.2,5.4,-5],[.6,5,.4],6,.5,5);wires(b,[.6,5.1,.4],[3.1,5.4,6],6,.45,6);wires(b,[3.1,5.2,6],[1,5,10.6],5,.35,7)
  wires(b,[1,5.1,10.8],[4.8,5.6,14.6],5,.5,8);wires(b,[.4,5.4,14],[1.7,5.6,18.6],5,.4,9);wires(b,[1.8,5.7,19],[-1,6.2,21.8],5,.3,10);wires(b,[9.6,7.4,24.9],[1.9,6.4,22.7],5,.6,11);wires(b,[-6,7.2,-24.5],[-6.4,7.4,-37],3,.9,12)
  for(const q of tubes)junction(b,...q,1)
  laundry(b,[.7,8.6,-2],[3,8.3,-1.4],2);laundry(b,[.7,7.7,6.4],[3.1,8.1,7],4)
  if(b.distant)return
  posters(b,.97,1.5,10.4,PI/2,3);posters(b,2.6,1.5,-19.6,PI/2,4);posters(b,1.79,1.45,20.6,-PI/2,1)
  // The hoist's rope lies in a coil below it, string and paper everywhere.
  for(let i=0;i<8;i++){const a=i/8*PI*2;b.beam(-.75+.2*Math.cos(a),.09,hv+1.2+.2*Math.sin(a),-.75+.2*Math.cos(a+.8),.09,hv+1.2+.2*Math.sin(a+.8),.018,0xc9b183)}
  for(let i=0;i<5;i++)cup(b,4.62,.06+i*.07,13.35,.16,.15,vivid[i],'plain')
  rod(b,-.8,.06,-10.1,.14,.5,0x2f6f9a,'plain')
  for(const [u,v,s] of [[10,-22.2,.9],[-10,22.3,.9],[10,22.9,1]])pot(b,u,.12,v,s,u)
  for(let i=0;i<60;i++){const v=-20+(i*6.83)%42,u=(v<-12?4.3:v<-5?2:v<11.5?1.9:v<17.6?2:.4)+((i*.37)%1-.5)*1.9;b.box(u,.064,v,.06+(i%4)*.03,.004,.08,[0xcbbd9e,0x9b3a2a,0xd9d2bd,0x2f6c8a][i%4],'plain',i)}
}
