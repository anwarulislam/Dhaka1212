// Nikunja 2: four narrow houses on Road 13 and the gap between two of them,
// where somebody sells tea under a tarpaulin and a carrom board stands on a
// drum. Five to seven storeys behind iron grilles, shops at the bottom, wires
// in front, and the highway at the end of the road. Which houses stand on this
// plot is invented; that carrom boards and tea stalls go together, and that the
// flats are let to families first, is from the articles in the notes.
import {bench} from './neighborhood-kit.js'
import {wires} from './old-lane-house.js'
import {flat,first,land,noise,shade,storey} from './uttara-houses.js'
import {sheet,shop,umbrella} from './uttara-market.js'
import {corner,plots} from './uttara-plan.js'

const {PI,cos,floor,max,round,sin}=Math,sides=[-1,1]
const iron=0x39413f,wood=0x7a5133,bamboo=0xb48d4e,cream=0xeadfc6,stone=0xb3ab9b
const vivid=[0xc8323c,0x1f6fb4,0xeab22c,0x1d8a5a,0xc63f84,0xe07b22]

export function carromBoard(b,x,y,z,half){
  const o=half+.055
  b.box(x,y-.06,z,half*2,.05,half*2,0xd9b27c,'wood')
  for(const s of sides){b.box(x+s*(half+.03),y-.075,z,.06,.11,o*2,0x4a2a1c,'wood');b.box(x,y-.075,z+s*(half+.03),half*2,.11,.06,0x4a2a1c,'wood')}
  if(b.distant)return
  for(const s of sides)for(const q of sides)b.cyl(x+s*(half-.035),y-.0115,z+q*(half-.035),.036,.004,0x1a1512,.036,12,'plain')
  for(const s of sides){for(const q of [.7,.745]){b.box(x,y-.0098,z+s*half*q,half*1.25,.002,.004,0x2a1c14,'plain');b.box(x+s*half*q,y-.0098,z,.004,.002,half*1.25,0x2a1c14,'plain')}
    for(const q of sides)b.cyl(x+s*half*.63,y-.01,z+q*half*.722,.012,.003,0xb8322c,.012,12,'plain')}
  b.cyl(x,y-.0102,z,.075,.002,0xb8322c,.075,20,'plain');b.cyl(x,y-.0094,z,.068,.002,0xd9b27c,.068,20,'plain')
}
export function stool(b,x,z,col){b.box(x,.42,z,.32,.04,.32,col,'plain');for(const s of sides)for(const q of sides)b.box(x+s*.12,0,z+q*.12,.045,.43,.045,shade(col,.85),'plain')}

function teaCorner(b){
  const {gap:[l,r,back],tea,carrom,tree}=corner,[sx,sz]=tea.stall,mid=(l+r)/2
  b.box(mid,-.03,(back+10)/2,r-l,.026,10-back,0x94846e,'brick')
  // The wall at the back: bricks without plaster and everything ever stuck on.
  b.solid(mid,0,back,r-l,2.6,.25,0xa4553c,'brick')
  if(b.distant){b.tree(...tree);return}
  for(const [i,text] of ['ভর্তি চলছে','টু-লেট','কম্পিউটার\nপ্রশিক্ষণ','রুমমেট আবশ্যক','বাসা ভাড়া','টিউশনি চাই'].entries())b.sign(l+.95+i*1.22,1.05+.5*noise(i+3),back+.135,.7+.25*noise(i),.5+.2*noise(i+7),text,[0xf3ead2,0xf0d9a8,0xdfe8ea,0xf6efe0][i%4],[0x9c1f24,0x1d3f7a,0x23302f][i%3])
  b.tree(...tree);const [tx,tz]=tree;for(let i=0;i<9;i++){const a=i/9*PI*2;b.box(tx+.75*sin(a),0,tz+.75*cos(a),.54,.36,.2,i%2?stone:0xa4553c,'brick',a)}
  // ---- the stall: a counter along the side of the house, open to the gap
  b.block(sx,0,sz,.8,1,2.4);b.box(sx,.8,sz,.86,.05,2.5,0x8b5e38,'wood')
  for(let i=0;i<9;i++)b.box(sx+.41,.02,sz-1.1+i*.275,.03,.8,.25,i%3===1?0x2c7a5e:0x256b53,'wood')
  for(const s of sides)b.box(sx,.02,sz+s*1.2,.8,.8,.03,0x256b53,'wood')
  b.cyl(sx-.12,.85,sz-.6,.17,.18,0x9a5a3c,.17,12,'brick');b.cyl(sx-.12,1.03,sz-.6,.14,.17,0x8f948f,.07,12,'metal');b.beam(sx+.02,1.1,sz-.6,sx+.2,1.2,sz-.6,.02,0x8f948f);b.box(sx-.12,.95,sz-.42,.16,.05,.02,0xff7a2c,'light')
  b.cyl(sx-.1,.85,sz-.12,.12,.13,0xb8bfbd,.12,12,'metal');b.box(sx+.16,.85,sz+.28,.3,.02,.5,0xaab0ae,'metal')
  for(let i=0;i<10;i++)b.cyl(sx+.07+.17*(i%2),.87,sz+.08+.1*floor(i/2),.03,.08,0xd3e0db,.03,8,'glass')
  for(let i=0;i<4;i++){b.cyl(sx+.22,.85,sz+.68+i*.17-.25,.07,.2,[0xd6a55a,0xe8c98d,0xbb6a2a,0xcf9b56][i],.07,12,'plain');b.cyl(sx+.22,1.05,sz+.43+i*.17,.072,.03,vivid[i],.072,12,'plain')}
  for(let i=0;i<6;i++)for(let k=0;k<4;k++)b.box(sx+.36,2.02-k*.13,sz-1+i*.22,.02,.115,.12,vivid[(i+(k>1?1:0))%6],'plain')
  for(let i=0;i<8;i++)b.beam(sx+.4+.05*sin(i),2-.04*i,sz+.7+.05*cos(i),sx+.4+.12*sin(i*2),1.88-.04*i,sz+.7+.1*cos(i*2),.019,0xe5c23a)
  for(const [x,z,h] of [[l+.12,sz-1.7,2.75],[l+.12,sz+2.1,2.75],[-8.9,sz-1.7,2.4],[-8.9,sz+2.1,2.35]]){b.beam(x,0,z,x,h,z,.038,bamboo);b.block(x,0,z,.12,2,.12)}
  sheet(b,[l+.02,2.8,sz-1.9],[-8.7,2.45,sz-1.9],[-8.7,2.4,sz+2.3],[l+.02,2.8,sz+2.3],0x2f6fae,{sag:.2,stripe:0x3a7cbc})
  b.box(sx+.3,2.06,sz+1.35,.05,.42,1.3,0x9d2b22,'metal');b.with(sx+.34,2.08,sz+1.35,PI/2,()=>b.sign(0,0,0,1.24,.38,'মামার চা • দুধ • আদা',0x9d2b22,0xfff1cf))
  const [bx,bz,byaw]=tea.bench;bench(b,bx,bz,byaw);for(const [i,[x,z]] of tea.stools.entries())stool(b,x,z,[0xc8352c,0x2a62ab,0x2f8a55][i%3])
  // ---- the board on its drum, a lamp above it, powder in a tin
  const {at:[cx,cz],h,half}=carrom
  b.cyl(cx,0,cz,.29,h-.12,0x2f5f7a,.29,16,'metal');b.cyl(cx,.25,cz,.297,.03,0x24485c,.297,16,'metal');b.block(cx,0,cz,.86,.9,.86);carromBoard(b,cx,h,cz,half)
  stool(b,cx+1.45,cz+.9,0xd97b22);b.cyl(cx+1.45,.46,cz+.9,.05,.1,0xf0ece0,.05,12,'plain')
  b.beam(l+.1,2.75,1.2,r-.05,2.9,2.6,.012,iron);b.beam(cx,2.83,cz-.6,cx,2.02,cz,.006,iron);b.cyl(cx,1.94,cz,.2,.12,0x2e5a4d,.04,12,'metal');b.box(cx,1.87,cz,.1,.08,.1,0xfff3d0,'light')
  for(let i=0;i<3;i++)b.box(l+.6+i*.5,0,back+.5,.42,.32,.32,[0xb8322c,0x2f7a52,0x8f6b42][i],'plain',.1*i)
}
export function roadThirteen(b){
  const {w,d}=plots.corner,{houses,shops,notice,pitha}=corner
  land(b,0,-5,w+34,d+30,0x877c6a)
  b.box(0,-.115,0,w-.1,.1,d-.1,0xa39a88,'stone')
  for(const h of houses)b.box(h.x,-.02,8.75,h.w-.1,.026,2.4,[0xa9583f,0x8f8b80,0xb0a288,0x7f8a84][houses.indexOf(h)],'tile')
  for(const h of houses){
    flat(b,h)
    // The mass behind the shops. A front without shops is a gate and a stair.
    const recess=h.ground==='shop'?2.3:.5
    b.solid(h.x,0,h.z-(h.d+recess)/2,h.w,first,h.d-recess,h.base);b.box(h.x,first-.42,h.z-recess/2,h.w,.42,recess,h.base)
    for(const s of sides)b.box(h.x+s*(h.w/2-.13),0,h.z-recess/2,.26,first,recess,h.base)
    if(h.ground==='gate'){
      b.block(h.x,0,h.z-.25,h.w,2.6,.5)
      if(!b.distant){
        b.box(h.x-1.2,0,h.z-.44,2.5,2.5,.06,0x1c2527,'plain');for(let i=0;i<6;i++)b.box(h.x-1.2,.12+i*.18,h.z-.42+.01*i,1.6,.05,.05,0x8f897b,'stone')
        for(let i=0;i<17;i++)b.beam(h.x-2.42+i*.15,0,h.z-.1,h.x-2.42+i*.15,2.45,h.z-.1,.012,0x5d6b6d);for(let i=0;i<8;i++)for(const s of sides)b.beam(h.x-2.42+i*.3,1.2+s*.5,h.z-.08,h.x-2.12+i*.3,1.2-s*.5,h.z-.08,.009,0x5d6b6d)
        b.box(h.x+2.4,0,h.z-.2,2.7,1.15,.3,shade(h.base,1.1));b.box(h.x+2.4,1.15,h.z-.4,2.7,1.2,.05,0x24363c,'darkglass')
        b.box(h.x-1.2,2.62,h.z-.05,2.9,.5,.08,0x274b3f,'metal');b.sign(h.x-1.2,2.66,h.z,2.7,.42,'স্বপ্ননীড়  •  রোড ১৩',0x274b3f,0xf3e6bf)
        for(let i=0;i<6;i++)b.box(h.x+4.35,1.1+.33*(i%3),h.z-.06+.0*i,.22,.28,.1,0x4a5455,'metal')
      }
    }
  }
  for(const [i,s] of shops.entries())shop(b,{x:s.x,z:7.2,w:s.w,name:s.name,trade:s.trade,board:s.board,seed:i+7,h:3.05,low:true})
  teaCorner(b)
  if(b.distant)return
  // Notices of a house where flats are free, one of them for families only.
  const [nx]=notice;for(const [i,[t,bg,fg]] of [['টু-লেট\n২ রুম • ৪র্থ তলা',0xf3f0e2,0xb52f2a],['সাবলেট\nছাত্রী • জানুয়ারি',0xf0d98a,0x23302f],['ভাড়া হবে\nশুধু ফ্যামিলি',0xe4ecef,0x1d3f7a]].entries())b.sign(nx+i*.86-.4,1.32+.1*(i%2),7.29,.74,.6,t,bg,fg)
  // Strings of crisps at the grocer, a gas bottle, water jars, a bicycle rack.
  for(let i=0;i<5;i++)for(let k=0;k<6;k++)b.box(-16.6+i*.22,2.3-k*.2,7.42,.18,.17,.03,vivid[(i*2+k)%6],'plain')
  for(let i=0;i<4;i++){b.cyl(-12.9+i*.0,.0+i*.0,7.75,.14,.42,0x8fc3d6,.14,12,'glass')}
  for(let i=0;i<3;i++)b.cyl(-13.35-i*.34,0,7.75,.14,.42,i%2?0x8fc3d6:0x7fb6cc,.14,12,'glass')
  b.box(-20,.0,7.75,1.5,.85,.5,0x8a5a32,'wood');b.box(-20,.85,7.75,1.52,.22,.5,0xb9d4d2,'glass');b.block(-20,0,7.75,1.5,1,.5)
  b.box(4.2,0,7.8,1.1,.95,.5,0xd9d8cf,'metal');b.box(4.2,.95,7.8,1,.16,.45,0x3c4448,'metal');b.block(4.2,0,7.8,1.1,1,.5)
  // Ironing table of the laundry, folded shirts on it.
  b.box(-1.9,.78,8.2,1.5,.06,.62,wood,'wood');b.block(-1.9,0,8.2,1.5,.9,.62);for(const s of sides)b.box(-1.9+s*.65,0,8.2,.07,.78,.5,wood,'wood');b.box(-1.9,.84,8.2,1.44,.03,.58,0xe9e2cf,'plain');for(let i=0;i<4;i++)b.box(-2.4,.87+i*.045,8.2,.32,.04,.3,[0xdfe6ea,0x8fb0c4,0xf0ece0,0x4f6f8c][i],'plain');b.box(-1.75,.87,8.2,.12,.11,.22,0x2b3033,'metal')
  // A clay stove for the pitha of winter, on the pavement side of a pier.
  const [px,pz]=pitha;b.cyl(px+.02,0,pz+.55,.23,.28,0x8d5a3c,.23,12,'plaster');b.cyl(px+.02,.28,pz+.55,.18,.12,0x4c5557,.18,12,'metal');b.box(px+.02,.1,pz+.79,.14,.09,.03,0xff7a2c,'light');b.box(px+.75,0,pz+.45,.5,.3,.4,0x9a7046,'wood');for(let i=0;i<5;i++)b.cyl(px+.62+.12*(i%3),.3+.03*floor(i/3),pz+.45,.055,.03,0xf6f1e4,.055,12,'plain')
  // ---- the street side: a pole that carries far too much
  const pole=[-3.4,9.7];b.beam(pole[0],0,pole[1],pole[0]+.06,8.4,pole[1],.13,0x8d8a80);b.block(pole[0],0,pole[1],.34,2.4,.34)
  for(const y of [7.6,8.1])b.box(pole[0],y,pole[1],1.7,.09,.09,iron,'metal');b.cyl(pole[0]+.42,6.1,pole[1],.27,.75,0x7c8784,.27,12,'metal')
  for(let i=0;i<7;i++){const t=i/7*PI*2;b.beam(pole[0]+.24*cos(t),5.4+.24*sin(t),pole[1]+.16,pole[0]+.24*cos(t+.95),5.4+.24*sin(t+.95),pole[1]+.16,.018,0x1c2123)}
  wires(b,[pole[0],7.6,pole[1]],[-23,7.2,9.4],7,.7,3);wires(b,[pole[0],7.6,pole[1]],[23,7.3,9.4],7,.75,5);wires(b,[pole[0],6.9,pole[1]],[-12,5.4,7.3],3,.4,2);wires(b,[pole[0],6.9,pole[1]],[6.6,6.2,7.3],4,.5,8);wires(b,[-12,8.6,3],[-4,8.9,3],3,.5,4)
  for(const [u,y,k] of [[-11.9,9.5,1],[-11.9,12.6,4]]){b.beam(u,y,2.4,-4.1,y+.2,2.4,.008,0x9aa0a0);for(let i=0;i<8;i++){const l=.5+.35*noise(k+i);b.box(u+.8+i*.86,y-l+.03+.025*i,2.4,.34,l,.02,[0xd9e2e6,0xb8434a,0x3f6f9c,0xe2c469,0x5f8a62][(i+k)%5],'plain')}}
}
