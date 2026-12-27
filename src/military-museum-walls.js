// What one can walk on and bump into at the Military Museum, and the letters
// at its way in. The house itself is drawn by military-museum.js. Everything
// is in metres of the lot, `u` to the west and `v` to the avenue.
import {arc,face,front2,recess,pillars,bowl,bastion,upper,pond,seatWall,beds,mural,soldiers,promenade,ring,around,ramp,rampAt,relics,
  trench,bridge,kiosk,sign,board,barrier,walls,laneGate,low,hedges,yardGate,bollards,woods} from './military-museum-plan.js'

const {PI,abs,atan2,hypot,max,round,tan}=Math,deg=PI/180
// A thin block along the line from p to q.
export const along=(b,p,q,y,h,t)=>{const l=hypot(q[0]-p[0],q[1]-p[1]);if(l>.05)b.block((p[0]+q[0])/2,y,(p[1]+q[1])/2,l+t*.5,h,t,atan2(-(q[1]-p[1]),q[0]-p[0]))}
export const path=(b,list,y,h,t)=>{for(let i=1;i<list.length;i++)along(b,list[i-1],list[i],y,h,t)}
// Pieces of a circle round the lake, each seen from its middle.
const sweep=(a0,a1,step,fn)=>{const n=max(1,round((a1-a0)/step));for(let i=0;i<n;i++)fn(a0+(a1-a0)*(i+.5)/n,(a1-a0)/n)}
const curb=(b,r,a0,a1,y,h,t,step=6*deg)=>sweep(a0,a1,step,(a,d)=>{const [u,v]=around(r,a);b.block(u,y,v,2*(r+t/2)*tan(d/2)+.04,typeof h==='function'?h(a+d/2):h,t,PI/2-a)})
const terrace=(b,r0,r1,a0,a1,y,step=6*deg)=>sweep(a0,a1,step,(a,d)=>{const [u,v]=around((r0+r1)/2,a);b.floor(u,y,v,2*r1*tan(d/2)+.04,r1-r0,PI/2-a)})
const radial=(b,a,r0,r1,y,h,t=.3)=>along(b,around(r0,a),around(r1,a),y,h,t)
// How much room the things on the ring take: width, length, and how far their
// middle lies behind the point they stand on.
export const sizes={medium:[3.1,6.4],light:[2.6,5.2],gunner:[2.7,6],carrier:[2.8,7.3,.1],cannon:[2.4,6.8,.2],missiles:[3.9,6.3],naval:[2.6,3],fighter:[1.4,13.4,.6]}

function house(b){
  const run=(from,to,out,y,h,t,step=5)=>{const n=max(1,round(abs(to-from)/step));for(let i=0;i<n;i++)along(b,face(from+(to-from)*i/n,out),face(from+(to-from)*(i+1)/n,out),y,h,t)}
  run(front2.from,front2.to,front2.out-.4,0,front2.high,.8);along(b,face(front2.from,front2.out-.3),face(front2.from,-recess),0,5,.5)
  // Glass far back under the long wall, and the piers before it.
  run(front2.from,51,-recess-.2,0,4,.4);along(b,face(51,-recess),face(51,.6),0,4,.5);run(51,arc.to,.4,0,4,.5)
  for(const t of pillars){const [u,v]=face(t,-1.5);b.block(u,0,v,1,4,.76,t/arc.r+.04)}
  for(let i=0;i<3;i++)b.block(bowl.u,0,bowl.v,bowl.r*1.86,9,bowl.r*1.08,i*PI/3)
  for(const {ring} of [bastion,...upper])path(b,[...ring,ring[0]],0,9,.5)
}
function water(b){
  path(b,[...pond.ring,pond.ring[0]],0,pond.rim,.56);along(b,...seatWall,0,.46,.54);b.block(59.2,0,52.4,41.6,.5,.55)
}
function round_(b){
  const {from,to,y,start:s,end:e}=ring,w=promenade,out=e+w.past
  // Down by the water. The ring of grass is the ceiling here.
  terrace(b,w.from-.1,w.to,s,out,w.y);curb(b,w.from+.12,s+4*deg,out,0,1.3,.36);curb(b,w.to+.12,s,e,0,2.4,.26);curb(b,w.to+.12,e,out,0,2.3,.26);radial(b,out,w.from,w.to+.3,0,2.3)
  for(let a=s+4*deg;a<e;a+=8.4*deg){const [u,v]=around(from+.75,a);b.block(u,0,v,.55,2.3,.55,PI/2-a)}
  // Up on the grass between the armour.
  terrace(b,from,to,s,e,y);curb(b,from+.04,s,e,y,1.1,.4);curb(b,to-.5,ramp.landing,e,y,1,.9);curb(b,to-.4,s+14*deg,ramp.end-3*deg,y,1,.5)
  curb(b,to,ramp.landing,e,0,y+.1,.3);radial(b,s+.2*deg,from,to,y,1.1);radial(b,e-.2*deg,from,to,y,1.1)
  // The ramp that leads there. Beside its foot one gets in under the ring.
  const {start,end,landing}=ramp,mid=(to+ramp.to)/2
  sweep(start,end,4.7*deg,(a,d)=>{const [u,v]=around(mid,a),y0=rampAt(a-d/2);b.ramp(u,y0,v,ramp.to-to+.1,rampAt(a+d/2)-y0,2*ramp.to*tan(d/2),PI-a)})
  terrace(b,to-.1,ramp.to,end,landing,y);curb(b,to,s,end,0,y+.1,.26,4.7*deg);curb(b,ramp.to,start,landing,0,a=>rampAt(a)+.95,.3,4.7*deg);radial(b,landing,to,ramp.to+.1,0,y+1)
  for(const {kind,a,r,turn} of relics){
    const [u,v]=around(r,a),[x,l,k=0]=sizes[kind]
    // One walks under the wings of the jet, but not under its body.
    b.with(u,y,v,-a+turn,b=>{b.block(0,0,k,x,2,l);if(kind==='fighter')b.block(0,0,-1.4,3.3,1.7,1)})
  }
}
function outside(b){
  for(const line of walls)path(b,line,0,2.2,.3)
  b.block(laneGate.u,0,laneGate.v,laneGate.w,2.2,.3)
  for(const line of low)path(b,line,0,1.1,.3)
  for(const line of hedges)path(b,line,0,1.2,.9)
  b.block(yardGate.u,0,yardGate.v,.2,1.2,yardGate.w+.4)
  // The trench and the hedges on both of its banks.
  for(const [p,q] of trench.parts){b.block((p+q)/2,0,trench.in-.62,q-p+.2,.9,1.3);b.block((p+q)/2,0,trench.out+.62,q-p+.2,.9,1.3)}
  for(const u of [bridge.from-.12,bridge.to+.12])b.block(u,0,(trench.in+trench.out)/2,.3,1.05,trench.out-trench.in+.4)
  for(const [u,v] of bollards)b.block(u,0,v,.24,.9,.24)
  b.block(barrier.u+.5,0,barrier.v,7.4,1.1,.4);b.block(barrier.u-4.3,0,barrier.v-.4,2,2.5,2)
  b.with(kiosk.u,0,kiosk.v,.1,b=>{b.block(0,0,0,kiosk.w,2.3,kiosk.d);b.sign(0,2.31,kiosk.d/2+.44,2.4,.13,'সামরিক জাদুঘর · MILITARY MUSEUM',0xdad9d2,0x33393c)})
  b.block(sign.u,0,sign.v+.3,sign.w+1,1.8,1.6)
  // The name of today, as the museum itself writes it. Where the letters
  // stand is our own idea.
  b.sign(sign.u,1.08,sign.v+.27,3.5,.46,'বাংলাদেশ সামরিক জাদুঘর','transparent',0xf0efe8);b.sign(sign.u,.72,sign.v+.27,3.2,.26,'BANGLADESH MILITARY MUSEUM','transparent',0xd5d6d2)
  b.sign(60.2,.56,50.29,4,.46,'বাংলাদেশ সামরিক জাদুঘর','transparent',0xe9e8e0);b.sign(64.8,.62,50.29,3.6,.3,'BANGLADESH MILITARY MUSEUM','transparent',0xdcdcd4)
  b.block(board.u,0,board.v,2.6,2.3,.3,board.yaw)
  for(const [u,v,h] of [...woods.trees,...woods.palms])b.block(u,0,v,max(.3,h*.05),2.4,max(.3,h*.05))
}
function park(b){
  // The floor lies a little higher than the street: slabs, then the lawn.
  b.floor(28.1,.04,66.4,15.8,17.6);b.floor(23.6,.036,30.6,29.8,54.8);b.floor(14,.036,-1.2,49,9.4)
  for(let t=-13;t<50;t+=6){const [u,v]=face(t+3,-2.6);b.floor(u,.036,v,6.3,8,(t+3)/arc.r)}
  b.floor(-20,.06,38,57,8);b.floor(-3,.06,23,24,30)
  for(const [i,[p,,q]] of beds.entries())b.block((p[0]+q[0])/2,0,(p[1]+q[1])/2,abs(q[0]-p[0])+(i?0:.1),.9,abs(q[1]-p[1]))
  b.block(mural.u,0,mural.v,mural.w+.9,3,1.5,mural.yaw)
  for(const [pose,u,v,yaw] of soldiers)b.block(u,0,v,pose==='crawl'?.9:.84,pose==='crawl'?.9:1.8,pose==='crawl'?2.1:.9,yaw)
}
// A plain picture of the house, for as long as nobody draws the real one.
function massing(b){
  const stone=0xb7b4aa,step=b.distant?18:9
  for(let t=arc.from;t<arc.to-1;t+=step){const [u,v]=face(t+step/2,-2.4);b.box(u,t<front2.from?0:3.95,v,step+.1,t<front2.from?8:6.6,4.6,stone,'stone',(t+step/2)/arc.r)}
  b.ball(bowl.u,-bowl.r*.86+.6,bowl.v,bowl.r,bowl.r,bowl.r,0x86a3a4);b.box(82,0,-9,14,9.4,16,stone,'stone',-.4);b.box(76,0,-30,26,11,20,0xa9a69c)
  b.box(14,0,-30,78,6.4,20,0x7e7b74);b.box(-40,0,-20,16,7.4,18,stone,'stone',.5)
  if(b.distant)return
  for(const line of [pond.ring])for(let i=0;i<line.length;i++){const p=line[i],q=line[(i+1)%line.length];b.box((p[0]+q[0])/2,0,(p[1]+q[1])/2,hypot(q[0]-p[0],q[1]-p[1]),1.08,.5,0x26292b,'stone',atan2(-(q[1]-p[1]),q[0]-p[0]))}
  sweep(ring.start,ring.end,12*deg,(a,d)=>{const [u,v]=around((ring.from+ring.to)/2,a);b.box(u,2.4,v,ring.to*d+.2,.5,ring.to-ring.from,0x587a33,'grass',PI/2-a)})
  sweep(ramp.start,ramp.landing,8*deg,(a,d)=>{const [u,v]=around(ramp.to,a);b.box(u,0,v,ramp.to*d+.1,rampAt(a)+.9,.24,0x7a3b30,'brick',PI/2-a)})
}
export function museum(b,plain){
  house(b);water(b);round_(b);outside(b);park(b)
  if(plain)massing(b)
}
