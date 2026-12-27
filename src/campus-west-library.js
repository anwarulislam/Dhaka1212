// The Central Library. After photographs of 2018 and 2020 (notes:
// tmp/living-dhaka/notes/campus-west.md): bare concrete, a ground floor of tall
// windows behind square columns, a thin slab with the name on a dark board, and
// two storeys of brown window frames between white fins above bands of pierced
// blocks. One goes in through an orange box of wood. The real front is slightly
// curved, ours is straight. Rooms, bag counter and shelves are our reading.
import {path,lawn,bench} from './landmark-du-kit.js'
import {library as plan} from './campus-west-plan.js'
import {hedge,noticeBoard,sides} from './campus-west-parts.js'

const {PI,sin}=Math
const concrete=0xa9a497,worn=0x918c80,white=0xdfddd4,frameTint=0x74492f,dark=0x2f3b3d,orange=0xb8662c,deep=0x8f4a1e,bronze=0x65492d,ivory=0xffedcf,steel=0xb9bfc0
const {portal,counter,pane,bay,floors}=plan

function hall(b){
  // Ground floor: tall windows between the columns, a low pierced wall below.
  for(const s of sides){
    b.solid(s*35,0,-3,1,13.83,18,concrete)
    b.solid(s*19.2,0,5.3,31.1,4.5,.5,concrete)
    b.box(s*19.2,.7,5.4,31,3.24,.93,0x36464a,'darkglass')
    if(b.distant)continue
    for(const [y,h] of [[2.62,.07],[3.86,.12],[.62,.1]])b.box(s*19.2,y,5.94,31,h,.1,0x5d625d,'metal')
    for(let i=0;i<7;i++){
      const x=s*pane(i)
      for(const j of [-1.86,-.62,.62,1.86])b.box(x+j,.7,5.94,.06,3.2,.09,0x5d625d,'metal')
    }
    for(let i=0;i<=7;i++)b.solid(s*(4.03+i*4.35),0,6.75,.44,4.1,.44,worn)
    // The low wall is laid of blocks with holes.
    b.box(s*19.2,.02,5.98,31,.62,.1,0x4f4d47)
    for(const y of [.04,.24,.44,.6])b.box(s*19.2,y,6.02,31,.07,.12,concrete)
    for(let i=0;i<44;i++)b.box(s*(3.95+i*.706),.04,6.02,.09,.6,.12,concrete)
  }
  b.solid(0,0,-12.28,71,4.7,.71,concrete)
  b.box(0,4.06,-1.5,72,.44,plan.canopy*2+3,concrete)
  if(!b.distant)b.box(0,4.02,-3.4,70,.06,17,0xd8d6cc)
}
function above(b){
  b.solid(0,4.5,-3.45,71,9.21,17.6,concrete)
  for(const y of floors){
    b.box(0,y+.2,5.45,70,3.74,.2,0x4e5d5e,'glass')
    b.box(0,y-.02,5.9,71,.24,1.4,worn);b.box(0,y+4.18,6.3,72,.37,2.27,concrete)
    if(b.distant){b.box(0,y+.2,6.3,70,1,.2,worn);for(let i=-10;i<=10;i++)b.box(i*bay,y,6.41,.23,4.58,1.43,white);continue}
    // Pierced blocks under the windows, a hand's width before the glass.
    b.box(0,y+.24,6.16,70,.94,.06,0x55524b)
    for(const h of [.22,.42,.62,.82,1.02,1.16])b.box(0,y+h,6.24,70,.085,.14,0xb4afa2)
    for(let i=-10;i<=10;i++){
      b.box(i*bay,y,6.41,.23,4.58,1.43,white)
      if(i===10)continue
      for(let j=0;j<9;j++)b.box((i+.5)*bay+(j-4)*.35,y+.24,6.24,.085,.94,.13,0xb4afa2)
      for(const j of [-1.55,-.52,.52,1.55])b.box((i+.5)*bay+j,y+1.2,5.66,.1,2.95,.12,frameTint,'wood')
    }
    for(const h of [1.2,2.62,4.02])b.box(0,y+h,5.66,70,.1,.12,frameTint,'wood')
  }
  b.box(0,13.72,-2.68,72,.35,20.8,0xb9b6aa)
  if(b.distant)return
  // Rain has drawn streaks under the slab.
  for(let i=0;i<14;i++)b.box(-33+i*5.1+sin(i*3)*1.4,4.1,plan.canopy+.005,.5+.4*sin(i*7),.34,.02,0x7d786d)
}
// The orange box around the door, and what is under the slab beside it.
function entrance(b){
  const {w,gap,front,h}=portal,mid=(front+4.9)/2,deepness=front-4.9,wide=w-gap
  for(const s of sides){
    b.solid(s*(gap+wide/2),0,mid,wide,h,deepness,orange,'wood')
    b.box(s*(gap+wide/2),.02,front+.02,wide-.1,.16,.05,deep,'wood')
    if(!b.distant){
      for(let i=1;i<5;i++)b.box(s*(gap+wide/2),i*.8,front+.012,wide,.018,.02,deep)
      b.beam(s*(gap-.22),.92,front+.75,s*(gap-.22),.92,front-2.6,.026,steel);for(const z of [front+.75,front-.9,front-2.6]){b.cyl(s*(gap-.22),0,z,.026,.92,steel,.026,8,'metal')}
      b.block(s*(gap-.2),0,front-.9,.06,.9,3.3)
      b.cyl(s*3.95,0,front+.55,.19,.52,0xb3261f,.24,12);b.block(s*3.95,0,front+.55,.4,.5,.4)
    }
  }
  b.box(0,2.98,mid,gap*2+.02,h-2.98,deepness,orange,'wood')
  b.box(0,2.95,mid,gap*2,.05,deepness,0xe6d5b4)
  if(b.distant)return
  b.box(0,3.36,front+.02,.42,.42,.06,0x2b3c4a);b.box(0,3.43,front+.055,.26,.27,.03,0xd9c48a)
  b.box(0,2.93,mid,1.7,.05,.16,0xfff0cf,'light')
  b.sign(0,4.07,plan.canopy+.03,8.2,.62,'ঢাকা বিশ্ববিদ্যালয় গ্রন্থাগার',0x2a2a28,0xe6e4da)
  b.sign(-(gap+wide/2),2.1,front+.03,.92,.3,'সকাল ৮টা – রাত ১০টা',0xf1ead8,0x7a2f1a)
  b.sign(gap+wide/2,2.1,front+.03,.92,.3,'ব্যাগ রেখে ঢুকুন',0xf1ead8,0x7a2f1a)
  // Two shallow treads of tiles before the door.
  b.box(0,.012,front+.72,gap*2+1.6,.045,1.44,0xb9b4a6,'tile');b.box(0,.02,front+.3,gap*2+.9,.06,.6,0xc9c4b5,'tile')
  noticeBoard(b,-5.6,1.05,plan.canopy-.1,1.9,1.3);for(const s of sides)b.cyl(-5.6+s*.9,0,plan.canopy-.12,.035,1.1,0x3b4146,.035,8,'metal')
  b.block(-5.6,0,plan.canopy-.1,2,2.3,.14)
  // Two long steps under the slab, right of the door, where people sit.
  const [f,t]=plan.ledge
  b.solid((f+t)/2,0,8.62,t-f,.3,.76,0xb1aca0,'plaster');b.solid((f+t)/2,0,9.24,t-f,.15,.5,0xbdb8ab,'plaster')
  // A rail for the bicycles.
  const [from,to,z]=plan.cycles
  b.beam(from,.62,z-.62,to,.62,z-.62,.025,0x6d7375);for(let i=0;i<5;i++)b.cyl(from+(to-from)*i/4,0,z-.62,.022,.62,0x6d7375,.022,8,'metal')
}
function reading(b){
  for(const s of sides)for(let j=0;j<3;j++){
    const x=s*(8+j*9.6)
    b.solid(x,0,-3,6.52,.83,1.25,0x916341,'wood')
    b.solid(x,0,-9,6.83,2.94,.79,bronze,'wood')
    if(b.distant)continue
    bench(b,x,-4.29,PI)
    for(let i=-2;i<=2;i++){
      const at=x+i*1.29
      b.box(at,.83,-3,.47,.078,.31,i%2?0xb34d39:0x456369,'wood');b.box(at,.91,-3,.45,.03,.3,ivory)
    }
    b.box(x,3.86,-3,3.2,.07,.14,0xfff4da,'light')
    // The backs of the books are painted, see campus-west-paint.js.
    for(let i=0;i<5;i++)b.box(x,.54+i*.51,-8.5,6.72,.05,.22,0x865a3f,'wood')
  }
  if(b.distant)return
  b.room(0,0,-3.4,69,4,16.6,4.8,.5)
  // The bag counter: right behind the door, pigeonholes at the back of it.
  const {u,v,l}=counter
  b.solid(u,0,v,.55,1,l,0x9a6334,'wood');b.box(u-.03,1,v,.7,.06,l+.12,0xc9b797,'stone')
  b.solid(u+2.3,0,v,.46,2.15,l,0x7c5636,'wood')
  const bag=[0x2c3c5e,0x7c2a34,0x2f5b48,0x3a3b42,0x6a5a3a,0x4b3a63]
  for(let i=0;i<4;i++){
    b.box(u+2.04,.12+i*.5,v,.06,.04,l,0x5a3d26,'wood')
    for(let k=0;k<6;k++){
      if(!i)b.box(u+2.04,.1,v-l/2+.26+k*.517-.26,.06,2.02,.035,0x5a3d26,'wood')
      if((i*5+k*3)%4)b.box(u+2.02,.17+i*.5,v-l/2+.26+k*.517,.1,.33+.05*((i+k)%2),.35,bag[(i*7+k)%6])
      else b.box(u+2.05,.17+i*.5,v-l/2+.26+k*.517,.04,.42,.46,0x241c16)
    }
  }
  for(let i=0;i<3;i++)b.box(u,1.06,v-1+i*.72,.3,.34,.42,bag[i*2+1])
  b.sign(u-.36,.36,v,2,.36,'ব্যাগ কাউন্টার',0x1f4a3b,0xf4f1e6,-PI/2)
  // Newspapers on a sloping stand, and the guard's table with the register.
  b.solid(-3.3,0,2.4,.7,.95,2.6,0x8d5f38,'wood');for(const z of [1.6,2.4,3.2])b.box(-3.3,.95,z,.58,.03,.7,0xe9e4d4)
  b.solid(-3,0,-.2,.8,.76,1.1,0x7c5636,'wood');b.box(-2.95,.76,-.2,.4,.04,.5,0x2f4f7d)
}

export function library(b){
  lawn(b,0,0,86,76)
  path(b,0,21,7.6,33);path(b,0,12.4,82,7.4);path(b,0,-3,74,19)
  for(const s of sides){
    for(const [x,z,h] of [[13,21,12.5],[30,19,12],[37,30,13.5],[16,33,10],[27,34,11]])b.tree(x*s,z,h)
    bench(b,s*9,11);bench(b,s*23,11)
    if(b.distant)b.box(s*16,-.05,17.6,22,.75,1,0x4d7a35,'grass')
    else{hedge(b,s*14.4,17.6,18,1,.72);hedge(b,s*5.1,20.4,4.4,.8,.6,PI/2)}
  }
  hall(b);above(b);entrance(b);reading(b)
}
