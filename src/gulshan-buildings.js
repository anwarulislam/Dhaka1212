// The side lane off Kamal Ataturk Avenue at Gulshan 2, and a small school on
// Road 45. Gulshan stands back from its streets: glass above the trees, a wall
// and a guard in front, room for cars. That is what makes it different from
// Banani Road 11 (banani-eleven.js), where the fronts touch each other.
//
// The bend and the width of the lane are from the map; that food is sold there
// after dark between a burger shop and a supershop is from the articles in the
// notes of this task. Every building, shop and name here is invented.
import {list,plate} from './gulshan-board.js'
import {bench} from './neighborhood-kit.js'
import {wires} from './old-lane-house.js'
import {lane,plots,school} from './gulshan-plan.js'
import {chair,cooler,gateLeaf,land,noise,pane,shade,wall} from './uttara-houses.js'

const {PI,atan2,cos,floor,hypot,max,round,sin}=Math,sides=[-1,1]
const iron=0x39413f,steel=0x8d9794,cream=0xf1e8d2,stone=0xb9b2a4,asphalt=0x595c5d,wood=0x7a5133,dark=0x20292b
const spread=(n,w,fn)=>{for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*w,i)}
const vivid=[0xc8323c,0x1f6fb4,0xeab22c,0x1d8a5a,0xc63f84,0xe07b22]

// An office block of glass between slabs. The front is at z 0, the body behind
// it, and the ground floor is left to whoever builds it.
export function block(b,{w,d,floors,first=4,h=3.45,tint,trim,fins=0,core=0,seed=1}){
  const H=first+(floors-1)*h
  b.solid(0,first,-d/2,w,H-first,d,tint,'glass')
  for(let j=0;j<floors;j++)b.box(0,first+j*h-.2,-d/2,w+.22,j&&j<floors-1?.34:.6,d+.22,trim,'metal')
  if(core)b.box(core*(w/2-.9),first,-d/2,1.9,H-first+1.6,d+.4,shade(trim,.82),'tile')
  if(!b.distant){
    if(fins)spread(round(w/fins),w,x=>b.box(x,first+.1,.2,.09,H-first-.3,.34,shade(trim,1.12),'metal'))
    for(let j=2;j<floors;j++)if(noise(seed+j*3)>.62)cooler(b,(noise(seed*2+j)>.5?.44:-.44)*w,first+(j-1)*h+.35,.12)
  }
  b.box(0,H+.1,-d/2,w,.9,.2,trim,'metal');b.box(0,H,-.1,w+.2,1,.16,trim,'metal')
  b.box(-w*.18,H,-d*.55,w*.42,2.9,d*.4,shade(trim,.9));b.cyl(w*.28,H+.5,-d*.5,.75,1.5,dark,.75,12,'plain')
  return H
}
// A run of ground along a line of points, `half` metres to either side.
export function strip(b,points,half,y,h,col,tex='plain'){
  for(let i=1;i<points.length;i++){
    const [a,c]=points[i-1],[u,v]=points[i],l=hypot(u-a,v-c)
    b.box((a+u)/2,y,(c+v)/2,half*2,h,l,col,tex,atan2(u-a,v-c))
    if(i>1)b.cyl(a,y,c,half,h,col,half,24,tex)
  }
}
// The same line moved sideways, to the right of somebody who walks along it.
export function beside(points,off){
  return points.map(([u,v],i)=>{
    const a=points[max(0,i-1)],c=points[Math.min(points.length-1,i+1)],l=hypot(c[0]-a[0],c[1]-a[1])
    return [u-(c[1]-a[1])/l*off,v+(c[0]-a[0])/l*off]
  })
}
const kerbstones=(b,points)=>{for(let i=1;i<points.length;i++){const [a,c]=points[i-1],[u,v]=points[i];b.box((a+u)/2,0,(c+v)/2,.16,.09,hypot(u-a,v-c),0xd8d2c0,'stone',atan2(u-a,v-c))}}

// ---- the ground floors of the lane ---------------------------------------------
function supershop(b,{w}){
  const deep=3.6,inner=w-1
  b.solid(0,0,-9.5,w,4,11.8,0x9da39c);for(const s of sides){b.solid(s*(w/2-.25),0,-deep/2,.5,4,deep,0x3c4a47,'tile')}
  b.box(0,3.05,-.35,w,.95,.8,0x17604a,'metal');plate(b,0,3.12,.07,w-.8,.78,'নিত্যদিন সুপারশপ',0x17604a,0xfff0c4)
  b.box(0,0,-deep/2,inner,.08,deep,0xd9d4c6,'tile');b.box(0,3,-deep/2,inner,.06,deep,0xefeee6)
  // The glass stands a little back and has two doors in its middle. They are
  // shut, for the cool air, and one sees that before one walks into them.
  for(const s of sides)b.solid(s*(inner/4+.55),.08,-.55,inner/2-1.1,2.9,.05,0xb9d2d0,'glass')
  for(const s of sides)b.solid(s*.55,.08,-.55,1.06,2.9,.05,0xb9d2d0,'glass')
  if(b.distant)return
  for(const s of sides){
    for(const x of [.03,1.07])b.box(s*x,.08,-.53,.05,2.3,.05,0x3c4a47,'metal')
    for(const y of [.08,2.34])b.box(s*.55,y,-.53,1.08,.07,.05,0x3c4a47,'metal')
    b.box(s*.15,.85,-.47,.035,.7,.035,0xd9dcd6,'metal')
  }
  b.room(0,0,-deep/2,inner,3,deep,2.6,.35)
  for(let j=0;j<4;j++){b.box(0,.45+j*.55,-deep+.3,inner-.4,.04,.45,0xd9dcd6,'metal');for(let i=0;i<26;i++)b.box(-inner/2+.5+i*.41,.49+j*.55,-deep+.3,.3,.24+.18*noise(i+j*7),.3,vivid[floor(noise(i*3+j)*6)],'plain')}
  for(const x of [-3.4,-1.9,2.6,4.1]){b.box(x,.08,-1.9,.55,1.35,1.7,0xc9ccc4,'metal');for(let i=0;i<5;i++)b.box(x,1.43,-1.25-.32*i,.5,.2,.24,vivid[(i+round(x))%6<0?0:(i+round(x+6))%6],'plain')}
  // Both notices are stuck to the glass, clear of the doors.
  b.box(3.2,.95,-.51,2.2,.7,.02,0xf4d34a,'plain');plate(b,3.2,1,-.49,2.1,.6,'তাজা ফল • দেশি ডিম',0xf4d34a,0x8c1f22)
  plate(b,-2.35,1.2,-.5,2.1,.42,'সাড়ে ৯টা – রাত ৮টা',0xeef0e8,0x17604a)
}
// Where offices eat: a counter with bowls of bhorta, two tables, a hand-basin.
function riceRoom(b,h){
  const {w}=h,{room:[l,r],deep,counter:[cx,cz],tables}=lane.rice,mid=(l+r)/2,wide=r-l
  b.solid(0,0,-(deep+h.d)/2,w,3.4,h.d-deep,0xc9b893);b.solid((r+w/2)/2,0,-deep/2,w/2-r,3.4,deep,0xc9b893);b.solid(l-.1,0,-deep/2,.2,3.4,deep,0xc9b893)
  b.box(mid,2.75,-.2,wide,.65,.42,0xa83a2a);plate(b,mid,2.8,.02,wide-.4,.55,'দুপুরের ভাত • ভর্তা ঘর',0xa83a2a,0xfff0cc)
  b.box(mid,0,-deep/2,wide,.02,deep,0xb7a387,'tile');b.box(mid,2.95,-deep/2,wide,.06,deep,0xe9e3d2)
  // The door to the floors above.
  b.box(r+1.7,.0,.02,1.5,2.3,.06,0x3c2c22,'wood');plate(b,r+1.7,2.4,.05,2.4,.34,'২য় তলা • ট্রাভেল • আর্কিটেক্টস',0x24403c,cream)
  if(b.distant)return
  b.room(mid,0,-deep/2,wide,2.9,deep,2.4,.75)
  b.box(mid,0,-deep+.04,wide,1.25,.06,0x5f8a80,'tile');b.box(l+.03,0,-deep/2,.06,1.25,deep,0x5f8a80,'tile')
  b.block(cx,0,cz,3.6,1.05,.75);b.box(cx,0,cz,3.6,.92,.7,0x8c3a2b,'tile');b.box(cx,.92,cz,3.7,.05,.8,0xc8cdca,'metal');b.box(cx,.97,cz+.36,3.6,.34,.02,0xc9dedd,'glass')
  const mash=[0xe6d79a,0x6f4a34,0x8a5a3a,0xb9472f,0x5f7a34,0xd9a23c,0x4a3a2c,0xe9e0c4]
  for(let i=0;i<8;i++){const x=cx-1.5+.42*i;b.cyl(x,.97,cz+(i%2?.12:-.12),.15,.07,0xb8bfbd,.17,12,'metal');b.ball(x,1.0,cz+(i%2?.12:-.12),.13,.055,.13,mash[i])}
  b.cyl(cx+1.45,.97,cz-.1,.24,.32,0xaab1af,.24,14,'metal');b.cyl(cx+1.45,1.29,cz-.1,.23,.05,0xf4f0e6,.2,14,'plain')
  b.box(cx,1.75,-deep+.16,3.2,.04,.3,wood,'wood');for(let i=0;i<9;i++)b.cyl(cx-1.4+i*.35,1.79,-deep+.16,.09,.02+.03*(i%4),0xe9ebe6,.09,12,'plain')
  list(b,cx,2.02,-deep+.1,3,.76,['ভাত + ৩ ভর্তা + ডাল  ১১০/-','ডিমসহ ১৩০/-  •  মাছসহ ১৬০/-'],0xf3ead2,0x8c1f22)
  for(const [x,z] of tables){
    b.block(x,0,z,.8,.75,.8);b.box(x,.72,z,.82,.04,.82,0xb8402f,'plain');for(const s of sides)for(const q of sides)b.box(x+s*.34,0,z+q*.34,.05,.72,.05,0x8a2f22,'plain')
    b.cyl(x,.76,z,.05,.14,0xc23a2f,.03,8,'plain');b.cyl(x+.16,.76,z-.12,.04,.11,0xd3e0db,.04,8,'glass')
  }
  b.box(r-.35,.75,-deep+.3,.5,.12,.4,0xeef0ec,'tile');b.beam(r-.35,.87,-deep+.16,r-.35,1.05,-deep+.3,.015,steel)
}
const seats=[[-.62,0],[.62,0],[0,-.62],[0,.62]]
export const riceSeats=lane.rice.tables.flatMap(([x,z])=>seats.map(([dx,dz])=>({at:[x+dx,z+dz],yaw:atan2(dx,dz)})))
function stoolsOfRice(b){for(const {at:[x,z]} of riceSeats){b.box(x,.36,z,.3,.04,.3,0x2f6fae,'plain');for(const s of sides)for(const q of sides)b.box(x+s*.11,0,z+q*.11,.04,.37,.04,0x285f95,'plain')}}

function deskHouse(b,{w,d}){
  b.solid(0,0,-d/2-.9,w,4,d-1.8,0x6f665a,'tile');for(const x of [-w/2+.4,-1.6,1.6,w/2-.4])b.solid(x,0,-.4,.55,4,.6,0x8a8174,'tile')
  b.box(0,3.3,-.2,w,.7,.6,0x4a4038,'metal');plate(b,-3.6,3.4,.12,4.6,.5,'মেঘদূত টাওয়ার',0x4a4038,0xf0dcae);plate(b,4,3.42,.12,3.6,.44,'MEGHDOOT',0x4a4038,0xf0dcae)
  b.solid(0,0,-1.85,2.6,2.7,.08,0x9fbcbb,'glass')
  for(const s of sides)b.box(s*4.1,.5,-1.78,4.2,2.3,.06,0x24363c,'darkglass')
  if(b.distant)return
  for(const s of sides){b.solid(s*4.4,0,.55,3.2,.5,.7,0x7d7264,'stone');for(let i=0;i<7;i++)b.foliage(s*4.4-1.3+i*.44,.72,.55,.3,.34,.3,[0x4f8a3f,0x6b9a45,0x3f7437][i%3],i)}
  b.box(0,2.72,-.9,2.8,.06,1.9,0xfff0d0,'light')
}
// The back of a tower that has its face on the avenue.
function towerBack(b,{w,d}){
  b.solid(0,0,-d/2,w,4,d,0x7d8780,'tile');b.box(-5.6,.05,.03,4.4,3.1,.08,0x3a4446,'metal');for(let i=0;i<10;i++)b.box(-5.6,.2+i*.3,.08,4.3,.03,.02,0x556063,'metal')
  b.box(3.4,.05,.03,1.1,2.2,.06,0x55606a,'metal');b.box(3.4,2.5,.4,2.2,.1,.9,0x4c5654,'metal');b.box(3.4,2.42,.4,.9,.06,.12,0xfff0d0,'light')
  if(b.distant)return
  plate(b,-5.6,3.35,.09,3.6,.42,'গেটের সামনে গাড়ি রাখবেন না',0xf3f0e2,0xa22c2c);list(b,7.2,1.6,.09,1.6,.6,['ঢোকার পথ','অ্যাভিনিউতে'],0x24403c,cream)
  for(let i=0;i<6;i++)cooler(b,-1.6+(i%3)*1.1,2.5+.75*floor(i/3),.04)
  for(const x of [.4,.75])b.beam(x,.1,.09,x,30,.09,.05,0xb9b7ab)
}
export function sideLane(b){
  const {w,d}=plots.lane,{houses,middle,half,tower,box,poles}=lane
  land(b,0,-6,w+26,d+30,0x76805a,'grass')
  b.box(0,-.115,0,w-.1,.1,d-.1,0xa89f90,'tile')
  strip(b,middle.map(([u,v])=>[u,Math.min(v,25.4)]),half,-.02,.026,asphalt)
  for(const s of sides)kerbstones(b,beside(middle,s*(half+.08)).filter(([,v])=>v>-24.6).map(([u,v])=>[u,Math.min(v,24.9)]))
  // The open ground on the east side: a car park, and after dark the kitchen.
  b.box(8.9,-.015,12.6,11.6,.02,23.4,0x8b8578,'stone')
  for(let i=0;i<7;i++)b.box(9.6,.006,22.2-i*2.9,5,.006,.1,0xd9d6c8,'plain')
  const {shop,rice,desk}=houses
  const put=(h,make)=>b.with(h.at[0],0,h.at[1],h.yaw,()=>make(h))
  put(shop,h=>{supershop(b,h);block(b,{...h,seed:4,floors:7,tint:0x4f7f7c,trim:0xb5b0a2,fins:2.1,core:-1});if(!b.distant){plate(b,2.6,4.35,.36,5.2,.7,'দ্বিতীয় তলা • ডেন্টাল কেয়ার',0xf2efe4,0x1d4f86);plate(b,2.6,8.0,.36,5.2,.7,'সোনালি ট্রাভেলস',0x9c2b2b,0xffeecb)}})
  put(rice,h=>{
    riceRoom(b,h);stoolsOfRice(b)
    // An older house of four floors that has become offices.
    b.solid(0,3.4,-h.d/2,h.w,9.6,h.d,0xd2bf95);for(let j=0;j<4;j++)b.box(0,3.35+j*3.1,.06,h.w+.1,.22,.24,0xf0e6cc,'stone')
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)pane(b,(i-1.5)*2.8,4.3+j*3.1,.01,1.7,1.45,0xe9ddc0,{bars:j===0});for(const s of sides)b.box(s*(h.w/2-.08),13,-h.d/2,.16,.9,h.d,0xd2bf95);b.box(0,13,-.08,h.w,.9,.16,0xd2bf95)
    if(!b.distant){for(let j=0;j<3;j++)cooler(b,(j%2?1.35:-1.4),4.1+j*3.1,.04);b.cyl(-3.6,13,-6,.6,1.3,0x1c2226,.6,12,'plain')}
  })
  put(desk,h=>{deskHouse(b,h);block(b,{...h,floors:9,tint:0x5d6b62,trim:0x7a6a55,fins:1.65,seed:7})})
  put(tower,h=>{towerBack(b,h);block(b,{...h,floors:10,tint:0x44697c,trim:0xaeb4b1,core:1,seed:11})})
  // Beyond the last house: a wall, trees, the bend of the lane.
  const back=[[2.2,-15.2],[8.2,-24.8]];b.with((back[0][0]+back[1][0])/2-.5,0,(back[0][1]+back[1][1])/2,atan2(back[1][0]-back[0][0],back[1][1]-back[0][1])+PI/2,()=>{b.solid(0,0,0,11.2,2.3,.24,0xcfc3a8);b.box(0,2.3,0,11.3,.1,.36,cream,'stone')})
  for(const [u,v,h] of [[-1.8,-20.6,10.5],[-9.5,-22.4,9.5],[17.6,-7,10],[19.4,-15.6,9],[18.4,.2,8.4]])b.tree(u,v,h)
  b.solid(18.4,0,-3.2,6.6,1.9,.24,0xcfc3a8);b.box(18.4,1.9,-3.2,6.7,.1,.36,cream,'stone')
  b.box(18.2,-.015,-14,7.6,.03,21,0x6f8a4c,'grass')
  for(const [u,v,h] of [[-4.55,13.6,6.4],[-1.6,-1.6,6],[4.6,20.2,7.2],[5.6,12.2,6.8]]){b.box(u,.0,v,1.15,.16,1.15,0xb1a693,'stone');b.tree(u,v,h)}
  // The guard of the car park.
  b.solid(box[0],0,box[1],1.5,2.35,1.5,0xe6e0cf);b.box(box[0],2.35,box[1],1.9,.12,1.9,0x3f5a57,'metal');b.box(box[0]-.77,1.05,box[1],.05,.95,1.05,0x24363c,'darkglass')
  if(b.distant)return
  chair(b,box[0]-1.5,box[1]-.5,-PI/2,0x2e6da4);plate(b,box[0]-.8,2,box[1]-.0,1.3,.3,'P  •  ভিজিটর',0x1d4f86,0xffffff,-PI/2)
  b.solid(20.2,0,2.2,2.6,2,2,0x56615d,'metal');list(b,18.88,.9,2.2,1.1,.6,['১১ কেভি','বিপদ'],0xf2d23c,0xa22c2c,-PI/2)
  // Poles stand here all day; the lights between them belong to the evening.
  for(const [u,v] of poles){b.beam(u,0,v,u,3.9,v,.045,iron);b.block(u,0,v,.2,2.4,.2);b.cyl(u,0,v,.17,.12,stone,.17,10,'stone')}
  const post=[-3.5,-3.4];b.beam(post[0],0,post[1],post[0]+.05,8.6,post[1],.13,0x8d8a80);b.block(post[0],0,post[1],.3,2.4,.3);for(const y of [7.8,8.3])b.box(post[0],y,post[1],1.6,.08,.08,iron,'metal')
  wires(b,[post[0],7.9,post[1]],[-5.7,7.4,24],5,.6,3);wires(b,[post[0],7.9,post[1]],[6.4,8,-23.5],4,.7,5);wires(b,[post[0],7.1,post[1]],[14.9,6.4,9],3,.8,9)
  const sign=[-3.05,23.2];b.beam(sign[0],0,sign[1],sign[0],2.7,sign[1],.03,0x9aa19e);b.box(sign[0],2.2,sign[1]+.03,1.3,.5,.04,0x146a4a,'metal');list(b,sign[0],2.21,sign[1]+.06,1.24,.48,['রোড ৪৬','ROAD 46'],0x146a4a,0xffffff)
  for(let i=0;i<4;i++)b.box(11.2+i*.62,0,.5,.5,.55,.5,[0x9c553a,0x7d4a33][i%2],'brick'),b.foliage(11.2+i*.62,.95,.5,.5,.6,.5,[0x4f8a3f,0x6b9a45][i%2],i)
}

// ---- the school -----------------------------------------------------------------
const alphabet=['অ','আ','ই','উ','এ','ও','ক','খ','গ','ঘ','১','২','৩','৪']
export function littleSchool(b){
  const {w,d}=plots.school,{front,wall:line,gate,shade:trees,snack}=school,sun=0xf0c75e,rust=0xb1503a,floors=4,h=3.3
  land(b,0,-6,w+14,d+16,0x7f8a5c,'grass')
  b.box(0,-.115,0,w-.1,.1,d-.1,0xb1a693,'tile');b.box(0,-.015,(front+line)/2,w-.6,.02,line-front,0xc9b48e,'stone');b.box(8.6,-.015,7.2,21,.02,7.4,0x86837b,'stone')
  // Four floors of classrooms along open corridors, a stair at the west end.
  b.solid(0,0,-7.9,34,floors*h,7.2,sun);b.solid(-14.6,0,-3.9,4.4,floors*h+1.4,1,rust,'brick')
  for(let j=1;j<=floors;j++){b.box(1.9,j*h-.2,front-.1,29.6,.22,1.7,cream,'stone');if(j<floors){b.box(1.9,j*h,front+.66,29.6,.95,.12,j%2?rust:0x2f7f7a);b.box(1.9,j*h+.95,front+.66,29.6,.06,.2,cream,'stone')}}
  for(let i=0;i<7;i++)b.solid(-12.1+i*4.65,0,front+.62,.34,floors*h,.34,cream)
  b.box(0,floors*h,-7.9,34.4,.9,.2,rust);b.box(0,floors*h,front+.6,34.4,.9,.2,rust)
  for(let j=0;j<floors;j++)for(let i=0;i<6;i++){
    const x=-9.7+i*4.65
    b.box(x+.75,j*h+1.0,-4.28,1.7,1.35,.05,dark,'darkglass');if(b.distant)continue
    if(!(j===0&&i===2))b.box(x-1,j*h+.05,-4.28,.95,2.15,.06,[0x2f6f9a,0x3a8a5a,0xa8562f][j%3],'wood');b.box(x-1,j*h+2.4,-4.26,.9,.24,.03,cream,'plain')
  }
  // The way in, and the name of the school on the parapet.
  b.box(0,.0,-4.26,2.6,2.5,.08,0x1c2527,'plain');b.box(0,2.55,front+.9,4.4,.16,2.4,rust);plate(b,0,floors*h+.06,front+.73,13,.95,'রোদেলা বিদ্যানিকেতন',0x7a2c22,0xffe9b0)
  // The wall to the street, painted by the children themselves.
  for(const s of sides){const mid=s*(w/2+gate)/2;wall(b,mid-(w/2-gate)/2+.2,mid+(w/2-gate)/2-.2,line,{h:1.9,paint:0xf2ead4,cap:0xb1503a,seed:s+3})}
  for(const s of sides){b.solid(s*(gate+.25),0,line,.6,2.9,.6,rust,'brick');b.box(s*(gate+.25),2.9,line,.76,.12,.76,cream,'stone');b.box(s*(gate+.25),3.02,line,.24,.24,.24,0xffedc4,'light')}
  b.box(0,3.1,line,5.2,.62,.16,0x2f7f7a,'metal');plate(b,0,3.14,line+.09,5,.54,'শেখো • খেলো • ভালোবাসো',0x2f7f7a,0xfff3d6)
  for(const s of sides)gateLeaf(b,s*(gate+.95),0,line-.42,2,2,0x2f5f9a)
  if(b.distant){for(const [u,v] of trees)b.tree(u,v,9);return}
  for(const [i,t] of alphabet.entries()){const s=i<7?-1:1,x=s*(4+(i%7)*2.25);plate(b,x,.55,line+.135,1,1,t,[0xf6f0de,0xe9f1ef,0xfbe9d2][i%3],vivid[i%6])}
  b.box(0,floors*h+.9,-7,.06,3.4,.06,steel,'metal');b.box(.5,floors*h+3.6,-7,1,.6,.02,0x0c6b4c,'plain');b.beam(.45,floors*h+3.9,-6.985,.45,floors*h+3.9,-6.98,.19,0xd12f3a)
  // Shade for those who wait: two trees, a ring of seats round each.
  for(const [k,[u,v]] of trees.entries()){
    b.tree(u,v,9.4-k*.7);for(let i=0;i<10;i++){const a=i/10*PI*2;b.box(u+.95*sin(a),0,v+.95*cos(a),.66,.42,.3,i%2?0xc9bfa9:0xb1503a,'brick',a)}
    b.block(u,0,v,2.1,.45,2.1)
  }
  bench(b,-17.4,5.1,0)
  // A line on the ground where the children stop, and a crossing over the drive.
  b.box(0,.006,school.line[1]+.9,3.6,.006,.16,0xf2d23c,'plain');for(let i=0;i<5;i++)b.box(-1.4+i*.7,.006,8.9,.36,.006,1.7,0xf4f1e6,'plain')
  b.beam(4.2,0,10.9,4.2,2.5,10.9,.03,0x9aa19e);list(b,4.2,1.85,10.94,.9,.62,['স্কুল','ধীরে চলুন'],0xf2d23c,0x1c2527);plate(b,-19.2,1.4,line+.14,1.3,.5,'হর্ন বাজাবেন না',0xf3f0e2,0xa22c2c)
  // The box with pickles and puffed rice beside the gate.
  b.box(snack[0],0,snack[1],.9,.62,.55,wood,'wood');b.block(snack[0],0,snack[1],.9,.8,.55);b.box(snack[0],.62,snack[1],.95,.04,.6,0xb98a5a,'wood');for(let i=0;i<8;i++)b.cyl(snack[0]-.36+.24*(i%4),.66,snack[1]-.12+.26*floor(i/4),.085,.16,[0xb8482a,0xd9a23c,0x6f7a34,0x8a3f22][i%4],.085,10,'plain')
  b.box(10,.0,-1,.1,.1,.1,cream);for(const [x,c] of [[8,0xc8323c],[11,0x1f6fb4]]){b.beam(x-.9,0,-.8,x,2.2,-.8,.04,c);b.beam(x+.9,0,-.8,x,2.2,-.8,.04,c)};b.beam(8,2.2,-.8,11,2.2,-.8,.04,0xeab22c);for(const x of [9,10]){b.beam(x-.18,2.2,-.8,x-.18,.55,-.8,.01,iron);b.beam(x+.18,2.2,-.8,x+.18,.55,-.8,.01,iron);b.box(x,.5,-.8,.45,.05,.22,0x7a5133,'wood')}
  b.block(9.5,0,-.8,4.8,1.2,.4)
}
