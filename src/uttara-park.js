// The park of Sector 7: a railing with a gate on Road 27, a brick path to walk
// round and round, benches under trees, a round shelter, a worn cricket strip,
// swings, and the lines of a badminton court that is only strung in winter.
// The outline and the place are from the map; that sector parks here have
// railings, benches, swings and shaded paths is from the articles in the notes
// of this task. The layout inside is drawn for the game.
import {bench} from './neighborhood-kit.js'
import {land,shade} from './uttara-houses.js'
import {park,plots} from './uttara-plan.js'

const {PI,atan2,cos,hypot,max,round,sin}=Math,sides=[-1,1]
const iron=0x35594f,cream=0xe9e0c8,brick=0xae5f45,grass=0x7a9a4b,worn=0xb8a06d,leaf=[0x4f8a3f,0x6b9a45,0x3f7437,0x86a84c]
const spread=(n,w,fn)=>{for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*w,i)}
// Whole length of the loop, for the board at the gate.
export const around=park.loop.reduce((n,p,i)=>{const q=park.loop[(i+1)%park.loop.length];return n+hypot(q[0]-p[0],q[1]-p[1])},0)
const digits=n=>String(n).replace(/\d/g,c=>'০১২৩৪৫৬৭৮৯'[c])

// A low wall with painted bars, straight from one corner to the next.
export function fence(b,x0,z0,x1,z1,{low=.42,h=1.4,col=iron,base=0xd9cfb6,step=.3}={}){
  const l=hypot(x1-x0,z1-z0)
  b.with((x0+x1)/2,0,(z0+z1)/2,atan2(-(z1-z0),x1-x0),()=>{
    b.block(0,0,0,l,h,.24);b.box(0,0,0,l,low,.22,base);b.box(0,low,0,l,.06,.3,shade(base,1.08),'stone')
    if(b.distant)return
    for(const y of [low+.14,h-.08])b.box(0,y,0,l,.045,.04,col,'metal')
    spread(max(2,round(l/step)),l,q=>b.box(q,low+.06,0,.024,h-low,.024,col,'metal'))
    const n=max(1,round(l/3));for(let i=0;i<=n;i++)b.box((i/n-.5)*l,0,0,.26,h+.08,.28,shade(base,.95))
  })
}
export function lamp(b,x,z,h=3.7,col=0x2f4d46){
  b.block(x,0,z,.2,2,.2);b.box(x,0,z,.32,.24,.32,cream,'stone');b.box(x,.2,z,.09,h,.09,col,'metal')
  b.box(x,h+.16,z,.34,.06,.34,col,'metal');b.box(x,h-.12,z,.24,.28,.24,0xfff0cf,'light')
}
// A path along points, one slab for every leg and a kerb on either side.
export function path(b,points,half,{closed=false,y=.012,col=brick,tex='brick',kerb=cream}={}){
  const list=closed?[...points,points[0]]:points
  for(let i=1;i<list.length;i++){
    const [ax,az]=list[i-1],[bx,bz]=list[i],l=hypot(bx-ax,bz-az),yaw=atan2(bx-ax,bz-az)
    b.with((ax+bx)/2,0,(az+bz)/2,yaw,()=>{
      b.box(0,y-.05,0,half*2,.05+(i%2)*.002,l+half*.42,col,tex)
      if(kerb&&!b.distant)for(const s of sides)b.box(s*(half+.05),y-.05,0,.1,.085,l+.05,kerb,'stone')
    })
  }
}
export function bin(b,x,z,col=0x2f7a52){b.box(x,.12,z,.36,.62,.36,col,'plain');b.box(x,.74,z,.4,.05,.4,shade(col,.7),'plain');b.box(x,0,z,.08,.14,.08,0x444b4b,'metal')}

function shelter(b){
  const {at:[x,z],r,seat}=park.shelter
  b.floor(x,.1,z,r*1.7,r*1.7);b.cyl(x,0,z,r,.1,0xb7694c,r,20,'tile')
  for(let i=0;i<6;i++){
    const a=i/6*PI*2+.52,px=x+sin(a)*(r-.25),pz=z+cos(a)*(r-.25)
    b.cyl(px,.1,pz,.11,2.65,cream,.11,12,'plaster');b.block(px,0,pz,.24,2.6,.24)
  }
  b.cyl(x,2.72,z,r+.55,1.35,0x9d4a35,.18,20,'tile');b.cyl(x,2.62,z,r+.6,.1,0x7c3828,r+.6,20,'stone');b.ball(x,4.02,z,.2,.18,.2,cream)
  // Five benches in a ring, open towards the gate.
  for(let i=0;i<5;i++){
    const a=(i-2)*.94+PI+.5
    b.with(x+sin(a)*seat,.1,z+cos(a)*seat,a+PI,()=>{b.solid(0,.38,0,1.7,.08,.42,0xd8ccb0,'stone');for(const s of sides)b.box(s*.6,0,0,.18,.4,.36,0xb9ad94,'stone')})
  }
}
function play(b){
  const {swing:[sx,sz],slide:[x,z],seesaw:[wx,wz]}=park.play,paint=[0xc8412f,0xe2b233,0x2f6fa8,0x3c8a56]
  b.box((sx+wx)/2,-.02,sz,24,.024,7.4,0xcdb588,'plain')
  for(const s of sides){
    for(const q of sides)b.beam(sx+s*2,0,sz+q*.95,sx+s*1.9,2.5,sz,.045,paint[2])
    b.block(sx+s*1.95,0,sz,.3,2,1.9)
  }
  b.beam(sx-1.95,2.5,sz,sx+1.95,2.5,sz,.05,paint[0])
  for(const [i,q] of [-.95,.95].entries()){const t=i?.22:-.1;for(const s of sides)b.beam(sx+q+s*.2,2.48,sz,sx+q+s*.2,.52,sz+t,.012,0x8c9492);b.box(sx+q,.48,sz+t,.5,.045,.22,paint[1],'wood')}
  // Slide: ladder, platform and a bright chute.
  for(const s of sides)for(const q of sides)b.beam(x+s*.42,0,z-1.1+q*.42,x+s*.42,1.75,z-1.1+q*.42,.04,paint[3])
  b.box(x,1.62,z-1.1,.95,.07,.95,paint[3],'metal');b.block(x,0,z-.2,1,1.6,3.6)
  for(let i=0;i<6;i++)b.box(x,.26+i*.25,z-1.72-.07*(5-i)*.5,.7,.035,.05,paint[1],'metal')
  for(const s of sides){b.beam(x+s*.42,1.75,z-1.5,x+s*.42,2.4,z-1.5,.025,paint[1]);b.beam(x+s*.42,2.4,z-1.5,x+s*.42,2.35,z-.7,.025,paint[1])}
  for(let i=0;i<8;i++){
    const t=i/8,q=(i+1)/8,y=v=>1.66-1.45*Math.min(1,v*1.12),zz=v=>z-.62+2.4*v
    for(const [p,o] of [[-.3,.3]])  {b.tri([x+p,y(t),zz(t)],[x+p,y(q),zz(q)],[x+o,y(q),zz(q)],paint[0]);b.tri([x+p,y(t),zz(t)],[x+o,y(q),zz(q)],[x+o,y(t),zz(t)],paint[0])}
    for(const s of sides)b.beam(x+s*.32,y(t)+.12,zz(t),x+s*.32,y(q)+.12,zz(q),.03,paint[1])
  }
  b.box(wx,0,wz,.2,.5,.3,paint[2],'metal');b.beam(wx-1.5,.32,wz,wx+1.5,.82,wz,.07,paint[1]);b.block(wx,0,wz,3,.7,.3)
  for(const s of sides){b.box(wx+s*1.35,.58+s*.24,wz,.4,.05,.3,paint[0],'wood');b.box(wx+s*1.05,.56+s*.18,wz,.04,.3,.34,paint[2],'metal')}
}
function court(b){
  const {at:[x,z],w,d}=park.court,line=(px,pz,l,t)=>b.box(px,.006,pz,l,.006,t,0xf3efe2,'plain')
  b.box(x,-.022,z,w+1.8,.026,d+1.6,0xbba374,'plain')
  if(b.distant)return
  for(const s of sides){line(x+s*w/2,z,.05,d);line(x,z+s*d/2,w,.05);line(x+s*1.98,z,.05,d);line(x,z+s*(d/2-.46),w,.04);b.box(x,.006,z+s*(d/2+.12),.09,1.62,.09,0xc9cdc9,'metal')}
  line(x,z,w-3.96,.04)
  // The net hangs along v: the players stand to the left and right of it.
  b.moving('net',()=>{
    b.box(x,1.44,z,.03,.07,d+.2,0xf4f1e6,'plain');for(let i=0;i<7;i++)b.box(x,.82+.09*i,z,.007,.007,d+.2,0x2c3436,'plain');for(let i=0;i<34;i++)b.box(x,.8,z+(i/33-.5)*d,.007,.66,.007,0x2c3436,'plain')
    for(const s of sides){b.beam(x+s*3.4,0,z-d/2-1.1,x+s*3.4,3.6,z-d/2-1.1,.035,0xb48d4e);b.box(x+s*3.4,3.4,z-d/2-1.06,.5,.2,.1,0xfff4d6,'light')}
    b.beam(x-3.4,3.55,z-d/2-1.1,x+3.4,3.55,z-d/2-1.1,.008,0x23282a)
  })
}

export function sectorPark(b){
  const {w,d}=plots.park,{gate,loop,half,benches,trees,lamps,cricket,board}=park,e=w/2-.45,f=gate.v
  land(b,0,0,w+26,d+14,0x77805a,'grass')
  b.box(0,-.075,0,w-.1,.07,d-.1,grass,'grass')
  path(b,loop,half,{closed:true})
  b.box(0,-.05,45.2,9.6,.056,9,0xb98f6d,'tile')
  // The strip where nothing grows any more, and the places where they stand.
  b.box(cricket.u,-.02,(cricket.bat+cricket.bowl)/2,2.3,.022,17.6,worn,'plain')
  for(const v of [cricket.bat+1,cricket.bowl-1])b.box(cricket.u,-.012,v,3.4,.02,2.6,shade(worn,.93),'plain')
  shelter(b);play(b);court(b)
  for(const s of sides){
    fence(b,s*(gate.half+.75),f,s*e,f);fence(b,s*e,f,s*e,-f)
    b.solid(s*(gate.half+.38),0,f,.76,2.95,.76,0xb25f45,'brick');b.box(s*(gate.half+.38),2.95,f,.94,.14,.94,cream,'stone')
  }
  fence(b,-e,-f,e,-f)
  b.box(0,3.09,f,7,.86,.36,0x1f5b4a);b.box(0,3.95,f,7.3,.1,.52,cream,'stone');b.box(0,3.02,f,7.1,.08,.42,cream,'stone')
  b.sign(0,3.14,f+.2,6.6,.76,'সেক্টর ৭ পার্ক  •  SECTOR 7 PARK',0x1f5b4a,0xf6ecc9)
  b.sign(0,3.14,f-.2,6.6,.76,'আবার আসবেন',0x1f5b4a,0xf6ecc9,PI)
  if(b.distant){for(const [x,z,h] of trees)b.tree(x,z,h);return}
  // Both leaves of the gate stand open against the railing.
  for(const s of sides)b.with(s*(gate.half+.02),0,f-1.25,PI/2,()=>{b.block(0,0,0,2.4,1.6,.08);b.box(0,.1,0,2.4,.05,.05,iron,'metal');b.box(0,1.6,0,2.4,.05,.05,iron,'metal');spread(10,2.4,q=>b.box(q,.1,0,.025,1.7,.025,iron,'metal'))})
  for(const [x,z,yaw] of benches){b.box(x,-.03,z,1.2+1.5*Math.abs(cos(yaw)),.036,1.2+1.5*Math.abs(sin(yaw)),0xbdb29a,'stone');bench(b,x,z,yaw)}
  for(const [x,z,h] of trees){b.tree(x,z,h);for(let i=0;i<8;i++){const a=i*PI/4;b.box(x+sin(a)*.72,-.02,z+cos(a)*.72,.5,.17,.16,i%2?0xd9d2be:0xb44a35,'brick',a)}}
  for(const [x,z] of lamps)lamp(b,x,z)
  // A hedge along the path, thicker near the gate.
  for(const s of sides)for(let i=0;i<9;i++){const x=s*(8.2+i*1.75);b.foliage(x,.5,47.9,1.1,.55,.6,leaf[(i+1)%4],i);if(i%2)b.ball(x+.3,.92,47.7,.07,.06,.07,[0xe06a2c,0xd5447c][i%4>1?1:0])}
  for(let i=0;i<14;i++)for(const s of sides)b.foliage(s*23.6,.34,38-i*6+(i%3),.8,.42,.7,leaf[(i+(s>0?2:0))%4],i*s)
  const [bx,bz]=board
  for(const s of sides)b.box(bx+s*.78,0,bz,.08,2.5,.08,iron,'metal')
  b.box(bx,1.52,bz-.02,1.75,1.02,.05,0x2a4d43,'metal');b.sign(bx,1.55,bz+.02,1.66,.96,'হাঁটার পথ '+digits(round(around/10)*10)+' মিটার\nফুল ছিঁড়বেন না • ময়লা ঝুড়িতে\nমোটরসাইকেল নিষেধ',0xf1ead2,0x1f4a3e)
  bin(b,-4.9,42);bin(b,17.2,38.6,0xc0682c);bin(b,-17.4,-34)
  // A tap with a stone basin for whoever comes off the pitch.
  b.solid(-16,0,30.6,.7,.62,.5,0xb7ab92,'stone');b.box(-16,.6,30.4,.1,.5,.1,0x7f8b8b,'metal');b.box(-16,1,30.55,.05,.05,.24,0xc99a3a,'metal')
}
