// The planetarium and the Military Museum beside the Bijoy Sarani crossing.
// This file holds what one can walk on and bump into, and the letters on walls
// and boards. The houses themselves are drawn by novotheatre.js and
// military-museum.js, because they are seen from further off than a site is.
// Where those two never run, as in most tests, a plain massing of boxes stands
// in for them. In the game they may arrive a moment after the site, and would
// then find the boxes in their own rooms.
import {plot,axis,onSite,fromSite,turn,deck,dome,roof,steps,wing,wingAt,wingYaw,columns,body,drum,truss,door,hall,lobby,balcony,desk,rows,projector,seating,
  pond,beds,rounds,palms,planting,lampposts,lectern,pole,gate,gateAt,gateFrom,guardAt,front,parking,booth,railing,tubes,eastWall,westWall,yardEnds,between,price} from './novotheatre-plan.js'
import {land,lot,spawn as arrive,guardAt as museumGuard} from './military-museum-plan.js'
import {along,path,museum} from './military-museum-walls.js'

const game=typeof document!=='undefined'
export const drawn={novotheatre:game,museum:game}
const {PI,abs,atan2,cos,hypot,max,min,sin,sqrt}=Math,sides=[-1,1]

// ----- the planetarium -----
const sideAt=r=>{const [a,c]=wingAt(1,0,wing.rim),d=[.7133,.7009],k=a*d[0]+c*d[1];return -k+sqrt(max(0,k*k-(a*a+c*c-r*r)))}
function shell(b){
  const {side:x,corner,back,cut,waist,tail}=body
  for(const s of sides){
    const at=([a,c])=>[s*a,c],w=t=>wingAt(s,t,wing.wall-.16)
    if(s<0){along(b,w(-1.1),w(door.t-door.w/2-.1),deck,4,.3);along(b,w(door.t+door.w/2+.1),w(25.4),0,9,.3)}
    else along(b,w(-1.1),w(25.4),0,9,.3)
    path(b,[[x,corner],[x,1.2]].map(at),0,9,.36);path(b,[[x,-7.8],[x,back],cut,waist,...tail].map(at),0,9,.36)
    for(let i=0;i<3;i++)b.block(s*drum.a,0,drum.c,drum.r*1.8,9,drum.r*1.04,i*PI/3)
    for(const t of columns){const [a,c]=wingAt(s,t,wing.column);b.block(a,0,c,1.22,12,1.22,wingYaw(s))}
    for(const q of truss.posts)b.block(s*truss.at*sin(q),deck,truss.at*cos(q),.92,5,.92,s*q)
    // Rails beside the steps and round the platform.
    const d=wing.rim-.16,t0=sideAt(steps.foot),r=t=>wingAt(s,t,d)
    along(b,r(t0),r(6.12),0,4,.14);along(b,r(6.12),wingAt(s,6.12,wing.wall),deck,1,.14)
    // Low rims round the water under the columns.
    const rim=[wingAt(s,wing.from,wing.rim-.4),wingAt(s,36.1,wing.rim-.4),[s*45.5,32.9],[s*41.6,28.3],[s*x,24.6]]
    path(b,rim,0,.5,.75)
  }
  along(b,[-tail[1][0],tail[1][1]],tail[1],0,9,.36)
}
function ways(b){
  // The broad steps, in twelve pieces like slices of a cake, and the floor
  // from their top to the dome.
  const n=12,half=.87,turnBy=2*half/n
  for(let i=0;i<n;i++){
    const q=-half+(i+.5)*turnBy,mid=(steps.foot+steps.top)/2,run=steps.foot-steps.top
    b.with(0,0,0,q,b=>{b.ramp(0,0,mid,2*steps.foot*Math.tan(turnBy/2)+.1,deck,run);b.floor(0,deck,(steps.top+14.6)/2,2*steps.top*Math.tan(turnBy/2)+.1,steps.top-14.6+.06)})
  }
  for(const s of sides){
    const [a,c]=wingAt(s,.8,-2.4);b.floor(a,deck,c,10.6,9.3,wingYaw(s))
    // White blocks on the steps with bronze plates.
  }
  for(const [q,w] of [[0,2.1],[.42,1.7]])b.with(0,0,0,q,b=>{for(const [z,h,l] of [[steps.top+.6,3.75,1.7],[steps.top+2.4,2.9,2.1],[steps.top+4.6,1.95,2.5]])b.block(0,0,z,w,h+.4,l)})
}
function rooms(b){
  const [,p1,p2,p3,p4,p5]=lobby
  b.floor(-26.5,deck,7,25.4,34.4)
  path(b,[p1,p2,p3,p4,p5],deck,8,.24)
  // The round wall of the hall, open only where the way in leads through it.
  const n=44,r=(hall.r+hall.wall)/2,deep=hall.wall-hall.r,open=hall.doorW/2+.06
  for(let i=0;i<n;i++){
    const q=-PI+(i+.5)*2*PI/n,l=2*PI*hall.wall/n+.06,off=((q-hall.door+3*PI)%(2*PI)-PI)*r
    if(abs(off)<open+l/2)continue
    b.block(-r*cos(q),deck,r*sin(q),deep,5,l,q)
  }
  for(const s of sides){const q=hall.door+s*(open+1.05)/r;b.block(-r*cos(q),deck,r*sin(q),deep,5,2.1,q)}
  b.floor(0,deck,0,2*hall.r,2*hall.r);b.with(-r*cos(hall.door),0,r*sin(hall.door),hall.door,b=>b.floor(0,deck,0,deep+1.4,hall.doorW+.3))
  for(const [i,row] of rows.entries()){
    const last=i===rows.length-1,f=row.c+.6,k=last?-9.4:row.c-.6
    if(i)b.floor(0,row.y,(f+k)/2,23.5,f-k)
    for(const s of sides)b.block(s*(row.from+row.to)/2,row.y,row.c-.24,row.to-row.from+.62,1.02,.52)
  }
  for(const s of sides)b.block(s*11.75,deck,-2.55,.12,2.4,13.7)
  b.block(0,deck,-9.45,23.6,2.4,.14)
  b.block(projector[0],deck,projector[1],3.3,1.9,3.3);b.block(0,rows.at(-1).y,-7.4,2.7,1.2,.9)
  b.block(-32.1,deck,-8.1,2.8,9,2.9);b.block(desk.a+4.2,deck,desk.c+1.2,desk.w+.1,1.1,.8);b.block(-26.4,deck,-9.86,5.3,3.2,.5)
  for(const k of balcony.columns)b.block(-balcony.at*cos(k),deck,balcony.at*sin(k),.76,9,.76)
  const [ta,tc]=wingAt(-1,18.8,wing.wall-1.15);b.block(ta,deck,tc,9.5,1,.9,wingYaw(-1))
  for(const [x,z] of seating)b.block(x,deck,z,2.3,.5,.5,PI/2)
}
function garden(b){
  for(const q of beds){
    // Beds are low tables of grass. One can step up on them, and boys do.
    const [p0,p1,p2,p3]=q,m=(p,r)=>[(p[0]+r[0])/2,(p[1]+r[1])/2],x=[m(p0,p3),m(p1,p2)],z=[m(p0,p1),m(p3,p2)]
    b.floor((p0[0]+p2[0]+p1[0]+p3[0])/4,.35,(p0[1]+p2[1]+p1[1]+p3[1])/4,hypot(x[1][0]-x[0][0],x[1][1]-x[0][1]),hypot(z[1][0]-z[0][0],z[1][1]-z[0][1]),atan2(-(x[1][1]-x[0][1]),x[1][0]-x[0][0]))
  }
  for(const [x,z,r] of rounds)for(let i=0;i<3;i++)b.block(x,0,z,r*1.8,1.3,r*1.04,i*PI/3)
  pond.forEach((p,i)=>along(b,p,pond[(i+1)%pond.length],0,.47,.6))
  b.block(lectern[0],0,lectern[1],1.7,1.8,1.1,.12);b.block(pole[0],0,pole[1],.9,2.4,.9)
  const bow=[[23.4,55.6],[17.6,57.8],[9.4,60.4],[0,61.4],[-9,61.2],[-18.4,59.8],[-25.6,57.6]].map(([x,z])=>[x*1.01,z+.5]);path(b,bow,0,.9,.9)
  b.block(-28.4,0,46.2,1.5,2.4,.5,.5);b.block(4.6,0,42.2,.7,1.9,.6,-.4)
  for(const [x,z] of [[-22.2,45.6],[14.8,43],[-34,49.4],[24.6,53.2],[-20,38.8]])b.block(x,0,z,.46,1,.42)
  for(const c of [-6,2,10,18])b.block(-55.6+c*.1,0,c,1.9,.47,.46,PI/2)
  const [gx,gz]=fromSite(...gateAt(-17.6,-3.4));b.block(gx,0,gz,1.6,2.6,1.6)
  // Trunks and lamp posts.
  const grown=planting();for(const [x,z,h] of [...grown.trees,...grown.palms])b.block(x,0,z,max(.3,h*.05),2.4,max(.3,h*.05))
  for(const [x,z] of palms)b.block(x,.3,z,.42,3,.42)
  for(const [x,z] of lampposts)b.block(x,0,z,.34,4,.34)
}
function edges(b){
  // Everything along the street, in the metres of the plot.
  path(b,railing,0,1.9,.34);along(b,[-21.6,front-1.2],[parking.u-parking.w/2-.8,front-1.2],0,1.1,.9)
  path(b,tubes,0,2,.3);path(b,eastWall,0,1.9,.3);path(b,westWall,0,2,.3);along(b,eastWall.at(-1),westWall.at(-1),0,2,.3)
  for(const [p,q] of yardEnds)along(b,p,q,0,1.3,1.1)
  // The last metres of the museum's walls lie on this side of the border.
  for(const [p,q] of between)along(b,p,q,0,2.2,.3)
  b.with(gate.u,0,gate.v,gate.yaw,b=>{
    const [x0,x1]=gate.name,[y0,y1]=gate.wing
    b.block((x0+x1)/2,0,.5,x1-x0+.3,2.6,1.75);b.block((y0+y1)/2,0,.5,y1-y0+.3,2.6,1.75)
    // Only the name of today, as it stands in the law of 2026.
    b.sign((x0+x1)/2,1.82,.15,5.4,.62,'নভোথিয়েটার','transparent',0xf2f2ec);b.sign((x0+x1)/2,1.54,.15,4.4,.26,'বিজয় সরণি, তেজগাঁও, ঢাকা-১২১৫','transparent',0xe3e6ea)
    b.sign((y0+y1)/2,1.86,.15,4.2,.4,'NOVO THEATRE','transparent',0xd9dcdd)
  })
  b.with(booth.u,0,booth.v,booth.yaw,b=>{
    b.block(0,0,0,booth.w+.2,2.9,booth.d+.2);b.block(0,0,booth.d/2+.16,2.3,1.05,.36)
    b.sign(0,2.24,booth.d/2+.06,booth.w-.5,.36,'টিকিট · TICKETS',0x1f5bb5,0xffffff)
    const n=price.toString().replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);b.sign(0,.34,booth.d/2+.02,2.1,.62,`প্রদর্শনী ৳${n} · ২ বছরের নিচে ফ্রি\nSHOW ৳${price} · UNDER 2 FREE`,0xd8dcdc,0x23303a)
  })
}
// A plain picture of the house, for as long as nobody draws the real one.
function massing(b){
  const wall=0x8797a6,white=0xe9e6de,blue=[0x4a74ba,0x6288c0,0x83a2c6,0xa9bbcb]
  for(const s of sides){
    const [a,c]=wingAt(s,12,wing.wall-6);b.box(a,0,c,27,roof.body,12,wall,'plain',wingYaw(s))
    const [e,f]=wingAt(s,16.1,-1.1);b.box(e,roof.soffit,f,32.2,roof.top-roof.soffit,2.4,white,'plain',wingYaw(s))
    b.box(s*27,0,-14,24.4,roof.body,31,wall,'plain');b.cyl(s*drum.a,0,drum.c,drum.r,15.6,0x4f7f8c,drum.r,12,'plain')
    if(!b.distant)for(const t of columns){const [x,z]=wingAt(s,t,wing.column);b.cyl(x,0,z,wing.r,roof.soffit,0xb9bec2,wing.r,8,'metal')}
  }
  b.box(0,0,-46,48,10.4,25,wall,'plain');b.box(0,0,24,34,deck,9,0xcfc9bc,'stone')
  const n=20,k=7,P=(i,j)=>{const t=(-.18+(PI/2+.18)*j/k),q=i/n*2*PI;return [dome.r*cos(t)*cos(q),dome.y+dome.r*sin(t),dome.r*cos(t)*sin(q)]}
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){const col=blue[min(3,Math.floor(j*4/k+(i+j)%2*.4))];b.tri(P(i,j),P(i+1,j),P(i,j+1),col);if(j<k-1)b.tri(P(i+1,j),P(i+1,j+1),P(i,j+1),blue[min(3,Math.floor(j*4/k))])}
}
function planetarium(b){
  const [u,v]=onSite(0,0)
  b.with(u,0,v,turn,b=>{
    shell(b);ways(b);rooms(b);garden(b)
    if(!drawn.novotheatre)massing(b)
    const t=4.6,d=-17.5,[a,c]=wingAt(-1,t,d);b.room(a,deck,c,41,9.6,20.8);b.room(0,deck,0,2*hall.r,15,2*hall.r)
  })
  edges(b)
  if(!drawn.novotheatre)for(let u=-15;u<45;u+=10)b.tree(u,62.6,6)
}

// ----- the museum next door -----
// Its plan counts from the middle of the first outline of the plot, the site
// from the middle of its own rectangle.
const next=([u,v])=>[u-land.u,v-land.v],middle=[lot.x+cos(lot.yaw)*land.u+sin(lot.yaw)*land.v,lot.z-sin(lot.yaw)*land.u+cos(lot.yaw)*land.v]
const facing=(from,to)=>atan2(-(to[0]-from[0]),-(to[1]-from[1]))
const entry=[-43.5,64.5]
export const sites=[
  {id:'novotheatre',name:'Novo Theatre',bn:'নভোথিয়েটার',...plot,spawn:entry,meet:guardAt,arrivalYaw:facing(entry,gateAt(.4)),build:planetarium},
  {id:'military-museum',name:'Military Museum',bn:'সামরিক জাদুঘর',x:middle[0],z:middle[1],yaw:lot.yaw,w:land.w,d:land.d,spawn:next(arrive),meet:next(museumGuard),access:4.6,arrivalYaw:facing(arrive,[24,10]),
    build:b=>b.with(-land.u,0,-land.v,0,b=>museum(b,!drawn.museum))}]
export {gateFrom,axis}
